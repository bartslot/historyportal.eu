<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan\V3;

use App\Services\Caravan\V3\CaravanBoard;
use PHPUnit\Framework\TestCase;

/** The v3 board (spec M1 to M5, compact board): cities, villages, roads with their land, boats, market rates, the stack. */
final class BoardTest extends TestCase
{
    public function test_the_board_is_fifteen_cities_thirteen_villages_two_camps_thirty_eight_roads_eight_boats_and_four_path_legs(): void
    {
        $ids = array_column(CaravanBoard::CITIES, 'id');
        $villages = array_column(array_filter(CaravanBoard::CITIES, fn (array $c): bool => $c['village']), 'id');
        $this->assertCount(30, $ids);
        $this->assertCount(15, $villages);                 // thirteen villages and the two camps
        $this->assertSame(['syr-camp', 'amu-camp'], array_column(array_filter(CaravanBoard::CITIES, fn (array $c): bool => $c['camp'] ?? false), 'id'));
        $this->assertCount(4, CaravanBoard::PATHS);
        foreach (CaravanBoard::PATHS as $path) {
            $this->assertSame("{$path['a']}-{$path['b']}", $path['id']);
            $this->assertContains($path['a'], $ids);
            $this->assertContains($path['b'], $ids);
        }
        $this->assertCount(38, CaravanBoard::ROADS);
        $this->assertCount(8, CaravanBoard::BOATS);
        foreach (CaravanBoard::ROADS as $road) {
            $this->assertSame("{$road['a']}-{$road['b']}", $road['id']);
            $this->assertContains($road['a'], $ids);
            $this->assertContains($road['b'], $ids);
            $this->assertArrayHasKey($road['land'], CaravanBoard::LAND);
        }
        foreach (CaravanBoard::BOATS as $boat) {
            $this->assertSame("{$boat['a']}-{$boat['b']}", $boat['id']);
            $this->assertNotContains($boat['a'], $villages, "{$boat['id']} starts in a city");
            $this->assertNotContains($boat['b'], $villages, "{$boat['id']} ends in a city");
            $this->assertContains($boat['water'], ['Caspian', 'Aral Sea', 'Syr Darya', 'Amu Darya']);
        }
        $this->assertEquals(['steppe' => 18, 'desert' => 12, 'mountains' => 8], array_count_values(array_column(CaravanBoard::ROADS, 'land')));
        $this->assertSame('astrakhan', CaravanBoard::START);
        $this->assertSame('astrakhan-derbent', CaravanBoard::boatBetween('derbent', 'astrakhan')['id']);
        $this->assertNull(CaravanBoard::roadBetween('astrakhan', 'derbent'));        // by land it is via the Terek ford
        $this->assertNotNull(CaravanBoard::roadBetween('astrakhan', 'terek'));
        $this->assertNotNull(CaravanBoard::roadBetween('terek', 'derbent'));
        $this->assertNull(CaravanBoard::roadBetween('astrakhan', 'kashgar'));
        $this->assertTrue(CaravanBoard::isVillage('terek'));
        $this->assertFalse(CaravanBoard::isVillage('derbent'));
        $this->assertFalse(CaravanBoard::isVillage('astrakhan'));
        $this->assertFalse(CaravanBoard::isVillage('nowhere'));
    }

    public function test_every_stop_has_two_ways_out_and_is_reachable_from_astrakhan(): void
    {
        $dist = CaravanBoard::distances(CaravanBoard::START);
        $this->assertCount(30, $dist);
        foreach (CaravanBoard::CITIES as $city) {
            $this->assertGreaterThanOrEqual(2, count(CaravanBoard::edges($city['id'])), "{$city['id']} is a dead end");
        }
    }

    public function test_a_citys_market_rate_follows_its_journeys_from_astrakhan_and_a_village_has_none(): void
    {
        $dist = CaravanBoard::distances(CaravanBoard::START);
        foreach (CaravanBoard::CITIES as $city) {
            if ($city['village']) {
                $this->assertNull($city['rate'], "{$city['id']} is a village");

                continue;
            }
            $d = $dist[$city['id']];
            $rate = match (true) {
                $d === 0 => null,
                $d === 1 => [3, 1],
                $d <= 3 => [2, 1],
                $d === 4 => [1, 1],
                default => [1, 2],
            };
            $this->assertSame($rate, $city['rate'], "{$city['id']} is {$d} journeys from Astrakhan");
        }
    }

    public function test_the_land_decides_which_animal_walks_a_road(): void
    {
        foreach (CaravanBoard::ANIMALS as $animal) {
            $this->assertTrue(CaravanBoard::fits($animal, 'steppe'));
        }
        $this->assertSame([true, false, false], [CaravanBoard::fits('camels', 'desert'), CaravanBoard::fits('horses', 'desert'), CaravanBoard::fits('donkeys', 'desert')]);
        $this->assertSame([false, false, true], [CaravanBoard::fits('camels', 'mountains'), CaravanBoard::fits('horses', 'mountains'), CaravanBoard::fits('donkeys', 'mountains')]);
        $this->assertFalse(CaravanBoard::fits('camels', 'sea'));
    }

    public function test_the_stack_is_forty_nine_cards_with_one_amulet_and_deals_a_table_of_five(): void
    {
        $this->assertSame(49, array_sum(CaravanBoard::STACK));
        $this->assertSame([...CaravanBoard::CARDS, 'amulet'], array_keys(CaravanBoard::STACK));
        $this->assertSame(1, CaravanBoard::STACK['amulet']);
        $this->assertGreaterThanOrEqual(CaravanBoard::HAND * CaravanBoard::MAX_TEAMS, array_sum(CaravanBoard::STACK));
    }

    public function test_the_config_carries_what_a_screen_draws(): void
    {
        $this->assertSame(
            ['cities', 'roads', 'boats', 'paths', 'land', 'animals', 'breeds', 'cards', 'rounds', 'start', 'seconds', 'amulet_price', 'boat_fare', 'seal_points', 'goods', 'good_sources', 'good_prices', 'good_price', 'good_supply'],
            array_keys(CaravanBoard::config()),
        );
    }

    public function test_one_card_sells_for_silver_by_the_journeys_from_astrakhan_and_a_village_buys_nothing(): void
    {
        $dist = CaravanBoard::distances(CaravanBoard::START);
        foreach (CaravanBoard::CITIES as $city) {
            $silver = match (true) {
                $city['village'] => null,
                $dist[$city['id']] <= 2 => 1,
                $dist[$city['id']] <= 4 => 2,
                default => 3,
            };
            $this->assertSame($silver, $city['silver'], "{$city['id']} is {$dist[$city['id']]} journeys from Astrakhan");
        }
        $this->assertSame(3, CaravanBoard::SEAL_POINTS);
    }

    public function test_a_river_path_runs_beside_each_river_boat_only_and_adds_no_shortcut(): void
    {
        $rivers = array_column(array_filter(CaravanBoard::BOATS, fn (array $b): bool => str_ends_with($b['water'], 'Darya')), 'id');
        $this->assertSame(['jend-chach', 'urgench-bukhara'], $rivers);
        $this->assertSame('jend-syr-camp', CaravanBoard::pathBetween('syr-camp', 'jend')['id']);
        $this->assertNull(CaravanBoard::pathBetween('jend', 'chach'));
        $this->assertTrue(CaravanBoard::isCamp('amu-camp'));
        $this->assertFalse(CaravanBoard::isCamp('terek'));
        $this->assertSame(2, CaravanBoard::distances('jend', false)['chach']);   // on foot along the river
        $this->assertSame(1, CaravanBoard::distances('jend')['chach']);          // by boat
    }
}
