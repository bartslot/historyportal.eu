<?php

declare(strict_types=1);

namespace App\Support;

use Illuminate\Support\Str;

/**
 * What an article page reads out of a WordPress body: anchors on its headings, a contents list, and
 * the questions under its own FAQ heading. Regex, not a DOM parser: the body is our own WordPress
 * output, and these are the only three shapes we look for.
 */
final class ArticleHtml
{
    /** An H2 that opens an FAQ section, in the languages we write in. */
    private const FAQ_HEADING = '/^(veelgestelde vragen|frequently asked questions|faq)\b/iu';

    /** An id attribute, quoted or not, and not data-id. */
    private const ID_ATTRIBUTE = '/(?<![\w-])id\s*=\s*["\']?([^"\'\s>]+)/i';

    /** Ids the article page itself uses around the body. */
    private const PAGE_IDS = ['article-contents'];

    /** Gives every H2 and H3 an id (keeping one WordPress already set), so a section can be linked. */
    public static function anchorHeadings(string $html): string
    {
        // Every id already in the body is taken, wherever it sits, so a generated one never repeats it.
        preg_match_all(self::ID_ATTRIBUTE, $html, $taken);
        $used = [...self::PAGE_IDS, ...$taken[1]];

        // A PCRE limit on a huge body returns null: keep the body unanchored rather than empty.
        return preg_replace_callback('#<(h[23])\b([^>]*)>(.*?)</\1>#is', function (array $m) use (&$used) {
            if (preg_match(self::ID_ATTRIBUTE, $m[2])) {
                return $m[0];
            }

            $base = Str::slug(self::plain($m[3]));
            if ($base === '') {
                return $m[0];
            }

            $id = $base;
            for ($n = 2; in_array($id, $used, true); $n++) {
                $id = "{$base}-{$n}";
            }
            $used[] = $id;

            return "<{$m[1]} id=\"{$id}\"{$m[2]}>{$m[3]}</{$m[1]}>";
        }, $html) ?? $html;
    }

    /**
     * The H2s of an anchored body, in order.
     *
     * @return list<array{id: string, text: string}>
     */
    public static function contents(string $html): array
    {
        preg_match_all('#<h2\b([^>]*)>(.*?)</h2>#is', $html, $matches, PREG_SET_ORDER);

        $sections = [];
        foreach ($matches as $m) {
            if (preg_match(self::ID_ATTRIBUTE, $m[1], $id)) {
                $sections[] = ['id' => $id[1], 'text' => self::plain($m[2])];
            }
        }

        return $sections;
    }

    /**
     * Question and answer pairs under the article's FAQ heading: each H3 and the paragraph after it,
     * up to the next H2. Word for word what the page shows, so the structured data never says more.
     *
     * @return list<array{question: string, answer: string}>
     */
    public static function faq(string $html): array
    {
        $sections = preg_split('#(?=<h2\b)#i', $html) ?: [];

        foreach ($sections as $section) {
            if (! preg_match('#^<h2\b[^>]*>(.*?)</h2>#is', $section, $heading)
                || ! preg_match(self::FAQ_HEADING, self::plain($heading[1]))) {
                continue;
            }

            preg_match_all('#<h3\b[^>]*>(.*?)</h3>\s*<p\b[^>]*>(.*?)</p>#is', $section, $pairs, PREG_SET_ORDER);

            return array_values(array_filter(array_map(fn (array $m) => [
                'question' => self::plain($m[1]),
                'answer' => self::plain($m[2]),
            ], $pairs), fn (array $pair) => $pair['question'] !== '' && $pair['answer'] !== ''));
        }

        return [];
    }

    public static function plain(string $html): string
    {
        return trim(html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
    }
}
