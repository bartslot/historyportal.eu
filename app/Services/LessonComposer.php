<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\LessonStatus;
use App\Jobs\GenerateSceneAudio;
use App\Models\Lesson;
use App\Models\Scene;
use App\Models\User;
use App\Services\Lessons\LibraryLayers;
use App\Services\Lessons\MomentSpec;
use App\Services\Lessons\PredictSpec;
use App\Services\Lessons\SceneDialogue;
use App\Services\Lessons\TeamGameSpec;
use App\Services\Support\AudioEncoder;
use App\Services\Support\SceneSplit;
use App\Services\Support\ShotCamera;
use App\Support\TitlePoster;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Throwable;

/**
 * Build a complete, classroom-ready lesson from a declarative spec.
 *
 * The spec says WHAT the lesson contains; this service knows HOW the CMS stores it — so a lesson is
 * authored as data (resources/lessons/*.php) instead of hand-assembled scene rows. Every scene type
 * the platform supports is expressible:
 *
 *   quiz    — kind=game/quiz; `when: pre|post` decides order + scope (prior knowledge vs assessment)
 *   story   — narrated scene over a sourced historical image
 *   gallery — full-bleed story slide with a set of images
 *   map     — MapLibre scene with labelled pins (e.g. "Anne Frank House")
 *   3d      — narrated scene over a Sketchfab model background
 *   video   — narrated scene over a YouTube/Vimeo background
 *   team    — class-screen team game, kind=game/team; `mode: budget|choose|discuss` (TeamGameSpec)
 *
 * A story scene may carry a `moment` (MomentSpec): a power-meter mini game at its stuck point.
 *
 * Imagery is sourced from the paintings corpus + Wikimedia Commons (SceneImageSourcer), narration
 * from Azure TTS. Re-running rebuilds a lesson's scenes from scratch, so a spec edit is the unit of
 * change — never a hand-patched row.
 */
class LessonComposer
{
    /** An old cached narration at or above this (bits/s) is converted rather than re-rendered. */
    private const CONVERTIBLE_BITRATE = 96000;

    /**
     * Recordings kept by sentence, across lessons: <sha1(script)>.mp3 on the public disk. Outside
     * lessons/, so rebuilding or deleting a lesson never touches it.
     */
    public const NARRATION_LIBRARY = 'narration-library';

    public function __construct(
        private readonly SceneImageSourcer $images,
        private readonly LibraryLayers $library,
        private readonly SceneDialogue $dialogue,
    ) {}

    /** Progress callback: fn(string $message): void */
    private $log = null;

    public function onProgress(callable $log): self
    {
        $this->log = $log;

        return $this;
    }

    private function say(string $message): void
    {
        if ($this->log) {
            ($this->log)($message);
        }
    }

    /**
     * @param  array<string,mixed>  $spec
     */
    public function build(array $spec, User $teacher, bool $narrate = true): Lesson
    {
        $key = (string) ($spec['key'] ?? throw new \InvalidArgumentException('Spec needs a stable "key".'));

        // A bad library ref must fail BEFORE anything is deleted: a rebuild that dies on scene 5
        // would leave a published lesson half-gone and back in Draft.
        $this->library->preflight($spec);
        $this->preflightCameras($spec);
        $this->preflightMoments($spec);

        $existing = Lesson::withTrashed()->where('teacher_id', $teacher->id)->where('topic', $key)->first();
        $stale = $existing ? $this->sceneCopies($existing) : [];

        // Narration (TTS) runs inside this transaction: long, but this is a CLI command, and a
        // failure anywhere rolls the lesson back to exactly what it was.
        try {
            $lesson = DB::transaction(fn (): Lesson => $this->rebuild($spec, $teacher, $narrate, $key));
        } catch (Throwable $e) {
            // The rollback restores the old scene rows but not the files copied for the new ones.
            // ponytail: a brand-new lesson's id is rolled back with it, so its copies stay (only
            // on a first compose that fails); record copied paths in rebuild() if that ever matters.
            if ($existing) {
                Storage::disk('public')->delete(array_values(array_diff($this->sceneCopies($existing), $stale)));
            }
            throw $e;
        }

        // Files go only once the new build is committed; a rollback cannot un-delete a file.
        $this->deleteStaleCopies($lesson, $spec, $stale);

        return $lesson;
    }

