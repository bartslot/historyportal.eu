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

    /**
     * Split runs into class sessions, oldest first: a gap of more than SESSION_GAP_MINUTES after the
     * last activity starts a new session.
     *
     * ponytail: time gaps only. Two classes playing one lesson in the same hour merge; a session id
     * sent by the player (class screen mode) is the upgrade.
     *
     * @param  \Illuminate\Support\Collection<int, self>  $scores
     * @return \Illuminate\Support\Collection<int, \Illuminate\Support\Collection<int, self>>
     */
    public static function sessions(\Illuminate\Support\Collection $scores): \Illuminate\Support\Collection
    {
        $gap = self::SESSION_GAP_MINUTES * 60;
        $sessions = collect();
        $current = collect();
        $last = null;

        foreach ($scores->sortBy([['created_at', 'asc'], ['id', 'asc']]) as $score) {
            if ($last !== null && $score->created_at->getTimestamp() - $last > $gap) {
                $sessions->push($current);
                $current = collect();
            }
            $current->push($score);
            $last = max($last ?? 0, $score->updated_at->getTimestamp());
        }

        return $current->isEmpty() ? $sessions : $sessions->push($current);
    }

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
