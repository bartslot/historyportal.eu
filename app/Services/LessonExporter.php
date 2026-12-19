<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Lesson;
use App\Models\QuizQuestion;
use App\Models\Scene;
use App\Services\Lessons\LibraryLayers;
use App\Services\Support\PhpSpecPrinter;
use App\Services\Support\SceneSplit;
use App\Services\Support\ShotCamera;

/**
 * Turn a lesson in the database back into an authored spec — the inverse of {@see LessonComposer}.
 *
 * `lessons:compose` only ever ran one way, so anything built or edited in the wizard lived in one
 * database and could not travel: production reads its own Postgres and never saw it. Exporting to
 * resources/lessons/*.php makes a lesson a committable file again, and composing it on the server
 * rebuilds it there.
 *
 * Two things make the round trip faithful rather than approximate:
 *
 *  - Images are exported as the exact resolved URL plus its credit, not as the search query that
 *    originally found them. Re-running a query is a fresh roll of the dice against Commons and the
 *    corpus; a teacher who picked a particular painting keeps that painting.
 *  - Config the composer does not itself write (wizard extras like `transition` or `overview`, and
 *    artwork layers in `shots`) is carried through verbatim in `extra_config` / `shots`, so a
 *    rebuild does not quietly delete work the wizard added.
 */
class LessonExporter
{
    public function __construct(
        private readonly PhpSpecPrinter $printer,
        private readonly LibraryLayers $library,
    ) {}

    /**
     * Config keys each scene kind's composer branch writes for itself. Everything else a scene
     * carries is wizard work, and rides along in `extra_config`.
     *
     * @var array<string,list<string>>
     */
    private const COMPOSED_CONFIG_KEYS = [
        'narration' => ['image_credit', 'image_source_url', 'background_focus', 'bg_embed', 'backdrop', 'backdrop_depth', 'moment', 'moment_default'],
        'video' => ['bg_embed'],
        'gallery' => ['title', 'date_label', 'story', 'fit', 'images'],
        'map' => ['qid', 'fit', 'year', 'projection', 'playback_mode', 'annotations'],
        'voyage' => ['voyage', 'leg', 'view', 'intro', 'stop_images', 'gallery'],
        'game' => ['quiz_scope', 'quiz_shuffle', 'quiz_difficulty', 'team', 'team_default', 'team_assets', 'predict'],
    ];

    /** Editor scratch state, not content — undo history should never reach a spec file. */
    private const GAME_CONFIG_SCRATCH = ['voyage_undo'];

    /**
     * Scene images whose only known location is our own storage. Those cannot be re-fetched on
     * another machine, so the caller is told about them rather than being handed a broken spec.
     *
     * @var list<string>
     */
    private array $unresolvedImages = [];

    /** @return list<string> */
    public function unresolvedImages(): array
    {
        return $this->unresolvedImages;
    }

    /** @return array<string,mixed> */
    public function toSpec(Lesson $lesson): array
    {
        $this->unresolvedImages = [];

        $spec = [
            // `key` is what makes a rebuild update the same lesson instead of making a second one.
            'key' => (string) ($lesson->topic ?: $lesson->title),
            'title' => (string) $lesson->title,
            'subject' => (string) ($lesson->subject ?: 'history'),
            'grade_level' => (string) ($lesson->grade_level ?: '6'),
            'tone' => (string) ($lesson->tone ?: 'storytelling'),
            'language' => (string) ($lesson->language ?: 'en'),
        ];

        if ($lesson->translation_group !== null) {
            $spec['translation_group'] = (string) $lesson->translation_group;
        }

        if ($lesson->title_style !== null) {
            $spec['title_style'] = (string) $lesson->title_style;
        }
        if ($lesson->show_lesson_types === false) {
            $spec['show_lesson_types'] = false;
        }
        if ($lesson->qrPosition() !== 'auto') {
            $spec['qr_position'] = $lesson->qrPosition();
        }
        // Which state of the lesson this is (LessonVersion); an import carries it on.
        $spec['content_version'] = (int) ($lesson->content_version ?? 1);
        if ($lesson->expect) {
            $spec['expect'] = array_values($lesson->expect);
        }
        if ($lesson->title_keep_clear) {
            $spec['title_keep_clear'] = $lesson->title_keep_clear;
        }
        if (! empty($lesson->teacher_guide)) {
            $spec['teacher_guide'] = $lesson->teacher_guide;
        }

        $gameConfig = $this->withoutKeys((array) ($lesson->game_config ?? []), self::GAME_CONFIG_SCRATCH);
        if ($gameConfig !== []) {
            // The voyage CMS edits a per-lesson copy of the route here. Without it a rebuilt voyage
            // silently reverts to the catalogue's default track.
            $spec['game_config'] = $gameConfig;
        }

        $questions = $lesson->quizQuestions()->orderBy('order')->get()->groupBy('scene_id');

        $spec['scenes'] = $lesson->scenes()
            ->orderBy('order')
            ->get()
            ->map(fn (Scene $scene) => $this->scene($scene, $questions->get($scene->id)?->all() ?? []))
            ->all();

        return $spec;
    }

