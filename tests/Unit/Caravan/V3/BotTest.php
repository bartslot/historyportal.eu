<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan\V3;

use App\Services\Caravan\V3\CaravanBoard;
use App\Services\Caravan\V3\Sim\CaravanBots;
use App\Services\Caravan\V3\Sim\CaravanSimulator;
use App\Services\Caravan\V3\Sim\ShoppingList;

/** Task 2: the bots shop for their way (a list of cards, needs and spares) and trade spare for need. */
final class BotTest extends RulesCase
{
    /** A table where `$flag` stands in `$city` and still wants only `$target`'s seal (every other city is sealed). */
    private function bound(string $city, string $target, array $hand, array $over = [], string $bot = 'greedy'): array
    {
        $sealed = array_values(array_diff(
            array_column(array_filter(CaravanBoard::CITIES, fn (array $c): bool => ! $c['village']), 'id'),
            [CaravanBoard::START, $target, $city],
        ));

        return $this->game([
            'a' => ['city' => $city, 'seals' => $sealed, 'hand' => $hand],
            'b' => ['hand' => self::hand(camels: 1, horses: 1, donkeys: 3)],
        ], $over + ['boats' => array_fill_keys(array_column(CaravanBoard::BOATS, 'id'), 'b')]);   // every boat gone: roads only
    }

    private function pick(): \Closure
    {
        return static fn (int $n): int => 0;
    }

    public function test_the_list_counts_every_desert_road_of_the_way_and_needs_what_the_hand_lacks(): void
    {
        $game = $this->bound('jend', 'otrar', self::hand(camels: 1, horses: 2));   // jend, kyzylkum, otrar: two desert roads
        $list = new ShoppingList($game, $game['teams'][0]);

        $this->assertSame(['camels' => 2], $list->list);
        $this->assertSame(['camels' => 1], $list->needs());
        $this->assertSame(['horses' => 2], $list->spare());
    }

    public function test_mountains_want_donkeys_and_a_laid_animal_wins_over_the_land(): void
    {
        $game = $this->bound('samarkand', 'kashgar', self::hand(donkeys: 1, camels: 2));
        $this->assertSame(['donkeys' => 2], (new ShoppingList($game, $game['teams'][0]))->list);

        $game = $this->bound('astrakhan', 'saraichuk', self::hand(camels: 1, horses: 3));   // one steppe road: the animal held most
        $this->assertSame(['horses' => 1], (new ShoppingList($game, $game['teams'][0]))->list);
        $game['roads']['astrakhan-saraichuk'] = ['animal' => 'donkeys', 'flag' => 'b'];
        $this->assertSame(['donkeys' => 1], (new ShoppingList($game, $game['teams'][0]))->list);
    }

    public function test_with_no_seals_the_target_is_the_best_value_per_journey_not_the_nearest(): void
    {
        // From Astrakhan: saraichuk, derbent, mangyshlak = (3 + 2 x 1) / 1 = 5; baku 5/2; tabriz 7/3; otrar 9/5. Tie at 5: order of CITIES.
        $this->assertSame('saraichuk', ShoppingList::target(['city' => 'astrakhan', 'seals' => []]));
        // From Derbent: baku (3 + 2) / 1 = 5 beats the astrakhan-side corner it left; astrakhan is START, never a target.
        $this->assertSame('baku', ShoppingList::target(['city' => 'derbent', 'seals' => []]));
    }

    public function test_a_sealed_city_still_attracts_when_its_silver_is_high_enough(): void
    {
        $all = array_column(array_filter(CaravanBoard::CITIES, fn (array $c): bool => ! $c['village']), 'id');
        $seals = array_values(array_diff($all, [CaravanBoard::START, 'otrar']));

        // Every seal is held: chach (2 silver x 2 / 1 journey = 4) is worth more than any other sealed city from Otrar.
        $this->assertSame('chach', ShoppingList::target(['city' => 'otrar', 'seals' => $seals]));
    }

    public function test_a_village_the_start_and_its_own_city_are_never_targets(): void
    {
        foreach (CaravanBoard::CITIES as $from) {
            $target = ShoppingList::target(['city' => $from['id'], 'seals' => []]);
            $this->assertNotNull($target);
            $this->assertFalse(CaravanBoard::isVillage($target));
            $this->assertNotSame(CaravanBoard::START, $target);
            $this->assertNotSame($from['id'], $target);
        }
    }

    public function test_a_guard_is_listed_only_when_a_raid_is_one_step_away(): void
    {
        $game = $this->bound('astrakhan', 'saraichuk', self::hand(camels: 1, guards: 1), ['raiders' => 0]);
        $this->assertSame(['guards' => 1], (new ShoppingList($game, $game['teams'][0]))->spare());

        $game['raiders'] = CaravanBoard::RAIDER_STEPS - 1;
        $list = new ShoppingList($game, $game['teams'][0]);
        $this->assertSame([], $list->needs());
        $this->assertArrayNotHasKey('guards', $list->spare());

        $game['teams'][0]['hand']['guards'] = 0;
        $this->assertSame(['guards' => 1], (new ShoppingList($game, $game['teams'][0]))->needs());
    }

    public function test_it_offers_its_most_spare_kind_for_the_first_card_it_needs(): void
    {
        $game = $this->bound('jend', 'otrar', self::hand(horses: 2, donkeys: 1));
        $this->assertSame(['offer', ['give' => ['horses' => 1], 'want' => ['camels' => 1]]], CaravanBots::make('greedy', $this->pick())->act($game, 'a'));
    }

