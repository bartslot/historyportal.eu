<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Services\Support\NarrationTiming;
use App\Services\Support\VoiceTags;
use PHPUnit\Framework\TestCase;

/**
 * ElevenLabs audio tags ([softly], [pause]) live beside the plain words, never in them: the subtitles,
 * the student app and every other reader of script_segment must not show "[softly]" to a class.
 */
class VoiceTagsTest extends TestCase
{
    public function test_strip_removes_tags_and_the_space_they_leave(): void
    {
        $this->assertSame('Then he left.', VoiceTags::strip('[softly] Then he left [pause].'));
        $this->assertSame('Then he left. Rome burned.', VoiceTags::strip('Then he left. [long pause] [gravely] Rome burned.'));
        $this->assertSame("One.\n\nTwo, three.", VoiceTags::strip("[warmly] One.\n\nTwo [pause], three."));
        $this->assertSame('word word', VoiceTags::strip('word[softly]word'));
        // the browser types a no-break space next to a tag mark
        $this->assertSame('Ahead lay Rome.', VoiceTags::strip("[slowly]\u{00A0}Ahead lay Rome."));
    }

    public function test_brackets_that_are_not_tags_stay(): void
    {
        $this->assertSame('See note [1] and [link](https://x.y).', VoiceTags::strip('See note [1] and [link](https://x.y).'));
        $this->assertFalse(VoiceTags::has('Note [1].'));
        $this->assertTrue(VoiceTags::has('[with awe] Rome.'));
        $this->assertSame(['softly', 'long pause'], VoiceTags::all('[softly] a [long pause] b'));
    }

    public function test_merge_keeps_tags_only_on_paragraphs_whose_words_match(): void
    {
        $tagged = "[softly] First part.\n\n[excited] Second part.";
        $plain = "First part.\n\nSecond part, rewritten.";

        $this->assertSame("[softly] First part.\n\nSecond part, rewritten.", VoiceTags::merge($tagged, $plain));
    }

    public function test_merge_returns_the_plain_script_untouched_when_no_tag_survives(): void
    {
        $plain = "Other words.\n\n\nMore.";   // odd spacing must survive: it is what the recording hash is over

        $this->assertSame($plain, VoiceTags::merge('[softly] Old words.', $plain));
        $this->assertSame($plain, VoiceTags::merge(null, $plain));
    }

    public function test_transplant_puts_the_models_tags_on_the_teachers_exact_words(): void
    {
        $original = "In 1271 Marco left Venice.\n\nHe was seventeen.";
        // The model tidied a comma and a space; those are not its to change.
        $model = "[softly] In 1271, Marco left  Venice. [pause]\n\n[warmly] He was seventeen.";

        $this->assertSame(
            "[softly] In 1271 Marco left Venice. [pause]\n\n[warmly] He was seventeen.",
            VoiceTags::transplant($original, $model),
        );
    }

    public function test_transplant_refuses_an_answer_with_other_words(): void
    {
        $this->assertNull(VoiceTags::transplant('Marco left Venice.', '[softly] Marco happily left Venice.'));
    }

    public function test_timings_lose_the_characters_of_the_tags(): void
    {
        $spoken = '[softly] Hi you';
        $chars = preg_split('//u', $spoken, -1, PREG_SPLIT_NO_EMPTY);
        $starts = array_map(static fn (int $i): float => $i * 0.1, array_keys($chars));
        $timing = NarrationTiming::fromCharacters($chars, $starts, $starts)->withoutTags();

        $this->assertSame('Hi you', implode('', array_column($timing->toArray(), 'character')));
        $this->assertEqualsWithDelta(0.9, $timing->toArray()[0]['start_time'], 0.0001);   // "H" keeps its own time
    }

    public function test_a_tag_typed_between_two_words_does_not_cut_the_timings_short(): void
    {
        $spoken = 'Rome[pause]burned. All fled.';
        $chars = preg_split('//u', $spoken, -1, PREG_SPLIT_NO_EMPTY);
        $times = array_map(static fn (int $i): float => $i * 0.1, array_keys($chars));
        $timing = NarrationTiming::fromCharacters($chars, $times, $times)->withoutTags();

        $this->assertSame('Romeburned. All fled.', implode('', array_column($timing->toArray(), 'character')));
        $this->assertEqualsWithDelta(2.7, $timing->duration(), 0.0001);
    }

    public function test_timings_without_tags_are_left_alone(): void
    {
        $timing = NarrationTiming::fromCharacters(['[', '1', ']'], [0, 0.1, 0.2], [0.1, 0.2, 0.3]);

        $this->assertSame($timing->toArray(), $timing->withoutTags()->toArray());
    }
}