    /** Render a spec as the contents of a resources/lessons/*.php file. */
    public function toPhp(array $spec, string $summary): string
    {
        return "<?php\n\ndeclare(strict_types=1);\n\n"
            ."/** {$summary} */\n"
            .'return '.$this->printer->print($spec).";\n";
    }

    /**
     * Every string in $value that is a key of $assets (a served URL) becomes its library ref.
     *
     * @param  array<string,string>  $assets
     */
    private function refsBack(mixed $value, array $assets): mixed
    {
        if (is_string($value)) {
            return $assets[$value] ?? $value;
        }

        return is_array($value) ? array_map(fn ($v) => $this->refsBack($v, $assets), $value) : $value;
    }

    /**
     * @param  list<QuizQuestion>  $questions
     * @return array<string,mixed>
     */
    private function scene(Scene $scene, array $questions): array
    {
        $config = (array) ($scene->config ?? []);

        $spec = match (true) {
            $scene->kind === 'game' && $scene->game_type === 'team' => $this->team($scene, $config),
            $scene->kind === 'game' && $scene->game_type === 'predict' => $this->predict($scene, $config),
            $scene->kind === 'game' => $this->quiz($scene, $questions),
            $scene->kind === 'gallery' => $this->gallery($scene, $config),
            $scene->kind === 'map' => $this->map($scene, $config),
            $scene->kind === 'voyage' => $this->voyage($scene, $config),
            // A video scene with no link yet still exports as a video scene — losing the slot on a
            // rebuild would silently drop it out of the running order.
            $scene->kind === 'video', isset($config['bg_embed']) => $this->embed($scene, $config),
            default => $this->story($scene, $config),
        };

        $composed = self::COMPOSED_CONFIG_KEYS[$scene->kind] ?? [];
        if (isset($spec['backdrop'])) {
            // The composer writes these for library art itself; only a teacher's change travels.
            foreach (LibraryLayers::backdropConfig($spec['backdrop']) as $key => $value) {
                if (($config[$key] ?? null) === $value) {
                    $composed[] = $key;
                }
            }
        }
        // The composer titles a scene after its chapter (nameIdentityAfterChapter); only a
        // teacher's own title travels.
        if (isset($config['identity_title']) && $config['identity_title'] === mb_substr(trim((string) $scene->chapter_name), 0, 80)) {
            $composed[] = 'identity_title';
        }
        // A split scene travels as its own `split` key; the retired Parallax / Drawing mode keys
        // read as Standard and are left behind, so the next rebuild drops them.
        $split = SceneSplit::of($config);
        if ($split !== null) {
            $spec['split'] = $split;
        }
        $composed = [...$composed, 'split', ...SceneSplit::RETIRED_KEYS];
        $extra = $this->withoutKeys($config, $composed);
        if ($extra !== []) {
            $spec['extra_config'] = $extra;
        }

        $shots = (array) ($scene->shots ?? []);
        if ($shots !== []) {
            $layers = $this->library->specLayers($shots, $scene->image_path);
            if ($layers !== null) {
                $spec['layers'] = $layers;
                // The panel's camera and entry travel as the spec's own keys (LessonComposer::applyCamera).
                $spec += array_filter([
                    'camera' => ShotCamera::payload($shots[0]['camera'] ?? null),
                    'entry' => ShotCamera::entry($shots[0]['entry'] ?? null),
                ]);
            } else {
                $spec['shots'] = $shots;
            }
        }
        if (is_array($config['moment'] ?? null) && $scene->kind === 'narration') {
            $spec['moment'] = $this->moment($config['moment'], $shots, $spec['layers'] ?? []);
        }

        return $spec;
    }

