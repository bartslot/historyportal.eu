<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Services\WikidataFiguresService;
use App\Services\WikidataPolityResolver;
use Illuminate\Console\Command;
use Illuminate\Database\Connection;
use Illuminate\Support\Facades\DB;

/**
 * Builds the curated topics catalog (A2). Polities are already in public.polities (keyed by
 * Wikidata QID in osm_id); this command:
 *   1. adds region columns + is_publishable to polities, creates public.figures, and the
 *      public.topics VIEW (polities UNION figures) — the single source the lesson picker reads.
 *   2. backfills each curated polity's region (Wikidata P625 / P17) where missing.
 *   3. fetches notable rulers (P35/P6, reign-dated) + people (P27, sitelink-ranked) per polity
 *      into public.figures — mirroring oldmapsonline.org TimeMap's Rulers/People layers.
 *
 * Networked + slow (~3000 polities). Run outside subagents. Supports --resume / --limit.
 */
class BuildTopics extends Command
{
    protected $signature = 'timemap:build-topics
        {--limit=0 : Cap the number of polities processed (0 = all)}
        {--only= : Comma-separated polity QIDs to (re)process directly, ignoring fame order + resume}
        {--resume : Skip polities that already have figures (continue an interrupted build)}
        {--skip-done-since= : Skip polities whose figures were written at or after this time (continue an interrupted REBUILD, which --resume cannot)}
        {--osm-keyed : Process the OSM-keyed polity rows that carry a Wikidata QID no Q-keyed row has (the United Kingdom); figures are keyed by that QID}
        {--people=8 : Max notable people fetched per polity}
        {--schema-only : Only (re)create the schema + topics view, then exit}';

    protected $description = 'Build the curated topics catalog: polity regions + ruler/person figures (A2)';

