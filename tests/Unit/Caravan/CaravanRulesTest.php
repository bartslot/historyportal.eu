<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan;

use App\Services\Caravan\CaravanBoard;
use App\Services\Caravan\CaravanRefused;
use App\Services\Caravan\CaravanRules;

/**
 * The v2 rules (docs/superpowers/specs/2026-12-03-silk-road-routes-game-design.md, S3-S8): deal, lay,
 * travel, the clock, a late team, the ranking. The die is fixed: 1 = camels, 2 = horses, 3 = donkeys.
 */
class CaravanRulesTest extends CaravanRulesCase
{
    private function lobby(string ...$flags): array
    {
        $rules = new CaravanRules;
        $game = $rules->newGame();
        foreach ($flags as $flag) {
            $game = $rules->join($game, $flag, self::NOW);
        }

        return $game;
    }

    public function test_the_board_is_ten_cities_and_twelve_roads_between_them(): void
    {
        $ids = array_column(CaravanBoard::CITIES, 'id');
        $this->assertCount(10, $ids);
        $this->assertCount(12, CaravanBoard::ROADS);
        foreach (CaravanBoard::ROADS as $road) {
            $this->assertSame("{$road['a']}-{$road['b']}", $road['id']);
            $this->assertContains($road['a'], $ids);
            $this->assertContains($road['b'], $ids);
        }
        $this->assertSame('tana-saray', CaravanBoard::roadBetween('saray', 'tana')['id']);
        $this->assertNull(CaravanBoard::roadBetween('tana', 'kashgar'));
        $this->assertSame(['cities', 'roads', 'animals', 'rounds', 'start'], array_keys(CaravanBoard::config()));
        $this->assertSame(['lay' => 45, 'travel' => 60], CaravanBoard::PHASE_SECONDS);   // F10
    }

    // S3: start.

    public function test_the_start_opens_round_one_lay_and_deals_five_cards_to_every_team(): void
    {
        $game = $this->rules(1, 1, 2, 3, 3, 2, 2, 2, 2, 1)->start($this->lobby('contarini', 'pisani'), self::NOW);

        $this->assertSame(['lay', 1, self::NOW + self::LAY, []], [$game['phase'], $game['round'], $game['ends_at'], $game['roads']]);
        $this->assertSame(['camels' => 2, 'horses' => 1, 'donkeys' => 2], $game['teams'][0]['hand']);
        $this->assertSame(['camels' => 1, 'horses' => 4, 'donkeys' => 0], $game['teams'][1]['hand']);
        $this->assertSame([false, [], 'tana'], [$game['teams'][0]['laid'], $game['teams'][0]['seals'], $game['teams'][0]['city']]);
        $this->assertSame($game, $this->rules()->start($game, self::NOW + 5));          // started once
    }

    // S4: lay.

    public function test_a_team_lays_one_animal_of_its_choice_on_one_free_road(): void
    {
        [$game, $team] = $this->act($this->rules(), $this->game(), 'lay', ['road' => 'tana-saray', 'animal' => 'donkeys']);

        $this->assertSame(['tana-saray' => ['animal' => 'donkeys', 'flag' => 'contarini']], $game['roads']);
        $this->assertTrue($team['laid']);
        $this->assertSame(['camels' => 2, 'horses' => 2, 'donkeys' => 1], $team['hand']);   // laying costs no card
    }

    public function test_laying_is_refused_out_of_phase_off_the_map_twice_and_on_a_taken_road(): void
    {
        $rules = $this->rules();
        $game = $this->game(['contarini' => [], 'pisani' => []]);
        [$laid] = $rules->act($game, 'pisani', 'lay', ['road' => 'tana-saray', 'animal' => 'horses']);

        $this->assertRefused('wrong_phase', fn () => $rules->act(['phase' => 'travel'] + $game, 'contarini', 'lay', ['road' => 'tana-saray', 'animal' => 'horses']));
        $this->assertRefused('wrong_phase', fn () => $rules->act(['phase' => 'lobby'] + $game, 'contarini', 'lay', ['road' => 'tana-saray', 'animal' => 'horses']));
        $this->assertRefused('no_road', fn () => $rules->act($game, 'contarini', 'lay', ['road' => 'tana-kashgar', 'animal' => 'horses']));
        $this->assertRefused('bad_animal', fn () => $rules->act($game, 'contarini', 'lay', ['road' => 'tana-saray', 'animal' => 'elephants']));
        $this->assertRefused('road_taken', fn () => $rules->act($laid, 'contarini', 'lay', ['road' => 'tana-saray', 'animal' => 'camels']));
        $this->assertRefused('already_laid', fn () => $rules->act($laid, 'pisani', 'lay', ['road' => 'tana-astrakhan', 'animal' => 'camels']));
        $this->assertRefused('not_joined', fn () => $rules->act($game, 'medici', 'lay', ['road' => 'tana-saray', 'animal' => 'horses']));
        $this->assertRefused('finished', fn () => $rules->act($rules->finish($game), 'contarini', 'lay', ['road' => 'tana-saray', 'animal' => 'horses']));
        $this->assertSame(409, (new CaravanRefused('road_taken'))->status());
    }

