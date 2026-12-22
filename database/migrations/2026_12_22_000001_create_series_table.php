<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * A series of lessons, as a streaming service has series and loose films (Bart, 2026-12-21: "our
 * primary school lesson about Mesopotamia can be this, a series of lessons"). A lesson is one
 * episode of at most one series; without a series it stays a lesson on its own.
 *
 * Not title_series: that column only picks the title poster a lesson wears.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('series', function (Blueprint $table) {
            $table->id();
            $table->foreignId('teacher_id')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            // The link a teacher shares (/series/CODE), random like a lesson code.
            $table->string('code', 8)->unique();
            $table->timestamps();
        });

        Schema::table('lessons', function (Blueprint $table) {
            // Deleting a series must never delete the lessons in it, so this one foreign key
            // sets null instead of cascading.
            $table->foreignId('series_id')->nullable()->after('title_series')->constrained('series')->nullOnDelete();
            $table->unsignedSmallInteger('episode_number')->nullable()->after('series_id');
        });
    }

    public function down(): void
    {
        Schema::table('lessons', function (Blueprint $table) {
            $table->dropConstrainedForeignId('series_id');
            $table->dropColumn('episode_number');
        });
        Schema::dropIfExists('series');
    }
};
