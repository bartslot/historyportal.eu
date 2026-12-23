<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Series;
use App\Support\Locales;
use Illuminate\Support\Facades\App;
use Illuminate\View\View;

/**
 * /series/CODE: the link a teacher shares for a whole series. Public like the player, and it lists
 * only the episodes anyone with the link can play, season by season, in order.
 */
final class SeriesController extends Controller
{
    public function __invoke(string $code): View
    {
        $series = Series::where('code', strtoupper($code))->first();
        $episodes = $series?->playableEpisodes()->with('firstScene')->get();

        abort_if($series === null || $episodes->isEmpty(), 404);

        // The page speaks the language of its lessons, as the player does.
        $language = (string) $episodes->first()->language;
        if (Locales::isSupported($language)) {
            App::setLocale($language);
        }

        return view('series.show', [
            'series' => $series,
            'episodes' => $episodes,
            'seasons' => $episodes->groupBy(fn ($lesson) => (int) $lesson->season_number),
        ]);
    }
}