    /**
     * @param  array<string,mixed>  $spec
     */
    private function rebuild(array $spec, User $teacher, bool $narrate, string $key): Lesson
    {
        $lesson = Lesson::withTrashed()->firstOrNew([
            'teacher_id' => $teacher->id,
            'topic' => $key,
        ]);

        $lesson->fill([
            'teacher_id' => $teacher->id,
            'title' => (string) ($spec['title'] ?? $key),
            'topic' => $key,
            // Shown under the title on the title screen; without it the player falls back to the topic (the spec key).
            'details' => $spec['details'] ?? null,
            'subject' => (string) ($spec['subject'] ?? 'history'),
            // The language the scripts are written in. A spec that does not say is English, which
            // is what every spec was before this key existed. Nothing infers it from the text: a
            // guess here means a Dutch class gets an English lesson, so it has to be declared.
            'language' => (string) ($spec['language'] ?? 'en'),
            // Links this lesson to its siblings in other languages (Lesson::translations()). A
            // spec that does not say has none, same as before this key existed.
            'translation_group' => $spec['translation_group'] ?? null,
            // Who can find it (LessonVisibility). A spec that does not say leaves the lesson's own setting alone.
            ...(isset($spec['visibility']) ? ['visibility' => (string) $spec['visibility']] : []),
            // What the class should learn and how it fits the curriculum, shown on the lesson's
            // public page. Authored here so a rebuild keeps it.
            'teacher_guide' => $spec['teacher_guide'] ?? null,
            'grade_level' => (string) ($spec['grade_level'] ?? '6'),
            'tone' => (string) ($spec['tone'] ?? 'storytelling'),
            'source_mode' => 'internet',
            'include_game' => true,
            // A spec containing voyage legs must declare game_type=voyage — that is what makes the
            // player mount the animated route map instead of a plain slideshow.
            'game_type' => collect($spec['scenes'] ?? [])->contains(fn ($s) => ($s['type'] ?? '') === 'voyage')
                ? 'voyage'
                : 'quiz',
            'status' => LessonStatus::Draft,
        ]);

        // Who reads it. Named by slug so a spec survives a reseed that renumbers the narrators, and
        // it matters more than a cosmetic credit: GenerateSceneAudio takes the provider, the voice
        // and the speaking rate from the lesson's narrator, so a spec that does not name one is
        // read by whoever happens to be first.
        if (! empty($spec['avatar'])) {
            $narrator = \App\Models\Narrator::where('slug', (string) $spec['avatar'])->first();
            if (! $narrator) {
                throw new \InvalidArgumentException("Spec names narrator '{$spec['avatar']}', which does not exist.");
            }
            $lesson->avatar_id = $narrator->id;
        }

        // The title screen style (a comic candidate's folder, 'logo', 'letters', 'comic-america' or 'plain'), only when the spec
        // says: a spec that does not leave the teacher's choice alone, and null there means the default.
        if (array_key_exists('title_style', $spec)) {
            $style = TitlePoster::key($spec['title_style'] === null ? null : (string) $spec['title_style']);
            if ($spec['title_style'] !== null && $style === null) {
                throw new \InvalidArgumentException("Spec title_style '{$spec['title_style']}' is not a candidate name (lowercase letters, digits, dashes), 'logo', 'letters', 'comic-america' or 'plain'.");
            }
            $lesson->title_style = $style;
        }
        // An imported lesson carries its version on, never backwards; this rebuild then counts as a
        // change of its own (LessonVersion, once for the whole build).
        if (is_numeric($spec['content_version'] ?? null) && (int) $spec['content_version'] > (int) ($lesson->content_version ?? 1)) {
            $lesson->content_version = (int) $spec['content_version'];
        }
        if (array_key_exists('show_lesson_types', $spec)) {
            $lesson->show_lesson_types = (bool) $spec['show_lesson_types'];
        }
        // The join QR's place: auto (null), a corner, or hidden (show_qr off). Same rule: only when said.
        if (array_key_exists('qr_position', $spec)) {
            $qr = $spec['qr_position'] ?? 'auto';
            if (! in_array($qr, ['auto', 'hidden', ...TitlePoster::QR_CORNERS], true)) {
                throw new \InvalidArgumentException("Spec qr_position '{$qr}' must be auto, hidden or one of: ".implode(', ', TitlePoster::QR_CORNERS).'.');
            }
            $lesson->show_qr = $qr !== 'hidden';
            // A corner (older specs) means shown: the QR has one place now (Lesson::qrPosition).
            $lesson->qr_position = null;
        }
        // "What you can expect": 1-3 short lines on the title screen, kept as the default too (the editor's Reset).
        if (array_key_exists('expect', $spec)) {
            $lesson->expect = $lesson->expect_default = Lesson::cleanExpect($spec['expect']);
        }
        // Boxes over a logo/plain title picture the join QR keeps clear of (% of the picture).
        if (array_key_exists('title_keep_clear', $spec)) {
            $lesson->title_keep_clear = TitlePoster::keepClear($spec['title_keep_clear']) ?: null;
        }

        if (! empty($spec['game_config'])) {
            // A voyage lesson keeps its own edited copy of the route here, so a rebuild that
            // ignored it would quietly snap the ship back to the catalogue's default track.
            $lesson->game_config = array_merge((array) ($lesson->game_config ?? []), (array) $spec['game_config']);
        }

        if ($lesson->trashed()) {
            $lesson->restore();
        }
        $lesson->save();

        // The spec owns the structure — rebuild every scene (and its questions) on each run.
        $lesson->quizQuestions()->delete();
        $lesson->scenes()->forceDelete();

        $this->say("Building '{$lesson->title}' ({$lesson->lesson_code})…");

        $order = 0;
        $gameIndex = 0;
        foreach (($spec['scenes'] ?? []) as $sceneSpec) {
            $order++;
            $type = (string) ($sceneSpec['type'] ?? 'story');

            $scene = match ($type) {
                'quiz' => $this->quizScene($lesson, $sceneSpec, $order, ++$gameIndex),
                'team' => $this->teamScene($lesson, $sceneSpec, $order, ++$gameIndex),
                'predict' => $this->predictScene($lesson, $sceneSpec, $order, ++$gameIndex),
                'caravan' => $this->caravanScene($lesson, $sceneSpec, $order, ++$gameIndex),
                'gallery' => $this->galleryScene($lesson, $sceneSpec, $order),
                'map' => $this->mapScene($lesson, $sceneSpec, $order),
                'voyage' => $this->voyageScene($lesson, $sceneSpec, $order),
                '3d', 'video' => $this->embedScene($lesson, $sceneSpec, $order, $type),
                default => $this->storyScene($lesson, $sceneSpec, $order),
            };

            $this->library->applyLayers($scene, $sceneSpec, $order);
            $this->applyPassthrough($scene, $sceneSpec);
            $this->applyCamera($scene, $sceneSpec, $order);
            $this->applyMoment($scene, $sceneSpec, $order, (string) ($spec['language'] ?? 'en'), $narrate);
            $this->nameIdentityAfterChapter($scene);

            $this->say("  #{$order} {$type} — ".($scene->location ?: $scene->chapter_name ?: '…'));

            // A scene told in lines (narrator + characters) records its own track and cues.
            if (! empty($sceneSpec['lines'])) {
                $this->dialogue->apply($scene, $sceneSpec, (array) ($spec['cast'] ?? []), (string) ($spec['language'] ?? 'en'), $narrate);
            } elseif ($narrate && $scene->script_segment) {
                $this->narrate($scene);
            }

            // Everything the spec produces is authored, not generated — so it is ready by definition.
            $scene->update(['status' => 'ready']);
        }

        $lesson->update([
            'game_split_count' => $lesson->scenes()->where('kind', 'game')->count(),
            'quiz_question_count' => 4,
        ]);

        $this->assignPoster($lesson, $spec);

        return $lesson->fresh();
    }

