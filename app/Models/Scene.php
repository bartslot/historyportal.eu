<?php

declare(strict_types=1);

namespace App\Models;

use App\Support\LessonVersion;
use App\Services\Editor\SceneHistory;
use App\Services\Support\NarrationTiming;
use App\Services\Support\VoiceTags;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Cache;

class Scene extends Model
{
    /** Deleting a scene is undoable, so the row (and its quiz questions) has to outlive the delete. */
    use SoftDeletes;

    protected $fillable = [
        'lesson_id', 'order', 'kind', 'config',
        'game_type', 'quiz_question_count', 'quiz_timing', 'strategy_game_id', 'team_count',
        'year', 'location', 'chapter_name', 'script_segment', 'voice_script',
        'image_prompt', 'image_path', 'shots', 'skybox_image_path', 'skybox_candidates', 'image_style',
        'skybox_blur', 'skybox_opacity', 'background_color', 'kb_animated', 'kb_direction', 'scene_view',
        'animation_clip_id',
        'audio_path', 'audio_alignment', 'audio_script_hash', 'audio_locale',
        'audio_provider', 'audio_voice',
        'duration_seconds', 'game_segment_index',
        'branch_group', 'branch_role', 'branch_choice_label',
        'status', 'upscale_status', 'error_message',
        'world_labs_status', 'world_labs_operation_id',
        'world_pano_path', 'world_spz_path', 'world_glb_path',
        'world_semantics',
        'world_y_offset', 'world_scale', 'world_char_scale',
        'music', 'music_undo',
    ];

    protected function casts(): array
    {
        return [
            'order' => 'integer',
            'config' => 'array',
            'shots' => 'array',
            'skybox_candidates' => 'array',
            'audio_alignment' => 'array',
            'music' => 'array',
            'music_undo' => 'array',
            'duration_seconds' => 'integer',
            'game_segment_index' => 'integer',
            'branch_group' => 'integer',
            'quiz_question_count' => 'integer',
            'strategy_game_id' => 'integer',
            'team_count' => 'integer',
            'skybox_blur' => 'float',
            'skybox_opacity' => 'float',
            'kb_animated' => 'boolean',
            'world_semantics' => 'array',
            'world_y_offset' => 'float',
            'world_scale' => 'float',
            'world_char_scale' => 'float',
        ];
    }

    protected static function booted(): void
    {
        // LessonPlayerController caches the whole eager-loaded player payload — SCENES INCLUDED —
        // for 30 minutes, and Lesson::booted only busts that key on a *lesson* save. So editing a
        // scene (its script, its background, a gallery's images, a map's labels) left the player
        // serving the previous version for up to half an hour: the teacher pressed Play in the
        // wizard and watched a lesson that no longer existed. Scene writes must bust it too.
        $forgetPlayerCache = static function (Scene $scene): void {
            $code = $scene->lesson_id
                ? Lesson::withTrashed()->whereKey($scene->lesson_id)->value('lesson_code')
                : null;

            if ($code) {
                Cache::forget('lesson.player.'.strtoupper((string) $code));
            }
        };

        static::saved($forgetPlayerCache);
        static::deleted($forgetPlayerCache);

        // (lesson_id, order) is unique over trashed rows too: a soft-deleted scene keeping its order blocked every new
        // scene at that number (500 on "add scene", 11-11). Every soft delete parks its order out of the way.
        static::deleting(static function (Scene $scene): void {
            if ($scene->isForceDeleting() || ! $scene->lesson_id) {
                return;
            }
            $parked = (int) static::withTrashed()->where('lesson_id', $scene->lesson_id)->max('order') + 1000;
            static::withTrashed()->whereKey($scene->getKey())->toBase()->update(['order' => $parked]);
            $scene->setRawAttributes([...$scene->getAttributes(), 'order' => $parked], true);
        });

        // Its lesson's content version (LessonVersion): a new, changed or deleted scene, not a status flip.
        static::saved(function (Scene $scene): void {
            if ($scene->wasRecentlyCreated || LessonVersion::contentChanged($scene->getChanges(), LessonVersion::SCENE_IGNORED)) {
                LessonVersion::changed($scene->lesson_id);
            }
        });
        static::deleted(fn (Scene $scene) => LessonVersion::changed($scene->lesson_id));

        // The editor's undo (SceneHistory): remember the scene as it was before this save.
        static::updating(static fn (Scene $scene) => SceneHistory::remember($scene));
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }

    public function animationClip(): BelongsTo
    {
        return $this->belongsTo(AnimationClip::class);
    }

    public function strategyGame(): BelongsTo
    {
        return $this->belongsTo(StrategyGame::class);
    }

    public function scopeOrdered($query)
    {
        return $query->orderBy('order');
    }

    /** Kinds that play without a voice: the pipeline never narrates them (game intros are the teacher's). */
    public const NO_VOICE_KINDS = ['map', 'voyage', 'gallery', 'video', 'game'];

    /**
     * Scenes whose media the pipeline is still making: generating now, or waiting with a script to
     * narrate. A scene the editor added and left empty (a strategy/debate/predict scene, the three
     * narration scenes of a fresh Decision point) is `pending` with nothing to generate; counting
     * it as "being made" dropped the demo off the homepage and held Start forever (pair test round 7).
     * Same rule as isAwaitingMedia(), for queries.
     */
    public function scopeAwaitingMedia($query)
    {
        return $query->whereNotIn('kind', self::NO_VOICE_KINDS)
            ->where(fn ($q) => $q->where('status', 'generating')
                ->orWhere(fn ($q) => $q->where('status', 'pending')
                    ->whereNotNull('script_segment')
                    ->whereRaw("trim(script_segment) <> ''")));
    }

    /** See scopeAwaitingMedia(): the same rule for one loaded scene (the player's Start check). */
    public function isAwaitingMedia(): bool
    {
        if (in_array($this->kind, self::NO_VOICE_KINDS, true)) {
            return false;
        }

        return $this->status === 'generating'
            || ($this->status === 'pending' && trim((string) $this->script_segment) !== '');
    }

    /**
     * Map-block fields resolved from a lesson's curated topic (polity QID + representative year).
     * Used both by the composer (add Map block) and the pipeline (default map block).
     *
     * @return array{config: array{qid: ?string, year: ?int, playback_mode: string}, year: ?int, location: ?string}
     */
    public static function mapPayloadForLesson(Lesson $lesson): array
    {
        $qid = str_starts_with((string) $lesson->topic_id, 'polity:')
            ? substr((string) $lesson->topic_id, strlen('polity:'))
            : null;

        $year = null;
        $location = null;
        if ($qid) {
            $topic = \App\Models\Corpus\Topic::resilient(
                fn () => \App\Models\Corpus\Topic::find($lesson->topic_id)
            );
            if ($topic) {
                // Mid-life year gives the most representative borders for the polity.
                $start = $topic->era_start;
                $end = $topic->era_end;
                $year = ($start !== null && $end !== null) ? (int) (($start + $end) / 2) : ($start ?? $end);
                $location = $topic->region_label;
            }
        }

        return [
            'config' => ['qid' => $qid, 'year' => $year, 'playback_mode' => 'interactive'],
            'year' => $year,
            'location' => $location,
        ];
    }

    /**
     * Insert the standard map block as the lesson's opening scene (the "second screen", right
     * after the title). Shifts existing scenes down by one. No-op without a polity topic.
     */
    public static function insertDefaultMapBlock(Lesson $lesson): ?self
    {
        $payload = self::mapPayloadForLesson($lesson);
        if (empty($payload['config']['qid'])) {
            return null;   // only catalog/polity lessons get an accurate map block
        }

        return \Illuminate\Support\Facades\DB::transaction(function () use ($lesson, $payload) {
            // Make room at order 1 (two-phase shift avoids the (lesson_id, order) unique clash).
            $existing = $lesson->scenes()->ordered()->get();
            foreach ($existing as $idx => $s) {
                $s->update(['order' => -1 * ($idx + 1)]);
            }
            foreach ($existing as $idx => $s) {
                $s->update(['order' => $idx + 2]);
            }

            return self::create($payload + [
                'lesson_id' => $lesson->id,
                'order' => 1,
                'kind' => 'map',
                'image_style' => $lesson->image_style,
                'status' => 'ready',
            ]);
        });
    }