    // S5: travel.

    public function test_a_team_pays_one_card_of_the_roads_animal_moves_and_takes_the_citys_seal(): void
    {
        $game = $this->game(['contarini' => [], 'pisani' => []], [
            'phase' => 'travel',
            'roads' => ['tana-saray' => ['animal' => 'horses', 'flag' => 'pisani'], 'saray-saraichuk' => ['animal' => 'camels', 'flag' => 'contarini']],
        ]);
        $rules = $this->rules();

        [$game, $team, $result] = $this->act($rules, $game, 'move', ['city' => 'saray']);   // on Pisani's horses
        $this->assertSame(['saray', ['camels' => 2, 'horses' => 1, 'donkeys' => 1], ['saray'], ['seal' => 'saray']], [$team['city'], $team['hand'], $team['seals'], $result]);
        $this->assertSame(['id' => 1, 'type' => 'seal', 'flag' => 'contarini', 'city' => 'saray'], end($game['events']));
        $this->assertSame(1, $team['sealed_at']);                                            // F5: when it got this many seals

        [$game, $team] = $this->act($rules, $game, 'move', ['city' => 'saraichuk']);        // as many moves as the cards allow
        [$game, $team, $result] = $this->act($rules, $game, 'move', ['city' => 'saray']);   // back: no second seal
        $this->assertSame(['saray', ['saray', 'saraichuk'], ['seal' => null]], [$team['city'], $team['seals'], $result]);
        [, $team, $result] = $this->act($rules, $game, 'move', ['city' => 'tana']);         // Tana gives none
        $this->assertSame(['tana', ['saray', 'saraichuk'], ['seal' => null], 0], [$team['city'], $team['seals'], $result, $team['hand']['horses']]);
    }

    public function test_travel_is_refused_out_of_phase_without_a_road_an_animal_or_a_card(): void
    {
        $rules = $this->rules();
        $game = $this->game(['contarini' => ['hand' => ['camels' => 0, 'horses' => 3, 'donkeys' => 0]]], [
            'phase' => 'travel',
            'roads' => ['tana-saray' => ['animal' => 'camels', 'flag' => 'contarini'], 'otrar-almaliq' => ['animal' => 'horses', 'flag' => 'contarini']],
        ]);

        $this->assertRefused('wrong_phase', fn () => $rules->act(['phase' => 'lay'] + $game, 'contarini', 'move', ['city' => 'saray']));
        $this->assertRefused('no_road', fn () => $rules->act($game, 'contarini', 'move', ['city' => 'almaliq']));
        $this->assertRefused('no_road', fn () => $rules->act($game, 'contarini', 'move', ['city' => 'tana']));
        $this->assertRefused('no_road', fn () => $rules->act($game, 'contarini', 'move', ['city' => 'atlantis']));
        $this->assertRefused('no_animal', fn () => $rules->act($game, 'contarini', 'move', ['city' => 'astrakhan']));
        $this->assertRefused('no_card', fn () => $rules->act($game, 'contarini', 'move', ['city' => 'saray']));
    }

    // S6: the clock.

    public function test_a_phase_past_its_time_ends_lay_into_travel_and_travel_into_the_next_round(): void
    {
        $rules = $this->rules(3, 3, 3, 3, 3);
        $game = $this->game(['contarini' => ['laid' => true, 'city' => 'saray', 'seals' => ['saray']]], ['roads' => ['tana-saray' => ['animal' => 'horses', 'flag' => 'contarini']]]);

        $this->assertFalse($rules->due($game, self::NOW + self::LAY - 1));
        $this->assertSame($game, $rules->tick($game, self::NOW + self::LAY - 1));
        $travel = $rules->tick($game, self::NOW + self::LAY + 1);
        $this->assertSame(['travel', 1, self::NOW + self::LAY + 1 + self::TRAVEL], [$travel['phase'], $travel['round'], $travel['ends_at']]);
        $this->assertSame($game['roads'], $travel['roads']);

        $round2 = $rules->tick($travel, self::NOW + 200);
        $this->assertSame(['lay', 2, self::NOW + 200 + self::LAY, []], [$round2['phase'], $round2['round'], $round2['ends_at'], $round2['roads']]);
        $team = $round2['teams'][0];
        // Unused cards are gone, a fresh hand; the team stays where it got to with its seals.
        $this->assertSame([['camels' => 0, 'horses' => 0, 'donkeys' => 5], false, 'saray', ['saray']], [$team['hand'], $team['laid'], $team['city'], $team['seals']]);
    }

