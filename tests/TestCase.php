<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Facades\DB;

abstract class TestCase extends BaseTestCase
{
    /** Runs before RefreshDatabase migrates — guarantees the app schema + PostGIS exist. */
    protected function beforeRefreshingDatabase()
    {
        // A cached config (bootstrap/cache/config.php) makes Laravel ignore phpunit.xml, and
        // migrate:fresh then empties the dev database (it did, 2026-12-22). Refuse before it runs.
        $database = (string) DB::connection('pgsql')->getDatabaseName();
        if (! app()->environment('testing') || ! str_starts_with($database, 'learningportal_test')) {
            fwrite(STDERR, "\nRefusing to refresh database '{$database}' in environment '".app()->environment()
                ."'. Run php artisan config:clear and use a learningportal_test* database.\n");
            exit(1);
        }

        DB::connection('pgsql')->statement('CREATE EXTENSION IF NOT EXISTS postgis');
        DB::connection('pgsql')->statement('CREATE SCHEMA IF NOT EXISTS app');
    }
}