    public function isReady(): bool
    {
        return $this->status === 'ready';
    }

    public function hasFreshAudio(): bool
    {
        return $this->audio_path !== null
            && $this->audio_script_hash === $this->narrationHash();
    }

    /**
     * The words the narrator reads, WITH the ElevenLabs audio tags of every paragraph whose words still
     * match (VoiceTags::merge). Exactly script_segment for a scene without tags.
     */
    public function voiceScript(): string
    {
        return VoiceTags::merge($this->voice_script, (string) $this->script_segment);
    }

    /** Does the narrator read this scene with audio tags? Then it needs a model that understands them. */
    public function hasVoiceTags(): bool
    {
        return $this->voiceScript() !== (string) $this->script_segment;
    }

    /**
     * What a recording is checked against: the words, plus the tags when there are any, so adding
     * [softly] makes the old recording out of date just as changing a word does. For a scene without
     * tags this is sha1(script_segment), as it always was.
     */
    public function narrationHash(): string
    {
        return sha1($this->voiceScript());
    }

    /**
     * The tagged text of each paragraph scriptParagraphs() returns, in the same order (the plain words
     * where a paragraph has no tags). Seeds the Script panel's Voice tags view.
     *
     * @return list<string>
     */
    public function voiceParagraphs(): array
    {
        $plain = array_map(static fn (array $p): string => $p['text'], $this->scriptParagraphs());
        if (! $this->hasVoiceTags()) {
            return $plain;
        }
        $tagged = array_values(array_filter(
            array_map('trim', preg_split('/\n\s*\n/', trim($this->voiceScript())) ?: []),
            static fn (string $p): bool => $p !== '',
        ));

        return count($tagged) === count($plain) ? $tagged : $plain;
    }

    /**
     * Does this scene paint its own backdrop rather than a flat `image_path`?
     *
     * A map or voyage scene draws a live map; a panorama scene draws its own sphere. They look
     * finished to the teacher but carry no image_path, so "no image_path" must never be read as
     * "this scene has no background yet" — that is what used to refuse a picture on a map.
     */
    /**
     * A diorama scene places its layers on floor grids from `config.diorama` (DioramaSpec);
     * every other scene is the legacy free-layer kind.
     */
    public function isDiorama(): bool
    {
        return is_array($this->config['diorama'] ?? null);
    }

    /** A stage25d scene plays the Babylon 2.5D stage from `config.stage25d` (the autonomous lessons' set). */
    public function isStage25d(): bool
    {
        return $this->kind === 'stage25d' && is_array($this->config['stage25d'] ?? null);
    }

    public function drawsOwnBackdrop(): bool
    {
        return in_array($this->kind, ['map', 'voyage', 'stage25d'], true)
            || filled($this->skybox_image_path)
            || filled($this->world_pano_path)
            || filled($this->config['background_gradient'] ?? null);   // chosen by the teacher, unlike the default colour
    }

    /** Anything a layer can sit on: a generated image, a map, a panorama, a chosen colour. */
    /**
     * This scene's narration, at a URL that changes when the narration does.
     *
     * GenerateSceneAudio always writes to `…/scenes/{id}/narration.{ext}` — a path derived from the
     * scene, not from its contents — so a regenerated clip overwrites the old one at a byte-for-byte
     * identical URL. Nothing anywhere cache-busted it. A teacher who corrected "loopt" to "vaart",
     * waited for the job and pressed play heard "loopt", forever, in the editor AND in the player,
     * while the database recorded the new script and a matching audio_script_hash. The one thing in
     * this app where being wrong is invisible: the words on screen were right.
     *
     * The version is built from what made the audio rather than a timestamp on purpose: it changes
     * when the audio does, so a scene nobody has touched keeps its cache instead of being
     * re-downloaded by every child in the class on every visit.
     *
     * Six callers built this URL by hand before this existed. If you are adding a seventh, use this.
     */
    public function audioUrl(): ?string
    {
        if (! $this->audio_path) {
            return null;
        }

        // The words, who read them, and how the voice was told to say them: the same script read
        // again in another voice or after a pronunciation fix is new audio at the same path, and
        // the files are cached for 30 days (Bart, 2026-10-18: VOC still sounded English).
        $version = $this->audio_script_hash
            ? substr(sha1(implode('|', [
                $this->audio_script_hash, $this->audio_provider, $this->audio_voice,
                \App\Services\Support\PronunciationLexicon::version(),
            ])), 0, 8)
            : (string) ($this->updated_at?->timestamp ?? '');

        return asset('storage/'.$this->audio_path).($version !== '' ? '?v='.$version : '');
    }

