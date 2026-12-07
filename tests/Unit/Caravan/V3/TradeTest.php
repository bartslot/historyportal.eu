<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan\V3;

/** Spec R4 to R6: Catan trading (the team on turn with the whole table), the market, the Amulet. */
final class TradeTest extends RulesCase
{
    /** Contarini on turn (2 camels, 2 horses, 1 donkey); pisani holds a camel and a guard; doria two donkeys. */
    private function table(array $over = []): array
    {
        return $this->game([
            'contarini' => [],
            'pisani' => ['hand' => self::hand(camels: 1, guards: 1)],
            'doria' => ['hand' => self::hand(donkeys: 2)],
        ], $over);
    }

    public function test_the_team_on_turn_offers_to_the_table_and_trades_with_a_team_that_accepted(): void
    {
        $rules = $this->baseRules();
        [$game] = $this->act($rules, $this->table(), 'offer', ['give' => ['camels' => 1], 'want' => ['guards' => 1]]);
        $this->assertSame(['id' => 1, 'from' => 'contarini', 'give' => ['camels' => 1], 'want' => ['guards' => 1], 'answers' => []], $game['offer']);

        [$game] = $this->act($rules, $game, 'respond', ['offer' => 1, 'answer' => 'decline'], 'doria');
        [$game] = $this->act($rules, $game, 'respond', ['offer' => 1, 'answer' => 'accept'], 'pisani');
        [$game, $team] = $this->act($rules, $game, 'confirm', ['with' => 'pisani', 'answer' => 3]);

        $this->assertSame(self::hand(camels: 1, horses: 2, donkeys: 1, guards: 1), $team['hand']);
        $this->assertSame(self::hand(camels: 2), self::team($game, 'pisani')['hand']);
        $this->assertNull($game['offer']);
        $trade = self::lastEvent($game);
        $this->assertSame(['trade', 'contarini', 'pisani', ['camels' => 1], ['guards' => 1]], [$trade['type'], $trade['from'], $trade['to'], $trade['gave'], $trade['got']]);
        $this->assertSame(['trade', 'contarini'], [$game['phase'], $game['turn']['flag']]);   // trading does not end the turn
    }

    public function test_a_boat_card_is_traded_like_any_card(): void
    {
        $rules = $this->baseRules();
        $game = $this->table(['teams' => array_map(fn (array $t): array => $t['flag'] === 'pisani' ? ['hand' => self::hand(boats: 1)] + $t : $t, $this->table()['teams'])]);
        [$game] = $this->act($rules, $game, 'offer', ['give' => ['camels' => 1], 'want' => ['boats' => 1]]);
        [$game] = $this->act($rules, $game, 'respond', ['offer' => 1, 'answer' => 'accept'], 'pisani');
        [$game, $team] = $this->act($rules, $game, 'confirm', ['with' => 'pisani', 'answer' => $game['offer']['answers']['pisani']['id']]);
        $this->assertSame(self::hand(camels: 1, horses: 2, donkeys: 1, boats: 1), $team['hand']);
    }

    public function test_a_counter_offer_is_traded_as_the_answering_team_put_it(): void
    {
        $rules = $this->baseRules();
        [$game] = $this->act($rules, $this->table(), 'offer', ['give' => ['camels' => 1], 'want' => ['guards' => 1]]);
        [$game] = $this->act($rules, $game, 'respond', ['offer' => 1, 'answer' => 'counter', 'give' => ['donkeys' => 1], 'want' => ['horses' => 1]], 'doria');
        [$game, $team] = $this->act($rules, $game, 'confirm', ['with' => 'doria', 'answer' => 2]);

        $this->assertSame(self::hand(camels: 2, horses: 1, donkeys: 2), $team['hand']);
        $this->assertSame(self::hand(horses: 1, donkeys: 1), self::team($game, 'doria')['hand']);
    }

