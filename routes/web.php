<?php

use App\Enums\LessonStatus as LessonStatusEnum;
use App\Http\Controllers\Auth\ForgotPasswordController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\ResetPasswordController;
use App\Http\Controllers\HistoricalCitiesController;
use App\Http\Controllers\LessonPlayerController;
use App\Http\Controllers\Teacher\DashboardController;
use App\Livewire\Admin\CreateNarrator;
use App\Livewire\Admin\NarratorStudio;
use App\Livewire\LessonWizard;
use App\Models\Lesson;
use App\Models\Narrator;
use Illuminate\Support\Facades\Route;

// {lesson} is a bigint primary key. Constrain it to digits app-wide so a stray non-numeric
// segment (e.g. a JS-built "/teacher/lessons/null/...") 404s instead of reaching route-model
// binding, where Postgres throws a 500 trying to cast "null"/"abc" to bigint.
Route::pattern('lesson', '[0-9]+');

// ── Public ───────────────────────────────────────────────────────────────────

// A vector tile set only holds the tiles that have something in them; MapLibre still asks for
// the rest. The web server serves every tile that exists, so a request that reaches Laravel is a
// tile with nothing in it: answer "empty" (204, which MapLibre reads as an empty tile) instead of
// a 404 that lands in every console and every demo check as a failed request.
Route::get('/{set}/{z}/{x}/{y}.pbf', fn () => response()->noContent()->header('Cache-Control', 'public, max-age=604800'))
    ->where([
        'set' => '(?:river|city|land|lake|cliopatria|coast-echo|ink-border)-tiles|map-chart/(?:peaks|tufts|waves)',
        'z' => '[0-9]+', 'x' => '[0-9]+', 'y' => '[0-9]+',
    ])
    ->name('tiles.empty');

Route::get('/', \App\Http\Controllers\Public\HomeController::class)->name('home');

Route::get('/about', function () {
    return view('about');
})->name('about');

// Legal pages. English only, outside the localised group: one reviewed text, one URL, which is
// also what the Google / Microsoft / Apple sign-in consent screens link to.
Route::view('/privacy', 'legal.privacy')->name('privacy');
Route::view('/terms', 'legal.terms')->name('terms');

// ── Public, indexable marketing pages ────────────────────────────────────────
//
// Registered twice on purpose: English at the root (/history-lessons) and every other language
// under its code (/de/history-lessons). Search engines need one URL per language, which is what
// makes the
// hreflang and sitemap alternates in App\Support\Seo meaningful. The locale segment is constrained
// to the shipped languages, so it cannot swallow /about, /login or /teacher/*.
Route::get('/sitemap.xml', \App\Http\Controllers\Public\SitemapController::class)->name('sitemap');

// English, unprefixed. `/` and `/about` above already serve it, so only the new pages are added
// here; App\Support\Seo maps the English "home"/"about" pages onto those existing route names.
// /history-lessons, not /lessons: a public/lessons directory (lesson media) shadows that path —
// the web server serves the directory before Laravel ever sees the request. It is also the better
// keyword for what the page is.
Route::get('/history-lessons', [\App\Http\Controllers\Public\LessonCatalogueController::class, 'index'])
    ->name('public.lessons');
Route::get('/history-lessons/{slug}', [\App\Http\Controllers\Public\LessonCatalogueController::class, 'show'])
    ->name('public.lesson');
// /blog since 2026-12-15 (Bart); /articles keeps answering with a permanent redirect.
Route::get('/blog', [\App\Http\Controllers\Public\ArticleController::class, 'index'])
    ->name('public.articles');
Route::permanentRedirect('/articles', '/blog');
// The first lesson-making post was about choices only; it was rewritten on the day it went up.
Route::permanentRedirect('/blog/a-story-where-your-class-decides', '/blog/from-a-topic-to-a-lesson-that-moves');
Route::get('/articles/{slug}', fn (string $slug) => redirect()->route('public.article', ['slug' => $slug], 301));
Route::get('/blog/{slug}', [\App\Http\Controllers\Public\ArticleController::class, 'show'])
    ->name('public.article');

// The Dutch curriculum: kerndoelen, tijdvakken, kenmerkende aspecten and Canon windows, a page
// each with the lessons that cover it. A Dutch system, so Dutch only (Bart, 2026-10-17).
Route::get('/nl/curriculum', [\App\Http\Controllers\Public\CurriculumController::class, 'index'])
    ->name('public.curriculum');
Route::get('/nl/nieuwe-tijdvakken', [\App\Http\Controllers\Public\CurriculumController::class, 'newTijdvakken'])
    ->name('public.new-tijdvakken');
