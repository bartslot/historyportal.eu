<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Generate art in the editor's Assets tab (bart, 2026-12-18): one History Lines picture made through the ChatGPT
 * route, ink pass then colour pass (App\Jobs\GenerateLessonArt). The result is a teacher-owned SvgAsset on the
 * lesson's shelf; `ink_path` keeps the pass-1 drawing, since a fix is always both passes again.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lesson_art_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lesson_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('type', 16);
            $table->text('prompt');
            $table->string('reference_key')->nullable();
            $table->string('status', 16)->default('queued');
            $table->string('ink_path')->nullable();
            $table->foreignId('svg_asset_id')->nullable()->constrained()->cascadeOnDelete();
            $table->text('error')->nullable();
            $table->timestamps();
            $table->index(['lesson_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lesson_art_requests');
    }
};