    /**
     * A panel's moment with its layer ids written back as the spec's asset refs (same order as the
     * exported `layers`), so the spec reads like one written by hand. An id with no exported layer
     * stays an id; the composer accepts both.
     *
     * @param  array<string,mixed>  $moment
     * @param  list<array<string,mixed>>  $layers
     * @return array<string,mixed>
     */
    private function moment(array $moment, array $shots, array $layers): array
    {
        $refs = [];
        $built = array_values(array_filter((array) ($shots[0]['layers'] ?? []), fn ($l): bool => isset($l['asset_id'])));
        foreach ($built as $i => $layer) {
            if (isset($layers[$i]['asset'])) {
                $refs[(int) $layer['asset_id']] ??= $layers[$i]['asset'];
            }
        }
        foreach (['react', 'payoff'] as $part) {
            $id = $moment[$part]['layer'] ?? null;
            if (is_int($id) && isset($refs[$id])) {
                $moment[$part]['layer'] = $refs[$id];
            }
        }

        return $moment;
    }

    /** @return array<string,mixed> */
    private function story(Scene $scene, array $config): array
    {
        // A library backdrop is a ref any machine can resolve; the scene's copy of it is not.
        $backdrop = empty($config['image_source_url']) ? ($config['backdrop'] ?? null) : null;

        return array_filter([
            'type' => 'story',
            'chapter' => $scene->chapter_name,
            'location' => $scene->location,
            'year' => $this->year($scene),
            'backdrop' => $backdrop,
            'image' => $backdrop === null ? $this->image($scene, $config) : null,
            'script' => $scene->script_segment,
        ], $this->keep(...));
    }

    /** @return array<string,mixed> */
    private function gallery(Scene $scene, array $config): array
    {
        return array_filter([
            'type' => 'gallery',
            'chapter' => $scene->chapter_name,
            'location' => $scene->location,
            'year' => $this->year($scene),
            'title' => $config['title'] ?? null,
            'date_label' => $config['date_label'] ?? null,
            'story' => $config['story'] ?? null,
            'fit' => $config['fit'] ?? null,
            'images' => $this->imageList((array) ($config['images'] ?? [])),
            'script' => $scene->script_segment,
        ], $this->keep(...));
    }

    /** @return array<string,mixed> */
    private function map(Scene $scene, array $config): array
    {
        $labels = [];
        foreach ((array) ($config['annotations'] ?? []) as $annotation) {
            $label = (string) ($annotation['label'] ?? '');
            if ($label === '') {
                continue;
            }
            $row = [$label, (float) ($annotation['lng'] ?? 0), (float) ($annotation['lat'] ?? 0)];
            if (! empty($annotation['historical'])) {
                $row[] = $annotation['historical'];
            }
            $labels[] = $row;
        }

        return array_filter([
            'type' => 'map',
            'chapter' => $scene->chapter_name,
            'location' => $scene->location,
            'year' => $this->year($scene),
            'qid' => $config['qid'] ?? null,
            'projection' => $config['projection'] ?? null,
            'script' => $scene->script_segment,
            'labels' => $labels,
        ], $this->keep(...));
    }

    /** @return array<string,mixed> */
    private function voyage(Scene $scene, array $config): array
    {
        $gallery = (array) ($config['gallery'] ?? []);

        return array_filter([
            'type' => 'voyage',
            'chapter' => $scene->chapter_name,
            'location' => $scene->location,
            'year' => $this->year($scene),
            'voyage' => $config['voyage'] ?? null,
            'leg' => isset($config['leg']) ? (int) $config['leg'] : null,
            'view' => $config['view'] ?? null,
            'intro' => ! empty($config['intro']) ? true : null,
            'title' => $gallery['title'] ?? null,
            'date_label' => $gallery['date_label'] ?? null,
            'story' => $gallery['story'] ?? null,
            'images' => $this->imageList((array) ($gallery['images'] ?? [])),
            // The stop inspector's "Opens when the class arrives" switch, only when the teacher set it (unset follows the stop).
            'clickable' => is_bool($gallery['button'] ?? null) ? $gallery['button'] : null,
            'script' => $scene->script_segment,
        ], $this->keep(...));
    }

    /** @return array<string,mixed> */
    private function embed(Scene $scene, array $config): array
    {
        $embed = (array) ($config['bg_embed'] ?? []);
        $id = (string) ($embed['id'] ?? '');

        $spec = array_filter([
            'chapter' => $scene->chapter_name,
            'location' => $scene->location,
            'year' => $this->year($scene),
            'script' => $scene->script_segment,
        ], $this->keep(...));

        if (($embed['kind'] ?? '') === 'sketchfab') {
            // Both of these re-parse cleanly: EmbedParser pulls the id straight back out.
            return ['type' => '3d', 'sketchfab' => "https://sketchfab.com/models/{$id}/embed"] + $spec;
        }

        $source = match ($embed['provider'] ?? '') {
            'youtube' => "https://www.youtube.com/watch?v={$id}",
            'vimeo' => "https://vimeo.com/{$id}",
            default => (string) ($embed['embed_base'] ?? $embed['src'] ?? ''),
        };

        return ['type' => 'video', 'youtube' => $source] + $spec + array_filter([
            'fit' => $embed['fit'] ?? null,
            'controls' => $embed['controls'] ?? null,
            'autoplay' => array_key_exists('autoplay', $embed) ? (bool) $embed['autoplay'] : null,
            'start' => ! empty($embed['start']) ? (int) $embed['start'] : null,
            'end' => ! empty($embed['end']) ? (int) $embed['end'] : null,
        ], $this->keep(...));
    }

