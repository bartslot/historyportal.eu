<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan\V3;

/** Spec T3 lay, R1 to R3: laying on the right land, journeys by road and by boat, seals, the die, the raid. */
final class LayAndTravelTest extends RulesCase
{
    private const HORSES_TO_SARAICHUK = ['astrakhan-saraichuk' => ['animal' => 'horses', 'flag' => 'pisani']];

    public function test_a_lay_puts_an_animal_that_suits_the_land_on_a_free_road_and_passes_the_turn(): void
    {
        [$game, $team] = $this->act($this->baseRules(), $this->game(over: ['phase' => 'lay']), 'lay', ['road' => 'astrakhan-saraichuk', 'animal' => 'horses']);

        $this->assertSame(['astrakhan-saraichuk' => ['animal' => 'horses', 'flag' => 'contarini']], $game['roads']);
        $this->assertSame(['lay', 'pisani'], [$game['phase'], $game['turn']['flag']]);
        $this->assertSame(self::hand(camels: 2, horses: 2, donkeys: 1), $team['hand']);          // no card spent
    }

    public function test_a_lay_is_refused_off_turn_off_step_off_the_map_or_on_the_wrong_land(): void
    {
        $rules = $this->baseRules();
        $lay = $this->game(over: ['phase' => 'lay', 'roads' => ['astrakhan-saraichuk' => ['animal' => 'camels', 'flag' => 'pisani']]]);
        $try = fn (array $input, string $flag = 'contarini', ?array $game = null): \Closure => fn () => $this->act($rules, $game ?? $lay, 'lay', $input, $flag);

        $this->assertRefused('not_your_turn', $try(['road' => 'astrakhan-terek', 'animal' => 'horses'], 'pisani'));
        $this->assertRefused('wrong_phase', $try(['road' => 'astrakhan-terek', 'animal' => 'horses'], 'contarini', $this->game()));
        $this->assertRefused('no_road', $try(['road' => 'astrakhan-kashgar', 'animal' => 'horses']));
        $this->assertRefused('bad_animal', $try(['road' => 'astrakhan-terek', 'animal' => 'guards']));
        $this->assertRefused('road_taken', $try(['road' => 'astrakhan-saraichuk', 'animal' => 'horses']));
        $this->assertRefused('wrong_land', $try(['road' => 'saraichuk-ustyurt', 'animal' => 'horses']));   // desert: camels only
        $this->assertRefused('wrong_land', $try(['road' => 'derbent-shamakhi', 'animal' => 'camels']));       // mountains: donkeys only
    }

    public function test_a_land_journey_pays_one_card_rolls_the_die_and_gives_a_new_towns_seal(): void
    {
        $game = $this->game(over: ['phase' => 'travel', 'roads' => self::HORSES_TO_SARAICHUK]);
        [$game, $team, $result] = $this->act($this->rules(3), $game, 'move', ['city' => 'saraichuk']);

        $this->assertSame(['saraichuk', ['saraichuk'], 1], [$team['city'], $team['seals'], $team['hand']['horses']]);
        $this->assertSame(['seal' => 'saraichuk', 'roll' => 3], $result);
        $this->assertSame(['seal', 'roll'], self::types($game));
        $this->assertSame([0, 'pisani'], [$game['raiders'], $game['turn']['flag']]);   // one journey a round: the turn ended
    }

    public function test_a_journey_is_refused_without_a_road_an_animal_or_its_card(): void
    {
        $rules = $this->rules();
        $donkeys = ['astrakhan-saraichuk' => ['animal' => 'donkeys', 'flag' => 'pisani']];
        $travel = $this->game(over: ['phase' => 'travel', 'roads' => $donkeys]);
        $poor = $this->game(['contarini' => ['hand' => self::hand(camels: 1)], 'pisani' => []], ['phase' => 'travel', 'roads' => $donkeys]);

        $this->assertRefused('no_road', fn () => $this->act($rules, $travel, 'move', ['city' => 'otrar']));
        $this->assertRefused('no_road', fn () => $this->act($rules, $travel, 'move', ['city' => 'saraichuk', 'by' => 'boat']));
        $this->assertRefused('no_animal', fn () => $this->act($rules, $travel, 'move', ['city' => 'terek']));
        $this->assertRefused('no_card', fn () => $this->act($rules, $poor, 'move', ['city' => 'saraichuk']));
        $this->assertRefused('not_your_turn', fn () => $this->act($rules, $travel, 'move', ['city' => 'saraichuk'], 'pisani'));
        $this->assertRefused('wrong_phase', fn () => $this->act($rules, $this->game(), 'move', ['city' => 'saraichuk']));
    }

