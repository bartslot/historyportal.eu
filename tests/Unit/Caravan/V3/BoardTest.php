<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan\V3;

use App\Services\Caravan\V3\CaravanBoard;
use PHPUnit\Framework\TestCase;

/** The v3 map (spec M1 to M5): towns, roads with their land, boats, market rates, the stack. */
final class BoardTest extends TestCase
{
    public function test_the_map_is_fifteen_towns_twenty_two_roads_and_three_boats(): void
    {
        $ids = array_column(CaravanBoard::CITIES, 'id');
        $this->assertCount(15, $ids);
        $this->assertCount(22, CaravanBoard::ROADS);
        $this->assertCount(3, CaravanBoard::BOATS);
        foreach (CaravanBoard::ROADS as $road) {
            $this->assertSame("{$road['a']}-{$road['b']}", $road['id']);
            $this->assertContains($road['a'], $ids);
            $this->assertContains($road['b'], $ids);
            $this->assertArrayHasKey($road['land'], CaravanBoard::LAND);
        }
        foreach (CaravanBoard::BOATS as $boat) {
            $this->assertNotNull(CaravanBoard::roadBetween($boat['a'], $boat['b']), "{$boat['id']} runs beside a road");
        }
        $this->assertSame(['steppe' => 12, 'desert' => 6, 'mountains' => 4], array_count_values(array_column(CaravanBoard::ROADS, 'land')));
        $this->assertSame('tana-saray', CaravanBoard::roadBetween('saray', 'tana')['id']);
        $this->assertSame('astrakhan-saray', CaravanBoard::boatBetween('saray', 'astrakhan')['id']);
        $this->assertNull(CaravanBoard::boatBetween('tana', 'saray'));
        $this->assertNull(CaravanBoard::roadBetween('tana', 'kashgar'));
    }

    public function test_every_town_is_reachable_and_its_market_rate_follows_its_distance_from_tana(): void
    {
        $dist = CaravanBoard::distances(CaravanBoard::START);
        $this->assertCount(15, $dist);
        foreach (CaravanBoard::CITIES as $city) {
            $d = $dist[$city['id']];
            $rate = match (true) {
                $d === 0 => null,
                $d === 1 => [3, 1],
                $d <= 3 => [2, 1],
                $d === 4 => [1, 1],
                default => [1, 2],
            };
            $this->assertSame($rate, $city['rate'], "{$city['id']} is {$d} journeys from Tana");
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

    public function test_the_stack_is_forty_cards_with_one_amulet_and_deals_a_table_of_five(): void
    {
        $this->assertSame(40, array_sum(CaravanBoard::STACK));
        $this->assertSame([...CaravanBoard::CARDS, 'amulet'], array_keys(CaravanBoard::STACK));
        $this->assertSame(1, CaravanBoard::STACK['amulet']);
        $this->assertGreaterThanOrEqual(CaravanBoard::HAND * CaravanBoard::MAX_TEAMS, array_sum(CaravanBoard::STACK));
    }

    public function test_the_config_carries_what_a_screen_draws(): void
    {
        $this->assertSame(
            ['cities', 'roads', 'boats', 'land', 'animals', 'cards', 'rounds', 'start', 'seconds', 'amulet_price'],
            array_keys(CaravanBoard::config()),
        );
    }
}
