<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * The lesson's own shelf of pictures that no scene shows yet (the Assets tab's "Not placed"): picked from the
 * library or imported. A list of keys (App\Services\Editor\LessonAssets), each with the type the teacher gave it.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('lessons', function (Blueprint $table) {
            $table->json('asset_shelf')->nullable()->after('story_map');
        });
    }

    public function down(): void
    {
        Schema::table('lessons', function (Blueprint $table) {
            $table->dropColumn('asset_shelf');
        });
    }
};
