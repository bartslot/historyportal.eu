<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Open questions: the class types its own answer. Nothing marks it right or wrong, so the answer
     * row has no verdict (was_correct null) and says it was open, and the teacher reads it.
     */
    public function up(): void
    {
        Schema::table('quiz_questions', function (Blueprint $table) {
            $table->string('type', 16)->default('choice')->after('order');   // choice | open
        });

        Schema::table('quiz_answers', function (Blueprint $table) {
            $table->boolean('is_open')->default(false)->after('asks_ahead');
            $table->boolean('was_correct')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('quiz_questions', function (Blueprint $table) {
            $table->dropColumn('type');
        });

        Schema::table('quiz_answers', function (Blueprint $table) {
            $table->dropColumn('is_open');
        });
    }
};
