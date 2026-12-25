<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Services\Corpus\CorpusCatalogSchema;
use App\Services\Corpus\FigureCards;
use Illuminate\Console\Command;
use Illuminate\Database\Connection;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Sleep;

/**
 * Gives everyone on the Explorer's People tab a role and a sentence or two from Wikipedia.
 *
 * Networked. Only fills what is empty, most famous first, so it can be stopped and run again.
 * Run it AFTER timemap:build-topics: both ask the same Wikidata query service.
 */
class FillFigureCards extends Command
{
    private const OFFICE_BATCH = 50;

    protected $signature = 'timemap:fill-figure-cards
        {--parent= : Comma-separated polity QIDs (figures.parent_qid) to fill, instead of all}
        {--pause=1000 : Milliseconds to wait between calls}';

    protected $description = 'Fill the role and Wikipedia summary of the Explorer\'s rulers and people';

    private int $failed = 0;

    /** @var array<string,true> QIDs of rulers whose office call failed */
    private array $officeUnknown = [];

    public function handle(FigureCards $cards): int
    {
        $corpus = DB::connection('pgsql_corpus');
        CorpusCatalogSchema::ensureFigureCardColumns($corpus);

        $this->fillOffices($corpus, $cards);
        $this->fillDescriptions($corpus, $cards);
        $this->fillSummaries($corpus, $cards);

        if ($this->failed > 0) {
            $this->warn("{$this->failed} calls failed; run again to fill what they missed");

            return self::FAILURE;
        }

        return self::SUCCESS;
    }

    private function fillOffices(Connection $corpus, FigureCards $cards): void
    {
        // A mistagged tile QID is looked up under its corrected Wikidata item, as the build does.
        $source = $corpus->table('public.polities')->where('osm_id', 'like', 'Q%')
            ->where('wikidata_id', 'like', 'Q%')->pluck('wikidata_id', 'osm_id');
        $rulers = $this->missing($corpus, 'role')->where('figure_kind', 'ruler')->get(['qid', 'parent_qid']);

        $this->inBatches('offices', $rulers, self::OFFICE_BATCH, function (Collection $batch) use ($corpus, $cards, $source): int {
            $offices = $cards->offices($batch->map(fn ($f) => [$f->qid, $source[$f->parent_qid] ?? $f->parent_qid])->values()->all());
            $n = 0;
            foreach ($batch as $f) {
                $role = $offices[$f->qid.'|'.($source[$f->parent_qid] ?? $f->parent_qid)] ?? null;
                $n += $role === null ? 0 : $corpus->table('public.figures')
                    ->where('qid', $f->qid)->where('parent_qid', $f->parent_qid)
                    ->update(['role' => $role, 'text_lang' => FigureCards::LANG]);
            }

            return $n;
        });
    }

    private function fillDescriptions(Connection $corpus, FigureCards $cards): void
    {
        // A ruler whose office call failed stays empty for the next run: a description here
        // ("Dutch politician") would stop it from ever getting the office.
        $qids = $this->missing($corpus, 'role')->pluck('qid')->unique()
            ->reject(fn ($qid) => isset($this->officeUnknown[$qid]))->values();
        $this->inBatches('descriptions', $qids, FigureCards::DESCRIPTION_BATCH, function (Collection $batch) use ($corpus, $cards): int {
            $n = 0;
            foreach ($cards->descriptions($batch->values()->all()) as $qid => $role) {
                $n += $corpus->table('public.figures')->where('qid', $qid)->whereNull('role')
                    ->update(['role' => $role, 'text_lang' => FigureCards::LANG]);
            }

            return $n;
        });
    }

    private function fillSummaries(Connection $corpus, FigureCards $cards): void
    {
        $urls = $this->missing($corpus, 'summary')->whereNotNull('wikipedia_url')->pluck('wikipedia_url')->unique()->values();
        $this->inBatches('summaries', $urls, FigureCards::SUMMARY_BATCH, function (Collection $batch) use ($corpus, $cards): int {
            $n = 0;
            foreach ($cards->summaries($batch->values()->all()) as $url => $summary) {
                $n += $corpus->table('public.figures')->where('wikipedia_url', $url)->whereNull('summary')
                    ->update(['summary' => $summary, 'text_lang' => FigureCards::LANG]);
            }

            return $n;
        });
    }

    /** Visible figures whose $column is still empty, most famous first. */
    private function missing(Connection $corpus, string $column): \Illuminate\Database\Query\Builder
    {
        $parents = array_filter(array_map('trim', explode(',', (string) $this->option('parent'))));

        return $corpus->table('public.figures')
            ->whereNull($column)
            ->where('qid', 'like', 'Q%')
            ->where(fn ($q) => $q->where('is_publishable', true)->orWhereNull('is_publishable'))
            ->when($parents !== [], fn ($q) => $q->whereIn('parent_qid', $parents))
            ->orderByDesc('sitelinks');
    }

    /** One failed call costs its own batch, not the run. */
    private function inBatches(string $what, Collection $items, int $size, callable $fill): void
    {
        $filled = 0;
        $batches = $items->chunk($size);
        foreach ($batches as $i => $batch) {
            try {
                $filled += $fill($batch);
            } catch (\Throwable $e) {
                $this->failed++;
                if ($what === 'offices') {
                    $this->officeUnknown += array_fill_keys($batch->pluck('qid')->all(), true);
                }
                $this->warn("{$what}, batch ".($i + 1).': '.mb_substr($e->getMessage(), 0, 200));
            }
            if (($i + 1) % 25 === 0) {
                $this->line("{$what}: batch ".($i + 1)." of {$batches->count()}, {$filled} filled");
            }
            Sleep::for((int) $this->option('pause'))->milliseconds();
        }
        $this->info("{$what}: {$filled} rows filled, {$items->count()} looked up");
    }
}