Route::get('/nl/curriculum/{slug}', [\App\Http\Controllers\Public\CurriculumController::class, 'show'])
    ->where('slug', '[a-z0-9-]+')
    ->name('public.curriculum.goal');

// English lives at the root; /en (what people type for the English site) leads there.
// The query string rides along: a campaign link to /en?utm_source=... must keep its tracking.
Route::get('/en/{path?}', fn (\Illuminate\Http\Request $request, ?string $path = null) => redirect(
    '/'.ltrim((string) $path, '/').($request->getQueryString() ? '?'.$request->getQueryString() : ''),
    301,
))
    ->where('path', '.*');

// The other languages, prefixed and locale-aware.
Route::prefix('{locale}')
    ->whereIn('locale', array_values(array_diff(\App\Support\Locales::codes(), ['en'])))
    ->middleware(\App\Http\Middleware\SetLocaleFromUrl::class)
    ->group(function () {
        Route::get('/', \App\Http\Controllers\Public\HomeController::class)->name('public.home.localized');
        Route::get('/about', fn () => view('about'))->name('public.about.localized');
        Route::get('/history-lessons', [\App\Http\Controllers\Public\LessonCatalogueController::class, 'index'])
            ->name('public.lessons.localized');
        Route::get('/history-lessons/{slug}', [\App\Http\Controllers\Public\LessonCatalogueController::class, 'show'])
            ->name('public.lesson.localized');
        Route::get('/blog', [\App\Http\Controllers\Public\ArticleController::class, 'index'])
            ->name('public.articles.localized');
        Route::get('/articles', fn (string $locale) => redirect()->route('public.articles.localized', ['locale' => $locale], 301));
        Route::get('/articles/{slug}', fn (string $locale, string $slug) => redirect()->route('public.article.localized', ['locale' => $locale, 'slug' => $slug], 301));
        Route::get('/blog/{slug}', [\App\Http\Controllers\Public\ArticleController::class, 'show'])
            ->name('public.article.localized');
    });

// A whole series by its link: the episodes anyone can play, in order (App\Models\Series).
Route::get('/series/{code}', \App\Http\Controllers\SeriesController::class)
    ->where('code', '[A-Za-z0-9]{4,8}')->name('series.show');

// Student lesson player — public, no auth required
Route::get('/lesson/{lessonCode}', LessonPlayerController::class)->name('lesson.play');
// The player's subtitles in another language (translated once, cached for every class).
Route::get('/lesson/{lessonCode}/captions/{language}', \App\Http\Controllers\LessonCaptionsController::class)
    ->middleware('throttle:captions')->name('lesson.captions');

// The launch announcement: the hero's other script, saying the product has shipped rather than
// demonstrating it. Its own page so the landing page keeps doing its job.
Route::view('/launch', 'launch')->name('launch');

// TEMPORARY: preview of the reworked hero animation for review on production. Unlinked and
// noindex; delete with resources/views/hero-preview.blade.php once a variant is chosen.
Route::view('/hero-preview', 'hero-preview')->name('hero.preview');

// "Configure" on the landing page: hands a visitor with no account a throwaway teacher account
// and a private copy of the demo lesson, then opens the real wizard on it. Throttled because each
// hit writes a user + a lesson + its scenes.
Route::get('/try', \App\Http\Controllers\GuestDemoController::class)
    ->middleware('throttle:guest-demo')
    ->name('demo.configure');

// Quiz leaderboard (Kahoot-style, anonymous nicknames) — public like the player, throttled.
Route::get('/lesson/{lessonCode}/leaderboard', [\App\Http\Controllers\QuizLeaderboardController::class, 'index'])
    ->middleware('throttle:leaderboard')->name('lesson.leaderboard');
Route::post('/lesson/{lessonCode}/quiz-score', [\App\Http\Controllers\QuizLeaderboardController::class, 'store'])
    ->middleware('throttle:quiz-score')->name('lesson.quiz-score');

// Predict moment (scene game_type=predict): a typed prediction or WHY, from a pupil's own device or
// typed by the teacher on the board; the sender reads its feedback back. Public like the quiz score.
Route::post('/lesson/{lessonCode}/predictions', [\App\Http\Controllers\Predict\PredictionAnswerController::class, 'store'])
    ->middleware('throttle:predict')->name('lesson.predictions.store');
Route::get('/lesson/{lessonCode}/predictions/{answer}', [\App\Http\Controllers\Predict\PredictionAnswerController::class, 'show'])
    ->whereNumber('answer')->middleware('throttle:predict-read')->name('lesson.predictions.show');
