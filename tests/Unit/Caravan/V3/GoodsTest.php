<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan\V3;

use App\Services\Caravan\CaravanRefused;
use App\Services\Caravan\V3\CaravanBoard;
use App\Services\Caravan\V3\Sim\CaravanInvariants;
use App\Services\Caravan\V3\Sim\CaravanLedger;

/** Trade goods (spec G): glass, silk and spices, bought with silver at their source, sold for more far from it. */
final class GoodsTest extends RulesCase
{
    private function at(string $city, int $silver = 10, array $goods = [], array $over = []): array
    {
        return $this->game(['contarini' => ['city' => $city, 'silver' => $silver, 'goods' => $goods + self::goods()], 'pisani' => ['silver' => 0]], $over);
    }

    private static function goods(int $glass = 0, int $silk = 0, int $spices = 0): array
    {
        return ['glass' => $glass, 'silk' => $silk, 'spices' => $spices];
    }

    public function test_the_board_has_three_goods_with_sources_prices_and_supply(): void
    {
        $this->assertSame(['glass', 'silk', 'spices'], CaravanBoard::GOODS);
        $this->assertSame(['glass' => ['astrakhan'], 'silk' => ['kashgar', 'samarkand', 'bukhara'], 'spices' => ['tabriz', 'merv']], CaravanBoard::GOOD_SOURCES);
        $this->assertSame([2, 8, 4], [CaravanBoard::GOOD_PRICE, CaravanBoard::GOOD_SUPPLY, CaravanBoard::START_SILVER]);
    }

    public function test_a_good_sells_for_more_the_further_it_is_from_its_nearest_source(): void
    {
        $this->assertSame([2, 4, 4], [CaravanBoard::goodPrice('astrakhan', 'glass'), CaravanBoard::goodPrice('astrakhan', 'silk'), CaravanBoard::goodPrice('astrakhan', 'spices')]);
        $this->assertSame([6, 2, 2], [CaravanBoard::goodPrice('kashgar', 'glass'), CaravanBoard::goodPrice('kashgar', 'silk'), CaravanBoard::goodPrice('samarkand', 'silk')]);
        $this->assertSame([null, null], [CaravanBoard::goodPrice('terek', 'silk'), CaravanBoard::goodPrice('syr-camp', 'glass')]);
        foreach (CaravanBoard::CITIES as $city) {
            foreach (CaravanBoard::GOODS as $good) {
                $near = min(array_map(fn (string $s): int => CaravanBoard::distances($s)[$city['id']], CaravanBoard::GOOD_SOURCES[$good]));
                $this->assertSame($city['village'] ? null : ($near <= 2 ? 2 : ($near <= 4 ? 4 : 6)), CaravanBoard::goodPrice($city['id'], $good), "{$good} in {$city['id']}");
            }
        }
    }

    public function test_the_config_shows_goods_sources_prices_and_supply(): void
    {
        $config = CaravanBoard::config();

        $this->assertSame(['glass', 'silk', 'spices'], $config['goods']);
        $this->assertSame(CaravanBoard::GOOD_SOURCES, $config['good_sources']);
        $this->assertSame([2, 8], [$config['good_price'], $config['good_supply']]);
        $this->assertSame(['glass' => 2, 'silk' => 4, 'spices' => 4], $config['good_prices']['astrakhan']);
        $this->assertArrayNotHasKey('terek', $config['good_prices']);
    }

    public function test_a_team_starts_with_silver_and_no_goods_and_goods_are_no_cards(): void
    {
        $team = $this->baseRules()->newTeam('a', self::NOW);

        $this->assertSame([4, self::goods()], [$team['silver'], $team['goods']]);
        $this->assertSame(array_keys(self::hand()), array_keys($team['hand']));
        $this->assertSame([], array_intersect(CaravanBoard::GOODS, CaravanBoard::CARDS, array_keys(CaravanBoard::STACK)));
    }

    public function test_buying_at_a_source_costs_silver_and_gives_goods(): void
    {
        [$game, $team] = $this->act($this->baseRules(), $this->at('samarkand'), 'buy', ['good' => 'silk', 'n' => 3]);

        $this->assertSame([4, self::goods(silk: 3)], [$team['silver'], $team['goods']]);
        $this->assertSame(['buy', 'contarini', 'silk', 3, 6], [self::lastEvent($game)['type'], self::lastEvent($game)['flag'], self::lastEvent($game)['good'], self::lastEvent($game)['n'], self::lastEvent($game)['silver']]);
        [, $team] = $this->act($this->baseRules(), $this->at('astrakhan'), 'buy', ['good' => 'glass', 'n' => '2']);
        $this->assertSame([6, 2], [$team['silver'], $team['goods']['glass']]);
    }

