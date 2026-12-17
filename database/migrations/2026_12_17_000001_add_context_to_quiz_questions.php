<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** The optional line or two the class reads above the question. */
    public function up(): void
    {
        Schema::table('quiz_questions', function (Blueprint $table): void {
            $table->text('context')->nullable()->after('type');
        });
    }

    public function down(): void
    {
        Schema::table('quiz_questions', function (Blueprint $table): void {
            $table->dropColumn('context');
        });
    }
};