// The board's "Devices in class?", remembered per class (lesson managers only).
Route::post('/lesson/{lessonCode}/play-mode', [\App\Http\Controllers\Predict\PredictionAnswerController::class, 'playMode'])
    ->middleware(['auth', 'throttle:30,1'])->name('lesson.play-mode');

// Harbour race on team devices (HarbourRace): the class screen opens and runs it (lesson managers
// only); the race QR opens the controller page on a team's phone, which joins, pushes and polls.
Route::middleware(['auth', 'throttle:30,1'])->group(function () {
    Route::post('/lesson/{lessonCode}/races', [\App\Http\Controllers\Race\RaceController::class, 'store'])->name('race.store');
    Route::patch('/races/{code}', [\App\Http\Controllers\Race\RaceController::class, 'update'])->name('race.update');
    Route::delete('/races/{code}', [\App\Http\Controllers\Race\RaceController::class, 'destroy'])->name('race.destroy');
});
Route::get('/race/{code}', [\App\Http\Controllers\Race\RaceDeviceController::class, 'show'])->middleware('throttle:race-read')->name('race.device');
Route::get('/race/{code}/state', [\App\Http\Controllers\Race\RaceDeviceController::class, 'state'])->middleware('throttle:race-read')->name('race.state');
Route::post('/race/{code}/join', [\App\Http\Controllers\Race\RaceDeviceController::class, 'join'])->middleware('throttle:race-join')->name('race.join');
Route::post('/race/{code}/push', [\App\Http\Controllers\Race\RaceDeviceController::class, 'push'])->middleware('throttle:race-push')->name('race.push');

// Caravan game on team devices (CaravanGame): the class screen opens and runs it (lesson managers
// only); the QR opens the device page on a team's tablet, which picks a flag, acts and polls.
Route::middleware(['auth', 'throttle:30,1'])->group(function () {
    Route::post('/lesson/{lessonCode}/caravans', [\App\Http\Controllers\Caravan\CaravanController::class, 'store'])->name('caravan.store');
    Route::patch('/caravans/{code}', [\App\Http\Controllers\Caravan\CaravanController::class, 'update'])->name('caravan.update');
    Route::delete('/caravans/{code}', [\App\Http\Controllers\Caravan\CaravanController::class, 'destroy'])->name('caravan.destroy');
});
Route::get('/caravan', [\App\Http\Controllers\Caravan\CaravanDeviceController::class, 'enter'])->middleware('throttle:caravan-enter')->name('caravan.enter');
Route::get('/caravan/{code}', [\App\Http\Controllers\Caravan\CaravanDeviceController::class, 'show'])->middleware('throttle:caravan-read')->name('caravan.device');
Route::get('/caravan/{code}/state', [\App\Http\Controllers\Caravan\CaravanDeviceController::class, 'state'])->middleware('throttle:caravan-read')->name('caravan.state');
Route::post('/caravan/{code}/join', [\App\Http\Controllers\Caravan\CaravanDeviceController::class, 'join'])->middleware('throttle:caravan-join')->name('caravan.join');
Route::post('/caravan/{code}/act', [\App\Http\Controllers\Caravan\CaravanDeviceController::class, 'act'])->middleware('throttle:caravan-act')->name('caravan.act');

// Live test sessions (P1): an adult tester opts in with ?test=CODE and the page records clicks and
// screen (resources/js/test-session/). Opening one is for teachers and admins; the recorder's
// calls are public because the tester may not be signed in, so the open code is the key, and they
// are CSRF-exempt (bootstrap/app.php) because the exit batch goes out as a sendBeacon. Reading is
// admin or owner only. See TestSessionController.
Route::post('/test-sessions', [\App\Http\Controllers\TestSessionController::class, 'store'])
    ->middleware(['auth', 'throttle:10,1'])->name('test-sessions.store');
Route::prefix('/test-sessions/{code}')->where(['code' => '[A-Za-z0-9]{3,32}'])->name('test-sessions.')->group(function () {
    Route::post('/start', [\App\Http\Controllers\TestSessionController::class, 'start'])->middleware('throttle:test-session')->name('start');
    Route::post('/batch', [\App\Http\Controllers\TestSessionController::class, 'batch'])->middleware('throttle:test-session')->name('batch');
    Route::post('/end', [\App\Http\Controllers\TestSessionController::class, 'end'])->middleware('throttle:test-session')->name('end');
    Route::get('/', [\App\Http\Controllers\TestSessionController::class, 'show'])->middleware('auth')->name('show');
});

