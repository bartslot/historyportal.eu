<?php

declare(strict_types=1);

namespace App\Services\Support;

/**
 * ElevenLabs audio tags in a narration script: `[softly]`, `[slowly]`, `[pause]`, `[with awe]`.
 *
 * Eleven v3 and v4 read a bracketed word or two as a direction for HOW to say what follows, not as
 * words to say (bart 2026-12-19: "a Tag based Script view so we can use tags like [softly]"). The
 * tags live on the scene's `voice_script`; `script_segment` stays the plain words, because some
 * forty other readers (subtitles, quizzes, the student app, translations, PDFs) take the script as
 * text and must never show "[softly]" to a class.
 *
 * The two are kept together per PARAGRAPH: a paragraph whose words still match its tagged version
 * keeps its tags, one whose words were changed anywhere (a rewrite, a cut, an edit in the plain
 * view) falls back to the plain words. So a tag can never be read over words it was not put on.
 */
final class VoiceTags
{
    /**
     * One tag: square brackets around up to 60 characters on one line with at least one letter in
     * them, and not a markdown link (`[text](url)`). "[1]" is a footnote, not a direction.
     */
    private const BODY = '\[(?=[^\]\n]*\p{L})[^\[\]\n]{1,60}\](?!\()';

    public const PATTERN = '/'.self::BODY.'/u';

    /** Punctuation a removed tag must not leave a space in front of. */
    private const CLOSING = ',.;:!?…)»”’';

    public static function has(?string $text): bool
    {
        return $text !== null && preg_match(self::PATTERN, $text) === 1;
    }

    /** @return list<string> the tags in order, without brackets */
    public static function all(?string $text): array
    {
        if ($text === null || preg_match_all(self::PATTERN, $text, $m) === 0) {
            return [];
        }

        return array_map(static fn (string $t): string => trim(mb_substr($t, 1, -1)), $m[0]);
    }

    /**
     * The words without the tags, spaced as if the tags had never been typed: "Then [softly] he
     * left [pause]." becomes "Then he left." Line breaks and paragraph breaks are kept.
     */
    public static function strip(string $text): string
    {
        if (! self::has($text)) {
            return $text;
        }

        // Each tag, with the spaces around it, becomes one "maybe a space" mark; a run of marks is one.
        $marked = preg_replace('/[ \t\x{00A0}]*'.self::BODY.'[ \t\x{00A0}]*/u', "\x01", $text) ?? $text;
        $marked = preg_replace('/\x01+/', "\x01", $marked) ?? $marked;

        // No space at the start or end of a line, nor in front of closing punctuation.
        $marked = preg_replace('/(^|\n)\x01|\x01(?=\n|$)/u', '$1', $marked) ?? $marked;
        $marked = preg_replace('/\x01(?=['.preg_quote(self::CLOSING, '/').'])/u', '', $marked) ?? $marked;

        return str_replace("\x01", ' ', $marked);
    }

    /**
     * The script to read aloud: the tagged version of every paragraph whose words still match the
     * plain script, the plain words for the rest. Returns `$plain` itself, byte for byte, when no
     * tag survives, so an untagged scene's recording keeps matching its words.
     */
    public static function merge(?string $tagged, string $plain): string
    {
        if ($tagged === null || ! self::has($tagged)) {
            return $plain;
        }

        $taggedParas = self::paragraphs($tagged);
        $keys = array_map(static fn (string $p): string => self::key(self::strip($p)), $taggedParas);
        $j = 0;
        $out = [];
        $used = false;
        foreach (self::paragraphs($plain) as $para) {
            $found = null;
            for ($k = $j, $n = count($taggedParas); $k < $n; $k++) {
                if ($keys[$k] === self::key($para)) {
                    $found = $k;
                    break;
                }
            }
            if ($found !== null && self::has($taggedParas[$found])) {
                $out[] = $taggedParas[$found];
                $j = $found + 1;
                $used = true;
            } else {
                $out[] = $para;
                if ($found !== null) {
                    $j = $found + 1;
                }
            }
        }

        return $used ? implode("\n\n", $out) : $plain;
    }

    /**
     * Put the tags a model added back onto the teacher's own words. The model is told to change no
     * word, and mostly it does not, but it may tidy a space or a comma; those changes are not ours to
     * make. The tags are kept by WORD position: a tag that came before the 7th word goes before the
     * 7th word of the original. Null when the words themselves differ, so nothing is half-applied.
     */
    public static function transplant(string $original, string $tagged): ?string
    {
        $original = self::strip($original);
        $originalWords = self::words($original);
        if (self::words(self::strip($tagged)) !== $originalWords) {
            return null;
        }

        // Which word each tag sits in front of (count of words before it), per paragraph so a tag
        // that closes a paragraph is not moved to the start of the next one.
        $origParas = self::paragraphs($original);
        $tagParas = self::paragraphs($tagged);
        if (count($origParas) !== count($tagParas)) {
            // Paragraphs merged or split: still the same words, so place the tags in one run.
            $origParas = [implode(' ', $origParas)];
            $tagParas = [implode(' ', $tagParas)];
            $joined = true;
        }

        $out = [];
        foreach ($origParas as $i => $para) {
            $out[] = self::placeTags($para, $tagParas[$i]);
        }

        return isset($joined) ? implode(' ', $out) : implode("\n\n", $out);
    }

    /** Lift the tags of `$tagged` onto the identical words of `$plain`. */
    private static function placeTags(string $plain, string $tagged): string
    {
        // tags keyed by the number of words that came before them in the tagged text
        $before = [];
        $count = 0;
        foreach (preg_split('/('.self::BODY.')/u', $tagged, -1, PREG_SPLIT_DELIM_CAPTURE) ?: [] as $piece) {
            if (preg_match('/^'.self::BODY.'$/u', $piece) === 1) {
                $before[$count][] = $piece;

                continue;
            }
            $count += count(self::words($piece));
        }

        // Walk the plain text word by word and drop each tag in front of its word.
        $result = '';
        $word = 0;
        $offset = 0;
        preg_match_all('/[\p{L}\p{N}][\p{L}\p{N}\p{M}\'’-]*/u', $plain, $m, PREG_OFFSET_CAPTURE);
        foreach ($m[0] as [$w, $pos]) {
            $result .= substr($plain, $offset, $pos - $offset);
            $offset = $pos;
            if (isset($before[$word])) {
                // In front of the word, after any opening quote: "[softly] Then"
                $result .= implode(' ', $before[$word]).' ';
                unset($before[$word]);
            }
            $word++;
        }
        $tail = substr($plain, $offset);
        if ($before !== []) {
            // Tags after the last word: after its punctuation, "...left. [pause]"
            $tail = rtrim($tail).' '.implode(' ', array_merge(...array_values($before)));
        }

        return $result.$tail;
    }

    /** @return list<string> */
    private static function paragraphs(string $text): array
    {
        $text = str_replace(["\r\n", "\r"], "\n", trim($text));

        return array_values(array_filter(
            array_map('trim', preg_split('/\n\s*\n/', $text) ?: [$text]),
            static fn (string $p): bool => $p !== '',
        ));
    }

    /** @return list<string> lower-cased words, punctuation and spacing ignored */
    private static function words(string $text): array
    {
        preg_match_all('/[\p{L}\p{N}][\p{L}\p{N}\p{M}\'’-]*/u', mb_strtolower($text), $m);

        return $m[0];
    }

    private static function key(string $text): string
    {
        return trim(preg_replace('/\s+/u', ' ', $text) ?? $text);
    }
}