    public function test_only_the_team_on_turn_offers_and_confirms_and_the_others_only_answer_its_open_offer(): void
    {
        $rules = $this->baseRules();
        $table = $this->table();
        [$open] = $this->act($rules, $table, 'offer', ['give' => ['camels' => 1], 'want' => ['guards' => 1]]);
        [$declined] = $this->act($rules, $open, 'respond', ['offer' => 1, 'answer' => 'decline'], 'doria');

        $this->assertRefused('not_your_turn', fn () => $this->act($rules, $table, 'offer', ['give' => ['camels' => 1], 'want' => ['donkeys' => 1]], 'pisani'));
        $this->assertRefused('not_your_turn', fn () => $this->act($rules, $open, 'confirm', ['with' => 'doria', 'answer' => 2], 'pisani'));
        $this->assertRefused('no_offer', fn () => $this->act($rules, $table, 'respond', ['offer' => 1, 'answer' => 'accept'], 'pisani'));
        $this->assertRefused('own_offer', fn () => $this->act($rules, $open, 'respond', ['offer' => 1, 'answer' => 'accept']));
        $this->assertRefused('stale_offer', fn () => $this->act($rules, $open, 'respond', ['offer' => 9, 'answer' => 'accept'], 'pisani'));
        $this->assertRefused('bad_answer', fn () => $this->act($rules, $open, 'respond', ['offer' => 1, 'answer' => 'maybe'], 'pisani'));
        $this->assertRefused('no_card', fn () => $this->act($rules, $open, 'respond', ['offer' => 1, 'answer' => 'accept'], 'doria'));
        $this->assertRefused('no_answer', fn () => $this->act($rules, $declined, 'confirm', ['with' => 'doria', 'answer' => 2]));
        $this->assertRefused('wrong_phase', fn () => $this->act($rules, array_replace($open, ['phase' => 'lay']), 'respond', ['offer' => 1, 'answer' => 'accept'], 'pisani'));
    }

    public function test_a_confirm_names_the_answer_it_saw_so_a_changed_answer_is_refused(): void
    {
        $rules = $this->baseRules();
        [$game] = $this->act($rules, $this->table(), 'offer', ['give' => ['camels' => 1], 'want' => ['guards' => 1]]);
        [$game] = $this->act($rules, $game, 'respond', ['offer' => 1, 'answer' => 'accept'], 'pisani');                 // answer 2
        [$game] = $this->act($rules, $game, 'respond', ['offer' => 1, 'answer' => 'counter', 'give' => ['guards' => 1], 'want' => ['camels' => 1]], 'pisani');   // answer 3

        $this->assertRefused('stale_offer', fn () => $this->act($rules, $game, 'confirm', ['with' => 'pisani', 'answer' => 2]));
        $this->assertSame(self::hand(camels: 2, horses: 2, donkeys: 1), self::team($game, 'contarini')['hand']);
        [$game, $team] = $this->act($rules, $game, 'confirm', ['with' => 'pisani', 'answer' => 3]);
        $this->assertSame(self::hand(camels: 1, horses: 2, donkeys: 1, guards: 1), $team['hand']);
    }

    public function test_a_yes_is_checked_again_when_the_trade_is_made(): void
    {
        $rules = $this->baseRules();
        [$game] = $this->act($rules, $this->table(['amulet' => 'doria']), 'offer', ['give' => ['camels' => 2], 'want' => ['guards' => 1]]);
        [$game] = $this->act($rules, $game, 'respond', ['offer' => 1, 'answer' => 'accept'], 'pisani');
        [$game] = $this->act($rules, $game, 'amulet', ['pay' => ['camels' => 2]]);              // the camels went to the lord

        $this->assertRefused('no_card', fn () => $this->act($rules, $game, 'confirm', ['with' => 'pisani', 'answer' => 2]));
    }

