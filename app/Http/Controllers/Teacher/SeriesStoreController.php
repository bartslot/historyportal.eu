<?php

declare(strict_types=1);

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\Series;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

/** "New series" on the Lessons page: makes an empty series and opens it, where it gets its name and lessons. */
final class SeriesStoreController extends Controller
{
    public function __invoke(Request $request): RedirectResponse
    {
        $series = Series::create(['teacher_id' => $request->user()->id, 'title' => __('New series')]);

        return redirect()->route('teacher.series.show', $series);
    }
}