// Curated historical cities as GeoJSON — public reference data for the lesson-atlas overlay
// (labelled "Constantinople (Istanbul)" markers). No auth: shared by the composer preview and
// the student player, both of which load the map unauthenticated.
Route::get('/map/historical-cities.geojson', HistoricalCitiesController::class)->name('map.historical-cities');

// ── Stripe (narration credits) ───────────────────────────────────────────────
//
// The only thing that grants credit. Stripe posts here from its own servers, so there is no
// session and no CSRF token to have — the exemption is in bootstrap/app.php, and what takes its
// place is the signature check in the controller, which refuses anything it cannot verify.
Route::post('/stripe/webhook', \App\Http\Controllers\Billing\StripeWebhookController::class)
    ->name('stripe.webhook');

// Which polities have a flag PNG, so the map never 404-probes for one.
//
// A FALLBACK, not the primary: timemap:sync-cliopatria-polities writes public/flags/manifest.json
// and the web server serves that file directly, never reaching this route. This exists because
// public/flags is gitignored — a fresh clone or worktree has no flags and no manifest, and the
// fetch then 404s on every page load. That is a real console error, so it failed the shell test,
// and it would have been just as wrong to commit an empty [] to silence it: a stub says "no flags
// exist" in the one environment that has them too.
//
// Read from disk rather than served as a constant, so it cannot disagree with what is actually
// there. An empty list is the honest answer when the directory is missing.
Route::get('/flags/manifest.json', function () {
    $dir = public_path('flags');
    $qids = is_dir($dir)
        ? array_values(array_map(
            static fn (string $path): string => basename($path, '.png'),
            glob($dir.'/*.png') ?: [],
        ))
        : [];

    return response()->json($qids);
})->name('flags.manifest');

// ── Auth ─────────────────────────────────────────────────────────────────────

Route::middleware('guest')->group(function () {
    Route::get('/login', [LoginController::class, 'showLoginForm'])->name('login');
    // The front door had NO throttle at all: thirty wrong passwords then the right one, in nine
    // seconds. See RateLimitServiceProvider for why this is two limits rather than one.
    Route::post('/login', [LoginController::class, 'login'])->middleware('throttle:login');

    // Password reset. Registered here, OUTSIDE the {locale} prefix group above, for the same reason
    // login is: a reset link is emailed and clicked days later, and a locale segment in it would
    // make the URL depend on which language the sender happened to be using.
    //
    // The throttles are the reason the pair exists: the broker's own 60-second rule (config/auth.php)
    // only stops repeat requests for ONE address, so without a per-IP limit the form is a way to
    // send mail to arbitrary people, one address at a time.
    Route::get('/forgot-password', [ForgotPasswordController::class, 'showLinkRequestForm'])->name('password.request');
    Route::post('/forgot-password', [ForgotPasswordController::class, 'sendResetLink'])
        ->middleware('throttle:password-reset')
        ->name('password.email');

    Route::get('/reset-password/{token}', [ResetPasswordController::class, 'showResetForm'])->name('password.reset');
    Route::post('/reset-password', [ResetPasswordController::class, 'reset'])
        ->middleware('throttle:password-reset')
        ->name('password.update');
});

Route::post('/logout', [LoginController::class, 'logout'])
    ->middleware('auth')
    ->name('logout');

// ── Teacher dashboard (auth required) ────────────────────────────────────────

// Self-service account settings (UI-language switcher) — available to any signed-in user.
// Named `settings.index` so the nav's existing "Account Settings" link activates automatically.
Route::middleware(['auth', \App\Http\Middleware\RestrictGuestDemo::class])->get('/settings', \App\Livewire\Settings::class)->name('settings.index');

// Help centre — how the app works, for any signed-in user. Shares its copy with the welcome tour
// (App\Support\HelpGuide), and holds the button that replays that tour.
// PUBLIC, deliberately. An invitation email points a teacher at the help centre before they have
// an account, and it was gated behind BOTH auth and RestrictGuestDemo — so it 302'd to /login for
// an invited stranger AND for the /try sandbox account the invitation actually sends them to. The
// help centre was unreachable by exactly the people it was written for.
//
// Safe to open: App\Livewire\Help guards every user read with `$user instanceof User`,
// startTutorial() returns early without one, and admin-audience entries are already filtered out
// for anyone who is not an admin. A guest simply sees the public articles and no tour button.
Route::get('/help', \App\Livewire\Help::class)->name('help.index');

