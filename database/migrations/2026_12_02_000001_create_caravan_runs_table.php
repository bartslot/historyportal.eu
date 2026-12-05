<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * One caravan game played on team devices (App\Services\Caravan\CaravanGame). The whole game is one
 * JSON state, written under a row lock; `version` goes up on every write so a poll can answer
 * "unchanged". Personal-data free: teams are flags, devices are not recorded. Deleted when its scene
 * opens a new game, and once expires_at has passed.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('caravan_runs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lesson_id')->constrained()->cascadeOnDelete();
            $table->foreignId('scene_id')->nullable()->constrained()->cascadeOnDelete();
            $table->char('code', 4)->unique();
            $table->json('state');
            $table->unsignedInteger('version')->default(0);
            $table->timestamp('expires_at')->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('caravan_runs');
    }
};