    public function test_a_boat_costs_one_boat_card_rolls_no_die_and_carries_one_team_a_round(): void
    {
        $rules = $this->rules();                                   // no roll may happen
        $game = $this->game(['contarini' => ['hand' => self::hand(camels: 2, boats: 2)], 'pisani' => []], ['phase' => 'travel', 'roads' => ['astrakhan-terek' => ['animal' => 'horses', 'flag' => 'pisani']], 'boats' => ['derbent-baku' => 'pisani']]);
        [$game, $team, $result] = $this->act($rules, $game, 'move', ['city' => 'derbent', 'by' => 'boat']);

        $this->assertSame(['derbent', ['derbent'], self::hand(camels: 2, boats: 1)], [$team['city'], $team['seals'], $team['hand']]);
        $this->assertSame(['seal' => 'derbent', 'roll' => null], $result);
        $boat = array_values(array_filter($game['events'], fn (array $e): bool => $e['type'] === 'boat'))[0];
        $this->assertSame(['contarini', 'astrakhan-derbent', ['boats' => 1]], [$boat['flag'], $boat['boat'], $boat['paid']]);
        $this->assertSame(['derbent-baku' => 'pisani', 'astrakhan-derbent' => 'contarini'], $game['boats']);
        // In Derbent with no animal on its roads and both boats gone, no journey is left: the turn passes by itself.
        $this->assertSame('pisani', $game['turn']['flag']);
        $this->assertRefused('boat_gone', fn () => $this->act($rules, $game, 'move', ['city' => 'derbent', 'by' => 'boat'], 'pisani'));
    }

    public function test_only_a_boat_card_pays_a_boat_whatever_else_the_hand_holds(): void
    {
        $game = $this->game(['contarini' => ['hand' => self::hand(camels: 3, horses: 1, donkeys: 1, guards: 2)], 'pisani' => []], ['phase' => 'travel']);
        $this->assertRefused('bad_fare', fn () => $this->act($this->rules(), $game, 'move', ['city' => 'derbent', 'by' => 'boat']));
        // a camel cannot pay, however the client words it
        $this->assertRefused('bad_fare', fn () => $this->act($this->rules(), $game, 'move', ['city' => 'derbent', 'by' => 'boat', 'pay' => ['camels' => 1]]));
        $this->assertSame('A boat costs one Boat card.', \App\Services\Caravan\CaravanRefused::MESSAGES['bad_fare']);

        $game = $this->game(['contarini' => ['hand' => self::hand(guards: 1, boats: 1)], 'pisani' => ['hand' => self::hand(boats: 1)]], ['phase' => 'travel']);
        [$game, $team] = $this->act($this->rules(), $game, 'move', ['city' => 'derbent', 'by' => 'boat']);
        $this->assertSame(['derbent', self::hand(guards: 1)], [$team['city'], $team['hand']]);   // exactly one Boat card went
        $this->assertSame('pisani', $game['turn']['flag']);       // Derbent still has a boat, but no Boat card: the turn passes
    }

    public function test_boats_cannot_be_laid_on_a_road(): void
    {
        $game = $this->game(over: ['phase' => 'lay']);
        $this->assertRefused('bad_animal', fn () => $this->act($this->baseRules(), $game, 'lay', ['road' => 'astrakhan-terek', 'animal' => 'boats']));
    }

