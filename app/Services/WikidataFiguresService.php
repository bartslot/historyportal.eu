<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;

/**
 * Fetches notable figures (rulers + people) and region coordinates for a Cliopatria polity,
 * keyed by its Wikidata QID. Mirrors how oldmapsonline.org TimeMap drives its Rulers/People
 * layers: rulers come from the polity's head-of-state (P35) / head-of-government (P6) statements
 * with reign qualifiers (P580/P582); people come from a reverse citizenship query (P27),
 * ranked by Wikipedia sitelinks.
 */
class WikidataFiguresService
{
    // Wikimedia blocks requests without a descriptive User-Agent (HTTP 403). See their UA policy.
    private const USER_AGENT = 'HistoryPortal/1.0 (https://historyportal.eu; bartslot@gmail.com) educational';

    private const SPARQL_ENDPOINT = 'https://query.wikidata.org/sparql';

    private function client(int $timeout = 60): PendingRequest
    {
        return Http::withHeaders(['User-Agent' => self::USER_AGENT])->timeout($timeout);
    }

    /**
     * Fetch the polity entity once and derive region + rulers from its claims.
     *
     * @return array{
     *   region: array{lat: ?float, lng: ?float, label: ?string},
     *   rulers: list<array{qid:string,name:string,kind:string,era_start:?int,era_end:?int,
     *                       wikipedia_url:?string,summary:?string,sitelinks:int,
     *                       region_lat:?float,region_lng:?float,region_label:?string}>
     * }
     */
    public function polityFigures(string $polityQid): array
    {
        $entity = $this->client()
            ->get("https://www.wikidata.org/wiki/Special:EntityData/{$polityQid}.json")
            ->json("entities.{$polityQid}", []);

        if ($entity === []) {
            return ['region' => ['lat' => null, 'lng' => null, 'label' => null], 'rulers' => []];
        }

        $claims = $entity['claims'] ?? [];

        return [
            'region' => $this->regionFromClaims($claims),
            'rulers' => $this->rulersFromClaims($claims),
        ];
    }