    public function test_buying_is_refused_away_from_the_source_without_silver_or_supply_and_for_bad_input(): void
    {
        $rules = $this->baseRules();
        $buy = fn (array $game, array $in, string $flag = 'contarini') => fn () => $this->act($rules, $game, 'buy', $in, $flag);

        $this->assertRefused('not_source', $buy($this->at('kashgar'), ['good' => 'glass', 'n' => 1]));
        $this->assertRefused('not_source', $buy($this->at('terek'), ['good' => 'glass', 'n' => 1]));
        $this->assertRefused('no_silver', $buy($this->at('astrakhan', 3), ['good' => 'glass', 'n' => 2]));
        $this->assertRefused('bad_card', $buy($this->at('astrakhan'), ['good' => 'pearls', 'n' => 1]));
        $this->assertRefused('empty', $buy($this->at('astrakhan'), ['good' => 'glass', 'n' => 0]));
        $this->assertRefused('empty', $buy($this->at('astrakhan'), ['good' => 'glass', 'n' => 1.5]));
        $this->assertRefused('empty', $buy($this->at('astrakhan'), ['good' => 'glass', 'n' => '1.0']));
        $this->assertRefused('empty', $buy($this->at('astrakhan'), ['good' => 'glass']));
        $this->assertRefused('not_your_turn', $buy($this->at('astrakhan'), ['good' => 'glass', 'n' => 1], 'pisani'));
        $this->assertRefused('wrong_phase', $buy($this->at('astrakhan', over: ['phase' => 'lay']), ['good' => 'glass', 'n' => 1]));
        $this->assertSame('Not enough silver.', CaravanRefused::MESSAGES['no_silver']);
        $this->assertSame('You cannot buy that here.', CaravanRefused::MESSAGES['not_source']);
        $this->assertSame('There is no more of that good.', CaravanRefused::MESSAGES['no_goods_left']);
    }

    public function test_the_supply_is_eight_of_each_good_for_the_whole_table(): void
    {
        $rules = $this->baseRules();
        $game = $this->game(['contarini' => ['city' => 'astrakhan', 'silver' => 20], 'pisani' => ['goods' => self::goods(glass: 7)]]);
        [$game, $team] = $this->act($rules, $game, 'buy', ['good' => 'glass', 'n' => 1]);
        $this->assertSame(1, $team['goods']['glass']);
        $this->assertRefused('no_goods_left', fn () => $this->act($rules, $game, 'buy', ['good' => 'glass', 'n' => 1]));
    }

    public function test_selling_goods_pays_the_price_of_the_city_and_cards_sell_in_the_same_tap(): void
    {
        [$game, $team] = $this->act($this->baseRules(), $this->at('astrakhan', 0, self::goods(silk: 2, glass: 1)), 'sell', ['goods' => ['silk' => 2, 'glass' => 1]]);

        $this->assertSame([10, self::goods()], [$team['silver'], $team['goods']]);   // silk 4 x 2 (Bukhara is 4 journeys away) + glass 2
        $this->assertSame(['sell', ['silk' => 2, 'glass' => 1], 10, 10], [self::lastEvent($game)['type'], self::lastEvent($game)['goods'], self::lastEvent($game)['silver'], self::lastEvent($game)['goods_silver']]);

        [, $team] = $this->act($this->baseRules(), $this->at('astrakhan', 0, self::goods(glass: 1)), 'sell', ['cards' => ['camels' => 1], 'goods' => ['glass' => 1]]);
        $this->assertSame([1 + 2, self::hand(camels: 1, horses: 2, donkeys: 1)], [$team['silver'], $team['hand']]);
    }