    /**
     * The files the previous build copied in for its scenes: `scenes/` (backgrounds, audio, keyed
     * by scene ids a rebuild throws away) and `gallery/`. Everything else under the lesson
     * (narration-cache/, paintings/, ...) is never a candidate.
     *
     * @return list<string>
     */
    private function sceneCopies(Lesson $lesson): array
    {
        $disk = Storage::disk('public');

        return [
            ...$disk->allFiles("lessons/{$lesson->id}/scenes"),
            ...$disk->allFiles("lessons/{$lesson->id}/gallery"),
        ];
    }

    /**
     * Delete the previous build's copies, except any file the spec or the rebuilt lesson still
     * names: an exported spec carries the paths of the scene it came from, a rebuilt gallery copy
     * lands on the same name as the old one, and a kept poster may point at an old background.
     *
     * @param  array<string,mixed>  $spec
     * @param  list<string>  $stale
     */
    private function deleteStaleCopies(Lesson $lesson, array $spec, array $stale): void
    {
        if ($stale === []) {
            return;
        }

        $named = json_encode([
            $spec,
            $lesson->poster_image,
            $lesson->scenes()->get(['image_path', 'audio_path', 'shots', 'config'])->toArray(),
        ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

        // Not valid UTF-8 → the match below would be a guess. Never delete on a guess.
        if ($named === false) {
            $this->say('     ! spec is not valid UTF-8, previous scene files left in place');

            return;
        }

        $disk = Storage::disk('public');
        foreach ($stale as $file) {
            if (! str_contains($named, $file)) {
                $disk->delete($file);
            }
        }

        // Drop the folders the deletes emptied, deepest first.
        foreach (['scenes', 'gallery'] as $dir) {
            $root = "lessons/{$lesson->id}/{$dir}";
            foreach ([...array_reverse($disk->allDirectories($root)), $root] as $sub) {
                if ($disk->allFiles($sub) === []) {
                    $disk->deleteDirectory($sub);
                }
            }
        }
    }

    /**
     * Re-apply scene state this service does not author itself.
     *
     * A rebuild recreates every scene from the spec, which is what makes a spec the unit of change
     * — but it also means anything the wizard added on top (an Animate tab transition, a voyage
     * overview, artwork layers) would be dropped. `lessons:export` writes those into `extra_config`
     * and `shots`, and they are merged back here.
     *
     * @param  array<string,mixed>  $s
     */
    private function applyPassthrough(Scene $scene, array $s): void
    {
        $extra = (array) ($s['extra_config'] ?? []);
        $shots = (array) ($s['shots'] ?? []);
        // Comic panels: `split` => ['layout' => SceneSplit::LAYOUTS key, 'at' => [...]] (the first
        // version's ['dir' => 'h'|'v', 'at' => 0.5] still reads), one `shots` entry per panel. Checked before anything is deleted, in preflightCameras.
        if (array_key_exists('split', $s)) {
            $extra['split'] = SceneSplit::normalize($s['split']);
        }

        if ($extra === [] && $shots === []) {
            return;
        }

        $update = [];
        if ($extra !== []) {
            $update['config'] = array_merge((array) ($scene->config ?? []), $extra);
        }
        if ($shots !== []) {
            $update['shots'] = $shots;
        }

        $scene->update($update);
    }

    /**
     * A bad camera must fail BEFORE anything is deleted, like a bad library ref.
     *
     * @param  array<string,mixed>  $spec
     */
    private function preflightCameras(array $spec): void
    {
        foreach (array_values((array) ($spec['scenes'] ?? [])) as $i => $s) {
            $where = 'Spec scene #'.($i + 1).(isset($s['id']) ? " '{$s['id']}'" : '');
            ShotCamera::fromSpec($s['camera'] ?? null, $where);
            ShotCamera::entryFromSpec($s['entry'] ?? null, $where);
            if (array_key_exists('split', $s) && (SceneSplit::normalize($s['split']) === null || count((array) ($s['shots'] ?? [])) < SceneSplit::panes($s['split']))) {
                throw new \InvalidArgumentException("{$where}: `split` is ['layout' => one of ".implode(', ', array_keys(SceneSplit::LAYOUTS)).", 'at' => [...]] with one `shots` entry per panel.");
            }
            foreach ((array) ($s['shots'] ?? []) as $j => $shot) {
                ShotCamera::fromSpec($shot['camera'] ?? null, "{$where}, shot {$j}");
                ShotCamera::entryFromSpec($shot['entry'] ?? null, "{$where}, shot {$j}");
            }
        }
    }

    /**
     * A bad moment must fail BEFORE anything is deleted, like a bad camera: an unknown input or payoff,
     * a moment on a scene that is not a story panel, a layer ref the panel does not carry.
     *
     * @param  array<string,mixed>  $spec
     */
    private function preflightMoments(array $spec): void
    {
        foreach (array_values((array) ($spec['scenes'] ?? [])) as $i => $s) {
            if (! isset($s['moment'])) {
                continue;
            }
            $where = 'Spec scene #'.($i + 1);
            if (($s['type'] ?? 'story') !== 'story' || ! is_array($s['moment'])) {
                throw new \InvalidArgumentException("{$where}: a `moment` sits only on a story scene, as an array.");
            }
            $refs = array_map(fn ($l): string => (string) ($l['asset'] ?? ''), (array) ($s['layers'] ?? []));
            $moment = MomentSpec::resolveLayers($s['moment'], fn (string $ref): ?int => in_array($ref, $refs, true) ? 1 : null, $where);
            MomentSpec::normalize($moment);
        }
    }

    /**
     * The scene's `moment` into config.moment, with a copy in config.moment_default: what the editor's
     * "Reset" puts back. Layer refs become the asset ids the panel's layers were built with (same
     * order as the spec's `layers`). With narration on, the `after` line is recorded in the narrator's
     * voice; without, the player shows it as a caption.
     *
     * @param  array<string,mixed>  $s
     */
    private function applyMoment(Scene $scene, array $s, int $order, string $lang, bool $narrate): void
    {
        if (! is_array($s['moment'] ?? null)) {
            return;
        }
        $scene->refresh();
        // The built figures in spec order; a backdrop's cover layer (no asset) sits under them.
        $built = array_values(array_filter((array) (((array) ($scene->shots ?? []))[0]['layers'] ?? []), fn ($l): bool => isset($l['asset_id'])));
        $ids = [];
        foreach (array_values((array) ($s['layers'] ?? [])) as $i => $layer) {
            $ids[(string) ($layer['asset'] ?? '')] ??= isset($built[$i]['asset_id']) ? (int) $built[$i]['asset_id'] : null;
        }
        $moment = MomentSpec::normalize(MomentSpec::resolveLayers(
            $s['moment'], fn (string $ref): ?int => $ids[$ref] ?? null, "Spec scene #{$order}",
        ));

        if ($narrate && $moment['after'] !== '') {
            try {
                $moment['after_audio'] = '/storage/'.$this->dialogue->narratorClip($scene, $moment['after'], $lang);
            } catch (Throwable $e) {
                $this->say('     ! moment after-line narration failed: '.substr($e->getMessage(), 0, 90));
            }
        }

        $scene->update(['config' => array_merge((array) ($scene->config ?? []), ['moment' => $moment, 'moment_default' => $moment])]);
    }

    /**
     * The scene's `camera` and `entry` (resources/js/scene/camera.js) onto its first shot, the same
     * place the editor's Animate tab writes them. A scene with only a backdrop gets that one shot
     * (the backdrop as a cover), so the camera has a plate to move over. Shots that travel verbatim
     * (`shots`) keep their own cameras, cleaned to the vocabulary.
     *
     * @param  array<string,mixed>  $s
     */
    private function applyCamera(Scene $scene, array $s, int $order): void
    {
        $where = "Spec scene #{$order}";
        $camera = ShotCamera::fromSpec($s['camera'] ?? null, $where);
        $entry = ShotCamera::entryFromSpec($s['entry'] ?? null, $where);
        $scene->refresh();
        $shots = (array) ($scene->shots ?? []);

        if (! empty($s['shots'])) {
            $shots = array_map(function (array $shot): array {
                unset($shot['camera'], $shot['entry']);

                return $shot;
            }, $shots);
            foreach ((array) $s['shots'] as $j => $raw) {
                if (isset($shots[$j])) {
                    $shots[$j] += array_filter([
                        'camera' => ShotCamera::payload($raw['camera'] ?? null),
                        'entry' => ShotCamera::entry($raw['entry'] ?? null),
                    ]);
                }
            }
        }

        if ($camera !== null || $entry !== null) {
            if ($shots === [] && $scene->image_path) {
                $shots = [SceneLayers::shot($scene->image_path, [], LibraryLayers::COVER_DEPTH)];
            }
            if ($shots === []) {
                throw new \InvalidArgumentException("{$where}: a camera needs a picture to move over (a backdrop, image or layers).");
            }
            $shots[0] = array_merge($shots[0], array_filter(['camera' => $camera, 'entry' => $entry]));
        }

        if ($shots !== (array) ($scene->shots ?? [])) {
            $scene->update(['shots' => $shots]);
        }
    }

    /**
     * The big title above a scene's year (SceneOverlay) is the scene's `identity_title`, else the
     * lesson's topic. A wizard lesson's topic is the subject the teacher typed ("Utrecht"), but a
     * composed lesson's topic is the spec `key` — its identity for rebuilds ("Dante Alighieri
     * (it)"), never meant to be read by a class. So a composed scene names itself after its
     * chapter, through the same per-scene override the editor writes. A spec that sets
     * `extra_config.identity_title` itself keeps it.
     */
    private function nameIdentityAfterChapter(Scene $scene): void
    {
        $chapter = trim((string) $scene->chapter_name);
        $config = (array) ($scene->config ?? []);

        if ($chapter === '' || isset($config['identity_title'])) {
            return;
        }

        // 80 = the editor's own cap on a typed title (Step3SceneConfigurator).
        $scene->update(['config' => [...$config, 'identity_title' => mb_substr($chapter, 0, 80)]]);
    }

    /**
     * Narrate a scene with the configured TTS provider (Azure locally), tolerating failure.
     *
     * Rebuilding a lesson recreates its scenes, so the naive path re-synthesises every line even
     * when the script never changed. Audio is therefore cached under the LESSON (not the scene) and
     * copied back into place — editing one sentence in a spec then costs one TTS call, not sixteen.
     *
     * The cache key is the script AND the encode (AudioEncoder::FINGERPRINT): keyed on the text
     * alone, changing the bitrate re-rendered nothing (the Storia trap).
     */
    private function narrate(Scene $scene): void
    {
        $script = (string) $scene->script_segment;
        $hash = sha1($script);
        $key = sha1($script.'|'.AudioEncoder::FINGERPRINT);
        $dir = "lessons/{$scene->lesson_id}/narration-cache";
        $disk = Storage::disk('public');

        $cached = $this->cachedNarration($dir, $key) ?? $this->convertHighBitrateNarration($dir, $hash, $key);
        if ($cached !== null) {
            $path = "lessons/{$scene->lesson_id}/scenes/{$scene->id}/narration.".pathinfo($cached, PATHINFO_EXTENSION);
            $disk->put($path, $disk->get($cached));
            $scene->update([
                'audio_path' => $path,
                'audio_script_hash' => $hash,
                // Reusing cached audio bypasses GenerateSceneAudio, so record the language here
                // too or the sweep sees a null and falls back to guessing.
                'audio_locale' => \App\Services\Support\ScriptLanguage::detect(
                    $script, $scene->lesson->teacher?->teachingLocale() ?? 'en'
                ),
                'duration_seconds' => $this->estimateDuration($script),
            ]);
            $this->say('     ↳ narration reused from cache');

            return;
        }

        try {
            GenerateSceneAudio::dispatchSync($scene->id);
            $scene->refresh();
            if ($scene->audio_path && $disk->exists($scene->audio_path)) {
                $disk->put("{$dir}/{$key}.".pathinfo($scene->audio_path, PATHINFO_EXTENSION), $disk->get($scene->audio_path));
            }
        } catch (Throwable $e) {
            $this->say('     ! narration failed: '.substr($e->getMessage(), 0, 90));
        }
    }

    /** The cached narration for this key, whatever extension it was stored with. */
    private function cachedNarration(string $dir, string $key): ?string
    {
        foreach ([AudioEncoder::EXTENSION, 'mp3', 'wav'] as $ext) {
            if (Storage::disk('public')->exists("{$dir}/{$key}.{$ext}")) {
                return "{$dir}/{$key}.{$ext}";
            }
        }

        return null;
    }

    /**
     * Narration cached before the encode was part of the key, converted instead of re-rendered —
     * but only a high-bitrate one (ElevenLabs' 128k): converting that to 32k is a single audible
     * step, and a re-render would spend ElevenLabs credits. Azure's old 48k MP3 is NOT converted
     * (a second lossy generation from an already small file); it re-renders from text for cents.
     *
     * Looked for in this lesson's own cache first, then in NARRATION_LIBRARY: recordings kept by
     * sentence across lessons (Ron Slot's, Bart's father: they are never re-bought and never lost to
     * a lesson being rebuilt under a new id). The library file itself is only read, never changed.
     */
    private function convertHighBitrateNarration(string $dir, string $hash, string $key): ?string
    {
        $disk = Storage::disk('public');
        $old = collect(["{$dir}/{$hash}.mp3", self::NARRATION_LIBRARY."/{$hash}.mp3"])
            ->first(fn (string $path) => $disk->exists($path)
                && (AudioEncoder::bitrate($disk->path($path)) ?? 0) >= self::CONVERTIBLE_BITRATE);
        if ($old === null) {
            return null;
        }
        $aac = AudioEncoder::toAac((string) $disk->get($old), 'mp3');
        if ($aac === null) {
            return null;
        }
        $path = "{$dir}/{$key}.".AudioEncoder::EXTENSION;
        $disk->put($path, $aac);
        $this->say('     ↳ narration converted to AAC 32k from the high-bitrate cache (no TTS call)');

        return $path;
    }

    /** Spoken length estimate (~2.6 words/sec) — mirrors GenerateSceneAudio's fallback. */
    private function estimateDuration(string $script): int
    {
        $words = max(1, str_word_count(strip_tags($script)));

        return (int) ceil(max(3.0, round($words / 2.6, 1)));
    }

    /**
     * Narrated scene over a sourced historical image.
     *
     * @param  array<string,mixed>  $s
     */
    private function storyScene(Lesson $lesson, array $s, int $order): Scene
    {
        $scene = $lesson->scenes()->create([
            'order' => $order,
            'kind' => 'narration',
            'scene_view' => 'slideshow',
            'location' => $s['location'] ?? null,
            'chapter_name' => $s['chapter'] ?? null,
            'year' => $s['year'] ?? null,
            // A scene in lines keeps their words here too: the wizard, search and the audio hash read it.
            'script_segment' => $s['script'] ?? (isset($s['lines'])
                ? implode(' ', array_map(fn ($l): string => (string) (array_values((array) $l)[1] ?? ''), (array) $s['lines']))
                : null),
            'status' => 'pending',
            'kb_animated' => true,
            'config' => [],
        ]);

        if (! empty($s['backdrop'])) {
            $this->library->attachLibraryBackdrop($scene, (string) $s['backdrop'], $order);
        } elseif (! empty($s['image'])) {
            $this->attachBackground($scene, $s['image'], $s['year'] ?? null, (string) ($s['prefer'] ?? 'auto'), $s['focus'] ?? null);
        }

        return $scene;
    }

    /**
     * Full-bleed story slide with a set of images (the platform's "gallery" scene).
     *
     * @param  array<string,mixed>  $s
     */
    private function galleryScene(Lesson $lesson, array $s, int $order): Scene
    {
        $images = $this->resolveImages($s, $lesson, $order);

        return $lesson->scenes()->create([
            'order' => $order,
            'kind' => 'gallery',
            'scene_view' => 'slideshow',
            'location' => $s['location'] ?? null,
            'chapter_name' => $s['chapter'] ?? null,
            'year' => $s['year'] ?? null,
            'script_segment' => $s['script'] ?? null,
            'status' => 'pending',
            'config' => [
                'title' => (string) ($s['title'] ?? ''),
                'date_label' => (string) ($s['date_label'] ?? ''),
                'story' => (string) ($s['story'] ?? ''),
                'fit' => (string) ($s['fit'] ?? 'cover'),
                'images' => $images,
            ],
        ]);
    }

    /**
     * MapLibre scene. The camera is driven by the linked polity `qid` (there is no centre/zoom),
     * and each label becomes a 'focus' annotation pin.
     *
     * @param  array<string,mixed>  $s
     */
    private function mapScene(Lesson $lesson, array $s, int $order): Scene
    {
        $annotations = [];
        foreach ((array) ($s['labels'] ?? []) as $label) {
            // ['Anne Frank House', 4.884, 52.375] or ['label'=>…, 'lng'=>…, 'lat'=>…, 'historical'=>…]
            $text = (string) ($label['label'] ?? $label[0] ?? '');
            $lng = (float) ($label['lng'] ?? $label[1] ?? 0);
            $lat = (float) ($label['lat'] ?? $label[2] ?? 0);
            if ($text === '') {
                continue;
            }
            $annotations[] = [
                'type' => 'focus',
                'lng' => $lng,
                'lat' => $lat,
                'label' => $text,
                'historical' => $label['historical'] ?? $label[3] ?? null,
                // never true: the capital flag is auto-managed and would be wiped on territory edits
                'capital' => false,
            ];
        }

        return $lesson->scenes()->create([
            'order' => $order,
            'kind' => 'map',
            'location' => $s['location'] ?? null,
            'chapter_name' => $s['chapter'] ?? null,
            'year' => $s['year'] ?? null,
            'script_segment' => $s['script'] ?? null,
            'status' => 'ready',
            'config' => array_filter([
                // With pins, the camera frames the pins (the polity would frame half a continent
                // and stack towns 40 km apart); without, the polity is the camera control.
                'qid' => $s['qid'] ?? null,
                'fit' => $annotations !== [] ? 'labels' : null,
                'year' => $s['year'] ?? null,
                'projection' => (string) ($s['projection'] ?? 'mercator'),
                // Territory is off unless the spec asks for it (Bart 2026-10-26: "auto off").
                'show_borders' => isset($s['borders']) ? (bool) $s['borders'] : null,
                'playback_mode' => 'interactive',
                'annotations' => $annotations,
            ], fn ($v) => $v !== null && $v !== []),
        ]);
    }

    /**
     * One leg of an animated voyage: the ship sails the catalogue route to this landfall, where a
     * gallery of period imagery opens. The lesson must carry `game_type = voyage` for the player to
     * mount the route map, which `build()` sets when a spec declares a `voyage`.
     *
     * @param  array<string,mixed>  $s
     */
    private function voyageScene(Lesson $lesson, array $s, int $order): Scene
    {
        $images = $this->resolveImages($s);

        return $lesson->scenes()->create([
            'order' => $order,
            'kind' => 'voyage',
            'status' => 'ready',
            'location' => $s['location'] ?? null,
            'chapter_name' => $s['chapter'] ?? null,
            'year' => $s['year'] ?? null,
            'script_segment' => $s['script'] ?? null,
            'config' => [
                'voyage' => (string) ($s['voyage'] ?? ''),
                'leg' => (int) ($s['leg'] ?? 0),
                'view' => (string) ($s['view'] ?? 'flat'),
                'intro' => (bool) ($s['intro'] ?? false),
                // The first few gallery images double as thumbnails pinned to the landfall.
                'stop_images' => array_slice(array_column($images, 'url'), 0, 3),
                'gallery' => [
                    'title' => (string) ($s['title'] ?? ($s['location'] ?? '')),
                    'date_label' => (string) ($s['date_label'] ?? ''),
                    'story' => (string) ($s['story'] ?? ''),
                    'images' => $images,
                ] + (is_bool($s['clickable'] ?? null) ? ['button' => $s['clickable']] : []),
            ],
        ]);
    }

    /**
     * A video scene (the film IS the scene) or a narrated scene backed by a Sketchfab model,
     * using the same EmbedParser the teacher-facing paste box uses.
     *
     * @param  array<string,mixed>  $s
     */
    private function embedScene(Lesson $lesson, array $s, int $order, string $type): Scene
    {
        $parser = app(EmbedParser::class);
        $embed = null;

        if ($type === '3d' && ! empty($s['sketchfab'])) {
            $p = $parser->sketchfab((string) $s['sketchfab']);
            if ($p) {
                // Clean, autospinning, no chrome — it reads as a background, not a widget.
                $p['src'] = $p['src'].'?'.http_build_query([
                    'autostart' => 1, 'autospin' => 0.2, 'ui_controls' => 0, 'ui_infos' => 0,
                    'ui_watermark' => 0, 'ui_watermark_link' => 0, 'ui_hint' => 0, 'ui_ar' => 0,
                    'ui_help' => 0, 'ui_settings' => 0, 'ui_vr' => 0, 'ui_fullscreen' => 0,
                    'ui_annotations' => 0, 'ui_stop' => 0, 'scrollwheel' => 0, 'dnt' => 1,
                ]);
                $embed = $p;
            }
        }

        if ($type === 'video' && ! empty($s['youtube'])) {
            $p = $parser->video((string) $s['youtube']);
            if ($p) {
                $p['embed_base'] = $p['src'];
                $p += [
                    'autoplay' => (bool) ($s['autoplay'] ?? true),
                    'start' => (int) ($s['start'] ?? 0),
                    'end' => (int) ($s['end'] ?? 0),
                    'fit' => (string) ($s['fit'] ?? 'cover'),
                    'controls' => (bool) ($s['controls'] ?? false),
                ];
                $p['src'] = $parser->embedVideoSrc($p, $p);
                $embed = $p;
            }
        }

        if ($embed === null) {
            $this->say('     ! embed could not be parsed — falling back to a plain story scene');

            return $this->storyScene($lesson, $s, $order);
        }

        return $lesson->scenes()->create([
            'order' => $order,
            // A film is its own scene type; a 3D model stays a background behind a narrated scene.
            'kind' => $type === 'video' ? 'video' : 'narration',
            'scene_view' => 'embed',
            'location' => $s['location'] ?? null,
            'chapter_name' => $s['chapter'] ?? null,
            'year' => $s['year'] ?? null,
            'script_segment' => $s['script'] ?? null,
            'status' => 'pending',
            'background_color' => '#000000',
            'config' => ['bg_embed' => $embed],
        ]);
    }

    /**
     * Quiz scene + its questions. `when: pre` asks for prior knowledge (scope 'full', asks_ahead so
     * wrong answers stay encouraging); `when: post` assesses what was taught.
     *
     * @param  array<string,mixed>  $s
     */
    private function quizScene(Lesson $lesson, array $s, int $order, int $gameIndex): Scene
    {
        $isPre = (string) ($s['when'] ?? 'post') === 'pre';
        $questions = (array) ($s['questions'] ?? []);

        $scene = $lesson->scenes()->create([
            'order' => $order,
            'kind' => 'game',
            'game_type' => 'quiz',
            'game_segment_index' => $gameIndex,
            'quiz_question_count' => count($questions),
            'quiz_timing' => $isPre ? 'during' : 'after',
            'duration_seconds' => 180,
            'background_color' => '#0f172a',
            'chapter_name' => $s['chapter'] ?? ($isPre ? 'What do you already know?' : 'What did you learn?'),
            'location' => $s['location'] ?? null,
            'status' => 'ready',
            'config' => [
                'quiz_scope' => $isPre ? 'full' : 'taught',
                'quiz_shuffle' => 'per_player',
                'quiz_difficulty' => $isPre ? 1 : 2,
            ],
        ]);

        foreach (array_values($questions) as $i => $q) {
            $options = array_values((array) ($q['o'] ?? []));
            $open = ($q['t'] ?? null) === \App\Models\QuizQuestion::TYPE_OPEN;   // typed answer, no options
            if (! $open && count($options) < 2) {
                continue;
            }
            $lesson->quizQuestions()->create([
                'scene_id' => $scene->id,     // scene-scoped, so the two quizzes never share a pool
                'order' => $i,
                'type' => $open ? \App\Models\QuizQuestion::TYPE_OPEN : \App\Models\QuizQuestion::TYPE_CHOICE,
                'context' => $q['ctx'] ?? null,
                'question' => (string) ($q['q'] ?? ''),
                'options' => $open ? [] : $options,
                'correct_index' => (int) ($q['c'] ?? 0),
                'asks_ahead' => $isPre,
                'explanation' => $q['e'] ?? null,
                'points' => 10,
            ]);
        }

        return $scene;
    }

    /**
     * A predict moment (PredictSpec): the narrator asks (`script`, or the question itself), the class
     * answers on paper, on the board or on their own devices, and a later debrief asks why. The spec
     * entry is cleaned at this boundary; its rubric stays on the server (the player never gets it).
     *
     * @param  array<string,mixed>  $s
     */
    private function predictScene(Lesson $lesson, array $s, int $order, int $gameIndex): Scene
    {
        $predict = PredictSpec::normalize($s);

        $scene = $lesson->scenes()->create([
            'order' => $order,
            'kind' => 'game',
            'game_type' => 'predict',
            'game_segment_index' => $gameIndex,
            'duration_seconds' => max(60, $predict['seconds'] + 60),
            'background_color' => '#0f172a',
            'chapter_name' => $s['chapter'] ?? null,
            'location' => $s['location'] ?? null,
            'year' => $s['year'] ?? null,
            'script_segment' => $s['script'] ?? $predict['question'],
            'status' => 'pending',
            'config' => ['predict' => $predict],
        ]);

        if (! empty($s['backdrop'])) {
            $this->library->attachLibraryBackdrop($scene, (string) $s['backdrop'], $order);
        }

        return $scene;
    }

    /**
     * The caravan board game on team devices (App\Services\Caravan): the class screen opens a run and
     * the teams play it on their own devices. The map and its numbers live in CaravanBoard, so the
     * scene carries only an optional title. An optional `script` is the narrated intro.
     *
     * @param  array<string,mixed>  $s
     */
    private function caravanScene(Lesson $lesson, array $s, int $order, int $gameIndex): Scene
    {
        $title = trim(strip_tags((string) ($s['title'] ?? '')));

        $scene = $lesson->scenes()->create([
            'order' => $order,
            'kind' => 'game',
            'game_type' => 'caravan',
            'game_segment_index' => $gameIndex,
            // The chapter bar's estimate: a class plays the road for about half an hour.
            'duration_seconds' => 1800,
            'background_color' => '#0f172a',
            'chapter_name' => $s['chapter'] ?? ($title !== '' ? $title : null),
            'location' => $s['location'] ?? null,
            'year' => $s['year'] ?? null,
            'script_segment' => $s['script'] ?? null,
            'status' => 'pending',
            'config' => ['caravan' => array_filter(['title' => $title])],
        ]);

        if (! empty($s['backdrop'])) {
            $this->library->attachLibraryBackdrop($scene, (string) $s['backdrop'], $order);
        }

        return $scene;
    }

    /**
     * A team game for the class screen (TeamGameSpec): teams decide aloud, the teacher taps their
     * choices in. The spec entry is cleaned at this boundary; its cleaned copy is also kept as
     * `team_default`, which is what the editor's "Reset" puts back. An optional `script` is the
     * narrated intro, played before the game opens (as a quiz intro is).
     *
     * @param  array<string,mixed>  $s
     */
    private function teamScene(Lesson $lesson, array $s, int $order, int $gameIndex): Scene
    {
        $assets = [];
        $team = TeamGameSpec::normalize($this->teamImages($lesson, $s, $order, $assets));

        $scene = $lesson->scenes()->create([
            'order' => $order,
            'kind' => 'game',
            'game_type' => 'team',
            'game_segment_index' => $gameIndex,
            // The chapter bar's estimate: the discussion timer plus a couple of minutes to reveal; the
            // cargo game as a hold has a step timer each (plan §2), rounded up to whole minutes.
            'duration_seconds' => $team['mode'] === 'budget' && $team['presentation'] === 'hold'
                ? max(60, (int) ceil(TeamGameSpec::holdSeconds($team) / 60) * 60)
                : max(60, $team['minutes'] * 60 + 120),
            'background_color' => '#0f172a',
            'chapter_name' => $s['chapter'] ?? ($team['title'] !== '' ? $team['title'] : null),
            'location' => $s['location'] ?? null,
            'year' => $s['year'] ?? null,
            'script_segment' => $s['script'] ?? null,
            'status' => 'pending',
            // Which served URL came from which library ref, so lessons:export writes the ref back.
            'config' => ['team' => $team, 'team_default' => $team] + ($assets !== [] ? ['team_assets' => $assets] : []),
        ]);

        if (! empty($s['backdrop'])) {
            $this->library->attachLibraryBackdrop($scene, (string) $s['backdrop'], $order);
        }

        return $scene;
    }

    /**
     * Library refs ("asset:...") in a team game's images become copied, served URLs; anything else
     * is left for TeamGameSpec to accept or drop. `$assets` collects url => "asset:ref".
     *
     * A hold's ship from the library brings its painted hold along: the `.hold.json` next to the
     * picture (zones, posts, aspect, waterline) fills whatever the spec leaves out.
     *
     * @param  array<string,mixed>  $s
     * @param  array<string,string>  $assets
     * @return array<string,mixed>
     */
    private function teamImages(Lesson $lesson, array $s, int $order, array &$assets = []): array
    {
        $resolve = function (mixed $ref) use ($lesson, $order, &$assets): mixed {
            if (! is_string($ref) || ! str_starts_with($ref, 'asset:')) {
                return $ref;
            }
            $url = $this->library->copyLibraryImage($lesson, substr($ref, 6), $order)['url'];
            $assets[$url] = $ref;

            return $url;
        };

        if (isset($s['map'])) {
            $s['map'] = $resolve($s['map']);
        }
        if (is_array($s['hold'] ?? null)) {
            $ship = $s['hold']['ship'] ?? null;
            if (is_string($ship) && str_starts_with($ship, 'asset:')) {
                $s['hold'] = array_filter($s['hold'], fn ($v): bool => $v !== null) + $this->holdArt(substr($ship, 6));
            }
            foreach (['ship', 'backdrop'] as $key) {
                if (isset($s['hold'][$key])) {
                    $s['hold'][$key] = $resolve($s['hold'][$key]);
                }
            }
        }
        foreach (['options', 'evidence', 'fixed', 'items'] as $list) {
            if (! is_array($s[$list] ?? null)) {
                continue;
            }
            $s[$list] = array_map(
                fn ($row) => is_array($row) && isset($row['image']) ? ['image' => $resolve($row['image'])] + $row : $row,
                $s[$list],
            );
        }

        return $s;
    }

    /**
     * The painted hold of a library ship: `<picture>.hold.json` beside it in resources/icons, or
     * nothing.
     *
     * @return array<string,mixed>
     */
    private function holdArt(string $ref): array
    {
        $path = resource_path('icons/'.trim($ref, '/ ').'.hold.json');
        if (str_contains($ref, '..') || ! is_file($path)) {
            return [];
        }
        $json = json_decode((string) file_get_contents($path), true);

        return is_array($json) ? array_intersect_key($json, array_flip(['zones', 'posts', 'aspect', 'waterline', 'x', 'y', 'h'])) : [];
    }

    /**
     * The `images` list of a gallery or voyage scene, resolved and credited.
     *
     * @param  array<string,mixed>  $s
     * @return list<array{url:string,credit:?string}>
     */
    private function resolveImages(array $s, ?Lesson $lesson = null, int $order = 0): array
    {
        $images = [];
        foreach ((array) ($s['images'] ?? []) as $entry) {
            if ($lesson && is_string($entry) && str_starts_with($entry, 'asset:')) {
                $images[] = $this->library->copyLibraryImage($lesson, substr($entry, 6), $order);

                continue;
            }
            $hit = $this->resolveImage($entry, $s['year'] ?? null, (string) ($s['prefer'] ?? 'auto'));
            if (! $hit) {
                $label = is_array($entry) ? ($entry['url'] ?? '?') : $entry;
                $this->say("     ! no image for '{$label}'");

                continue;
            }
            $images[] = ['url' => $hit['url'], 'credit' => $hit['credit']];
        }

        return $images;
    }

    /**
     * Resolve one spec image entry.
     *
     * A string is a search query, answered by the corpus and Commons. An array carrying a `url` is
     * an image that has ALREADY been chosen — what `lessons:export` writes — and is taken as-is:
     * re-running the query would be a fresh roll of the dice and could swap the picture out from
     * under a lesson someone has already reviewed.
     *
     * @return array{url:string,credit:?string,focus?:string}|null
     */
    private function resolveImage(mixed $image, ?int $year, string $prefer): ?array
    {
        if (is_array($image)) {
            $url = (string) ($image['url'] ?? '');

            return $url === '' ? null : [
                'url' => $url,
                'credit' => $image['credit'] ?? null,
                'focus' => $image['focus'] ?? null,
            ];
        }

        return $this->images->find((string) $image, $year, $prefer);
    }

    /** Source, download and attach a scene background image. */
    private function attachBackground(Scene $scene, mixed $query, ?int $year, string $prefer, ?string $focus = null): void
    {
        $hit = $this->resolveImage($query, $year, $prefer);
        if (! $hit) {
            $label = is_array($query) ? ($query['url'] ?? '?') : $query;
            $this->say("     ! no image for '{$label}'");

            return;
        }

        // The sourcer re-encodes as it stores, so the path it RETURNS is the real one — asking for
        // bg.jpg gets you bg.avif. Recording the requested name would point the scene at nothing.
        $path = $this->images->download($hit['url'], "lessons/{$scene->lesson_id}/scenes/{$scene->id}/bg.jpg");
        if ($path === null) {
            $this->say("     ! download failed for '{$query}'");

            return;
        }

        $config = $scene->config ?? [];
        $config['image_credit'] = $hit['credit'];
        // Remember where it came from so `lessons:enhance-images` can re-fetch a bigger original.
        $config['image_source_url'] = $hit['url'];
        // Crop anchor. A portrait cropped to 16:9 from the centre loses the face — the sourcer
        // flags those, and a spec can still override with an explicit `focus`.
        $config['background_focus'] = (string) ($focus ?? $hit['focus'] ?? 'center');

        $scene->update(['image_path' => $path, 'config' => $config]);
    }

    /** Give the lesson a cover image (first gallery/story image that resolved). */
    private function assignPoster(Lesson $lesson, array $spec): void
    {
        // A poster that is one of our own scene copies belongs to the build just thrown away, so it
        // is re-picked; a poster set any other way (uploaded, a CDN cover) is the teacher's choice.
        $ownCopy = str_starts_with((string) $lesson->poster_image, "lessons/{$lesson->id}/scenes/");
        if (! empty($lesson->poster_image) && ! $ownCopy) {
            return;
        }
        $first = $lesson->scenes()->whereNotNull('image_path')->orderBy('order')->first();
        if ($first) {
            $lesson->update(['poster_image' => $first->image_path]);
        }
    }

    /** Publish when every scene is ready (the same gate the wizard's Publish button applies). */
    public function publish(Lesson $lesson): bool
    {
        $notReady = $lesson->scenes()->where('status', '!=', 'ready')->count();
        if ($notReady > 0) {
            $this->say("  ! {$notReady} scene(s) not ready — leaving unpublished");

            return false;
        }
        $lesson->update(['status' => LessonStatus::Published, 'scheduled_publish_at' => null]);

        return true;
    }
}