    /**
     * Notable people of a polity: reverse citizenship (P27) query, ranked by sitelinks.
     *
     * Two traps from the Dec 21 run on the Netherlands. Sorting EVERY citizen by sitelinks made
     * WDQS give up and hand back a partial, unsorted answer with no error (its "best" had 12
     * Wikipedias), so the sitelinks floor is filtered before the sort. And famous Dutch people
     * are citizens of the Kingdom of the Netherlands (Q29999), not of the constituent country
     * Q55 that the map uses, so citizens of the whole the polity is a listed part of count too.
     *
     * @return list<array{qid:string,name:string,kind:string,era_start:?int,era_end:?int,
     *                     wikipedia_url:?string,summary:?string,sitelinks:int,
     *                     region_lat:?float,region_lng:?float,region_label:?string}>
     */
    public function peopleFor(string $polityQid, int $limit = 8, int $minSitelinks = self::CENTURY_MIN_SITELINKS): array
    {
        $sparql = <<<SPARQL
        SELECT ?person ?personLabel ?birth ?death ?article ?sitelinks ?image WHERE {
          { ?person wdt:P27 wd:{$polityQid} . }
          UNION { wd:{$polityQid} wdt:P361 ?whole . ?whole wdt:P527|wdt:P150 wd:{$polityQid} . ?person wdt:P27 ?whole . }
          ?person wikibase:sitelinks ?sitelinks .
          FILTER(?sitelinks >= {$minSitelinks})
          ?person wdt:P31 wd:Q5 .
          OPTIONAL { ?person wdt:P569 ?birth. }
          OPTIONAL { ?person wdt:P570 ?death. }
          OPTIONAL { ?person wdt:P18 ?image. }
          OPTIONAL { ?article schema:about ?person ; schema:isPartOf <https://en.wikipedia.org/> . }
          SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
        } ORDER BY DESC(?sitelinks) LIMIT {$limit}
        SPARQL;

        // A big country (the US) takes about 35 s even with the floor.
        return $this->mapPeopleRows($this->runPeopleQuery($sparql, 60), 'person');
    }

    /**
     * Historical + modern rulers: people who held a position (P39) whose jurisdiction (P1001)
     * is this polity — the canonical way Wikidata models emperors, sultans, kings and presidents.
     * Catches the rulers that rulersFromClaims misses (ancient monarchs aren't claimed by the
     * polity entity), and carries a P18 portrait. Misses only where the position's jurisdiction
     * is a sibling entity (e.g. Roman emperor's office is scoped to "Ancient Rome", not the
     * catalog's "Roman Empire" QID) — those keep the citizenship + free-text fallback.
     *
     * @return list<array<string,mixed>>
     */
    public function rulersByPosition(string $polityQid, int $limit = 12): array
    {
        $sparql = <<<SPARQL
        SELECT DISTINCT ?person ?personLabel ?birth ?death ?article ?sitelinks ?image WHERE {
          ?person p:P39/ps:P39 ?position .
          ?position wdt:P1001 wd:{$polityQid} .
          ?person wikibase:sitelinks ?sitelinks .
          OPTIONAL { ?person wdt:P569 ?birth. }
          OPTIONAL { ?person wdt:P570 ?death. }
          OPTIONAL { ?person wdt:P18 ?image. }
          OPTIONAL { ?article schema:about ?person ; schema:isPartOf <https://en.wikipedia.org/> . }
          SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
        } ORDER BY DESC(?sitelinks) LIMIT {$limit}
        SPARQL;

        return $this->mapPeopleRows($this->runPeopleQuery($sparql), 'ruler');
    }

    /**
     * Notable people spread over the centuries, not only today's famous. The plain sitelinks
     * ranking fills a modern country with living politicians and footballers, so the Explorer
     * had nobody to show at 1813. This scans the `$scan` most famous citizens (one query, the
     * same cost as peopleFor) and keeps the `$top` most famous plus the `$perCentury` most famous
     * born in each century.
     *
     * @return list<array<string,mixed>>
     */
    public function peopleAcrossCenturies(string $polityQid, int $top = 30, int $perCentury = 5, int $scan = 500): array
    {
        return self::spreadOverCenturies($this->peopleFor($polityQid, $scan), $top, $perCentury);
    }

    /** A century's pick must still be someone: below this many Wikipedias it was an obscure name. */
    public const CENTURY_MIN_SITELINKS = 20;

    /**
     * @param  list<array<string,mixed>>  $people  sorted most famous first
     * @return list<array<string,mixed>>
     */
    public static function spreadOverCenturies(array $people, int $top, int $perCentury): array
    {
        $keep = [];
        $perBucket = [];
        $rank = 0;
        foreach ($people as $p) {
            // The floor holds for the top slots too: if Wikidata ever sends an unsorted answer,
            // an obscure name must still not reach the card.
            if (($p['sitelinks'] ?? 0) < self::CENTURY_MIN_SITELINKS) {
                continue;
            }
            $year = $p['era_start'] ?? $p['era_end'] ?? null;
            $bucket = $year === null ? 'none' : (string) intdiv((int) $year - ($year < 0 ? 99 : 0), 100);
            $perBucket[$bucket] = ($perBucket[$bucket] ?? 0) + 1;
            if ($rank++ < $top || ($bucket !== 'none' && $perBucket[$bucket] <= $perCentury)) {
                $keep[] = $p;
            }
        }

        return $keep;
    }

    /**
     * Everyone who held the polity's top offices, each with the years they held it.
     *
     * The offices are the polity's own "office held by head of state / government" (P1906 / P1313:
     * King of the Netherlands, Prime Minister of the Netherlands) plus any office scoped to it
     * (P1001) that is a direct subclass of head of state, head of government, monarch, emperor,
     * king, president, ruler or prime minister. The years are the term qualifiers (P580/P582) on
     * the P39 statement; a holder with no term dates falls back to birth and death. Humans only
     * (P31 Q5), so fictional prime ministers from TV series stay out. Before this, the corpus held
     * only rulers named directly on the polity item, which for the Netherlands meant four people
     * and no William I.
     *
     * @return list<array<string,mixed>>
     */
    public function rulersByOffice(string $polityQid, int $limit = 400): array
    {
        $sparql = <<<SPARQL
        SELECT ?person ?personLabel (MIN(?start) AS ?from) (MAX(?end) AS ?to)
               (MAX(IF(BOUND(?start) && !BOUND(?end), 1, 0)) AS ?open) (SAMPLE(?birth) AS ?born)
               (SAMPLE(?death) AS ?died) (SAMPLE(?article) AS ?wiki) (SAMPLE(?sl) AS ?sitelinks) (SAMPLE(?img) AS ?image) WHERE {
          { VALUES ?prop { wdt:P1906 wdt:P1313 } wd:{$polityQid} ?prop ?office . }
          UNION { ?office wdt:P1001 wd:{$polityQid} ; wdt:P279 ?k .
                  VALUES ?k { wd:Q48352 wd:Q2285706 wd:Q116 wd:Q39018 wd:Q12097 wd:Q14817 wd:Q1097498 wd:Q30461 } }
          ?person p:P39 ?st . ?st ps:P39 ?office .
          ?person wdt:P31 wd:Q5 ; wikibase:sitelinks ?sl .
          OPTIONAL { ?st pqv:P580 [ wikibase:timeValue ?start ; wikibase:timePrecision ?sp ] . FILTER(?sp >= 9) }
          OPTIONAL { ?st pqv:P582 [ wikibase:timeValue ?end ; wikibase:timePrecision ?ep ] . FILTER(?ep >= 9) }
          OPTIONAL { ?person p:P569/psv:P569 [ wikibase:timeValue ?birth ; wikibase:timePrecision ?bp ] . FILTER(?bp >= 9) }
          OPTIONAL { ?person p:P570/psv:P570 [ wikibase:timeValue ?death ; wikibase:timePrecision ?dp ] . FILTER(?dp >= 9) }
          OPTIONAL { ?person wdt:P18 ?img . }
          OPTIONAL { ?article schema:about ?person ; schema:isPartOf <https://en.wikipedia.org/> . }
          SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
        } GROUP BY ?person ?personLabel ORDER BY ?from LIMIT {$limit}
        SPARQL;

        $out = [];
        // Dates only at year precision or finer (9+): a century-precision "4th century" reads as
        // a round 300 and gave Roman usurpers reigns that end before they begin. 60 s: the
        // Kingdom of France took longer than 25.
        foreach ($this->runPeopleQuery($sparql, 60) as $r) {
            $qid = $this->qidFromUri($r['person']['value'] ?? '');
            if (! $qid) {
                continue;
            }
            $year = fn (string $key) => isset($r[$key]['value']) ? $this->yearFromIso($r[$key]['value']) : null;
            $from = $year('from');
            // A term still running (start, no end) keeps the holder open-ended: MAX(end) alone
            // closed Trump at 2021 although his second term began in 2025.
            // Only for the living: a dead holder's start-only statement is missing data, not a term.
            $to = ($r['open']['value'] ?? '0') === '1' && $year('died') === null ? null : $year('to');
            if ($from === null && $to === null) {
                // No term dates at all is how minor offices look (a German Landesbevollmächtigter
                // counted as a head of government): only someone known keeps a place, on their
                // birth and death years.
                if ((int) ($r['sitelinks']['value'] ?? 0) < self::CENTURY_MIN_SITELINKS) {
                    continue;
                }
                $from = $year('born');
                $to = $year('died');
            }
            if ($from !== null && $to !== null && $to < $from) {
                continue;   // ends before it begins: a data error, not a reign
            }
            $image = $r['image']['value'] ?? null;
            $out[] = [
                'qid' => $qid,
                'name' => $r['personLabel']['value'] ?? $qid,
                'kind' => 'ruler',
                'era_start' => $from,
                'era_end' => $to,
                'wikipedia_url' => $r['wiki']['value'] ?? null,
                'summary' => null,
                'sitelinks' => (int) ($r['sitelinks']['value'] ?? 0),
                'image_url' => $image ? str_replace('http://', 'https://', $image) : null,
                'region_lat' => null,
                'region_lng' => null,
                'region_label' => null,
            ];
        }

        return $out;
    }

    /** Run a people/ruler SPARQL with a short timeout (these scans time out on big polities). */
    private function runPeopleQuery(string $sparql, int $timeout = 25): array
    {
        // Shorter timeout than the default: these sitelinks-sorted scans time out for
        // high-population polities. Fail fast so the caller keeps what it already has.
        // Retried only when the service says slow down (429) or hiccups (5xx): a full build sends
        // thousands of these. A failure THROWS rather than reading as "nobody": the build hides
        // stored people a run no longer returns, so a silent empty answer would hide them all.
        $bindings = $this->client($timeout)
            ->retry(3, 5000, fn ($e) => $e instanceof \Illuminate\Http\Client\RequestException
                && in_array($e->response->status(), [429, 500, 502, 503, 504], true))
            ->get(self::SPARQL_ENDPOINT, ['query' => $sparql, 'format' => 'json'])
            ->json('results.bindings');
        if (! is_array($bindings)) {
            throw new \RuntimeException('Wikidata query answered without results (cut off?)');
        }

        return $bindings;
    }

    /**
     * Map raw SPARQL person rows to figure arrays. P18 comes back as a Commons FilePath URL.
     *
     * @return list<array<string,mixed>>
     */
    private function mapPeopleRows(array $rows, string $kind): array
    {
        $out = [];
        foreach ($rows as $r) {
            $qid = $this->qidFromUri($r['person']['value'] ?? '');
            if (! $qid) {
                continue;
            }
            $born = isset($r['birth']) ? $this->yearFromIso($r['birth']['value']) : null;
            $died = isset($r['death']) ? $this->yearFromIso($r['death']['value']) : null;
            if ($born !== null && $died !== null && $died < $born) {
                continue;   // a data error on Wikidata (died before born): not worth a card
            }
            $image = $r['image']['value'] ?? null;
            $out[] = [
                'qid' => $qid,
                'name' => $r['personLabel']['value'] ?? $qid,
                'kind' => $kind,
                'era_start' => isset($r['birth']) ? $this->yearFromIso($r['birth']['value']) : null,
                'era_end' => isset($r['death']) ? $this->yearFromIso($r['death']['value']) : null,
                'wikipedia_url' => $r['article']['value'] ?? null,
                'summary' => null,
                'sitelinks' => (int) ($r['sitelinks']['value'] ?? 0),
                'image_url' => $image ? str_replace('http://', 'https://', $image) : null,
                'region_lat' => null,
                'region_lng' => null,
                'region_label' => null,
            ];
        }

        return $out;
    }

    /**
     * Hydrate names, sitelinks and birth/death years for a batch of figure QIDs.
     * Used after collecting ruler QIDs from claims (people already carry sitelinks from SPARQL).
     *
     * One small SPARQL query per 50 QIDs. It used wbgetentities with every claim of every
     * entity: for 50 US presidents that was megabytes that crawled in for nine minutes and then
     * timed out, which cost the United States all its figures (Dec 21).
     *
     * @param  string[]  $qids
     * @return array<string,array{name:?string,wikipedia_url:?string,summary:?string,
     *                             sitelinks:int,birth:?int,death:?int}>
     */
    public function hydrate(array $qids): array
    {
        $qids = array_values(array_unique(array_filter($qids, fn ($q) => is_string($q) && preg_match('/^Q\d+$/', $q))));
        if ($qids === []) {
            return [];
        }

        $out = [];
        foreach (array_chunk($qids, 50) as $chunk) {
            $values = implode(' ', array_map(fn ($q) => "wd:{$q}", $chunk));
            $sparql = <<<SPARQL
            SELECT ?person ?personLabel (SAMPLE(?article) AS ?wiki) (SAMPLE(?sl) AS ?sitelinks)
                   (SAMPLE(?birth) AS ?born) (SAMPLE(?death) AS ?died) WHERE {
              VALUES ?person { {$values} }
              ?person wikibase:sitelinks ?sl .
              OPTIONAL { ?person p:P569/psv:P569 [ wikibase:timeValue ?birth ; wikibase:timePrecision ?bp ] . FILTER(?bp >= 9) }
              OPTIONAL { ?person p:P570/psv:P570 [ wikibase:timeValue ?death ; wikibase:timePrecision ?dp ] . FILTER(?dp >= 9) }
              OPTIONAL { ?article schema:about ?person ; schema:isPartOf <https://en.wikipedia.org/> . }
              SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
            } GROUP BY ?person ?personLabel
            SPARQL;

            foreach ($this->runPeopleQuery($sparql, 30) as $r) {
                $qid = $this->qidFromUri($r['person']['value'] ?? '');
                if (! $qid) {
                    continue;
                }
                $label = $r['personLabel']['value'] ?? null;
                $out[$qid] = [
                    'name' => $label !== $qid ? $label : null,
                    'wikipedia_url' => $r['wiki']['value'] ?? null,
                    'summary' => null,
                    'sitelinks' => (int) ($r['sitelinks']['value'] ?? 0),
                    'birth' => isset($r['born']['value']) ? $this->yearFromIso($r['born']['value']) : null,
                    'death' => isset($r['died']['value']) ? $this->yearFromIso($r['died']['value']) : null,
                ];
            }
        }

        return $out;
    }

    // ── Claim parsing ─────────────────────────────────────────────────────────

    /** @return array{lat: ?float, lng: ?float, label: ?string} */
    private function regionFromClaims(array $claims): array
    {
        // 1. Coordinate location (P625) directly on the polity.
        $coord = $claims['P625'][0]['mainsnak']['datavalue']['value'] ?? null;
        $lat = $coord['latitude'] ?? null;
        $lng = $coord['longitude'] ?? null;

        // 2. Country (P17) → modern-day label (resolved by caller via labelsFor if desired).
        $countryQid = $claims['P17'][0]['mainsnak']['datavalue']['value']['id'] ?? null;

        return [
            'lat' => $lat !== null ? (float) $lat : null,
            'lng' => $lng !== null ? (float) $lng : null,
            'label' => $countryQid,  // caller resolves QID → label
        ];
    }

    /**
     * Extract ruler statements (P35 head of state + P6 head of government) with reign qualifiers.
     *
     * @return list<array<string,mixed>>
     */
    private function rulersFromClaims(array $claims): array
    {
        $out = [];
        foreach (['P35', 'P6'] as $prop) {
            foreach ($claims[$prop] ?? [] as $stmt) {
                $qid = $stmt['mainsnak']['datavalue']['value']['id'] ?? null;
                if (! $qid) {
                    continue;
                }
                $quals = $stmt['qualifiers'] ?? [];
                $out[] = [
                    'qid' => $qid,
                    'name' => $qid,            // hydrated later
                    'kind' => 'ruler',
                    'era_start' => $this->yearFromQualifier($quals, 'P580'),
                    'era_end' => $this->yearFromQualifier($quals, 'P582'),
                    'wikipedia_url' => null,
                    'summary' => null,
                    'sitelinks' => 0,
                    'region_lat' => null,
                    'region_lng' => null,
                    'region_label' => null,
                ];
            }
        }

        return $out;
    }

    private function yearFromQualifier(array $quals, string $prop): ?int
    {
        $time = $quals[$prop][0]['datavalue']['value']['time'] ?? null;

        return $time ? $this->yearFromWikidataTime($time) : null;
    }

    /** Wikidata time literal "+0044-00-00T00:00:00Z" / "-0509-..." → signed year int. */
    private function yearFromWikidataTime(string $time): ?int
    {
        if (! preg_match('/^([+-])(\d+)-/', $time, $m)) {
            return null;
        }

        return (int) ($m[1] === '-' ? -1 : 1) * (int) $m[2];
    }

    /** SPARQL returns dateTime "1769-08-15T00:00:00Z" or "-0044-..." → signed year int. */
    private function yearFromIso(string $iso): ?int
    {
        if (! preg_match('/^(-?)(\d{1,})-/', $iso, $m)) {
            return null;
        }

        // The query service writes BC years astronomically (year 0 = 1 BC): 27 BC comes back as
        // -0026. Stored years use the historians' count, -27, like the claims JSON does.
        return $m[1] === '-' ? -(int) $m[2] - 1 : (int) $m[2];
    }

    private function qidFromUri(string $uri): ?string
    {
        return preg_match('#/(Q\d+)$#', $uri, $m) ? $m[1] : null;
    }
}
