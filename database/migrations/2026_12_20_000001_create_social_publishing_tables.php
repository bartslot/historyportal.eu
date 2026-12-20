<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Publish > Share to social media (bart, 2026-12-20).
 *
 *  social_accounts  a teacher's connected account per platform; tokens are stored encrypted. Spotify (podcast
 *                   feed) and Skool (community link) keep their settings in `meta` and have no token.
 *  social_renders   one file made from a lesson: a short (its own script), the whole lesson, or its audio.
 *                   One short can go to TikTok, Instagram and YouTube at once, so posts point at a render.
 *  social_posts     one render sent to one platform, with what came back.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('social_accounts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('platform', 16);
            $table->string('external_id')->nullable();
            $table->string('name')->nullable();
            $table->text('access_token')->nullable();
            $table->text('refresh_token')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->json('meta')->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'platform']);
        });

        Schema::create('social_renders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lesson_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('format', 8);
            $table->string('status', 16);
            $table->json('script')->nullable();
            $table->string('title')->nullable();
            $table->text('caption')->nullable();
            $table->string('path')->nullable();
            $table->float('seconds')->nullable();
            $table->unsignedTinyInteger('progress')->default(0);
            $table->text('error')->nullable();
            $table->timestamps();
            $table->index(['lesson_id', 'format']);
        });

        Schema::create('social_posts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('social_render_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('platform', 16);
            $table->string('status', 16);
            $table->string('title')->nullable();
            $table->text('caption')->nullable();
            $table->string('privacy', 32)->nullable();
            $table->json('options')->nullable();
            $table->string('external_id')->nullable();
            $table->string('external_url')->nullable();
            $table->text('error')->nullable();
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
            $table->index(['user_id', 'platform', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('social_posts');
        Schema::dropIfExists('social_renders');
        Schema::dropIfExists('social_accounts');
    }
};
