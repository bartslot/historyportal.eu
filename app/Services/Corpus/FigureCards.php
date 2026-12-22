<?php

declare(strict_types=1);

namespace App\Services\Corpus;

use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;

/**
 * What the Explorer's People tab says about someone: the office a ruler held in that polity, a
 * one-line description for everyone else (both Wikidata), and the opening of their Wikipedia
 * article. A failed call throws, so the caller can tell "no answer" from "nothing to say".
 */
final class FigureCards
{
    /** The language of every text below. Stored with it (figures.text_lang). */
    public const LANG = 'en';

    /** Wikipedia returns at most 20 intros per call, wbgetentities 50 entities. */
    public const SUMMARY_BATCH = 20;

    public const DESCRIPTION_BATCH = 50;

    /** A first sentence shorter than this ("X was a Dutch statesman.") takes the second one along. */
    private const SHORT_SENTENCE = 100;

    private const SUMMARY_MAX_CHARS = 320;

    /** A bracket that opens later than this does not belong to the name. */
    private const NAME_MAX_BYTES = 90;

    private const MAX_OFFICES = 2;

    /**
     * The offices are the ones WikidataFiguresService::rulersByOffice finds rulers by.
     *
     * @param  list<array{0:string,1:string}>  $pairs  [person QID, polity QID]
     * @return array<string,string> "person|polity" → "Prime Minister of the Netherlands"
     */
    public function offices(array $pairs): array
    {
        $values = implode(' ', array_map(fn ($p) => "(wd:{$p[0]} wd:{$p[1]})", $pairs));
        $lang = self::LANG;
        $rows = $this->client()->asForm()->post('https://query.wikidata.org/sparql', ['format' => 'json', 'query' => <<<SPARQL
            SELECT DISTINCT ?person ?polity ?officeLabel ?woman ?own WHERE {
              VALUES (?person ?polity) { {$values} }
              ?person p:P39/ps:P39 ?office .
              { ?polity wdt:P1906|wdt:P1313 ?office . BIND(1 AS ?own) }
              UNION { ?office wdt:P1001 ?polity ; wdt:P279 ?k . BIND(0 AS ?own)
                      VALUES ?k { wd:Q48352 wd:Q2285706 wd:Q116 wd:Q39018 wd:Q12097 wd:Q14817 wd:Q1097498 wd:Q30461 } }
              OPTIONAL { ?person wdt:P21 ?woman . FILTER(?woman = wd:Q6581072) }
              SERVICE wikibase:label { bd:serviceParam wikibase:language "{$lang}". }
            } ORDER BY DESC(?own) ?officeLabel
            SPARQL])->json('results.bindings') ?? throw new \RuntimeException('Wikidata answered without results');

        $offices = [];
        foreach ($rows as $r) {
            $label = ucfirst($r['officeLabel']['value'] ?? '');
            if ($label === '' || preg_match('/^Q\d+$/', $label)) {
                continue;   // an office without an English name comes back as its bare QID
            }
            if (isset($r['woman'])) {
                // Wikidata names the office after its first holder: Beatrix came back as a king.
                $label = strtr($label, ['King of' => 'Queen of', 'Emperor of' => 'Empress of']);
            }
            $key = basename($r['person']['value']).'|'.basename($r['polity']['value']);
            $offices[$key][$label] = true;
        }

        return array_map(fn ($set) => implode(', ', array_slice(array_keys($set), 0, self::MAX_OFFICES)), $offices);
    }

    /**
     * @param  list<string>  $qids  at most DESCRIPTION_BATCH
     * @return array<string,string> QID → "Dutch painter"
     */
    public function descriptions(array $qids): array
    {
        $entities = $this->client()->get('https://www.wikidata.org/w/api.php', [
            'action' => 'wbgetentities', 'ids' => implode('|', $qids), 'props' => 'descriptions',
            'languages' => self::LANG, 'format' => 'json',
        ])->json('entities') ?? throw new \RuntimeException('Wikidata answered without entities');

        // "Dutch painter (1853-1890)": the card prints the years itself.
        return array_filter(array_map(
            fn ($e) => ucfirst(preg_replace('/\s*\([^()]*\d[^()]*\)$/u', '', $e['descriptions'][self::LANG]['value'] ?? '') ?? ''),
            $entities,
        ));
    }

