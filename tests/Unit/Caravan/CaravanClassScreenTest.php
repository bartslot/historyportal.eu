<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan;

use App\Services\Caravan\CaravanNames;
use App\Services\Caravan\CaravanRefused;
use App\Services\Caravan\CaravanRules;

/**
 * What the class screen shows of a team (docs/superpowers/specs/2026-12-03-caravan-class-screen-and-team-names.md):
 * the name its players typed (S61) and the teacher's reset of a rude one (S62).
 */
class CaravanClassScreenTest extends CaravanRulesCase
{
    private const NOW = 1_733_200_000;

    private function lobby(): array
    {
        return (new CaravanRules)->newGame();
    }

    // S61: team names.

    public function test_a_typed_name_is_trimmed_cleaned_of_unseen_characters_and_cut_to_sixteen(): void
    {
        $this->assertSame('Wolves', CaravanNames::clean("  Wol\u{200B}ves \u{200F}"));
        $this->assertSame('The Red Hats', CaravanNames::clean("The\t\tRed \n Hats"));
        $this->assertSame('Émile Zolà ÄÖ 12', CaravanNames::clean('Émile Zolà ÄÖ 12345'));   // 16 characters, not bytes
        $this->assertSame('abcdefghijklmno', CaravanNames::clean('abcdefghijklmno pq'));        // no space left at the cut
        $this->assertNull(CaravanNames::clean("  \u{200B}\u{00A0} "));
        $this->assertNull(CaravanNames::clean(null));
        $this->assertNull(CaravanNames::clean("\xff\xfe"));                                     // not text at all
    }

    public function test_a_team_joins_with_its_name_or_without_one(): void
    {
        $rules = $this->rules();
        $game = $rules->join($this->lobby(), 'contarini', self::NOW, '  Wolves ');
        $game = $rules->join($game, 'pisani', self::NOW, " \u{200B} ");
        $game = $rules->join($game, 'doria', self::NOW);

        $this->assertSame(['Wolves', null, null], array_column($game['teams'], 'name'));
    }

    public function test_a_name_another_team_has_is_refused_whatever_its_case_and_the_flag_stays_free(): void
    {
        $rules = $this->rules();
        $game = $rules->join($this->lobby(), 'contarini', self::NOW, 'Wolves');

        $this->assertRefused('name_taken', fn () => $rules->join($game, 'pisani', self::NOW, ' wOLVES'));
        $this->assertSame('Another team already has that name.', CaravanRefused::MESSAGES['name_taken']);
        $this->assertSame(['contarini', 'pisani'], array_column($rules->join($game, 'pisani', self::NOW, 'Bears')['teams'], 'flag'));
    }

    public function test_a_team_let_in_again_keeps_its_name_and_a_reset_game_too(): void
    {
        $rules = $this->rules(1);
        $game = $rules->start($rules->join($this->lobby(), 'contarini', self::NOW, 'Wolves'));
        $released = $rules->release($game, 'contarini');

        $this->assertSame('Wolves', $rules->join($released, 'contarini', self::NOW, 'Sharks')['teams'][0]['name']);
        $this->assertSame('Wolves', $rules->reset($game)['teams'][0]['name']);
    }

    // S62: the teacher resets a name.

    public function test_the_teacher_resets_a_name_in_any_phase_but_finished(): void
    {
        $rules = $this->rules();
        $game = $this->game(['contarini' => ['name' => 'Rude'], 'pisani' => ['name' => 'Bears']]);

        $reset = $rules->resetName($game, 'contarini');
        $this->assertSame([null, 'Bears'], array_column($reset['teams'], 'name'));
        $this->assertSame($game, $rules->resetName($game, 'medici'));                    // no such team: nothing changes
        $this->assertRefused('finished', fn () => $rules->resetName($rules->finish($game), 'contarini'));
    }

    public function test_a_team_from_a_game_started_before_names_still_plays(): void
    {
        $old = $this->game(['contarini' => ['transport' => 'horses']]);
        unset($old['teams'][0]['name']);
        $rules = $this->rules(1);   // the joining team hears Tana's news

        [$played] = $rules->act($old, 'contarini', 'buy', ['item' => 'linen']);
        $this->assertSame(1, $played['teams'][0]['goods']['linen']);
        $this->assertNull($rules->resetName($old, 'contarini')['teams'][0]['name']);
        $this->assertNull($rules->reset($old)['teams'][0]['name']);
        $this->assertSame(['contarini', 'pisani'], array_column($rules->join($old, 'pisani', self::NOW, 'Wolves')['teams'], 'flag'));
    }
}