    public function test_a_boat_leg_counts_as_a_journey_only_with_a_boat_card_in_hand(): void
    {
        // Contarini in Derbent holds guards only: the boat to Baku is free, but there is no Boat card, so the travel step passes it by.
        $game = $this->game(['contarini' => ['hand' => self::hand(guards: 3), 'city' => 'astrakhan'], 'pisani' => ['hand' => self::hand(guards: 1)]], ['phase' => 'lay',
            'turn' => ['flag' => 'pisani', 'index' => 1, 'lap' => 2, 'bought' => false]]);
        [$game] = $this->act($this->unshuffled(), $game, 'done', [], 'pisani');
        $this->assertSame(['trade', 2], [$game['phase'], $game['round']]);

        $game = $this->game(['contarini' => ['hand' => self::hand(boats: 1)], 'pisani' => ['hand' => self::hand(guards: 1)]], ['phase' => 'lay',
            'turn' => ['flag' => 'pisani', 'index' => 1, 'lap' => 2, 'bought' => false]]);
        [$game] = $this->act($this->unshuffled(), $game, 'done', [], 'pisani');
        $this->assertSame(['travel', 'contarini'], [$game['phase'], $game['turn']['flag']]);
    }

    public function test_walking_a_river_path_into_a_camp_is_free_and_rolls_no_die(): void
    {
        $game = $this->game(['contarini' => ['city' => 'jend', 'hand' => self::hand()], 'pisani' => ['hand' => self::hand(horses: 1)]], ['phase' => 'travel', 'roads' => self::HORSES_TO_SARAICHUK]);
        [$game, $team, $result] = $this->act($this->rules(), $game, 'move', ['city' => 'syr-camp']);   // no roll may happen

        $this->assertSame(['syr-camp', [], ['seal' => null, 'roll' => null], self::hand()], [$team['city'], $team['seals'], $result, $team['hand']]);
        $this->assertSame(['path', 'contarini', 'jend-syr-camp'], [self::lastEvent($game)['type'], self::lastEvent($game)['flag'], self::lastEvent($game)['path']]);
        $this->assertSame('pisani', $game['turn']['flag']);        // a journey ends the travel turn, a camp is no exception

        // Next round it walks on from the camp for free, and Chach gives its seal.
        $next = $this->game(['contarini' => ['city' => 'syr-camp', 'hand' => self::hand()], 'pisani' => ['hand' => self::hand(horses: 1)]], ['phase' => 'travel', 'roads' => self::HORSES_TO_SARAICHUK]);
        [, $team, $result] = $this->act($this->rules(), $next, 'move', ['city' => 'chach']);
        $this->assertSame(['chach', 'chach', ['chach']], [$team['city'], $result['seal'], $team['seals']]);
    }

    public function test_a_camp_has_no_market_no_sale_and_nothing_is_laid_on_a_path(): void
    {
        $game = $this->game(['contarini' => ['city' => 'amu-camp'], 'pisani' => []]);
        $this->assertRefused('no_market', fn () => $this->act($this->rules(), $game, 'sell', ['cards' => ['camels' => 1]]));
        $this->assertRefused('no_market', fn () => $this->act($this->rules(), $game, 'market', ['give' => ['camels' => 1], 'take' => ['horses' => 1]]));
        $lay = $this->game(over: ['phase' => 'lay']);
        $this->assertRefused('no_road', fn () => $this->act($this->rules(), $lay, 'lay', ['road' => 'jend-syr-camp', 'animal' => 'camels']));
    }

    public function test_the_boat_still_sails_beside_the_path_and_a_non_neighbour_is_no_road(): void
    {
        $game = $this->game(['contarini' => ['city' => 'urgench', 'hand' => self::hand(boats: 1)], 'pisani' => ['hand' => self::hand(boats: 1)]], ['phase' => 'travel']);
        [, $team] = $this->act($this->rules(), $game, 'move', ['city' => 'bukhara', 'by' => 'boat']);
        $this->assertSame(['bukhara', self::hand()], [$team['city'], $team['hand']]);
        $this->assertRefused('no_road', fn () => $this->act($this->rules(), $game, 'move', ['city' => 'bukhara']));
    }

    public function test_the_start_city_and_a_village_give_no_seal_and_a_town_seals_once(): void
    {
        $game = $this->game(['contarini' => ['city' => 'saraichuk', 'seals' => ['saraichuk']], 'pisani' => []], ['phase' => 'travel', 'roads' => self::HORSES_TO_SARAICHUK]);
        [$game, $team, $result] = $this->act($this->rules(2), $game, 'move', ['city' => 'astrakhan']);
        $this->assertSame([null, ['saraichuk']], [$result['seal'], $team['seals']]);

        $back = $this->game(['contarini' => ['city' => 'astrakhan', 'seals' => ['saraichuk']], 'pisani' => []], ['phase' => 'travel', 'roads' => self::HORSES_TO_SARAICHUK]);
        [, $team, $result] = $this->act($this->rules(2), $back, 'move', ['city' => 'saraichuk']);
        $this->assertSame([null, ['saraichuk']], [$result['seal'], $team['seals']]);
    }

