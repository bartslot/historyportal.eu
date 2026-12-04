<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan\V3;

use App\Services\Caravan\V3\CaravanRules;

/** Regressions from the fresh tester's report (2026-12-04): junk input, numeric flags, families with a small hand. */
final class TesterFindingsTest extends RulesCase
{
    public function test_an_array_where_text_belongs_is_refused_not_a_php_warning(): void
    {
        $game = $this->game(over: ['phase' => 'travel']);
        $this->assertRefused('bad_input', fn () => $this->act($this->rules(), $game, 'move', ['city' => []]));
        $this->assertRefused('bad_input', fn () => $this->act($this->rules(), $this->game(over: ['phase' => 'lay']), 'lay', ['road' => ['x'], 'animal' => 'camels']));
    }

    public function test_numeric_flags_keep_their_names_in_catchup_order(): void
    {
        $rules = new CaravanRules(static fn (int $sides): int => $sides, ['catchup_order' => true]);
        $game = $rules->newGame();
        foreach (['10', '20', '30'] as $flag) {
            $game = $rules->join($game, $flag, self::NOW);
        }
        $game = $rules->start($game, self::NOW);

        $this->assertSame('30', $game['start']);
        $this->assertSame($game['start'], $game['turn']['flag']);
    }

    public function test_families_never_deal_more_than_the_hand(): void
    {
        foreach ([1, 2] as $hand) {
            $rules = new CaravanRules(static fn (int $sides): int => $sides, ['families' => true], ['hand' => $hand]);
            $game = $rules->newGame();
            foreach (['a', 'b', 'c', 'd', 'e'] as $flag) {
                $game = $rules->join($game, $flag, self::NOW);
            }
            $game = $rules->start($game, self::NOW);

            $this->assertSame(array_fill(0, 5, $hand), array_map(fn (array $t): int => array_sum($t['hand']), $game['teams']), "hand {$hand}");
        }
    }
}
