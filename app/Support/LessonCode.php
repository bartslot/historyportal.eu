<?php

declare(strict_types=1);

namespace App\Support;

use App\Models\Lesson;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Str;

/**
 * The code a class types to open a lesson (historyportal.eu/W24VRI, /lesson/W24VRI): how a new one
 * is made, what a teacher may change it to, and where a replaced code leads.
 *
 * A replaced code is kept in lesson_code_redirects so the link on last week's worksheet still
 * opens the lesson, and stays taken so another lesson can never answer to it.
 */
final class LessonCode
{
    public const MIN = 4;

    /** The lessons.lesson_code column is 8 characters wide. */
    public const MAX = 8;

    /** Upper case, no spaces: codes are compared and stored in capitals. */
    public static function normalize(string $code): string
    {
        return strtoupper(trim($code));
    }

    /** A fresh random code nobody holds, now or as an old code. */
    public static function generate(): string
    {
        do {
            $code = strtoupper(Str::random(6));
        } while (self::isTaken($code));

        return $code;
    }

    /** Held by another lesson, as its code or as a code it used to have. Deleted lessons keep theirs (the column is unique). */
    public static function isTaken(string $code, ?Lesson $except = null): bool
    {
        $code = self::normalize($code);

        $asCode = Lesson::withTrashed()
            ->where('lesson_code', $code)
            ->when($except, fn ($q) => $q->whereKeyNot($except->getKey()))
            ->exists();

        return $asCode || DB::table('lesson_code_redirects')
            ->where('code', $code)
            ->when($except, fn ($q) => $q->where('lesson_id', '!=', $except->getKey()))
            ->exists();
    }

    /**
     * Why this lesson cannot take this code, in words for the teacher; null when it can.
     */
    public static function problem(string $code, Lesson $lesson): ?string
    {
        $code = self::normalize($code);

        if (preg_match('/^[A-Z0-9]+$/', $code) !== 1) {
            return __('Use only letters A to Z and numbers.');
        }
        if (strlen($code) < self::MIN || strlen($code) > self::MAX) {
            return __('A code is :min to :max characters long.', ['min' => self::MIN, 'max' => self::MAX]);
        }
        if (self::isReserved($code)) {
            return __('That code is the name of a page on the site. Pick another one.');
        }
        if (self::isTaken($code, $lesson)) {
            return __('Another lesson already uses that code.');
        }

        return null;
    }

    /**
     * Give the lesson a new code. The old one keeps opening the lesson. Returns the new code.
     * Call problem() first: this does not check again.
     */
    public static function change(Lesson $lesson, string $code): string
    {
        $code = self::normalize($code);
        $old = (string) $lesson->lesson_code;

        if ($code === $old) {
            return $code;
        }

        DB::transaction(function () use ($lesson, $code, $old): void {
            // Going back to a code this lesson had before: it is the code again, not a redirect.
            DB::table('lesson_code_redirects')->where('code', $code)->where('lesson_id', $lesson->getKey())->delete();

            // Every lesson gets a code when it is made (Lesson::creating); only rows older than
            // the column can have none, and an empty code needs no redirect.
            if ($old !== '') {
                DB::table('lesson_code_redirects')->insert([
                    'code' => $old,
                    'lesson_id' => $lesson->getKey(),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            $lesson->update(['lesson_code' => $code]);
        });

        // Lesson::saved forgets the NEW code's player cache; the old key would serve the lesson
        // for half an hour under a code that should now redirect.
        Cache::forget('lesson.player.'.$old);

        return $code;
    }

    /** The current code of the live lesson that used to answer to this code, or null. */
    public static function redirectFor(string $code): ?string
    {
        $lessonId = DB::table('lesson_code_redirects')->where('code', self::normalize($code))->value('lesson_id');

        return $lessonId === null ? null : Lesson::whereKey($lessonId)->value('lesson_code');
    }

    /**
     * historyportal.eu/{code} is registered last, after every real page; a code spelled like a page
     * (ABOUT, LOGIN) would take that page's address in another case (/About), so those are refused.
     */
    public static function isReserved(string $code): bool
    {
        $code = strtolower(self::normalize($code));

        foreach (Route::getRoutes() as $route) {
            if (strtolower(explode('/', $route->uri())[0]) === $code) {
                return true;
            }
        }

        return false;
    }
}