    public function test_a_village_is_a_stop_on_the_way_and_gives_no_seal(): void
    {
        $game = $this->game(over: ['phase' => 'travel', 'roads' => ['astrakhan-terek' => ['animal' => 'horses', 'flag' => 'pisani']]]);
        [$game, $team, $result] = $this->act($this->rules(2), $game, 'move', ['city' => 'terek']);

        $this->assertSame(['terek', [], null], [$team['city'], $team['seals'], $result['seal']]);
        $this->assertSame(['roll'], self::types($game));
    }

    public function test_by_boat_astrakhan_to_derbent_is_one_journey_by_land_two(): void
    {
        $game = $this->game(['contarini' => ['hand' => self::hand(boats: 1)], 'pisani' => ['hand' => self::hand(boats: 1)]], ['phase' => 'travel']);
        [, $team] = $this->act($this->rules(), $game, 'move', ['city' => 'derbent', 'by' => 'boat']);
        $this->assertSame('derbent', $team['city']);

        $land = $this->game(over: ['phase' => 'travel', 'roads' => [
            'astrakhan-terek' => ['animal' => 'horses', 'flag' => 'pisani'], 'terek-derbent' => ['animal' => 'horses', 'flag' => 'pisani'],
        ]]);
        $this->assertRefused('no_road', fn () => $this->act($this->rules(), $land, 'move', ['city' => 'derbent']));
        [, $team] = $this->act($this->rules(3), $land, 'move', ['city' => 'terek']);
        $this->assertSame('terek', $team['city']);
        $second = $this->game(['contarini' => ['city' => 'terek'], 'pisani' => []], ['phase' => 'travel', 'roads' => $land['roads']]);
        [, $team] = $this->act($this->rules(3), $second, 'move', ['city' => 'derbent']);
        $this->assertSame('derbent', $team['city']);
    }

    public function test_a_six_brings_the_raiders_one_step_closer(): void
    {
        [$game] = $this->act($this->rules(6), $this->game(over: ['phase' => 'travel', 'roads' => self::HORSES_TO_SARAICHUK]), 'move', ['city' => 'saraichuk']);

        $this->assertSame([1, ['seal', 'roll', 'raiders']], [$game['raiders'], self::types($game)]);
        $this->assertSame(1, self::lastEvent($game)['step']);
    }

    public function test_the_third_six_raids_every_team_a_guard_keeps_safe_and_horses_lose_less(): void
    {
        $game = $this->game([
            'contarini' => ['hand' => self::hand(camels: 2, horses: 2)],
            'pisani' => ['hand' => self::hand(camels: 3, guards: 1)],
            'doria' => ['hand' => self::hand(camels: 2, donkeys: 1)],
        ], ['phase' => 'travel', 'raiders' => 2, 'roads' => self::HORSES_TO_SARAICHUK + ['astrakhan-terek' => ['animal' => 'camels', 'flag' => 'doria']]]);

        // The 6, then each lost card picked at random (a 1: the first card in the hand).
        [$game] = $this->act($this->rules(6, 1, 1, 1, 1, 1), $game, 'move', ['city' => 'saraichuk']);

        $this->assertSame(self::hand(horses: 1), self::team($game, 'contarini')['hand']);     // paid a horse, then lost 2: it had horses
        $this->assertSame(self::hand(camels: 3), self::team($game, 'pisani')['hand']);        // its guard spent, nothing lost
        $this->assertSame(self::hand(), self::team($game, 'doria')['hand']);                   // 4 to lose, it held 3
        $raid = self::lastEvent($game);
        $this->assertSame(['raid', 'contarini', ['contarini' => 2, 'doria' => 3], ['pisani']], [$raid['type'], $raid['by'], $raid['losses'], $raid['guarded']]);
        $this->assertSame([0, 'pisani'], [$game['raiders'], $game['turn']['flag']]);
    }
}
