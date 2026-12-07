<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3\Sim;

use App\Services\Caravan\V3\CaravanBoard;

/**
 * Every card accounted for. From the events alone it knows how many cards the hands must hold: a round's draw adds the cards it dealt (kept
 * cards stay, the Amulet card is no hand card), a sale takes the cards sold, a land journey pays one, the market changes it by its rate, buying the
 * Amulet costs its price, a raid takes the losses and the guards spent; goods bought and sold (kept apart from the cards); trades between teams change nothing. Any
 * difference means a rule made or lost a card.
 */
final class CaravanLedger
{
    private int $expected = 0;

    /** Goods the teams must hold together: bought ones in, sold ones out. */
    private int $goods = 0;

    /** @param  list<array>  $events  the events new since the last call @return list<string> */
    public function follow(array $events, array $game): array
    {
        foreach ($events as $e) {
            $this->goods += match ($e['type']) {
                'buy' => $e['n'],
                'sell' => -array_sum($e['goods'] ?? []),
                'order' => -$e['n'],
                default => 0,
            };
            $this->expected += match ($e['type']) {
                'round' => $e['dealt'],
                'amulet' => $e['drawn'] ? 0 : -CaravanBoard::AMULET_PRICE,
                'roll' => -1,
                'bonus' => 1,
                'boat' => -array_sum($e['paid']),
                'market' => array_sum($e['got']) - array_sum($e['gave']),
                'sell' => -array_sum($e['cards']),
                'raid' => -array_sum($e['losses']) - count($e['guarded']),
                default => 0,
            };
        }
        if (! in_array($game['phase'], CaravanBoard::STEPS, true)) {
            return [];
        }
        $held = array_sum(array_map(fn (array $t): int => array_sum($t['hand']), $game['teams']));

        $goods = array_sum(array_map(fn (array $t): int => array_sum($t['goods'] ?? []), $game['teams']));

        return [
            ...($held === $this->expected ? [] : ["the hands hold {$held} cards, the events say {$this->expected}"]),
            ...($goods === $this->goods ? [] : ["the teams hold {$goods} goods, the events say {$this->goods}"]),
        ];
    }
}
