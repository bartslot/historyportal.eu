<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Who can find a published lesson: public, unlisted or private (App\Enums\LessonVisibility).
 *
 * Every lesson starts public, which is what all of them were until now. The caravan walkthrough is
 * a part of the caravan lesson and was showing up between the real lessons, so it goes unlisted here.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('lessons', function (Blueprint $table) {
            $table->string('visibility', 16)->default('public')->after('is_public');
            $table->index(['visibility', 'status']);
        });

        DB::table('lessons')->where('topic', 'caravan-walkthrough')->update(['visibility' => 'unlisted']);
    }

    public function down(): void
    {
        Schema::table('lessons', function (Blueprint $table) {
            $table->dropIndex(['visibility', 'status']);
            $table->dropColumn('visibility');
        });
    }
};