    public function handle(WikidataFiguresService $figures, WikidataPolityResolver $resolver): int
    {
        $corpus = DB::connection('pgsql_corpus');
        $this->ensureSchema($corpus);
        $this->info('schema + topics view ready');

        if ($this->option('schema-only')) {
            return self::SUCCESS;
        }

        $query = $corpus->table('public.polities')
            ->whereNotNull('wikipedia_url')
            ->whereNotNull('osm_id')
            // Figures are fetched from Wikidata, so only polities keyed by a real Wikidata QID
            // can yield any. The catalog also holds OSM-keyed duplicate rows (negative numeric
            // ids) for the same countries — those can never produce figures, so skip them.
            ->orderByDesc('sitelinks');
        if ($this->option('osm-keyed')) {
            // The United Kingdom's only row is OSM-keyed (-2693292) with wikidata_id Q145, so the
            // Q-only build never reached it. The map click sends Q145, and the polity endpoint
            // reads figures by that QID, so they are keyed by the wikidata_id.
            $qKeyed = $corpus->table('public.polities')->where('osm_id', 'like', 'Q%')->pluck('osm_id')->all();
            $query->where('osm_id', 'not like', 'Q%')
                ->where('wikidata_id', 'like', 'Q%')
                ->whereNotIn('wikidata_id', $qKeyed);
        } else {
            $query->where('osm_id', 'like', 'Q%');
        }

        if ($this->option('resume')) {
            // Resume = skip polities that already have figures, so re-runs continue from where an
            // interrupted build stopped (still fame-ordered, most-famous-first). The previous
            // behaviour filtered on whereNull('region_lat'), which skipped every region-having
            // polity — i.e. all the famous ones — and so never populated their figures.
            $haveFigures = $corpus->table('public.figures')->distinct()->pluck('parent_qid');
            if ($haveFigures->isNotEmpty()) {
                $query->whereNotIn('osm_id', $haveFigures->all());
            }
            $done = $haveFigures->flip();
        } else {
            $done = collect();
        }

        if ($this->option('skip-done-since')) {
            $since = (string) $this->option('skip-done-since');
            $fresh = $corpus->table('public.figures')->where('updated_at', '>=', $since)->distinct()->pluck('parent_qid')->all();
            if ($fresh !== []) {
                $query->whereNotIn($this->option('osm-keyed') ? 'wikidata_id' : 'osm_id', $fresh);
            }
        }

        // Targeted (re)processing of specific polities, overriding fame order + resume skipping.
        $only = array_filter(array_map('trim', explode(',', (string) $this->option('only'))));
        if ($only !== []) {
            $query->whereIn($this->option('osm-keyed') ? 'wikidata_id' : 'osm_id', $only);
            $done = collect();  // never skip an explicitly-requested polity
        }

        $polities = $query->get(['osm_id', 'label', 'region_lat', 'wikidata_id']);
        if ($this->option('osm-keyed')) {
            // 843 OSM-keyed rows share 503 QIDs: fetch each QID once (the region backfill below
            // still reaches every row of that QID).
            $polities = $polities->unique('wikidata_id')->values();
        }
        $limit = (int) $this->option('limit');
        if ($limit > 0) {
            $polities = $polities->take($limit);
        }

        $peopleLimit = (int) $this->option('people');
        $bar = $this->output->createProgressBar($polities->count());
        $figureCount = 0;

        foreach ($polities as $p) {
            // Figures are keyed by the QID the map click sends: the tile QID for a Q-keyed row,
            // the wikidata_id for an OSM-keyed one (--osm-keyed). The row itself stays $osmId.
            $osmId = $p->osm_id;
            $qid = str_starts_with((string) $osmId, 'Q') ? $osmId : $p->wikidata_id;
            if ($this->option('resume') && $done->has($qid)) {
                $bar->advance();

                continue;
            }

            // Enrichment may resolve a mistagged tile QID to a corrected Wikidata item (see
            // CliopatriaQidOverrides) — query Wikidata against that item, keep figures keyed
            // by the tile QID the map clicks with.
            $sourceQid = is_string($p->wikidata_id) && str_starts_with($p->wikidata_id, 'Q') ? $p->wikidata_id : $qid;

            try {
                $data = $figures->polityFigures($sourceQid);

                // 1. Backfill polity region (resolve country QID → label).
                $region = $data['region'];
                $label = null;
                if ($region['label']) {
                    $label = $resolver->labelsFor([$region['label']])[$region['label']] ?? null;
                }
                if ($region['lat'] !== null || $label !== null) {
                    $corpus->table('public.polities')
                        ->when(str_starts_with((string) $osmId, 'Q'),
                            fn ($q) => $q->where('osm_id', $osmId),
                            fn ($q) => $q->where('wikidata_id', $qid)->where('osm_id', 'not like', 'Q%'))
                        ->update(array_filter([
                            'region_lat' => $region['lat'],
                            'region_lng' => $region['lng'],
                            'region_label' => $label,
                        ], fn ($v) => $v !== null));
                }

                // 2. Collect rulers (from claims) + people (SPARQL).
                $rulers = $data['rulers'];

                // The people query is a heavy SPARQL scan that times out for high-population
                // polities (e.g. modern countries). Isolate it so a people-fetch failure never
                // costs us the rulers + region we already resolved — rulers are the priority
                // for the hero picker anyway.
                $people = [];
                $peopleAnswered = false;
                try {
                    // The most famous plus the most famous of every century, so the Explorer's
                    // year has someone to show at 1813, not only today's celebrities.
                    $people = $figures->peopleAcrossCenturies($sourceQid, max($peopleLimit, 30));
                    $peopleAnswered = true;
                } catch (\Throwable $e) {
                    $this->newLine();
                    $this->warn("polity {$qid}: people fetch failed ({$e->getMessage()}) — keeping rulers only");
                }

                // 2b. People who held a ruler office of this polity (P39 → position P1001).
                // Captures the historical monarchs the claims miss, each with a portrait. Isolated
                // like the people query so a timeout never costs us the rest.
                // Not used any more: any office scoped to the polity counted, honorary ones too, so
                // Bismarck, Pagnol and I. M. Pei became Dutch rulers (Dec 21 test run). 2c covers
                // the real offices, with term years instead of birth and death.
                $positionRulers = [];

                // 2c. Every holder of the polity's top offices (king, prime minister, emperor...)
                // with their TERM years, so the Explorer can show who led in any given year.
                // Merged last, so term years win over the birth/death years of 2b.
                $officeRulers = [];
                try {
                    $officeRulers = $figures->rulersByOffice($sourceQid);
                } catch (\Throwable $e) {
                    $this->newLine();
                    $this->warn("polity {$qid}: office-holder fetch failed ({$e->getMessage()})");
                }

                // 3. Hydrate ruler details (names, wiki, sitelinks, birth/death).
                // Only the ones the office query did not already describe, and isolated like the
                // other steps: a slow hydrate costs those rulers their details, not the polity.
                $rulerQids = array_diff(array_column($rulers, 'qid'), array_column($officeRulers, 'qid'));
                $hydrated = [];
                try {
                    $hydrated = $figures->hydrate($rulerQids);
                } catch (\Throwable $e) {
                    $this->newLine();
                    $this->warn("polity {$qid}: ruler details fetch failed ({$e->getMessage()})");
                }
                foreach ($rulers as &$r) {
                    $h = $hydrated[$r['qid']] ?? null;
                    if ($h) {
                        $r['name'] = $h['name'] ?? $r['name'];
                        $r['wikipedia_url'] = $h['wikipedia_url'];
                        $r['sitelinks'] = $h['sitelinks'];
                        // fall back to birth/death if no reign qualifier dates
                        $r['era_start'] ??= $h['birth'];
                        $r['era_end'] ??= $h['death'];
                    }
                }
                unset($r);

                // Merge claim-rulers + position-rulers + people, then collapse by qid: a person
                // who is also a ruler is tagged 'ruler' and keeps whichever portrait we found.
                $merged = [];
                foreach (array_merge($people, $positionRulers, $rulers, $officeRulers) as $f) {
                    $key = $f['qid'] ?? null;
                    if (! $key) {
                        continue;
                    }
                    if (! isset($merged[$key])) {
                        $merged[$key] = $f;

                        continue;
                    }
                    $prev = $merged[$key];
                    $f['kind'] = (($prev['kind'] ?? '') === 'ruler' || ($f['kind'] ?? '') === 'ruler')
                        ? 'ruler'
                        : ($f['kind'] ?? $prev['kind'] ?? 'person');
                    $f['image_url'] = ($f['image_url'] ?? null) ?: ($prev['image_url'] ?? null);
                    $f['wikipedia_url'] = ($f['wikipedia_url'] ?? null) ?: ($prev['wikipedia_url'] ?? null);
                    $f['era_start'] ??= $prev['era_start'] ?? null;
                    $f['era_end'] ??= $prev['era_end'] ?? null;
                    $merged[$key] = $f;
                }

                $figureCount += $this->upsertFigures($corpus, $qid, array_values($merged));

                // Earlier builds tagged anyone with an office scoped to the polity as its ruler
                // (honorary posts too: Bismarck as a Dutch ruler). Once the real offices answered,
                // a stored ruler they do not name is hidden, not deleted, so it can come back.
                if ($officeRulers !== []) {
                    $confirmed = array_values(array_unique(array_merge(
                        array_column($rulers, 'qid'), array_column($officeRulers, 'qid'),
                    )));
                    $corpus->table('public.figures')
                        ->where('parent_qid', $qid)
                        ->where('figure_kind', 'ruler')
                        ->whereNotIn('qid', $confirmed)
                        ->update(['is_publishable' => false, 'updated_at' => now()]);
                }

                // The same for people: rows an earlier, weaker query wrote (obscure names, a
                // foreigner, died-before-born) are hidden once the people query has answered.
                // Only on an answer with someone in it: a failed fetch proves nothing.
                if ($peopleAnswered && $people !== []) {
                    $corpus->table('public.figures')
                        ->where('parent_qid', $qid)
                        ->where(fn ($q) => $q->where('figure_kind', '!=', 'ruler')->orWhereNull('figure_kind'))
                        ->whereNotIn('qid', array_column($people, 'qid'))
                        ->update(['is_publishable' => false, 'updated_at' => now()]);
                }
            } catch (\Throwable $e) {
                $this->newLine();
                $this->warn("polity {$qid} failed: {$e->getMessage()}");
            }

            $bar->advance();
        }

        $bar->finish();
        $this->newLine();
        $this->info("upserted {$figureCount} figures across {$polities->count()} polities");

        return self::SUCCESS;
    }