    public function test_after_the_last_rounds_travel_the_game_is_over_and_the_teachers_next_ends_a_phase_now(): void
    {
        $rules = $this->rules();
        $last = $this->game(['contarini' => []], ['phase' => 'travel', 'round' => 3]);

        $this->assertSame(['finished', null], [($end = $rules->tick($last, self::NOW + self::LAY))['phase'], $end['ends_at']]);
        $this->assertSame($end, $rules->tick($end, self::NOW + 9999));
        $this->assertSame('travel', $rules->next($this->game(), self::NOW + 5)['phase']);   // long before its time
        $this->assertSame(self::NOW + 5 + self::TRAVEL, $rules->next($this->game(), self::NOW + 5)['ends_at']);
        $lobby = $this->lobby('contarini');
        $this->assertSame([$lobby, $lobby], [$rules->next($lobby, self::NOW), $rules->tick($lobby, self::NOW)]);
        $this->assertSame('finished', $rules->finish($this->game())['phase']);              // the teacher's End
    }

    public function test_the_teachers_next_ends_only_the_phase_it_names(): void
    {
        $rules = $this->rules();
        $lay3 = $this->game(['contarini' => []], ['round' => 3]);

        $travel3 = $rules->nextFrom($lay3, '3:lay', self::NOW);
        $this->assertSame(['travel', 3], [$travel3['phase'], $travel3['round']]);
        // F1: a Next that names a phase already over (the clock ended it, or another Next did) ends nothing.
        $this->assertSame($travel3, $rules->nextFrom($travel3, '3:lay', self::NOW));
        $this->assertSame($lay3, $rules->nextFrom($lay3, '2:travel', self::NOW));
        $this->assertSame($lay3, $rules->nextFrom($lay3, '', self::NOW));
        $this->assertSame('finished', $rules->nextFrom($travel3, '3:travel', self::NOW)['phase']);
    }

    // S7: a late team.

    public function test_a_team_that_joins_after_the_start_stands_in_tana_with_a_fresh_hand_and_may_lay(): void
    {
        $rules = $this->rules(2, 2, 2, 1, 3);
        $game = $rules->join($this->game(), 'pisani', self::NOW);

        $late = $game['teams'][1];
        $this->assertSame(['tana', ['camels' => 1, 'horses' => 3, 'donkeys' => 1], false, []], [$late['city'], $late['hand'], $late['laid'], $late['seals']]);
        [$laid] = $rules->act($game, 'pisani', 'lay', ['road' => 'tana-astrakhan', 'animal' => 'camels']);
        $this->assertSame('pisani', $laid['roads']['tana-astrakhan']['flag']);
        $this->assertSame(['camels' => 0, 'horses' => 0, 'donkeys' => 0], $this->lobby('doria')['teams'][0]['hand']);   // in the lobby: no cards yet
        $this->assertRefused('finished', fn () => $rules->join($rules->finish($game), 'doria', self::NOW));
    }

    // S8: the ranking.

    public function test_the_ranking_counts_seals_and_on_equal_seals_the_first_to_reach_them_is_ahead(): void
    {
        $game = $this->game([
            'contarini' => ['seals' => ['saray'], 'sealed_at' => 5],
            'pisani' => ['seals' => ['saray', 'astrakhan', 'saraichuk'], 'sealed_at' => 9],
            'doria' => ['seals' => ['astrakhan'], 'sealed_at' => 3],
            'polo' => [],
            'venier' => [],
        ]);

        // F5: Doria reached one seal before Contarini; only teams with no seal share a place.
        $this->assertSame([
            ['flag' => 'pisani', 'seals' => 3, 'rank' => 1],
            ['flag' => 'doria', 'seals' => 1, 'rank' => 2],
            ['flag' => 'contarini', 'seals' => 1, 'rank' => 3],
            ['flag' => 'polo', 'seals' => 0, 'rank' => 4],
            ['flag' => 'venier', 'seals' => 0, 'rank' => 4],
        ], $this->rules()->ranking($game['teams']));
    }

    public function test_the_teachers_reset_brings_every_team_back_to_tana_in_the_lobby(): void
    {
        $game = $this->game(['contarini' => ['name' => 'Wolves', 'city' => 'saray', 'seals' => ['saray'], 'laid' => true]], ['event_seq' => 4]);

        $reset = $this->rules()->reset($game);
        $this->assertSame(['lobby', 0, 4], [$reset['phase'], $reset['round'], $reset['event_seq']]);
        $this->assertSame(['Wolves', 'tana', [], false], [$reset['teams'][0]['name'], $reset['teams'][0]['city'], $reset['teams'][0]['seals'], $reset['teams'][0]['laid']]);
    }
}
