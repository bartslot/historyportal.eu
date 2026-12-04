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

    public function test_it_plays_the_games_rules_by_default_and_names_a_variant(): void
    {
        $this->artisan('caravan:simulate', ['--games' => 2])
            ->expectsOutputToContain("Variant: families,trade-pays (the game's rules)")
            ->assertSuccessful();
        $this->artisan('caravan:simulate', ['--games' => 2, '--variant' => 'none'])
            ->expectsOutputToContain('Variant: none')->assertSuccessful();
        $this->artisan('caravan:simulate', ['--games' => 2, '--variant' => 'families'])
            ->expectsOutputToContain('Variant: families')->assertSuccessful();
        $this->artisan('caravan:simulate', ['--games' => 2, '--variant' => 'trade-pays'])
            ->expectsOutputToContain('Variant: trade-pays')->assertSuccessful();
        $this->artisan('caravan:simulate', ['--games' => 3, '--variant' => 'families,trade-pays'])
            ->expectsOutputToContain('Variant: families,trade-pays')
            ->expectsOutputToContain('Broken rules: 0')
            ->assertSuccessful();
    }

    public function test_an_unknown_variant_is_an_error(): void
    {
        $this->artisan('caravan:simulate', ['--variant' => 'free-gold'])->assertFailed();
    }
}
