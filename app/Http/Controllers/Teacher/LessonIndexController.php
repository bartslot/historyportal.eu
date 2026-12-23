<?php

declare(strict_types=1);

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\Lesson;
use App\Models\Scene;
use App\Services\CanonThemeCatalog;
use Illuminate\Http\Request;
use Illuminate\View\View;

/**
 * /teacher/lessons — the teacher's full lesson library as theme-grouped cards.
 * The dashboard (/teacher) shows the same cards as one section among stats;
 * this page is the dedicated "Lessons" destination in the main nav.
 */
final class LessonIndexController extends Controller
{
    private const LESSON_LIMIT = 200;

    public function __invoke(Request $request, CanonThemeCatalog $catalog): View
    {
        // Their own work, which is the library they came here to manage.
        $ownQuery = Lesson::query()->ownedByCurrentUser();
        $lessonCount = (clone $ownQuery)->count();
        $lessons = (clone $ownQuery)
            ->with(['source', 'firstScene', 'scenes:'.Scene::TIMELINE_COLUMNS])
            ->latest()
            ->limit(self::LESSON_LIMIT)
            ->get();

        // Lessons other teachers have shared, kept in their OWN shelf rather than mixed into the
        // theme groups above. A teacher opening this page is looking for their material, and a
        // shared lesson behaves differently — it opens, it copies, it does not edit.
        $shared = Lesson::query()
            ->visibleToCurrentUser()
            ->where('is_public', true)
            ->listed()
            ->whereKeyNot($lessons->modelKeys())
            ->with(['source', 'firstScene', 'teacher:id,name'])
            ->latest()
            ->limit(self::LESSON_LIMIT)
            ->get();

        // Other teachers' lessons this account was added to as an editor: they open in the editor.
        $editing = $request->user()->editableLessons()
            ->whereKeyNot($lessons->modelKeys())
            ->with(['source', 'firstScene', 'teacher:id,name'])
            ->latest('lessons.updated_at')
            ->limit(self::LESSON_LIMIT)
            ->get();

        // A series is one card; its episodes do not also stand loose on the shelves.
        [$seriesCards, $loose] = \App\Models\Series::splitLibrary($lessons);

        return view('teacher.lessons', [
            'editingLessons' => $editing,
            'lessonCount' => $lessonCount,
            'lessonLimit' => self::LESSON_LIMIT,
            'shelves' => $catalog->placeShelves($loose),
            'seriesCards' => $seriesCards,
            'sharedLessons' => $shared,
        ]);
    }
}
