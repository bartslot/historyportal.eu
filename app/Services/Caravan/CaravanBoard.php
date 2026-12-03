<?php

declare(strict_types=1);

namespace App\Services\Caravan;

/**
 * The caravan game's board, v2 (docs/superpowers/specs/2026-12-03-silk-road-routes-game-design.md): ten
 * Silk Road cities around 1340, twelve roads between them, three animals. Pure data. Every number is a
 * draft the tester tunes; this file is their one home.
 */
final class CaravanBoard
{
    public const ANIMALS = ['camels', 'horses', 'donkeys'];

    public const START = 'tana';

    /** Animal cards each team gets at the start of every round. */
    public const HAND = 5;

    public const ROUNDS = 3;

    public const PHASE_SECONDS = ['lay' => 45, 'travel' => 60];

    public const MAX_TEAMS = 15;

    /**
     * Pegolotti's seven (the walkthrough's coordinates), Ibn Battuta's Bukhara and Samarkand, and Kashgar.
     * `label`: the side of its icon the class board writes the name on (below, above, left, right), so no
     * name covers another name, an icon or an animal (F3).
     */
    public const CITIES = [
        ['id' => 'tana', 'name' => 'Tana', 'lng' => 39.42, 'lat' => 47.11, 'label' => 'below'],
        ['id' => 'astrakhan', 'name' => 'Astrakhan', 'lng' => 48.03, 'lat' => 46.35, 'label' => 'below'],
        ['id' => 'saray', 'name' => 'Saray', 'lng' => 47.40, 'lat' => 47.15, 'label' => 'above'],
        ['id' => 'saraichuk', 'name' => 'Saraichuk', 'lng' => 51.73, 'lat' => 47.47, 'label' => 'above'],
        ['id' => 'urgench', 'name' => 'Urgench', 'lng' => 59.16, 'lat' => 42.33, 'label' => 'left'],
        ['id' => 'otrar', 'name' => 'Otrar', 'lng' => 68.30, 'lat' => 42.85, 'label' => 'above'],
        ['id' => 'almaliq', 'name' => 'Almaliq', 'lng' => 80.85, 'lat' => 44.05, 'label' => 'above'],
        ['id' => 'bukhara', 'name' => 'Bukhara', 'lng' => 64.42, 'lat' => 39.77, 'label' => 'left'],
        ['id' => 'samarkand', 'name' => 'Samarkand', 'lng' => 66.98, 'lat' => 39.67, 'label' => 'below'],
        ['id' => 'kashgar', 'name' => 'Kashgar', 'lng' => 75.99, 'lat' => 39.47, 'label' => 'below'],
    ];

    /**
     * Undirected; the id is `a-b`. `badge`: where the class board draws the road's animal, as [x, y] in
     * animal-picture sizes from the road's middle, where roads crowd (F3); without it, the middle.
     */
    public const ROADS = [
        ['id' => 'tana-astrakhan', 'a' => 'tana', 'b' => 'astrakhan', 'badge' => [1.0, 0.2]],
        ['id' => 'tana-saray', 'a' => 'tana', 'b' => 'saray', 'badge' => [-1.0, -0.2]],
        ['id' => 'astrakhan-saray', 'a' => 'astrakhan', 'b' => 'saray', 'badge' => [1.6, 0.45]],
        ['id' => 'saray-saraichuk', 'a' => 'saray', 'b' => 'saraichuk'],
        ['id' => 'saraichuk-urgench', 'a' => 'saraichuk', 'b' => 'urgench'],
        ['id' => 'urgench-otrar', 'a' => 'urgench', 'b' => 'otrar'],
        ['id' => 'otrar-almaliq', 'a' => 'otrar', 'b' => 'almaliq'],
        ['id' => 'urgench-bukhara', 'a' => 'urgench', 'b' => 'bukhara'],
        ['id' => 'bukhara-samarkand', 'a' => 'bukhara', 'b' => 'samarkand', 'badge' => [0.0, -0.7]],
        ['id' => 'samarkand-otrar', 'a' => 'samarkand', 'b' => 'otrar'],
        ['id' => 'samarkand-kashgar', 'a' => 'samarkand', 'b' => 'kashgar'],
        ['id' => 'kashgar-almaliq', 'a' => 'kashgar', 'b' => 'almaliq'],
    ];

    /** @return array{id: string, a: string, b: string, badge?: array{0: float, 1: float}}|null */
    public static function road(string $id): ?array
    {
        foreach (self::ROADS as $road) {
            if ($road['id'] === $id) {
                return $road;
            }
        }

        return null;
    }

    /** The road between two cities, either way round. @return array{id: string, a: string, b: string}|null */
    public static function roadBetween(string $a, string $b): ?array
    {
        foreach (self::ROADS as $road) {
            if (($road['a'] === $a && $road['b'] === $b) || ($road['a'] === $b && $road['b'] === $a)) {
                return $road;
            }
        }

        return null;
    }

    /** The board as the device page and the class board get it, once (not in every poll). */
    public static function config(): array
    {
        return ['cities' => self::CITIES, 'roads' => self::ROADS, 'animals' => self::ANIMALS, 'rounds' => self::ROUNDS, 'start' => self::START];
    }
}