// RestrictGuestDemo fences landing-page demo guests (App\Services\GuestDemoSession) into the
// wizard for their own copy — they hold a real teacher account, so without it the whole
// workspace would be open to anyone who pressed Configure.
Route::middleware(['auth', \App\Http\Middleware\RestrictGuestDemo::class])
    ->prefix('teacher')->name('teacher.')->group(function () {

        // The dashboard IS the workspace root: /teacher. The old /teacher/dashboard URL
        // redirects so bookmarks keep working. Lessons live on their own page below.
        Route::get('/', DashboardController::class)->name('dashboard');
        Route::redirect('/dashboard', '/teacher');

        Route::get('/lessons', \App\Http\Controllers\Teacher\LessonIndexController::class)->name('lessons.index');

        // Series: lessons as numbered episodes. Made from the Lessons page, managed on its own page.
        Route::post('/series', \App\Http\Controllers\Teacher\SeriesStoreController::class)
            ->middleware('throttle:20,1')->name('series.store');
        Route::get('/series/{series}', \App\Livewire\Teacher\SeriesManage::class)
            ->whereNumber('series')->name('series.show');

        // Offline lessons: only on a laptop that keeps local copies (OFFLINE_SYNC_REMOTE); 404 on the live site.
        Route::get('/offline', \App\Livewire\OfflineLessons::class)->name('offline');

        // Sharing a lesson with every teacher, and taking a copy of one somebody shared. Deliberately
        // NOT model-scoped in the route: who may share and who may copy are different questions, and
        // LessonSharing answers each of them. See LessonSharingController.
        Route::patch('/lessons/{lesson}/sharing', [\App\Http\Controllers\Teacher\LessonSharingController::class, 'update'])
            ->name('lessons.sharing');
        Route::post('/lessons/{lesson}/copy', [\App\Http\Controllers\Teacher\LessonSharingController::class, 'copy'])
            ->name('lessons.copy');

        Route::get('/timemap', \App\Livewire\TimeMap::class)->name('timemap');

        // Bulk article cache is served as a static snapshot (public/timemap/articles.json) generated by
        // timemap:sync-cliopatria-polities — the corpus pooler is too slow to query live on page load.

        // Read a territory's summary aloud via ElevenLabs. The mp3 is cached per id so each polity is
        // synthesised at most once (cost + latency). Returns { url } or { url: null } on failure.
        // Read a territory's summary aloud on the Time-Map.
        //
        // AZURE, never ElevenLabs. This is browsing, not a lesson: a teacher clicking around the map
        // generates a fresh territory summary on every click, and each one used to go to ElevenLabs
        // through generateWithTimestamps — the priciest endpoint we have, called for its audio while
        // the character timings it charges for were thrown away. Nothing here shows a subtitle.
        //
        // ElevenLabs is reserved for lesson narration, which is authored once and heard by a class.
        Route::post('/timemap/speak', function (\Illuminate\Http\Request $request, \App\Services\TtsService $tts) {
            $id = preg_replace('/[^A-Za-z0-9_-]/', '', (string) $request->input('id'));
            $text = trim((string) $request->input('text'));
            if ($id === '' || $text === '') {
                return response()->json(['url' => null]);
            }
            $rel = "tts/{$id}.mp3";
            $file = public_path($rel);
            if (! is_file($file)) {
                // Cached per polity, so a territory is only ever synthesised once however many teachers
                // click it. The voice follows the page's language rather than a pinned id — a Dutch
                // teacher reading a Dutch summary should not hear it in English.
                $voice = \App\Services\Support\NarrationVoice::azure(app()->getLocale(), '');
                $audio = $tts->generateAudioRaw(
                    \Illuminate\Support\Str::limit($text, 700, ''),
                    $voice,
                    1.0,
                    'azure',
                );
                if (! $audio) {
                    return response()->json(['url' => null]);
                }
                \Illuminate\Support\Facades\File::ensureDirectoryExists(public_path('tts'));
                \Illuminate\Support\Facades\File::put($file, $audio);
            }

            return response()->json(['url' => "/{$rel}"]);
        })->name('timemap.speak');

        // "Something not right? Report" on the territory card. A teacher who spots a wrong border
        // is the cheapest reviewer this dataset has; read what has come in with
        // `timemap:territory-reports`.
        Route::post('/timemap/report', [\App\Http\Controllers\TerritoryReportController::class, 'store'])
            ->name('timemap.report');

        Route::get('/timemap/polity/{osmId}', function (\Illuminate\Http\Request $request, string $osmId) {
            $corpus = \Illuminate\Support\Facades\DB::connection('pgsql_corpus');
            $p = $corpus->table('public.polities')->where('osm_id', $osmId)->first();

            // Lazy-enrich on a miss. Supplemental markers pass an explicit `qid` (precise); OHM
            // features pass a `name` (Wikidata search). Prefer the QID when present.
            if (! $p && ($request->filled('qid') || $request->filled('name'))) {
                $resolver = app(\App\Services\WikidataPolityResolver::class);
                // Cliopatria mistags some polygons (wrong-era or shared QIDs) — resolve through the
                // committed override table so lazy enrichment matches what the sync would write.
                $data = $request->filled('qid')
                    ? $resolver->resolveByQid(app(\App\Services\CliopatriaQidOverrides::class)->resolve(
                        $request->string('qid')->toString(),
                        $request->filled('name') ? $request->string('name')->toString() : null,
                    ))
                    : $resolver->resolve($request->string('name')->toString());
                // Era = the Cliopatria span the tiles render by (see CliopatriaSpans), so the panel
                // matches the map; Wikidata P571/P576 is only a fallback for non-list polities.
                $span = app(\App\Services\CliopatriaSpans::class)->for($request->filled('qid') ? $request->string('qid')->toString() : $osmId);
                $corpus->table('public.polities')->updateOrInsert(['osm_id' => $osmId], [
                    // Prefer the dataset's clean era-name (Cliopatria Name) over the Wikidata label so the
                    // panel title matches the map label; fall back to the Wikidata label.
                    'polity_id' => $osmId, 'label' => $request->filled('name') ? $request->string('name')->toString() : $data['label'],
                    'wikidata_id' => $data['wikidata_id'], 'summary' => $data['summary'],
                    'wikipedia_url' => $data['wikipedia_url'], 'inception' => $span['from'] ?? $data['inception'],
                    'dissolution' => $span['to'] ?? $data['dissolution'], 'predecessor' => $data['predecessor'],
                    'successor' => $data['successor'], 'sitelinks' => $data['sitelinks'],
                    'significant' => true, 'updated_at' => now(),
                ]);
                $p = $corpus->table('public.polities')->where('osm_id', $osmId)->first();
            }

            // Rulers + notable people of this polity (corpus), for the People tab cards. EVERY ruler
            // is sent, not the twelve most famous: the card orders them by the explorer's year
            // (people-by-year.js), and at 1813 the ruler of 1813 has to be in the list even when a
            // modern prime minister has more Wikipedia pages. Other people: the eighty most famous (the corpus keeps
            // the famous of every century, see WikidataFiguresService::peopleAcrossCenturies).
            // Within each, by fame (sitelinks), which the card keeps as its tie-break.
            // The QID comes from the click payload or the stored polity.
            $qid = $request->filled('qid') ? $request->string('qid')->toString() : $p?->wikidata_id;
            $figures = [];
            if ($qid) {
                $base = fn () => $corpus->table('public.figures')
                    ->where('parent_qid', $qid)
                    ->whereNotNull('name')
                    // A row the build found wrong is hidden, not deleted (see BuildTopics).
                    ->where(fn ($q) => $q->where('is_publishable', true)->orWhereNull('is_publishable'))
                    ->orderByDesc('sitelinks');
                $figures = $base()->where('figure_kind', 'ruler')->limit(200)->get()
                    ->concat($base()->where(fn ($q) => $q->where('figure_kind', '!=', 'ruler')->orWhereNull('figure_kind'))->limit(80)->get())
                    ->map(fn ($f) => [
                        'qid' => $f->qid,
                        'name' => $f->name,
                        'kind' => $f->figure_kind,
                        'image_url' => $f->image_url,
                        'thumb' => \App\Services\Corpus\FigureCards::thumbnail($f->image_url, 120),
                        // ?? null: a corpus where timemap:fill-figure-cards never ran has no role column.
                        'role' => $f->role ?? null,
                        'lines' => $f->summary,
                        'wikipedia_url' => $f->wikipedia_url,
                        'from' => $f->era_start !== null ? (int) $f->era_start : null,
                        'to' => $f->era_end !== null ? (int) $f->era_end : null,
                        // '27 BCE–14', not '-27–14': a minus sign is not how a class reads a year.
                        'era' => ($f->era_start !== null || $f->era_end !== null)
                            ? trim(implode('–', array_map(
                                fn ($y) => $y === null ? '?' : ($y < 0 ? abs((int) $y).' BCE' : (string) $y),
                                [$f->era_start, $f->era_end],
                            )), '–')
                            : null,
                    ])->values()->all();
            }

            return response()->json([
                // Title = the clicked feature's name (matches the map label even if a QID is shared
                // across differently-named Cliopatria segments); QID still drives summary/flag/dates.
                'osm_id' => $osmId, 'label' => $request->filled('name') ? $request->string('name')->toString() : $p?->label,
                'summary' => $p?->summary,
                'flag_path' => $p?->flag_path, 'wikipedia_url' => $p?->wikipedia_url,
                'inception' => $p?->inception !== null ? (int) $p->inception : null,
                'dissolution' => $p?->dissolution !== null ? (int) $p->dissolution : null,
                'predecessor' => $p?->predecessor, 'successor' => $p?->successor,
                'figures' => $figures,
            ])->header('Cache-Control', 'public, max-age=86400');
        })->name('timemap.polity');

        Route::get('/lessons/create', LessonWizard::class)->name('lessons.create');

        // K-12 agentic creation chat — goal → chips → configured lesson in ~1 min.
        Route::get('/lessons/chat', \App\Livewire\Teacher\LessonChat::class)->name('lessons.chat');
        Route::post('/lessons/import/twine', \App\Http\Controllers\Teacher\TwineImportController::class)
            ->middleware('throttle:10,1')->name('lessons.import-twine');

        Route::get('/lessons/{lesson}/wizard', LessonWizard::class)->name('lessons.wizard');

        // Several accounts in one lesson's editor: the ping, Take over, and the goodbye a closing tab sends.
        Route::post('/lessons/{lesson}/presence', [\App\Http\Controllers\Teacher\LessonPresenceController::class, 'ping'])
            ->middleware('throttle:120,1')->name('lessons.presence');
        Route::post('/lessons/{lesson}/presence/take-over', [\App\Http\Controllers\Teacher\LessonPresenceController::class, 'takeOver'])
            ->middleware('throttle:30,1')->name('lessons.presence.take-over');
        Route::post('/lessons/{lesson}/presence/leave', [\App\Http\Controllers\Teacher\LessonPresenceController::class, 'leave'])
            ->name('lessons.presence.leave');

        Route::get('/lessons/{lesson}/composer', \App\Livewire\LessonComposer::class)->name('lessons.composer');

        // Results & analytics (spec: docs/superpowers/specs/2026-07-08-teacher-results-analytics-design.md)
        Route::get('/lessons/{lesson}/results', \App\Livewire\Teacher\LessonReport::class)->name('lessons.results');
        Route::get('/results', \App\Livewire\Teacher\ResultsHub::class)->name('results.hub');

        // Class management — classes + account-less rosters + lesson assignment
        Route::get('/classes', \App\Livewire\Teacher\Classrooms::class)->name('classes.index');
        Route::get('/classes/{classroom}', \App\Livewire\Teacher\ClassroomManage::class)->name('classes.manage');

        Route::get('/lessons/{lesson}/results/answer-sheet', function (\App\Models\Lesson $lesson) {
            abort_unless(auth()->user()?->canManage($lesson), 403);
            // A-D bubbles only: an open question has nothing to tick (LessonReport::paperQuestions reads the same list).
            $questions = $lesson->quizQuestions()->where('type', '!=', \App\Models\QuizQuestion::TYPE_OPEN)->orderBy('scene_id')->orderBy('order')->get();

            return view('teacher.answer-sheet', compact('lesson', 'questions'));
        })->name('lessons.answer-sheet');

        Route::get('/lessons/{lesson}/print/handout', function (\App\Models\Lesson $lesson, \App\Services\LessonPdfService $pdf) {
            abort_unless(auth()->user()?->canManage($lesson), 403);

            return response($pdf->handout($lesson), 200, [
                'Content-Type' => 'application/pdf',
                'Content-Disposition' => 'inline; filename="handout-'.$lesson->lesson_code.'.pdf"',
            ]);
        })->name('lessons.print.handout');

        Route::get('/lessons/{lesson}/print/game-pack', function (\App\Models\Lesson $lesson) {
            abort_unless(auth()->user()?->canManage($lesson), 403);
            abort_unless(filled($lesson->game_pack_path)
                && \Illuminate\Support\Facades\Storage::disk('public')->exists($lesson->game_pack_path), 404);

            return response(\Illuminate\Support\Facades\Storage::disk('public')->get($lesson->game_pack_path), 200, [
                'Content-Type' => 'application/pdf',
                'Content-Disposition' => 'inline; filename="spelpakket-'.$lesson->lesson_code.'.pdf"',
            ]);
        })->name('lessons.print.game-pack');

        // Buy narration credits. Inside this group on purpose: RestrictGuestDemo only lets a demo
        // guest reach the wizard, so a throwaway account gets a 403 here rather than a payment screen.
        Route::get('/credits', \App\Livewire\Teacher\BuyCredits::class)->name('credits.index');

        // Alias so legacy dashboard / nav links keep working — resumes wizard at lesson's last step.
        Route::get('/lessons/{lesson}', LessonWizard::class)->name('lessons.show');

        Route::post('/lessons/{lesson}/retry', function (Lesson $lesson) {
            abort_unless(app()->environment(['local', 'testing']), 403);
            abort_unless(auth()->user()?->canManage($lesson), 403);
            abort_unless($lesson->status === LessonStatusEnum::Failed, 422, 'Lesson is not failed');

            $lesson->quizQuestions()->delete();
            $lesson->update([
                'status' => LessonStatusEnum::Pending,
                'error_message' => null,
                'wikipedia_source' => null,
                'script' => null,
                'portrait_path' => null,
                'audio_path' => null,
                'duration_seconds' => null,
            ]);

            // Use the OpenAI scene pipeline (same as the wizard), not the legacy local-LLM GenerateLesson.
            \App\Jobs\BuildLessonOutline::dispatch($lesson->id);

            return back()->with('success', 'Lesson generation has been re-queued.');
        })->name('lessons.retry');

    });