    /**
     * What timelineSeconds() needs when listing lessons with their totals. Leaves out script_segment
     * (the heavy column): a scene with no length yet then counts as 0 on the card, not by its words.
     */
    public const TIMELINE_COLUMNS = 'id,lesson_id,order,kind,game_type,quiz_question_count,duration_seconds,config';

    /** Player chapter bar: how long a quiz question takes when the teacher set no estimate. */
    public const ESTIMATE_SECONDS_PER_QUESTION = 30;

    public const ESTIMATE_QUIZ_QUESTIONS = 5;

    /** A scene that waits on the student (a map to explore, a gallery, a film) runs at least this long. */
    public const ESTIMATE_INTERACTIVE_SECONDS = 60;

    public const ESTIMATE_GAME_SECONDS = 600;

    /** Narration reads at about this many words a second; only used when the length is unknown. */
    private const WORDS_PER_SECOND = 2.5;

    /**
     * Does this scene wait on the student instead of playing itself out, AND have no duration field
     * of its own in the editor? Those get the editor's estimate field (config.estimate_seconds).
     * A quiz or game is excluded: its "Challenge duration" (duration_seconds) already is that number.
     */
    public function takesTeacherEstimate(): bool
    {
        return $this->kind === 'video'
            || (in_array($this->kind, ['map', 'gallery'], true) && ($this->config['playback_mode'] ?? null) !== 'timed');
    }

    /** The estimate a map, gallery or film gets when the teacher set none: its voice-over, or a minute. */
    public function defaultEstimateSeconds(): int
    {
        return max((int) $this->duration_seconds, self::ESTIMATE_INTERACTIVE_SECONDS);
    }

    /**
     * This scene's segment on the player's chapter bar, and its share of the lesson's total.
     *
     * The ONE place a scene's time is decided: the player, the lesson card and the editor all
     * read it from here. `estimated` marks a time the student sets themselves (a quiz, a map to
     * explore), which the bar draws hatched and labels with "≈".
     *
     * @return array{seconds:int, estimated:bool, type:string}
     */
    public function timelineSeconds(): array
    {
        $type = match (true) {
            $this->kind === 'game' && $this->game_type === 'quiz' => 'quiz',
            in_array($this->kind, ['game', 'map', 'gallery', 'video', 'voyage'], true) => (string) $this->kind,
            default => 'narration',
        };
        $length = (int) $this->duration_seconds;

        if ($this->kind === 'game') {
            $default = $type === 'quiz'
                ? ($this->quiz_question_count ?: self::ESTIMATE_QUIZ_QUESTIONS) * self::ESTIMATE_SECONDS_PER_QUESTION
                : self::ESTIMATE_GAME_SECONDS;

            return ['seconds' => $length ?: $default, 'estimated' => true, 'type' => $type];
        }

        if ($this->takesTeacherEstimate()) {
            $override = (int) ($this->config['estimate_seconds'] ?? 0);

            return ['seconds' => $override ?: $this->defaultEstimateSeconds(), 'estimated' => true, 'type' => $type];
        }

        if ($length > 0) {
            return ['seconds' => $length, 'estimated' => false, 'type' => $type];
        }

        $words = str_word_count(strip_tags((string) $this->script_segment));

        return ['seconds' => (int) round($words / self::WORDS_PER_SECOND), 'estimated' => true, 'type' => $type];
    }