    public function test_an_offer_gives_and_wants_cards_of_the_game_and_gives_only_what_the_team_holds(): void
    {
        $rules = $this->baseRules();
        $offer = fn (array $give, array $want): \Closure => fn () => $this->act($rules, $this->table(), 'offer', ['give' => $give, 'want' => $want]);

        $this->assertRefused('empty', $offer([], ['guards' => 1]));
        $this->assertRefused('empty', $offer(['camels' => -2], ['guards' => 1]));                  // a negative count is no card
        $this->assertRefused('empty', $offer(['camels' => 1.9], ['guards' => 1]));                 // nor is a fraction
        $this->assertRefused('empty', $offer(['camels' => '1.0'], ['guards' => 1]));
        $this->assertSame(['camels' => 1], $offer(['camels' => '1'], ['guards' => 1])()[0]['offer']['give']);   // a form's "1" is one card
        $this->assertRefused('empty', $offer(['camels' => 1], []));                                // no gifts
        $this->assertRefused('no_card', $offer(['camels' => 5], ['guards' => 1]));
        $this->assertRefused('bad_card', $offer(['camels' => 1], ['silver' => 1]));
    }

    public function test_the_open_offer_closes_when_the_turn_ends(): void
    {
        $rules = $this->baseRules();
        [$game] = $this->act($rules, $this->table(), 'offer', ['give' => ['camels' => 1], 'want' => ['guards' => 1]]);
        [$game] = $this->act($rules, $game, 'done');

        $this->assertSame([null, 'pisani'], [$game['offer'], $game['turn']['flag']]);
    }

    public function test_the_market_hands_out_only_cards_still_in_the_stack(): void
    {
        // Pisani holds all 8 guards: the paper stack has none left, so the market cannot give one.
        $game = $this->game(['contarini' => ['city' => 'saraichuk'], 'pisani' => ['hand' => self::hand(guards: 8)]]);
        $this->assertRefused('none_left', fn () => $this->act($this->baseRules(), $game, 'market', ['give' => ['camels' => 2, 'horses' => 1], 'take' => ['guards' => 1]]));

        // Cards handed in go back into the stack first: giving the last free camels and taking a camel works.
        $camels = $this->game(['contarini' => ['city' => 'saraichuk', 'hand' => self::hand(camels: 3)], 'pisani' => ['hand' => self::hand(camels: 8)]]);
        [, $team] = $this->act($this->baseRules(), $camels, 'market', ['give' => ['camels' => 3], 'take' => ['camels' => 1]]);
        $this->assertSame(self::hand(camels: 1), $team['hand']);
    }

    public function test_the_market_trades_once_a_turn_at_the_towns_rate(): void
    {
        $rules = $this->baseRules();
        $saraichuk = $this->game(['contarini' => ['city' => 'saraichuk'], 'pisani' => []]);
        [$game, $team] = $this->act($rules, $saraichuk, 'market', ['give' => ['camels' => 2, 'horses' => 1], 'take' => ['guards' => 1]]);

        $this->assertSame(self::hand(horses: 1, donkeys: 1, guards: 1), $team['hand']);
        $this->assertTrue($game['turn']['bought']);
        $this->assertSame(['market', ['camels' => 2, 'horses' => 1], ['guards' => 1]], [self::lastEvent($game)['type'], self::lastEvent($game)['gave'], self::lastEvent($game)['got']]);
        $this->assertRefused('already_bought', fn () => $this->act($rules, $game, 'market', ['give' => ['horses' => 1, 'donkeys' => 1, 'guards' => 1], 'take' => ['camels' => 1]]));
        $this->assertRefused('no_market', fn () => $this->act($rules, $this->game(['contarini' => ['city' => 'terek'], 'pisani' => []]), 'market', ['give' => ['camels' => 2, 'horses' => 1], 'take' => ['guards' => 1]]));   // a village has no market
        $this->assertRefused('no_market', fn () => $this->act($rules, $this->game(), 'market', ['give' => ['camels' => 2, 'horses' => 1], 'take' => ['guards' => 1]]));
        $this->assertRefused('bad_rate', fn () => $this->act($rules, $saraichuk, 'market', ['give' => ['camels' => 2], 'take' => ['guards' => 1]]));
        $this->assertRefused('bad_card', fn () => $this->act($rules, $saraichuk, 'market', ['give' => ['camels' => 2, 'horses' => 1], 'take' => ['silver' => 1]]));
        $this->assertRefused('not_your_turn', fn () => $this->act($rules, $saraichuk, 'market', ['give' => ['camels' => 3], 'take' => ['guards' => 1]], 'pisani'));
    }

