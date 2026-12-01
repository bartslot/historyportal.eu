<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Models\QuizQuestion;
use PHPUnit\Framework\TestCase;

class QuizOptionShuffleTest extends TestCase
{
    public function test_shuffle_keeps_the_correct_answer_pointed_at(): void
    {
        $options = ['Right', 'Wrong 1', 'Wrong 2', 'Wrong 3'];

        for ($run = 0; $run < 50; $run++) {
            [$shuffled, $correct] = QuizQuestion::shuffleOptions($options, 0);

            $this->assertSame('Right', $shuffled[$correct]);
            $this->assertEqualsCanonicalizing($options, $shuffled);
        }
    }

    public function test_correct_answer_lands_in_every_position(): void
    {
        $seen = [];
        for ($run = 0; $run < 200; $run++) {
            [, $correct] = QuizQuestion::shuffleOptions(['A', 'B', 'C', 'D'], 0);
            $seen[$correct] = true;
        }

        $this->assertCount(4, $seen, 'the right answer must not stick to one letter');
    }

    public function test_out_of_range_correct_index_is_left_alone(): void
    {
        $this->assertSame([['A', 'B'], 5], QuizQuestion::shuffleOptions(['A', 'B'], 5));
    }
}
