<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Models\Lesson;
use App\Models\User;
use App\Services\LessonComposer;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Throwable;

/**
 * Build classroom lessons from the authored specs in resources/lessons/*.php.
 *
 *   php artisan lessons:compose                 # every spec
 *   php artisan lessons:compose anne-frank      # one spec
 *   php artisan lessons:compose --no-narrate    # skip TTS (fast structural rebuild)
 *   php artisan lessons:compose caravan --lesson=185   # into a lesson made in the wizard
 *
 * Idempotent: a spec's `key` identifies its lesson, and each run rebuilds that lesson's scenes.
 */
class ComposeLesson extends Command
{
    protected $signature = 'lessons:compose
        {spec?* : Spec name(s) from resources/lessons (default: all)}
        {--teacher= : Teacher email (default: the wizard teacher, id 2, else the first teacher)}
        {--lesson= : Build one spec into this existing lesson (its teacher; the spec key becomes its topic)}
        {--no-narrate : Skip Azure narration}
        {--no-publish : Build but leave unpublished}';

    protected $description = 'Compose full lessons (story, gallery, map, 3D, video, quizzes) from authored specs';

    public function handle(LessonComposer $composer): int
    {
        $into = null;
        if ($this->option('lesson') !== null) {
            $into = Lesson::withTrashed()->find((int) $this->option('lesson'));
            if (! $into) {
                $this->error("No lesson {$this->option('lesson')}.");

                return self::FAILURE;
            }
        }

        $teacher = $into?->teacher ?? ($this->option('teacher')
            ? User::where('email', $this->option('teacher'))->first()
            : (User::find(2) ?? User::where('role', 'teacher')->orderBy('id')->first()));

        if (! $teacher) {
            $this->error('No teacher account found.');

            return self::FAILURE;
        }

        $dir = resource_path('lessons');
        if (! File::isDirectory($dir)) {
            $this->error("No spec directory at {$dir}");

            return self::FAILURE;
        }

        $wanted = (array) $this->argument('spec');
        $files = collect(File::files($dir))
            ->filter(fn ($f) => $f->getExtension() === 'php')
            ->filter(fn ($f) => $wanted === [] || in_array($f->getFilenameWithoutExtension(), $wanted, true))
            ->values();

        if ($files->isEmpty()) {
            $this->error('No matching specs found in resources/lessons.');

            return self::FAILURE;
        }
        if ($into && $files->count() !== 1) {
            $this->error('--lesson builds exactly one spec; name it.');

            return self::FAILURE;
        }

        $composer->onProgress(fn (string $m) => $this->line($m));
        $built = 0;
        $failed = 0;

        foreach ($files as $file) {
            try {
                $spec = require $file->getPathname();
                if (! is_array($spec)) {
                    $this->warn("  {$file->getFilename()} did not return an array — skipped");

                    continue;
                }

                if ($into && ! $this->claimForSpec($into, $spec)) {
                    return self::FAILURE;
                }
                $lesson = $composer->build($spec, $teacher, ! $this->option('no-narrate'));

                if (! $this->option('no-publish')) {
                    $composer->publish($lesson);
                }

                $lesson->refresh();
                $this->info(sprintf(
                    '  ✓ %s — %d scenes, %d narrated, %d images, status=%s  /lesson/%s',
                    $lesson->title,
                    $lesson->scenes()->count(),
                    $lesson->scenes()->whereNotNull('audio_path')->count(),
                    $lesson->scenes()->whereNotNull('image_path')->count(),
                    $lesson->status->value,
                    $lesson->lesson_code,
                ));
                $built++;
            } catch (Throwable $e) {
                $failed++;
                $this->error("  ✗ {$file->getFilename()}: ".$e->getMessage());
                report($e);
            }
        }

        $this->newLine();
        $this->info("Composed {$built} lesson(s)".($failed ? ", {$failed} failed" : '').'.');
        $this->line('Tip: run `php artisan lessons:enhance-images` to sharpen every background.');

        return $failed > 0 ? self::FAILURE : self::SUCCESS;
    }

    /**
     * The composer finds its lesson by teacher + spec key, so the wizard lesson takes the key as its
     * topic. Refused when that teacher already has a lesson on the key: the build would pick one.
     *
     * @param  array<string,mixed>  $spec
     */
    private function claimForSpec(Lesson $into, array $spec): bool
    {
        $key = (string) ($spec['key'] ?? '');
        $taken = Lesson::withTrashed()
            ->where('teacher_id', $into->teacher_id)
            ->where('topic', $key)
            ->whereKeyNot($into->id)
            ->exists();
        if ($key === '' || $taken) {
            $this->error("Lesson {$into->id}: its teacher already has a lesson on '{$key}' (or the spec has no key).");

            return false;
        }
        $into->update(['topic' => $key]);

        return true;
    }
}