    public function test_selling_goods_is_refused_in_a_village_or_camp_for_goods_it_lacks_and_for_nothing(): void
    {
        $rules = $this->baseRules();
        $sell = fn (array $game, array $in) => fn () => $this->act($rules, $game, 'sell', $in);

        $this->assertRefused('no_market', $sell($this->at('terek', 0, self::goods(silk: 1)), ['goods' => ['silk' => 1]]));
        $this->assertRefused('no_market', $sell($this->at('syr-camp', 0, self::goods(silk: 1)), ['goods' => ['silk' => 1]]));
        $this->assertRefused('no_card', $sell($this->at('astrakhan', 0, self::goods(silk: 1)), ['goods' => ['silk' => 2]]));
        $this->assertRefused('bad_card', $sell($this->at('astrakhan'), ['goods' => ['pearls' => 1]]));
        $this->assertRefused('empty', $sell($this->at('astrakhan'), []));
    }

    public function test_goods_are_not_offered_laid_or_lost_to_raiders(): void
    {
        $rules = $this->baseRules();
        $this->assertRefused('bad_card', fn () => $this->act($rules, $this->at('astrakhan', 0, self::goods(silk: 2)), 'offer', ['give' => ['silk' => 1], 'want' => ['camels' => 1]]));
        $this->assertRefused('bad_card', fn () => $this->act($rules, $this->at('astrakhan'), 'offer', ['give' => ['camels' => 1], 'want' => ['silk' => 1]]));
        $this->assertRefused('bad_card', fn () => $this->act($rules, $this->at('saraichuk'), 'market', ['give' => ['camels' => 2, 'horses' => 1], 'take' => ['silk' => 1]]));

        $game = $this->game(['contarini' => ['goods' => self::goods(silk: 3), 'hand' => self::hand(horses: 1, camels: 1)], 'pisani' => ['hand' => self::hand(horses: 1, camels: 1)]], ['phase' => 'travel', 'raiders' => 2, 'roads' => ['astrakhan-terek' => ['animal' => 'horses', 'flag' => 'pisani']]]);
        [$game, $team] = $this->act($this->baseRules(fn (int $sides): int => $sides === 6 ? 6 : 1), $game, 'move', ['city' => 'terek']);
        $this->assertSame(self::goods(silk: 3), $team['goods']);
        $this->assertContains('raid', self::types($game));
    }

    public function test_reset_gives_everyone_the_start_silver_and_no_goods(): void
    {
        $game = $this->at('astrakhan', 9, self::goods(silk: 2));
        $reset = $this->baseRules()->reset($game);

        $this->assertSame([4, self::goods()], [$reset['teams'][0]['silver'], $reset['teams'][0]['goods']]);
    }

    public function test_the_invariants_flag_goods_beyond_the_supply_negative_goods_and_silver_lost_but_for_a_buy(): void
    {
        $game = $this->at('astrakhan', 10);
        $this->assertSame([], CaravanInvariants::check($game, $game));

        $over = $game;
        $over['teams'][0]['goods']['glass'] = 5;
        $over['teams'][1]['goods']['glass'] = 4;
        $this->assertNotSame([], CaravanInvariants::check($over, $game));
        $negative = $game;
        $negative['teams'][0]['goods']['silk'] = -1;
        $this->assertNotSame([], CaravanInvariants::check($negative, $game));

        $bought = $game;
        $bought['teams'][0]['goods']['glass'] = 2;
        $bought['teams'][0]['silver'] = 6;
        $this->assertSame([], CaravanInvariants::check($bought, $game));
        $lost = $game;
        $lost['teams'][0]['silver'] = 6;
        $this->assertNotSame([], CaravanInvariants::check($lost, $game));
        $cheated = $game;
        $cheated['teams'][0]['goods']['glass'] = 2;
        $cheated['teams'][0]['silver'] = 8;
        $this->assertNotSame([], CaravanInvariants::check($cheated, $game));
    }

    public function test_the_ledger_follows_goods_bought_and_sold(): void
    {
        $game = $this->game(['contarini' => ['city' => 'astrakhan', 'silver' => 10, 'hand' => self::hand()], 'pisani' => ['hand' => self::hand()]]);
        $ledger = new CaravanLedger;
        $this->assertSame([], $ledger->follow([], $game));

        [$game] = $this->act($this->baseRules(), $game, 'buy', ['good' => 'glass', 'n' => 3]);
        $this->assertSame([], $ledger->follow($game['events'], $game));
        $broken = $game;
        $broken['teams'][0]['goods']['glass'] = 4;
        $this->assertNotSame([], (new CaravanLedger)->follow($game['events'], $broken));
    }
}