// ── Admin panel (role:admin only) ─────────────────────────────────────────────

Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {

    // Spoken playtest notes pinned to the cursor — see components/playtest-recorder.blade.php.
    Route::post('/playtest-notes', [\App\Http\Controllers\Admin\PlaytestNoteController::class, 'store'])
        ->name('playtest-notes.store');

    Route::get('/dashboard', function () {
        return view('admin.dashboard', [
            'narratorCount' => Narrator::count(),
            'artCount' => \App\Models\SvgAsset::query()->bundled()->where('source', 'bundled')->count(),
        ]);
    })->name('dashboard');

    // The recording booth (try-out): read a narration from the screen and save one sound file per
    // line. All of it runs in the browser (resources/js/booth); nothing is uploaded.
    Route::get('/booth', function () {
        return view('admin.booth', [
            'languages' => array_map(static fn (array $language): string => $language['name'], \App\Support\Locales::SUPPORTED),
            'language' => app()->getLocale(),
        ]);
    })->name('booth');

    // Narrator list
    Route::get('/narrators', function () {
        $narrators = Narrator::withCount('lessons')->orderBy('sort_order')->get();

        return view('admin.narrators.index', compact('narrators'));
    })->name('narrators.index');

    // Stays above /narrators/{narrator}, or "create" binds as a narrator id.
    Route::get('/narrators/create', CreateNarrator::class)->name('narrators.create');

    // Narrator Studio (Livewire component)
    Route::get('/narrators/{narrator}', NarratorStudio::class)->name('narrators.studio');

    // Story catalog review queue (draft → reviewed → published)
    Route::get('/stories', \App\Livewire\Admin\StoryReview::class)->name('stories.review');

    // The shared art library (bundled svg_assets): what ships, and how often lessons reuse it.
    Route::get('/art', \App\Livewire\Admin\ArtLibrary::class)->name('art');

    // Toggle active status
    Route::patch('/narrators/{narrator}/toggle', function (Narrator $narrator) {
        $narrator->update(['is_active' => ! $narrator->is_active]);

        return back()->with('success', $narrator->name.' is now '.($narrator->is_active ? 'active' : 'inactive').'.');
    })->name('narrators.toggle');

});