    /**
     * @param  list<array<string,mixed>>  $figures
     */
    private function upsertFigures(Connection $corpus, string $parentQid, array $figures): int
    {
        $n = 0;
        foreach ($figures as $f) {
            $name = $f['name'] ?? null;
            // Require a qid, a Wikipedia article AND a resolved label. When Wikidata throttles
            // label lookups the name falls back to the bare QID — skipping those keeps junk out
            // AND preserves any good row already stored (updateOrInsert simply isn't called).
            if (! ($f['qid'] ?? null) || ! ($f['wikipedia_url'] ?? null) || ! $name || $name === $f['qid']) {
                continue;
            }
            // Years that run backwards are a data error; no years beats wrong years on the card.
            if (($f['era_start'] ?? null) !== null && ($f['era_end'] ?? null) !== null && $f['era_end'] < $f['era_start']) {
                $f['era_start'] = $f['era_end'] = null;
            }
            $corpus->table('public.figures')->updateOrInsert(
                ['qid' => $f['qid'], 'parent_qid' => $parentQid],
                [
                    // role + summary are filled by `timemap:fill-figure-cards`; a rebuild leaves them be.
                    'name' => $f['name'],
                    'figure_kind' => $f['kind'],
                    'wikipedia_url' => $f['wikipedia_url'],
                    'era_start' => $f['era_start'],
                    'era_end' => $f['era_end'],
                    'region_lat' => $f['region_lat'] ?? null,
                    'region_lng' => $f['region_lng'] ?? null,
                    'region_label' => $f['region_label'] ?? null,
                    'sitelinks' => $f['sitelinks'] ?? 0,
                    'image_url' => $f['image_url'] ?? null,
                    'is_publishable' => true,
                    'updated_at' => now(),
                ]
            );
            $n++;
        }

        return $n;
    }

