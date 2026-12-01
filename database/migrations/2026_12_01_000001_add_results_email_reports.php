<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Email a teacher a report after each class session (results:email-due). The user's switch, and
 * a log so each session is mailed once.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->boolean('results_email')->default(true)->after('locale');
        });

        Schema::create('result_report_sends', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('lesson_id')->constrained()->cascadeOnDelete();
            $table->timestamp('session_started_at');
            $table->json('recipients');
            $table->timestamps();
            $table->unique(['lesson_id', 'session_started_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('result_report_sends');
        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn('results_email');
        });
    }
};
