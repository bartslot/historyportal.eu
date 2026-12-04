<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3\Sim;

use App\Services\Caravan\V3\CaravanBoard;
use Closure;

/**
 * A fuzzer: random actions with random, mostly wrong input (cards that do not exist, negative counts, stale offers,
 * roads off the map, turns that are not its own), and now and then it lets the clock run out. The rules must refuse
 * all of it and never break.
 */
final class RandomBot implements CaravanBot
{
    private const ACTIONS = ['done', 'lay', 'move', 'offer', 'respond', 'confirm', 'market', 'amulet', 'sell', 'buy'];

    private const KINDS = [...CaravanBoard::CARDS, 'silver'];

    /** @param  Closure(int): int  $pick  a number from 0 to n - 1 */
    public function __construct(private readonly Closure $pick) {}

    public function name(): string
    {
        return 'random';
    }

    public function act(array $game, string $flag): ?array
    {
        if (($this->pick)(20) === 0) {
            return null;
        }

        return match ($this->one(self::ACTIONS)) {
            'done' => ['done', []],
            'lay' => ['lay', ['road' => $this->one([...array_column(CaravanBoard::ROADS, 'id'), 'nowhere']), 'animal' => $this->one([...CaravanBoard::ANIMALS, 'guards'])]],
            'move' => ['move', ['city' => $this->one([...array_column(CaravanBoard::CITIES, 'id'), ...array_column(CaravanBoard::PATHS, 'a'), ...array_column(CaravanBoard::PATHS, 'b')]), 'by' => $this->one(['road', 'boat'])]],
            'offer' => ['offer', ['give' => $this->cards(), 'want' => $this->cards()]],
            'respond' => $this->answer($game, $flag, $game['offer'] ?? ['id' => 0]),
            'confirm' => ['confirm', ['with' => $this->one(array_column($game['teams'], 'flag')), 'answer' => ($this->pick)(6)]],
            'market' => ['market', ['give' => $this->cards(), 'take' => $this->cards()]],
            'amulet' => ['amulet', ['pay' => $this->cards()]],
            'sell' => ['sell', ['cards' => $this->cards()] + ($this->one([true, false]) ? ['goods' => $this->cards(CaravanBoard::GOODS)] : [])],
            'buy' => ['buy', ['good' => $this->one([...CaravanBoard::GOODS, 'pearls']), 'n' => $this->one([0, 1, 2, 3, 9, -1])]],
        };
    }

    public function answer(array $game, string $flag, array $offer): ?array
    {
        return ['respond', [
            'offer' => $this->one([$offer['id'], $offer['id'] + 1]),
            'answer' => $this->one(['accept', 'decline', 'counter', 'maybe']),
            'give' => $this->cards(),
            'want' => $this->cards(),
        ]];
    }

    private function one(array $list): mixed
    {
        return $list[($this->pick)(count($list))];
    }

    /** One to three random cards; now and then a kind that is not in the game or a negative count. */
    private function cards(?array $kinds = null): array
    {
        $kinds ??= self::KINDS;
        $cards = [];
        for ($k = ($this->pick)(3); $k >= 0; $k--) {
            $kind = $this->one($kinds);
            $cards[$kind] = ($cards[$kind] ?? 0) + 1;
        }
        if (($this->pick)(10) === 0) {
            $cards[$this->one($kinds)] = -2;
        }

        return $cards;
    }
}
