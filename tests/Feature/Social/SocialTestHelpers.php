<?php

declare(strict_types=1);

namespace Tests\Feature\Social;

use App\Enums\LessonStatus;
use App\Models\Lesson;
use App\Models\Scene;
use App\Models\User;

trait SocialTestHelpers
{
    protected User $teacher;

    protected Lesson $lesson;

    protected Scene $scene;

    protected function makeLesson(): void
    {
        $this->teacher = User::factory()->create();
        $this->lesson = Lesson::create([
            'teacher_id' => $this->teacher->id, 'topic' => 'Marco Polo', 'title' => 'Marco Polo leaves Venice', 'subject' => 'history',
            'grade_level' => 'Age 12', 'image_style' => 'realistic', 'status' => LessonStatus::Published, 'language' => 'en',
        ]);
        $this->scene = Scene::create(['lesson_id' => $this->lesson->id, 'order' => 0, 'kind' => 'narration', 'status' => 'ready',
            'chapter_name' => 'The quay',
            'script_segment' => 'Venice, 1271. A boy stands on the quay. His father has come home after fifteen years.']);
    }
}
