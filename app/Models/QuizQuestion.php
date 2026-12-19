<?php

declare(strict_types=1);

namespace App\Models;

use App\Support\LessonVersion;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QuizQuestion extends Model
{
    /** Four answers, one of them right: the default. */
    public const TYPE_CHOICE = 'choice';

    /** The class types its own answer. Never marked right or wrong; `explanation` holds an optional model answer. */
    public const TYPE_OPEN = 'open';

    public const TYPES = [self::TYPE_CHOICE, self::TYPE_OPEN];

    protected $fillable = [
        'lesson_id',
        'scene_id',
        'order',
        'type',
        'context',
        'question',
        'image_path',
        'options',
        'correct_index',
        'asks_ahead',
        'explanation',
        'points',
    ];

    protected function casts(): array
    {
        return [
            'options' => 'array',
            'correct_index' => 'integer',
            'points' => 'integer',
        ];
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }

    /** The quiz segment (game scene) this question belongs to; null = legacy lesson-level pool. */
    public function scene(): BelongsTo
    {
        return $this->belongsTo(Scene::class);
    }

    public function isOpen(): bool
    {
        return $this->type === self::TYPE_OPEN;
    }

    public function isCorrect(int $answerIndex): bool
    {
        return $answerIndex === $this->correct_index;
    }

    public function correctAnswer(): string
    {
        return $this->options[$this->correct_index] ?? '';
    }

    /**
     * Generated questions put the right answer first far more often than not, so any path that
     * shows options in stored order (the app, shuffle off, paper) gives "always A" a high score.
     * Generators store a shuffled order instead. Teacher-typed questions keep the teacher's order.
     *
     * @param  list<string>  $options
     * @return array{0: list<string>, 1: int}
     */
    public static function shuffleOptions(array $options, int $correctIndex): array
    {
        $options = array_values($options);
        if (! array_key_exists($correctIndex, $options)) {
            return [$options, $correctIndex];
        }

        $order = array_keys($options);
        shuffle($order);

        return [
            array_map(fn (int $i) => $options[$i], $order),
            (int) array_search($correctIndex, $order, true),
        ];
    }

    protected static function booted(): void
    {
        // A quiz question is lesson content: its lesson's version goes up (LessonVersion).
        static::saved(fn (QuizQuestion $q) => LessonVersion::changed($q->lesson_id));
        static::deleted(fn (QuizQuestion $q) => LessonVersion::changed($q->lesson_id));
    }
}