    public function hasBackdrop(): bool
    {
        return filled($this->image_path)
            || $this->drawsOwnBackdrop()
            || filled($this->background_color);
    }

    /** A teacher-picked painting or pasted image must not be overwritten by queued image generation. */
    public function hasManualBackground(): bool
    {
        $config = $this->config ?? [];
        $source = $config['background_source'] ?? null;
        $creditKind = $config['background_credit']['kind'] ?? null;

        return in_array($source, ['painting', 'url'], true)
            || in_array($creditKind, ['painting', 'city_map', 'url'], true);
    }

    /**
     * Short chapter name for the Micrio-style serial-tour player. Uses the stored
     * (auto-derived, editable) name; falls back to the location or a numbered label so
     * the chapter bar/list always has something readable.
     */
    /**
     * The year/location caption is opt-in: the teacher entered a location (which switches
     * config.show_caption on) and has not switched it off. A generated location alone does not
     * count; it is there for picture matching. Mirrors captionVisible() in SceneOverlay.js.
     */
    public function showsCaption(): bool
    {
        return ($this->config['show_caption'] ?? false) === true && trim((string) $this->location) !== '';
    }

    public function chapterName(): string
    {
        $name = trim((string) $this->chapter_name);
        if ($name !== '') {
            return $name;
        }
        if (trim((string) $this->location) !== '') {
            return trim((string) $this->location);
        }

        // Translated: this is what a class reads on the chapter list when a scene has no name of
        // its own, and on a Dutch lesson "Chapter 1" is the one English word on the screen.
        return __('Chapter :number', ['number' => $this->order ?? '']);
    }

    /**
     * The narration split into timed segments for the Script editing view — each
     * paragraph paired with the start time (seconds) of its first character, derived
     * from the character-level audio_alignment. Falls back to an even split across
     * duration_seconds when there's no alignment yet.
     *
     * @return list<array{text:string,start:float,timecode:string}>
     */
    public function scriptSegments(): array
    {
        $text = trim((string) $this->script_segment);
        if ($text === '') {
            return [];
        }

        // Split into sentences (respecting paragraph breaks as harder boundaries) so even a
        // single-paragraph script yields several timecoded lines, like the Figma 00:04/00:20.
        $chunks = [];
        foreach (preg_split('/\n\s*\n/', $text) ?: [$text] as $para) {
            $para = trim((string) $para);
            if ($para === '') {
                continue;
            }
            // Break after . ! ? (optionally a closing quote) ONLY when the next line starts a
            // new sentence — an uppercase letter or an opening quote. Both branches require
            // that lookahead so mid-sentence dialogue ("…tower!' he declared.") stays intact.
            $pattern = '/(?<=[.!?][\'"”’])\s+(?=[\p{Lu}"“‘\'])|(?<=[.!?])\s+(?=[\p{Lu}"“‘\'])/u';
            foreach (preg_split($pattern, $para) ?: [$para] as $sentence) {
                $sentence = trim((string) $sentence);
                if ($sentence !== '') {
                    $chunks[] = $sentence;
                }
            }
        }
        if ($chunks === []) {
            $chunks = [$text];
        }

        $align = is_array($this->audio_alignment) ? array_values($this->audio_alignment) : [];
        $duration = (float) ($this->duration_seconds ?: 0);
        $totalChars = max(1, mb_strlen($text));

        $segments = [];
        $cursor = 0;   // char offset into $text
        foreach ($chunks as $i => $chunk) {
            $at = mb_strpos($text, $chunk, $cursor);
            $at = $at === false ? $cursor : $at;
            $cursor = $at + mb_strlen($chunk);

            $start = $this->timeAtChar($align, $at, $duration, $totalChars, $i, count($chunks));
            $segments[] = [
                'text' => $chunk,
                'start' => $start,
                'timecode' => $this->formatTimecode($start),
                // Character position as a fraction of the whole script. The Script view uses this
                // to spread timecodes over the REAL audio length (the client knows the true
                // duration; duration_seconds is often null), so lines don't cluster at 00:00-04.
                'fraction' => round($at / $totalChars, 4),
            ];
        }

        return $segments;
    }