    /**
     * A team game exports as the game it is NOW (the teacher's edits included), so a rebuild plays
     * the same game; that copy becomes the rebuilt scene's reset default.
     *
     * @return array<string,mixed>
     */
    private function team(Scene $scene, array $config): array
    {
        // A picture the composer copied out of the library goes back as its "asset:" ref.
        $assets = (array) ($config['team_assets'] ?? []);
        $team = $this->refsBack((array) ($config['team'] ?? []), $assets);

        return array_filter([
            'type' => 'team',
            ...$team,
            'chapter' => $scene->chapter_name,
            'location' => $scene->location,
            'year' => $this->year($scene),
            'script' => $scene->script_segment,
        ], $this->keep(...));
    }

    /** A predict moment goes back as its spec (PredictSpec), rubric included. */
    private function predict(Scene $scene, array $config): array
    {
        $predict = (array) ($config['predict'] ?? []);

        return array_filter([
            'type' => 'predict',
            ...$predict,
            'chapter' => $scene->chapter_name,
            'location' => $scene->location,
            'year' => $this->year($scene),
            'script' => $scene->script_segment !== ($predict['question'] ?? null) ? $scene->script_segment : null,
        ], $this->keep(...));
    }

    /**
     * @param  list<QuizQuestion>  $questions
     * @return array<string,mixed>
     */
    private function quiz(Scene $scene, array $questions): array
    {
        return array_filter([
            'type' => 'quiz',
            'when' => $scene->quiz_timing === 'during' ? 'pre' : 'post',
            'chapter' => $scene->chapter_name,
            'location' => $scene->location,
            'questions' => array_map(fn (QuizQuestion $q) => array_filter([
                't' => $q->isOpen() ? QuizQuestion::TYPE_OPEN : null,   // left out for multiple choice
                'ctx' => $q->context,
                'q' => (string) $q->question,
                'o' => array_values((array) $q->options),
                'c' => (int) $q->correct_index,
                'e' => $q->explanation,
            ], $this->keep(...)), $questions),
        ], $this->keep(...));
    }

    /**
     * A story scene's background, as something another machine can fetch.
     *
     * @return array<string,string>|null
     */
    private function image(Scene $scene, array $config): ?array
    {
        $url = (string) ($config['image_source_url'] ?? '');

        if ($url === '') {
            if ($scene->image_path) {
                $this->unresolvedImages[] = "scene #{$scene->order}: {$scene->image_path}";
            }

            return null;
        }

        return array_filter([
            'url' => $url,
            'credit' => $config['image_credit'] ?? null,
            'focus' => $config['background_focus'] ?? null,
        ], $this->keep(...));
    }

    /**
     * @param  array<mixed>  $images
     * @return list<array<string,string>|string>
     */
    private function imageList(array $images): array
    {
        $out = [];
        foreach ($images as $image) {
            if (is_array($image) && ! empty($image['asset'])) {
                $out[] = 'asset:'.$image['asset'];

                continue;
            }
            $url = (string) (is_array($image) ? ($image['url'] ?? '') : $image);
            if ($url === '') {
                continue;
            }
            $out[] = array_filter([
                'url' => $url,
                'credit' => is_array($image) ? ($image['credit'] ?? null) : null,
            ], $this->keep(...));
        }

        return $out;
    }

    /** Scene years are stored as strings; specs read better with real integers. */
    private function year(Scene $scene): int|string|null
    {
        $year = $scene->year;

        return is_string($year) && ctype_digit($year) ? (int) $year : $year;
    }

    /**
     * @param  array<string,mixed>  $values
     * @param  list<string>  $keys
     * @return array<string,mixed>
     */
    private function withoutKeys(array $values, array $keys): array
    {
        return array_diff_key($values, array_flip($keys));
    }

    /** Drop nulls and empty strings/arrays, so a spec only states what the lesson actually sets. */
    private function keep(mixed $value): bool
    {
        return $value !== null && $value !== '' && $value !== [];
    }
}
