<?php

declare(strict_types=1);

namespace App\Services\Caravan;

/**
 * City news (draft deck): a team hears one piece in every city it arrives in except Almaliq, and
 * Tana's when the game starts. Only the effects live here and in the rules that read them; titles
 * and texts are front-end translation keys (resources/js/caravan/shared/news.js).
 */
final class CaravanNews
{
    public const DECK = ['drought', 'green_grass', 'horse_fair', 'glut', 'demand', 'tax', 'camel_sickness'];

    /** News that names one of the goods, drawn with the die over GOODS. */
    private const WITH_ITEM = ['glut', 'demand'];

    /** Provisions each stop of the road after the news costs more (or less, never under 1). */
    private const ROAD = ['drought' => 1, 'green_grass' => -1];

    /**
     * The news a team hears in the city at `$stop`. Reading: "drawn again" is one roll over the news
     * that can happen here (same odds, and a fixed die can never loop): never the team's last news
     * (the same id, whatever its good), camel sickness only where camels are sold.
     *
     * @param  callable(int): int  $roll
     * @return array{id: string, city: int, item?: string}
     */
    public static function draw(array $team, int $stop, callable $roll): array
    {
        $city = CaravanBoard::stop($stop)['id'];
        $deck = array_values(array_filter(self::DECK, fn (string $id): bool => $id !== ($team['news']['id'] ?? null)
            && ($id !== 'camel_sickness' || CaravanBoard::price($city, 'camels') !== null)));
        $news = ['id' => $deck[$roll(count($deck)) - 1], 'city' => $stop];
        if (in_array($news['id'], self::WITH_ITEM, true)) {
            $news['item'] = CaravanBoard::GOODS[$roll(count(CaravanBoard::GOODS)) - 1];
        }

        return $news;
    }

    /** The team's news if it is about the city at `$stop` (horse fair, glut, tax, camel sickness work there only). */
    public static function at(array $team, int $stop): ?array
    {
        return ($team['news']['city'] ?? null) === $stop ? $team['news'] : null;
    }

    /**
     * What the news does to each stop of the road on to the next city. Reading: the team's news is
     * always its last city's, so it covers the leg it is on, the stop into the next city included.
     */
    public static function roadDelta(array $team): int
    {
        return self::ROAD[$team['news']['id'] ?? ''] ?? 0;
    }
}
