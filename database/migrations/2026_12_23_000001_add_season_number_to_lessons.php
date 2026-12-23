<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * A series has seasons (Bart, 2026-12-23: "they have multiple seasons too and episodes"). A season
 * is only a number on the episode: episodes count 1 to n inside each season.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('lessons', function (Blueprint $table) {
            $table->unsignedSmallInteger('season_number')->nullable()->after('series_id');
        });
        DB::table('lessons')->whereNotNull('series_id')->update(['season_number' => 1]);
    }

    public function down(): void
    {
        Schema::table('lessons', function (Blueprint $table) {
            $table->dropColumn('season_number');
        });
    }
};