    /**
     * The narration split into PARAGRAPHS for the Script editing view — one entry per
     * blank-line-separated paragraph (its internal single newlines preserved as soft breaks),
     * paired with the start time of its first character. Each paragraph is one editable box and
     * one TTS topic; double-Enter in the editor splits a paragraph, single Enter is a soft break.
     *
     * @return list<array{text:string,start:float,timecode:string,fraction:float}>
     */
    public function scriptParagraphs(): array
    {
        $text = trim((string) $this->script_segment);
        if ($text === '') {
            return [];
        }

        $chunks = array_values(array_filter(
            array_map('trim', preg_split('/\n\s*\n/', $text) ?: [$text]),
            fn ($p) => $p !== '',
        ));
        if ($chunks === []) {
            $chunks = [$text];
        }

        $align = is_array($this->audio_alignment) ? array_values($this->audio_alignment) : [];
        $duration = (float) ($this->duration_seconds ?: 0);
        $totalChars = max(1, mb_strlen($text));

        $paragraphs = [];
        $cursor = 0;
        foreach ($chunks as $i => $chunk) {
            $at = mb_strpos($text, $chunk, $cursor);
            $at = $at === false ? $cursor : $at;
            $cursor = $at + mb_strlen($chunk);

            $start = $this->timeAtChar($align, $at, $duration, $totalChars, $i, count($chunks));
            $paragraphs[] = [
                'text' => $chunk,
                'start' => $start,
                'timecode' => $this->formatTimecode($start),
                'fraction' => round($at / $totalChars, 4),
            ];
        }

        return $paragraphs;
    }

    /** Start time (s) for a character offset — from alignment, else proportional to duration. */
    private function timeAtChar(array $align, int $charOffset, float $duration, int $totalChars, int $index, int $count): float
    {
        $timed = NarrationTiming::fromStored($align)->startAtChar($charOffset, $totalChars);
        if ($timed !== null) {
            return $timed;
        }
        if ($duration > 0 && $totalChars > 0) {
            return round($duration * ($charOffset / $totalChars), 2);
        }

        return $count > 0 ? round($index * ($duration ?: $count) / $count, 2) : 0.0;
    }

    /**
     * True when this scene's audio was produced by something other than the narrator the lesson
     * names — the machine voice standing in for a cloned one, say. Null-safe for the many rows
     * generated before audio_provider existed, which are simply unknown rather than wrong.
     */
    public function narrationWasDowngraded(): bool
    {
        $provider = $this->audio_provider;
        if ($provider === null || $this->audio_path === null) {
            return false;
        }

        // A lesson that names no narrator has nothing to be downgraded FROM: it is read by the
        // native Azure voice for its language, on purpose. Calling that a downgrade flagged 77
        // correctly-narrated scenes and would have told teachers their lessons used a stand-in
        // voice when they did not — a warning nobody can trust is worth less than no warning.
        if ($this->lesson?->narrator === null) {
            return false;
        }

        $narrator = $this->lesson->narrator;
        $wanted = (string) config('services.tts.provider_override', '')
            ?: (string) $narrator->voice_provider;

        // edge-tts voices ARE Azure Neural voices, and edge is refused from the server, so an edge
        // narrator is read through Azure in the same voice (TtsService). That is the narrator, not a
        // stand-in: calling it one flagged every scene of lesson 63 (2026-10-18).
        // Older runs stored no voice name: unknown is not evidence of a stand-in, so say nothing.
        if ($wanted === 'edge_tts' && $provider === 'azure') {
            $own = array_filter([(string) $narrator->voice_id, ...array_values((array) ($narrator->voice_map ?? []))]);
            $voice = (string) $this->audio_voice;

            return $voice !== '' && ! in_array($voice, $own, true);
        }

        return $wanted !== '' && $provider !== $wanted;
    }

    private function formatTimecode(float $seconds): string
    {
        $seconds = (int) round($seconds);

        return sprintf('%02d:%02d', intdiv($seconds, 60), $seconds % 60);
    }
}