    /**
     * @param  list<string>  $urls  English Wikipedia articles, at most SUMMARY_BATCH
     * @return array<string,string> URL → the article's first sentence or two
     */
    public function summaries(array $urls): array
    {
        $titles = [];
        foreach ($urls as $url) {
            if (preg_match('~^https?://'.self::LANG.'\.wikipedia\.org/wiki/([^?#]+)~', $url, $m)) {
                $titles[$url] = str_replace('_', ' ', rawurldecode($m[1]));
            }
        }
        if ($titles === []) {
            return [];
        }

        $query = $this->client()->asForm()->post('https://'.self::LANG.'.wikipedia.org/w/api.php', [
            'action' => 'query', 'prop' => 'extracts', 'exintro' => 1, 'explaintext' => 1, 'exlimit' => 'max',
            'redirects' => 1, 'titles' => implode('|', array_unique($titles)), 'format' => 'json', 'formatversion' => 2,
        ])->json('query') ?? throw new \RuntimeException('Wikipedia answered without pages');

        // A moved article comes back under its new title: follow normalized, then redirects.
        $moved = array_column([...($query['normalized'] ?? []), ...($query['redirects'] ?? [])], 'to', 'from');
        $extracts = array_column($query['pages'] ?? [], 'extract', 'title');

        $out = [];
        foreach ($titles as $url => $title) {
            for ($hop = 0; $hop < 3 && isset($moved[$title]); $hop++) {
                $title = $moved[$title];
            }
            $text = self::firstSentences($extracts[$title] ?? '');
            if ($text !== '') {
                $out[$url] = $text;
            }
        }

        return $out;
    }

    /**
     * The Commons thumbnail itself, for a Special:FilePath portrait. FilePath answers with two
     * redirects before the picture comes, and a list of 80 portraits sat as empty circles while
     * they ran (bart, Dec 22). Commons files thumbnails under the md5 of the file name.
     * Anything that is not a plain picture on Commons is left as it is.
     */
    public static function thumbnail(?string $url, int $px): ?string
    {
        if ($url === null || ! preg_match('~commons\.wikimedia\.org/wiki/Special:FilePath/([^?#]+)~', $url, $m)) {
            return $url;
        }
        $name = str_replace(' ', '_', rawurldecode($m[1]));
        $ext = strtolower(pathinfo($name, PATHINFO_EXTENSION));
        if (! in_array($ext, ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'], true)) {
            return $url;   // tif, pdf, djvu: their thumbnails carry a page prefix
        }
        $hash = md5($name);
        $file = rawurlencode($name);

        return "https://upload.wikimedia.org/wikipedia/commons/thumb/{$hash[0]}/{$hash[0]}{$hash[1]}/{$file}/{$px}px-{$file}".($ext === 'svg' ? '.png' : '');
    }

    /** The first sentence, and the second when the first says little. Never cut inside a word. */
    public static function firstSentences(string $text): string
    {
        $text = preg_replace('/\s+/u', ' ', trim($text)) ?? '';
        // The bracket after the name holds pronunciation, birth names and dates. On a small card it
        // pushes the actual sentence out of sight, and the article is one click away.
        if (preg_match('/\s*(\((?:[^()]++|(?1))*\))/u', $text, $m, PREG_OFFSET_CAPTURE)
            && $m[0][1] < self::NAME_MAX_BYTES && preg_match('/[\d\[]/', $m[0][0])) {
            $text = substr_replace($text, '', $m[0][1], strlen($m[0][0]));
        }
        // A sentence ends at a full stop after two lowercase letters, a digit or a bracket and before
        // a capital, so "J. R. Thorbecke", "St. Louis" and "c. 1500" do not end one.
        $sentences = preg_split('/(?<=[\p{Ll}\d]{2}[.!?]|[)"”][.!?]|[.!?]["”])(?<!\bSt\.)(?<!\bDr\.)(?<!\bMr\.)(?<!\bJr\.)(?<!\bSr\.)\s+(?=\p{Lu})/u', $text) ?: [$text];

        $out = array_shift($sentences);
        $next = $sentences[0] ?? '';
        if ($next !== '' && mb_strlen($out) < self::SHORT_SENTENCE && mb_strlen("{$out} {$next}") <= self::SUMMARY_MAX_CHARS) {
            $out .= " {$next}";
        }
        if (mb_strlen($out) <= self::SUMMARY_MAX_CHARS) {
            return $out;
        }

        return rtrim(preg_replace('/\s+\S*$/u', '', mb_substr($out, 0, self::SUMMARY_MAX_CHARS)), ' ,;:(').'…';
    }

    private function client(): PendingRequest
    {
        return Http::withUserAgent('corpus-figure-cards/1.0')
            ->timeout(60)
            ->retry(4, fn (int $attempt) => $attempt * 10_000, fn ($e) => $e instanceof RequestException
                && in_array($e->response->status(), [429, 500, 502, 503, 504], true));
    }
}
