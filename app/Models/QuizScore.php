<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class QuizScore extends Model
{
    /**
     * Runs of one lesson more than this far apart belong to different class sessions (the 08:45
     * class and the 14:00 class). Used to keep a retry apart from another class, and to split the
     * teacher's results into sessions.
     */
    public const SESSION_GAP_MINUTES = 45;

    protected $fillable = [
        'lesson_id', 'quiz_scene_id', 'nickname', 'classroom_member_id', 'score',
        'correct', 'total', 'integrity', 'source',
    ];

    protected function casts(): array
    {
        return ['score' => 'integer', 'correct' => 'integer', 'total' => 'integer', 'integrity' => 'array'];
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }

    public function member(): BelongsTo
    {
        return $this->belongsTo(ClassroomMember::class, 'classroom_member_id');
    }

    public function answers(): HasMany
    {
        return $this->hasMany(QuizAnswer::class)->orderBy('question_order');
    }
}
