<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * A lesson code a teacher replaced keeps opening the lesson: the old code is on boards, worksheets
 * and in the class chat. One row per old code; the code stays taken so nobody else can claim it.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lesson_code_redirects', function (Blueprint $table) {
            $table->id();
            $table->string('code', 8)->unique();
            $table->foreignId('lesson_id')->constrained()->cascadeOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lesson_code_redirects');
    }
};
