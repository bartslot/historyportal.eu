<?php

declare(strict_types=1);

namespace Tests\Feature\Caravan;

use Tests\TestCase;

final class CaravanSimulateCommandTest extends TestCase
{
    public function test_it_plays_bot_games_and_reports_the_balance(): void
    {
        $this->artisan('caravan:simulate', ['--games' => 4, '--bots' => 'greedy,amulet,loner,random'])
            ->expectsOutputToContain('Games: 4')
            ->expectsOutputToContain('Strategy random')
            ->expectsOutputToContain('Broken rules: 0')
            ->assertSuccessful();
    }

    public function test_it_wants_two_to_five_bots(): void
    {
        $this->artisan('caravan:simulate', ['--bots' => 'greedy'])->assertFailed();
        $this->artisan('caravan:simulate', ['--bots' => 'greedy,greedy,greedy,greedy,greedy,greedy'])->assertFailed();
    }
}
