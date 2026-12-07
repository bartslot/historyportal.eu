<?php

declare(strict_types=1);

/*
 * The caravan board game on team devices (App\Services\Caravan). Short polling like the harbour
 * race: SiteGround shared hosting has no websockets.
 */
return [
    // How often a device and the class board read the game (ms).
    'poll_ms' => (int) env('CARAVAN_POLL_MS', 1500),
    // Hours a game may live at most; every new game first deletes the expired ones.
    'ttl_hours' => 24,
    // The merchant families' flags (a JSON array of {id, ...}): the only flag ids a team may pick.
    'flags_path' => resource_path('icons/flags/flags.json'),
];