// Dev settings-panel presets. Registered ONLY when the app is local, because it writes named value
// sets into the source tree (resources/js/dev/tuning.json) so a tuned look arrives as a reviewable
// diff rather than as something living in one browser's storage. The controller guards again.
if (app()->environment('local')) {
    Route::middleware(['auth'])->prefix('dev/tuning')->name('dev.tuning.')->group(function () {
        Route::get('/', [\App\Http\Controllers\TuningPresetController::class, 'index'])->name('index');
        Route::post('/', [\App\Http\Controllers\TuningPresetController::class, 'store'])->name('store');
        Route::delete('/', [\App\Http\Controllers\TuningPresetController::class, 'destroy'])->name('destroy');
    });
}

// historyportal.eu/W24VRI: the code a teacher writes on the board opens the lesson. Registered LAST so
// every real page keeps its own route; an unknown or deleted code is a 404.
// A code the teacher replaced (Publish menu) still leads to the lesson. 4 to 8 characters: a
// teacher can pick their own code (App\Support\LessonCode).
Route::get('/{code}', function (string $code) {
    $current = \App\Models\Lesson::where('lesson_code', strtoupper($code))->value('lesson_code')
        ?? \App\Support\LessonCode::redirectFor($code)
        ?? abort(404);

    return redirect()->route('lesson.play', ['lessonCode' => $current]);
})->where('code', '[A-Za-z0-9]{4,8}')->name('lesson.short');