    public function test_a_market_far_east_gives_two_cards_for_one(): void
    {
        $otrar = $this->game(['contarini' => ['city' => 'otrar'], 'pisani' => []]);
        [, $team] = $this->act($this->baseRules(), $otrar, 'market', ['give' => ['donkeys' => 1], 'take' => ['guards' => 2]]);

        $this->assertSame(self::hand(camels: 2, horses: 2, guards: 2), $team['hand']);
    }

    public function test_the_amulet_costs_two_cards_in_any_town_and_is_taken_from_its_holder(): void
    {
        $rules = $this->baseRules();
        [$game, $team] = $this->act($rules, $this->table(['amulet' => 'doria']), 'amulet', ['pay' => ['camels' => 1, 'horses' => 1]]);

        $this->assertSame(['contarini', self::hand(camels: 1, horses: 1, donkeys: 1)], [$game['amulet'], $team['hand']]);
        $event = self::lastEvent($game);
        $this->assertSame(['amulet', 'doria', 'contarini', false], [$event['type'], $event['from'], $event['to'], $event['drawn']]);
        $this->assertRefused('already_yours', fn () => $this->act($rules, $game, 'amulet', ['pay' => ['camels' => 1, 'donkeys' => 1]]));
        $held = $this->table(['amulet' => 'doria']);
        $this->assertRefused('bad_price', fn () => $this->act($rules, $held, 'amulet', ['pay' => ['camels' => 1]]));
        $this->assertRefused('no_card', fn () => $this->act($rules, $held, 'amulet', ['pay' => ['guards' => 2]]));
        $this->assertRefused('not_your_turn', fn () => $this->act($rules, $held, 'amulet', ['pay' => ['camels' => 1, 'guards' => 1]], 'pisani'));
    }

    public function test_the_amulet_cannot_be_bought_when_nobody_holds_it(): void
    {
        $game = $this->table();
        $this->assertNull($game['amulet']);
        $this->assertRefused('no_holder', fn () => $this->act($this->baseRules(), $game, 'amulet', ['pay' => ['camels' => 1, 'horses' => 1]]));
    }

    public function test_travel_starts_with_the_start_team_when_nobody_holds_the_amulet(): void
    {
        $game = $this->game(['contarini' => [], 'pisani' => [], 'doria' => []], [
            'phase' => 'lay', 'start' => 'pisani', 'roads' => ['astrakhan-saraichuk' => ['animal' => 'horses', 'flag' => 'contarini']],
            'turn' => ['flag' => 'doria', 'index' => 2, 'lap' => 2, 'bought' => false],
        ]);

        [$game] = $this->act($this->baseRules(), $game, 'done', [], 'doria');
        $this->assertSame(['travel', ['pisani', 'doria', 'contarini']], [$game['phase'], $game['order']]);
    }

    public function test_the_amulet_holder_travels_first_and_starts_the_next_round(): void
    {
        $rules = $this->unshuffled();
        $game = $this->game(['contarini' => [], 'pisani' => [], 'doria' => []], [
            'phase' => 'lay', 'amulet' => 'doria', 'roads' => ['astrakhan-saraichuk' => ['animal' => 'horses', 'flag' => 'pisani']],
            'turn' => ['flag' => 'doria', 'index' => 2, 'lap' => 2, 'bought' => false],
        ]);

        [$game] = $this->act($rules, $game, 'done', [], 'doria');
        $this->assertSame(['travel', ['doria', 'contarini', 'pisani']], [$game['phase'], $game['order']]);   // from the Amulet, not the start

        foreach (['doria', 'contarini', 'pisani'] as $flag) {
            [$game] = $this->act($rules, $game, 'done', [], $flag);
        }
        $this->assertSame([2, 1, 'doria', 'doria'], [$game['round'], $game['button'], $game['start'], $game['turn']['flag']]);
    }
}