    public function test_it_offers_two_for_one_when_the_way_is_closed_without_that_card_and_it_holds_three_to_spare(): void
    {
        $game = $this->bound('jend', 'otrar', self::hand(horses: 3));
        $this->assertSame(['offer', ['give' => ['horses' => 2], 'want' => ['camels' => 1]]], CaravanBots::make('greedy', $this->pick())->act($game, 'a'));
    }

    public function test_it_makes_one_offer_a_turn_and_the_loner_none(): void
    {
        $game = $this->bound('jend', 'otrar', self::hand(horses: 2));
        $bot = CaravanBots::make('greedy', $this->pick());
        $this->assertSame('offer', $bot->act($game, 'a')[0]);
        $this->assertNotSame('offer', $bot->act($game, 'a')[0]);
        $this->assertNotSame('offer', CaravanBots::make('loner', $this->pick())->act($game, 'a')[0]);
    }

    public function test_it_confirms_an_answer_that_gives_it_a_needed_card_and_not_one_that_does_not(): void
    {
        $game = $this->bound('jend', 'otrar', self::hand(horses: 2, camels: 1));
        $game['offer'] = ['id' => 1, 'from' => 'a', 'give' => ['horses' => 1], 'want' => ['camels' => 1], 'answers' => [
            'b' => ['id' => 2, 'answer' => 'accept'],
        ]];
        $this->assertSame(['confirm', ['with' => 'b', 'answer' => 2]], CaravanBots::make('greedy', $this->pick())->act($game, 'a'));

        $game['offer'] = ['id' => 1, 'from' => 'a', 'give' => ['camels' => 1], 'want' => ['horses' => 1], 'answers' => [
            'b' => ['id' => 2, 'answer' => 'accept'],
        ]];   // that would hand away a camel it needs, for a horse
        $this->assertNotSame('confirm', CaravanBots::make('greedy', $this->pick())->act($game, 'a')[0]);

        $game['offer'] = ['id' => 1, 'from' => 'a', 'give' => ['horses' => 1], 'want' => ['camels' => 1], 'answers' => [
            'b' => ['id' => 5, 'answer' => 'counter', 'give' => ['camels' => 1], 'want' => ['horses' => 1]],
        ]];
        $this->assertSame(['confirm', ['with' => 'b', 'answer' => 5]], CaravanBots::make('greedy', $this->pick())->act($game, 'a'));
    }

    public function test_it_accepts_a_useful_offer_and_a_two_for_one_gift_and_declines_the_rest(): void
    {
        $game = $this->bound('jend', 'otrar', self::hand(horses: 2, donkeys: 1));
        $bot = CaravanBots::make('greedy', $this->pick());
        $answer = fn (array $give, array $want): array => $bot->answer($game, 'a', ['id' => 4, 'from' => 'b', 'give' => $give, 'want' => $want, 'answers' => []]);

        $this->assertSame(['respond', ['offer' => 4, 'answer' => 'accept']], $answer(['camels' => 1], ['horses' => 1]));   // gives a needed camel
        $this->assertSame(['respond', ['offer' => 4, 'answer' => 'accept']], $answer(['guards' => 2], ['horses' => 1]));   // a gift: two for one
        $this->assertSame(['respond', ['offer' => 4, 'answer' => 'decline']], $answer(['guards' => 1], ['horses' => 1]));   // fair, but of no use
        $this->assertSame(['respond', ['offer' => 4, 'answer' => 'decline']], $answer(['camels' => 1], ['horses' => 3]));   // it does not hold that much
    }

    public function test_it_counters_with_a_spare_card_when_asked_for_a_card_it_needs(): void
    {
        $game = $this->bound('jend', 'otrar', self::hand(camels: 1, horses: 2), ['raiders' => CaravanBoard::RAIDER_STEPS - 1]);   // needs a camel and a guard
        $bot = CaravanBots::make('greedy', $this->pick());

        $this->assertSame(['respond', ['offer' => 4, 'answer' => 'counter', 'give' => ['horses' => 1], 'want' => ['guards' => 1]]],
            $bot->answer($game, 'a', ['id' => 4, 'from' => 'b', 'give' => ['guards' => 1], 'want' => ['camels' => 1], 'answers' => []]));
    }

    public function test_the_loner_declines_even_a_gift(): void
    {
        $game = $this->bound('jend', 'otrar', self::hand(horses: 2));

        $this->assertSame(['respond', ['offer' => 4, 'answer' => 'decline']],
            CaravanBots::make('loner', $this->pick())->answer($game, 'a', ['id' => 4, 'from' => 'b', 'give' => ['camels' => 2], 'want' => ['horses' => 1], 'answers' => []]));
    }

    public function test_it_lays_the_animal_its_way_needs_even_when_it_holds_none(): void
    {
        $game = $this->bound('jend', 'otrar', self::hand(horses: 2), ['phase' => 'lay']);

        $this->assertSame(['lay', ['road' => 'jend-kyzylkum', 'animal' => 'camels']], CaravanBots::make('greedy', $this->pick())->act($game, 'a'));
    }

    public function test_the_sensible_bots_really_trade_in_a_seeded_game(): void
    {
        $trades = 0;
        for ($seed = 1; $seed <= 10; $seed++) {
            [$result] = CaravanSimulator::seeded($seed, ['greedy', 'amulet', 'greedy', 'greedy'], $seed);
            $trades += count(array_filter($result['stats']['events'], fn (array $e): bool => $e['type'] === 'trade'));
            $this->assertSame([], $result['violations'], "seed {$seed}");
        }
        $this->assertGreaterThan(4, $trades);
    }
}