    private function ensureSchema(Connection $corpus): void
    {
        // Polity region + publishable columns (A3).
        foreach ([
            'region_lat numeric',
            'region_lng numeric',
            'region_label text',
            'is_publishable boolean default true',
        ] as $col) {
            $corpus->statement("ALTER TABLE public.polities ADD COLUMN IF NOT EXISTS {$col}");
        }

        // Figures table (A2). Composite PK: a ruler can hold office in several polities.
        $corpus->statement('
            CREATE TABLE IF NOT EXISTS public.figures (
                qid text NOT NULL,
                parent_qid text NOT NULL,
                name text,
                figure_kind text,
                wikipedia_url text,
                summary text,
                era_start integer,
                era_end integer,
                region_lat numeric,
                region_lng numeric,
                region_label text,
                sitelinks integer DEFAULT 0,
                is_publishable boolean DEFAULT true,
                updated_at timestamptz,
                PRIMARY KEY (qid, parent_qid)
            )');

        // Portrait (P18 → Commons FilePath URL). Added after the table existed, so guard it.
        $corpus->statement('ALTER TABLE public.figures ADD COLUMN IF NOT EXISTS image_url text');

        // Places catalog (cities etc. — populated by the corpus place harvest, not this command).
        $corpus->statement('
            CREATE TABLE IF NOT EXISTS public.catalog_places (
                qid text PRIMARY KEY,
                name text NOT NULL,
                summary text,
                lat numeric,
                lng numeric,
                sitelinks integer DEFAULT 0,
                wikipedia_url text,
                is_publishable boolean DEFAULT true,
                created_at timestamptz DEFAULT now()
            )');

        // Events catalog (wars/revolutions/epidemics — populated by `timemap:build-events`).
        \App\Services\Corpus\CorpusCatalogSchema::ensureEventsTable($corpus);

        // topics view: single source for the picker (polities UNION figures UNION places UNION
        // events). Owned by CorpusCatalogSchema so both build commands emit the same shape.
        $corpus->statement(\App\Services\Corpus\CorpusCatalogSchema::topicsViewSql());
    }
}
