<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * The narration with ElevenLabs audio tags ("[softly] Then he left."). script_segment keeps the plain
     * words for every reader that shows text; see App\Services\Support\VoiceTags.
     */
    public function up(): void
    {
        Schema::table('scenes', function (Blueprint $table): void {
            $table->text('voice_script')->nullable()->after('script_segment');
        });
    }

    public function down(): void
    {
        Schema::table('scenes', function (Blueprint $table): void {
            $table->dropColumn('voice_script');
        });
    }
};
