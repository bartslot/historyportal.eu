<?php

declare(strict_types=1);

namespace App\Livewire\Wizard;

use App\Enums\LessonStatus;
use App\Jobs\EnhanceSkyboxImage;
use App\Jobs\GenerateSceneAudio;
use App\Jobs\GenerateSceneScript;
use App\Jobs\GenerateSkyboxCandidates;
use App\Jobs\GenerateSkyboxImage;
use App\Jobs\GenerateWorldLabsScene;
use App\Livewire\Wizard\Concerns\BlocksGuestDemoSpending;
use App\Livewire\Wizard\Concerns\CutsScenes;
use App\Livewire\Wizard\Concerns\DuplicatesSceneObjects;
use App\Livewire\Wizard\Concerns\EditsCharacters;
use App\Livewire\Wizard\Concerns\EditsDiorama;
use App\Livewire\Wizard\Concerns\EditsDrawings;
use App\Livewire\Wizard\Concerns\EditsImages;
use App\Livewire\Wizard\Concerns\EditsMoment;
use App\Livewire\Wizard\Concerns\EditsPredict;
use App\Livewire\Wizard\Concerns\EditsQuizQuestions;
use App\Livewire\Wizard\Concerns\EditsSceneArtwork;
use App\Livewire\Wizard\Concerns\EditsSceneBackground;
use App\Livewire\Wizard\Concerns\EditsSceneBalloons;
use App\Livewire\Wizard\Concerns\EditsSceneLinks;
use App\Livewire\Wizard\Concerns\EditsSceneLoop;
use App\Livewire\Wizard\Concerns\EditsSplitPanels;
use App\Livewire\Wizard\Concerns\EditsStage25d;
use App\Livewire\Wizard\Concerns\EditsStoryGame;
use App\Livewire\Wizard\Concerns\EditsStoryMap;
use App\Livewire\Wizard\Concerns\EditsTeamGame;
use App\Livewire\Wizard\Concerns\EditsTitleScreen;
use App\Livewire\Wizard\Concerns\EditsVoyageCheckpoints;
use App\Livewire\Wizard\Concerns\EditsWithSpark;
use App\Livewire\Wizard\Concerns\FixesLessonProblems;
use App\Livewire\Wizard\Concerns\GroupsStage25dLayers;
use App\Livewire\Wizard\Concerns\GuardsLessonClaims;
use App\Livewire\Wizard\Concerns\LocksSceneObjects;
use App\Livewire\Wizard\Concerns\RestylesImages;
use App\Livewire\Wizard\Concerns\UndoesSceneEdits;
use App\Models\AnimationClip;
use App\Models\City;
use App\Models\Lesson;
use App\Models\QuizQuestion;
use App\Models\Scene;
use App\Models\StrategyGame;
use App\Services\Billing\NarrationCreditLedger;
use App\Services\Diorama\LibraryAssets;
use App\Services\Editor\Drawings;
use App\Services\Editor\SceneHistory;
use App\Services\Lessons\PredictSpec;
use App\Services\Lessons\TeamGameSpec;
use App\Services\SceneArrow;
use App\Services\Stage25d\LayerKeys;
use App\Services\Stage25d\StageSet;
use App\Services\Support\BackingPanel;
use App\Services\Support\LayerAmbient;
use App\Services\Support\LayerFrames;
use App\Services\Support\LayerSitIn;
use App\Services\Support\SceneLoop;
use App\Services\Support\SceneSplit;
use App\Services\Support\ShotCamera;
use App\Services\Support\SpeechBalloons;
use App\Services\Support\TextLayerStyle;
use App\Services\Support\VoiceTags;
use App\Services\Support\WebpEncoder;
use App\Services\Support\WhiteCutout;
use App\Services\VoyageLessonBuilder;
use App\Support\LayerEntrances;
use App\Support\LessonCode;
use App\Support\MediaUrl;
use App\Support\NarrationBudget;
use App\Support\PolityCapitals;
use App\Support\PortraitFocus;
use App\Support\SafeOutboundUrl;
use App\Support\TerritoryLook;
use App\Support\TextStylePresets;
use App\Support\UploadLimit;
use Illuminate\Support\Arr;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Validation\ValidationException;
use Livewire\Attributes\Computed;
use Livewire\Attributes\Locked;
use Livewire\Attributes\On;
use Livewire\Attributes\Renderless;
use Livewire\Attributes\Url;
use Livewire\Attributes\Validate;
use App\Services\Collaboration\LessonCollaboration;
use Livewire\Component;
use Livewire\WithFileUploads;

class Step3SceneConfigurator extends Component
{
    use BlocksGuestDemoSpending;
    use CutsScenes;
    use DuplicatesSceneObjects;
    use EditsCharacters;
    use EditsDiorama;
    use EditsDrawings;
    use EditsImages;
    use EditsMoment;
    use EditsPredict;
    use EditsQuizQuestions;
    use EditsSceneArtwork;
    use EditsSceneBackground;
    use EditsSceneBalloons;
    use EditsSceneLinks;
    use EditsSceneLoop;
    use EditsSplitPanels;
    use EditsStage25d;
    use EditsStoryGame;
    use EditsStoryMap;
    use EditsTeamGame;
    use EditsTitleScreen;
    use EditsVoyageCheckpoints;
    use EditsWithSpark;
    use FixesLessonProblems;
    use GroupsStage25dLayers;
    use GuardsLessonClaims;
    use LocksSceneObjects;
    use RestylesImages;
    use UndoesSceneEdits;
    use WithFileUploads;

    /** Teacher's own image file, uploaded from the Add-image modal. */
    public $uploadImage = null;

    private const EDITABLE_FIELDS = [
        'config',
        'year', 'location', 'chapter_name', 'script_segment', 'image_prompt', 'image_style',
        'animation_clip_id', 'duration_seconds',
        'game_type', 'quiz_question_count', 'quiz_timing', 'strategy_game_id', 'team_count',
        'skybox_blur', 'skybox_opacity', 'background_color', 'kb_animated', 'kb_direction', 'scene_view',
        'world_y_offset', 'world_scale', 'world_char_scale',
    ];

    /** Brand deep-navy — the solid backdrop a scene falls back to when its image is removed. */
    public const BRAND_BACKGROUND = '#0f172a';

    /** A stage text's fonts (resources/js/scene/TextOverlayLayer.js FONTS); anything else falls back. */
    public const TEXT_FONTS = ['sans', 'history', 'cinzel', 'comic', 'comic-america'];

    /** A teacher's time estimate for a scene the student paces: ten seconds to an hour. */
    private const ESTIMATE_MIN_SECONDS = 10;

    private const ESTIMATE_MAX_SECONDS = 3600;

    public Lesson $lesson;

    // Kept in the URL (?scene=<id>) so a plain refresh stays on the scene the teacher was editing
    // instead of snapping back to the first one. Mount reads the same param for the preview deep-link.
    #[Url(as: 'scene')]
    public ?int $selectedSceneId = null;

    /** @var array<string,mixed>|null */
    public ?array $selectedScene = null;

    /** Text or backing-panel id whose controls fill the Format inspector. */
    public ?string $activeTextId = null;

    public bool $inspectorOpen = true;

    public bool $addSceneOpen = false;

    /** Where the rail's "+" asked the next scene to go: a scene id, 0 = first, null = after the selection. */
    #[Locked]
    public ?int $insertAfterId = null;

    /**
     * The scene the teacher just deleted, as [id, order], so Cmd-Z (or the Undo in the toast) can put
     * it back where it was. One deep: the rail's delete is a single click, and a teacher who wants a
     * whole batch back reaches for the browser's back button, not a history stack.
     *
     * `at` is when (seconds): Cmd-Z weighs it against the selected scene's own edits, newest first.
     *
     * @var array{id: int, order: int, at?: float}|null
     */
    public ?array $deletedScene = null;

    /** Right-panel view: 'scene' (per-scene editor) or 'settings' (lesson-global Story + Music). */
    public string $panelView = 'scene';

    /** Transient Publish feedback banner (no app-wide toast system exists yet). */
    public ?string $publishNotice = null;

    public bool $publishOk = false;

    public ?string $prevSelectedStatus = null;

    /** Set from ?modal=1 on a preview deep-link — the JS reopens the landfall gallery once mounted. */
    public bool $openModalOnLoad = false;

    /** The real player opens over the editor as soon as it loads (?step=5, the old Preview). */
    public bool $playOnOpen = false;

    public function mount(Lesson $lesson, bool $playOnOpen = false): void
    {
        abort_unless(auth()->user()?->canEdit($lesson), 403);
        $this->lesson = $lesson;
        $this->playOnOpen = $playOnOpen;
        // Editing is not unpublishing. This used to set Configuring unconditionally, so a teacher
        // who opened a PUBLISHED lesson merely to look at it took it off the air — silently, on a
        // GET — and every student link for it stopped resolving. A live lesson comes down when the
        // teacher says so, not when they open the editor. Previewable is playable too (the player
        // serves it), so it stays: demoting it 404'd the Dutch Tasman hero (2026-10-16).
        $isPlayable = in_array($this->lesson->status, [LessonStatus::Published, LessonStatus::Previewable], true);
        $this->lesson->update([
            ...($isPlayable ? [] : ['status' => LessonStatus::Configuring]),
            'wizard_step' => 4,
        ]);
        if ($playOnOpen) {
            $this->prepareToPlay();
        }

        // Repair legacy lessons where two voyage scenes shared one leg (older "add leg" reused the
        // last catalog leg) — so editing one leg's destination no longer drags another's.
        $this->ensureUniqueVoyageLegs();

        // Deep-link from the owner-preview "Edit scene" (?scene=&modal=): open the EXACT scene the
        // teacher was viewing, and remember whether its gallery/landfall modal was open.
        $deepScene = request()->integer('scene');
        $target = ($deepScene && $this->lesson->scenes()->whereKey($deepScene)->exists())
            ? $deepScene
            : optional($this->lesson->scenes()->ordered()->first())->id;

        if ($target) {
            $this->selectSceneInternal($target);
        }
        $this->titleSelected = ! $deepScene;
        $this->refreshTitleFrame();
        $this->openModalOnLoad = request()->boolean('modal');
    }

    // ── Several accounts in one lesson (GuardsLessonClaims, LessonCollaboration) ──────────────────────

    protected function claimLesson(): ?Lesson
    {
        return $this->lesson ?? null;
    }

    protected function claimTarget(): ?string
    {
        if ($this->titleSelected) {
            return LessonCollaboration::TITLE;
        }

        return $this->selectedSceneId ? LessonCollaboration::sceneTarget((int) $this->selectedSceneId) : null;
    }

    /** Looking, picking, opening a picker, and the lesson-wide edits that touch no single scene. */
    protected function claimFreeMethods(): array
    {
        return [
            '$refresh', 'startEditStep', 'poll', 'pollWorldStatus', 'pollRestyle', 'sparkStatus', 'sparkPending',
            'selectScene', 'loadStageScene', 'selectTitle', 'refreshTitleFrame', 'showProblemScene', 'openProblems',
            'selectInspectorTarget', 'clearActiveText', 'setActiveLayer', 'clearActiveLayer', 'clearActiveBalloon', 'selectPanel',
            'scenesData', 'territoryResults', 'cityResults', 'paintingResults', 'pickerEra', 'pickerShelves',
            'preparePaintings', 'loadLibraryCollection', 'originalOfEdited', 'canUndoVoyage',
            'openAddScenePicker', 'openAddSceneAfter', 'openPaintingPicker', 'openImageLibrary', 'openStopImagePicker',
            'openModelPicker', 'openMarkerImagePicker', 'openGalleryImagePicker', 'openSvgLibrary',
            'openSettings', 'openFormat', 'openPlay', 'prepareToPlay', 'playSelected',
            // Lesson-wide: a new scene, the order, the lesson's own settings, the teacher's own library.
            'addScene', 'insertVoyage', 'reorder', 'duplicateScene', 'undoSceneDelete',
            'setBackgroundMusic', 'setSubtitles', 'saveCharacter', 'removeCharacter', 'saveCutout', 'removeCutout',
            'publish', 'schedulePublish', 'cancelSchedule', 'toggleSharing', 'setVisibility',
        ];
    }

    protected function claimFreeProperties(): array
    {
        return [
            'addSceneOpen', 'paintingPickerOpen', 'paintingCommonsLoaded', 'paintingKind', 'paintingRegion',
            'paintingQuery', 'svgLibraryOpen', 'publishNotice', 'changeRequest',
        ];
    }

    /** Who may see the lesson stays the owner's decision. */
    protected function claimOwnerOnlyMethods(): array
    {
        return ['publish', 'schedulePublish', 'cancelSchedule', 'toggleSharing', 'setVisibility', 'changeLessonCode'];
    }

    #[Computed]
    public function scenes()
    {
        return $this->lesson->scenes()->ordered()->get();
    }

    #[Computed]
    public function selectedSceneModel(): ?Scene
    {
        return $this->selectedSceneId
            ? $this->lesson->scenes()->find($this->selectedSceneId)
            : null;
    }

    #[Computed]
    public function games()
    {
        // Only games the class can read: every strategy game so far is English.
        return StrategyGame::active()->forLanguage($this->lesson->language)->orderBy('title')->get();
    }

    public function selectScene(int $id): void
    {
        $this->selectSceneInternal($id);
        // A click on a scene means "show me this scene", even from the Lesson tab.
        $this->panelView = 'scene';
    }

    /**
     * The stage's first full payload, requested once it has mounted. Not a teacher's click, so an
     * editor that opened on the title screen stays there.
     */
    public function loadStageScene(int $id): void
    {
        $onTitle = $this->titleSelected;
        $this->selectSceneInternal($id);
        $this->titleSelected = $onTitle;
    }

    #[On('scene:add')]
    public function openAddScenePicker(): void
    {
        $this->insertAfterId = null;
        $this->addSceneOpen = true;
    }

    /**
     * The rail's "+" buttons: between two thumbs (that scene's id), above the first (0), or the
     * dashed tile at the bottom (the last scene's id). The selection stays put, so cancelling the
     * picker leaves the stage where it was.
     */
    public function openAddSceneAfter(int $sceneId): void
    {
        if ($sceneId !== 0 && ! $this->lesson->scenes()->whereKey($sceneId)->exists()) {
            return;
        }
        $this->insertAfterId = $sceneId;
        $this->addSceneOpen = true;
    }

    /** Where a new scene goes, read once: the rail's "+" wins, else after the selected scene. */
    private function takeInsertionPoint(): ?int
    {
        $after = $this->insertAfterId ?? $this->selectedSceneId;
        $this->insertAfterId = null;

        return $after;
    }

    /**
     * URL-form shots for the preview JS (scene:load payload AND the inert
     * scenes JSON in the blade — the bridge falls back to the latter when the
     * initial scene:load dispatch is missed during hydration).
     * Mirrors the lesson player's serialization in resources/views/lesson/player.blade.php.
     */
    public function serializeShots(Scene $scene, ?Collection $titles = null): array
    {
        $ts = $scene->updated_at?->timestamp ?? '';

        // Asset titles for the object-list labels ("Windmill silhouette", not "Clipart").
        // Callers rendering MANY scenes pass a pre-batched title map (one query for all scenes);
        // a single-scene caller passes null and we look up just this scene's assets.
        $titles ??= $this->assetTitlesFor([$scene]);

        return collect($scene->shots ?? [])->map(fn ($shot) => [
            'image_url' => MediaUrl::versioned($shot['image_path'] ?? null, $ts),
            // The picture's moving version, when it has one (SceneLoop).
            'loop' => SceneLoop::urlFor($scene, $shot['image_path'] ?? null),
            // bg_url/hero_url (E3b story-pack shots) — parallax layers, see ParallaxScene.js.
            'bg_url' => MediaUrl::versioned($shot['bg_path'] ?? null, $ts),
            'hero_url' => MediaUrl::versioned($shot['hero_path'] ?? null, $ts),
            'anchor_sentence' => $shot['anchor_sentence'] ?? null,
            // The panel's own camera move and entry (resources/js/scene/camera.js).
            'camera' => ShotCamera::payload($shot['camera'] ?? null),
            'entry' => ShotCamera::entry($shot['entry'] ?? null),
            // A split panel's focus point: which part of its picture the crop keeps.
            'focus' => SceneSplit::focus($shot['focus'] ?? null),
            // A split panel's own colour, drawn behind (or instead of) its picture.
            'background_color' => $shot['background_color'] ?? null,
            // Multiplane layers (E3c): [{path|url, depth, kind, scale, height, sway}] back→front.
            'layers' => collect($shot['layers'] ?? [])->map(fn ($l) => [
                'url' => ! empty($l['path']) ? MediaUrl::versioned($l['path'], $ts) : ($l['url'] ?? null),
                'loop' => ($l['kind'] ?? 'cover') === 'cover' ? SceneLoop::urlFor($scene, $l['path'] ?? null) : null,
                // asset_id + x/y let the on-canvas editor identify and free-position each layer.
                'asset_id' => isset($l['asset_id']) ? (int) $l['asset_id'] : null,
                // A duplicated layer has its own synthetic id; its title lives on the original asset.
                'title' => isset($l['asset_id']) ? ($titles[$l['src_asset_id'] ?? $l['asset_id']]->title ?? null) : null,
                // How tall the drawn thing really is (meta.json), for "fit to this spot".
                'height_m' => isset($l['asset_id']) ? ($titles[$l['src_asset_id'] ?? $l['asset_id']]->height_m ?? null) : null,
                'x' => isset($l['x']) ? (float) $l['x'] : null,
                'y' => isset($l['y']) ? (float) $l['y'] : null,
                'depth' => (float) ($l['depth'] ?? 1),
                'kind' => in_array($l['kind'] ?? 'cover', ['cover', 'figure', 'strip', SceneArrow::KIND], true) ? ($l['kind'] ?? 'cover') : 'cover',
                'scale' => (float) ($l['scale'] ?? 1),
                'height' => isset($l['height']) ? (float) $l['height'] : null,
                // The layer's own width, once a teacher has released the aspect lock and given it
                // one. Absent for everything authored before the Dimensions row, and absent MEANS
                // "take the width from the image's aspect" — so it stays null rather than being
                // defaulted to something.
                'width' => isset($l['width']) ? (float) $l['width'] : null,
                'sway' => (bool) ($l['sway'] ?? false),
                'blur' => isset($l['blur']) ? (float) $l['blur'] : null,
                'opacity' => isset($l['opacity']) ? (float) $l['opacity'] : null,
                'blend' => in_array($l['blend'] ?? null, ['multiply', 'screen', 'overlay', 'darken', 'lighten'], true) ? $l['blend'] : null,
                // The painted paper edge; null = the layer's default (ArtworkOverlay layerEdge).
                'edge' => in_array($l['edge'] ?? null, ['painted', 'straight'], true) ? $l['edge'] : null,
                // The sides cropped off and the circle mask (LayerCrop, the Mask tab).
                ...\App\Services\Support\LayerCrop::payload($l),
                // Pinned to a place on the map beneath the stage, rather than to the stage itself.
                'anchor' => ($l['anchor'] ?? null) === 'map' ? 'map' : null,
                'lng' => isset($l['lng']) ? (float) $l['lng'] : null,
                'lat' => isset($l['lat']) ? (float) $l['lat'] : null,
                'geo' => is_array($l['geo'] ?? null) ? $l['geo'] : null,
                // A pen drawing (its strokes stay on the server): pinned, it grows exactly with the map.
                'drawing' => Drawings::isDrawingLayer($l),
                // Animate tab: entrance movement, its delay in seconds, and the easing key.
                'wobble' => isset($l['wobble']) ? (int) $l['wobble'] : null,
                // Colour treatment — knock out the paper, drain the colour, recolour the ink.
                // Tint reaches a line-art icon too: it floods INTO the source's alpha, which for
                // an icon is the strokes, so it is also what rescues black ink on a night scene.
                'white_key' => isset($l['white_key']) ? (float) $l['white_key'] : null,
                'tint_opacity' => isset($l['tint_opacity']) ? (float) $l['tint_opacity'] : null,
                'rotation' => isset($l['rotation']) ? (float) $l['rotation'] : null,
                // A vector arrow's end, bend, width and head (empty for every other kind).
                ...SceneArrow::payload($l),
                // Mirroring, which is not rotation: a half turn and a horizontal flip are the same
                // on a symmetrical shape and opposite headings on a ship.
                'flip_x' => ! empty($l['flip_x']),
                'flip_y' => ! empty($l['flip_y']),
                // The image editor (EditsImages): the picture before any edit, and the editor's own state, so a
                // second edit starts from the original with every change still editable.
                'original_url' => ! empty($l['original_path']) ? MediaUrl::versioned($l['original_path'], $ts) : null,
                'edit_state' => $l['edit_state'] ?? null,
                // Appear and its exit: the same list the player gets (LayerEntrances::payload).
                ...LayerEntrances::payload($l),
                'grayscale' => ! empty($l['grayscale']),
                'tint' => preg_match('/^#[0-9a-fA-F]{6}$/', (string) ($l['tint'] ?? '')) ? $l['tint'] : null,
                'z' => isset($l['z']) ? (int) $l['z'] : null,
                // Drawing-mode ink controls (per layer).
                'ink_preset' => $l['ink_preset'] ?? null,
                'ink_fill' => $l['ink_fill'] ?? null,
                'draw_time' => isset($l['draw_time']) ? (float) $l['draw_time'] : null,
                // Embed layers (3D / video) carry an iframe embed instead of an image url.
                'embed' => isset($l['embed']) && is_array($l['embed']) ? $l['embed'] : null,
                // Ambient motion (drift / breeze / bob / flutter), validated to the known vocabulary.
                ...LayerAmbient::payload($l),
                // Blend into the scene: waterline, reflection, contact shadow, colour match.
                ...LayerSitIn::payload($l),
                // A sprite sheet over the picture (LayerFrames).
                ...LayerFrames::payload($l, $ts),
                // Hidden where the backdrop is nearer than the layer (resources/js/scene/occlusion.js).
                'occlude' => ! empty($l['occlude']),
                // Locked on the canvas (LocksSceneObjects).
                'locked' => ! empty($l['locked']),
            ])->filter(fn ($l) => $l['url'] || $l['embed'] || $l['kind'] === SceneArrow::KIND)->values()->all() ?: null,
            // Keep a shot when it has EITHER a background image OR clipart layers. Map-backed scenes
            // (voyage / map) carry layer-only shots — the MAP is the backdrop, so there's no image_url,
            // but the clipart layers must still reach the editor/player overlay. A split scene keeps
            // both panels, an empty one too (a flat colour), so each stays in its own place, as the player does.
        ])->filter(fn ($shot) => $shot['image_url'] || ! empty($shot['layers']) || SceneSplit::of($scene->config))->values()->all();
    }

    /**
     * Batch-load each layer's SvgAsset (id, title, height_m) across the given scenes in ONE query
     * (avoids an N+1 of one SvgAsset lookup per scene when serializing the whole payload).
     *
     * @param  iterable<Scene>  $scenes
     * @return Collection<int,\App\Models\SvgAsset>
     */
    private function assetTitlesFor(iterable $scenes): Collection
    {
        $ids = collect($scenes)
            ->flatMap(fn ($s) => collect($s->shots ?? [])
                ->flatMap(fn ($shot) => collect($shot['layers'] ?? [])->map(fn ($l) => $l['src_asset_id'] ?? $l['asset_id'] ?? null)))
            ->filter()->unique()->values();

        return $ids->isNotEmpty()
            ? \App\Models\SvgAsset::whereIn('id', $ids)->get(['id', 'title', 'height_m'])->keyBy('id')
            : collect();
    }

    /**
     * Full inert scenes payload for the first-paint hydration fallback (#step3-scenes-data).
     * Batches asset titles once for all scenes, then serializes each. Read once by the preview
     * bridge on initial paint; live edits flow through scene:load, not this blob.
     *
     * @return array<int,array<string,mixed>>
     */
    public function scenesData(): array
    {
        $scenes = $this->scenes;
        $titles = $this->assetTitlesFor($scenes);

        return $scenes->map(fn (Scene $s) => array_merge(
            $s->only(['id', 'kind', 'game_type', 'quiz_question_count', 'quiz_timing', 'strategy_game_id', 'team_count', 'year', 'location', 'image_path', 'scene_view', 'skybox_blur', 'world_pano_path', 'audio_path', 'audio_alignment', 'duration_seconds', 'script_segment', 'animation_clip_id', 'background_color', 'kb_animated', 'kb_direction']),
            // config carries per-scene flags the first paint needs (background focus, clipart-on-top …).
            ['config' => $s->config ?? null],
            ['shots' => $this->serializeShots($s, $titles)],
            // A diorama's library figures, sized from their real height: the first paint needs them.
            ['dioramaAssets' => LibraryAssets::forScene($s)],
        ))->all();
    }

    private function selectSceneInternal(int $id): void
    {
        // Opening a scene leaves the title screen; the status poller below keeps it.
        $this->titleSelected = false;
        if ($this->selectedSceneId !== $id) {
            $this->activeLayerId = null;
            $this->activeTextId = null;
            $this->activeDioramaId = null;
            $this->activeStage25dLayer = null;
            $this->activeBalloonId = null;
            $this->activePanel = 0;
        }

        $scene = $this->lesson->scenes()->findOrFail($id);
        $this->selectedSceneId = $id;
        // The computed model is memoised per request: read before the switch, it rendered the panels of
        // the scene we just left under the new scene's key.
        unset($this->selectedSceneModel);
        $this->selectedScene = $this->snapshot($scene);
        $this->prevSelectedStatus = (string) $scene->status;   // the status poller reloads only when this changes

        $ts = $scene->updated_at?->timestamp ?? '';
        $view = $scene->scene_view ?? 'slideshow';
        // Skybox view uses the equirectangular panorama if available; fall back to flat image.
        // Slideshow view always uses the flat image.
        $imagePath = ($view === 'skybox' && ! empty($scene->skybox_image_path))
            ? $scene->skybox_image_path
            : $scene->image_path;

        $this->dispatch('scene:load', payload: [
            'sceneId' => $scene->id,
            'imageUrl' => MediaUrl::versioned($imagePath, $ts),
            'shots' => $this->serializeShots($scene),
            'hasSkyboxImage' => ! empty($scene->skybox_image_path),
            'audioUrl' => $scene->audioUrl(),
            // Does that recording actually say what the script now says? The Script panel waits for
            // a re-narration by watching these events, and every OTHER thing that re-fires one —
            // the save it makes just before asking, above all — carries the recording being
            // replaced. Without this the panel took the first of those as the answer.
            'audioFresh' => $scene->hasFreshAudio(),
            // The word timings that go with that recording: the timeline's narration lane takes a new
            // recording from here without being rebuilt.
            'audioAlignment' => $scene->audio_alignment ?? [],
            // The Script panel spins while narration is being made; without these it had no way to
            // learn the job had failed and kept spinning for good.
            'status' => (string) $scene->status,
            'errorMessage' => $scene->error_message,
            'animationClipId' => $scene->animation_clip_id,
            'animationClipUrl' => $this->animationGlbUrlFor($scene),
            'year' => $scene->year,
            'location' => $scene->location,
            'chapter_name' => $scene->chapter_name,
            // Editable scene identity: a per-scene title override + a hide flag.
            'identityTitle' => $scene->config['identity_title'] ?? null,
            'hideIdentity' => ! $scene->showsCaption(),
            'kind' => $scene->kind,
            // A stage25d scene whose rail thumbnail is missing or out of date: the editor takes its picture off the stage.
            'stillStale' => $scene->isStage25d() && ! \App\Services\Stage25d\SceneStill::isFresh($scene),
            'stillHash' => $scene->isStage25d() ? \App\Services\Stage25d\SceneStill::hash($scene) : null,
            // For voyages the projection is GLOBAL — inject the lesson-wide Globe switch so every
            // waypoint previews with the same flat/globe setting (the JS reads config.view).
            'config' => $scene->kind === 'voyage'
                ? array_merge($scene->config ?? [], ['view' => $this->voyageView()])
                : $scene->config,
            // Library pictures standing in a diorama, sized from their real height.
            'dioramaAssets' => LibraryAssets::forScene($scene),
            // Voyage scenes preview against the lesson's editable route copy (falls back to the
            // shared catalog until the first edit clones it) — the wizard overlay passes this to
            // renderVoyageTour as `def`.
            'voyage_def' => $scene->kind === 'voyage'
                ? $this->voyageDefFor(($scene->config['voyage'] ?? null) ?: null)
                : null,
            'route_line' => $scene->kind === 'voyage' ? $this->routeLine() : null,
            // Lesson-wide voyage-map detail (hide cities/borders, show place labels) + the landfall
            // labels themselves, derived from every voyage scene's location.
            'voyage_map' => $scene->kind === 'voyage' ? $this->voyageMap() : null,
            'leg_labels' => $scene->kind === 'voyage' ? $this->voyageLegLabels() : [],
            'voyage_fog' => $scene->kind === 'voyage' ? $this->voyageFog() : [],
            'gameType' => $scene->game_type,
            'quizQuestionCount' => $scene->quiz_question_count,
            // Quiz scenes preview their actual questions on the canvas.
            'quizQuestions' => $scene->kind === 'game' && ($scene->game_type ?? null) === 'quiz'
                ? $this->stageQuizSlides($scene)
                : [],
            'quizTiming' => $scene->quiz_timing,
            'strategyGameId' => $scene->strategy_game_id,
            'teamCount' => $scene->team_count,
            'duration' => $scene->duration_seconds,
            'skyboxBlur' => (float) ($scene->skybox_blur ?? 0.5),
            'skyboxOpacity' => (float) ($scene->skybox_opacity ?? 1.0),
            'backgroundColor' => (string) ($scene->background_color ?? '#000000'),
            'backgroundGradient' => $scene->config['background_gradient'] ?? null,
            'imageLoop' => SceneLoop::urlForScene($scene),
            'focus' => $scene->config['background_focus'] ?? null,   // 'top' for portraits
            // Standard or split (two comic panels, SceneSplit); the panel the inspector edits.
            'split' => SceneSplit::of($scene->config),
            'activePanel' => $this->activePanel,
            'texts' => (array) (($scene->config ?? [])['texts'] ?? []),
            'sceneView' => (string) ($scene->scene_view ?? 'skybox'),
            'worldPanoUrl' => $scene->world_pano_path ? asset('storage/'.$scene->world_pano_path) : null,
            'worldSpzUrl' => $scene->world_spz_path ? asset('storage/'.$scene->world_spz_path) : null,
            'worldGlbUrl' => $scene->world_glb_path ? asset('storage/'.$scene->world_glb_path) : null,
            'worldLabsStatus' => (string) ($scene->world_labs_status ?? ''),
            'worldYOffset' => (float) ($scene->world_y_offset ?? 0),
            'worldScale' => (float) ($scene->world_scale ?? 1),
            'worldCharScale' => (float) ($scene->world_char_scale ?? 0.53),
            'worldSemantics' => [
                'groundPlaneOffset' => (float) (($scene->world_semantics ?? [])['ground_plane_offset'] ?? 0),
                'flipY' => (bool) (($scene->world_semantics ?? [])['flip_y'] ?? true),
                'metricScaleFactor' => (float) (($scene->world_semantics ?? [])['metric_scale_factor'] ?? 1),
            ],
        ]);

        // Keep the quiz-question draft in step with the selected scene: loads on a real switch,
        // preserved across status-poll re-selects so unsaved edits aren't wiped mid-typing.
        $this->syncQuizDraftFor($scene);
        // Same discipline for the story-game effects draft (branch option scenes).
        $this->syncStoryGameDraftFor($scene);
        // And for a team game: its texts, items, options and timer.
        $this->syncTeamDraftFor($scene);
        $this->syncPredictDraftFor($scene);
        // And for a story panel's power-meter moment.
        $this->syncMomentDraftFor($scene);
    }

    /**
     * The GLB URL to load on the avatar for this scene. Falls back to a default idle
     * clip when no animation has been explicitly chosen — mirrors avatar-lab behavior.
     */
    private function animationGlbUrlFor(Scene $scene): ?string
    {
        if ($scene->animation_clip_id) {
            $clip = AnimationClip::find($scene->animation_clip_id);
            if ($clip?->glb_path) {
                return $clip->glbUrl();
            }
        }
        $idlePath = AnimationClip::where('category', 'idle')
            ->whereNotNull('glb_path')
            ->orderBy('sort_order')
            ->value('glb_path');

        return $idlePath ? asset($idlePath) : null;
    }

    public function playSelected(): void
    {
        if (! $this->selectedSceneModel) {
            return;
        }
        $s = $this->selectedSceneModel;
        if (! $s->audio_path) {
            return;
        }
        $this->dispatch('scene:play', payload: [
            'audioUrl' => $s->audioUrl(),
            'alignment' => $s->audio_alignment ?? [],
        ]);
    }

    /** @return array<string,mixed> */
    private function snapshot(Scene $scene): array
    {
        $snap = ['id' => $scene->id, 'kind' => $scene->kind, 'order' => $scene->order];
        foreach (self::EDITABLE_FIELDS as $f) {
            $snap[$f] = $scene->{$f};
        }
        $snap['image_path'] = $scene->image_path;
        $snap['skybox_image_path'] = $scene->skybox_image_path;
        $snap['audio_path'] = $scene->audio_path;
        $snap['status'] = $scene->status;
        $snap['game_segment_index'] = $scene->game_segment_index;

        return $snap;
    }

    /**
     * Set the solid backdrop color in ONE round trip. The old two-call flow
     * ($wire.set + $wire.call) re-rendered between requests with the stale DB color,
     * which snapped the picker back until a second click.
     */
    public function setSceneBackgroundColor(string $color): void
    {
        if (! $this->selectedSceneId || ! preg_match('/^#[0-9a-fA-F]{6}$/', $color)) {
            return;
        }

        $this->selectedScene['background_color'] = $color;
        $this->saveSelected();
    }

    /**
     * Animate tab (scene): how this scene replaces the one before it.
     *
     * One field per call so a select and a slider can each autosave on change. Written into the
     * scene config SNAPSHOT and saved through saveSelected — writing straight to the model would
     * be overwritten by the next save, which rebuilds config from that snapshot.
     */
    public function setSceneTransition(string $key, string $value): void
    {
        if (! $this->selectedSceneId) {
            return;
        }

        // The vocabulary is shared with resources/js/scene/animations.js, which plays it back.
        $clean = match ($key) {
            'type' => in_array($value, ['crossfade', 'slide-left', 'slide-right', 'slide-up', 'slide-down', 'cut'], true) ? $value : null,
            'ease' => in_array($value, ['enter', 'move', 'exit', 'pop', 'linear'], true) ? $value : null,
            // A transition longer than a few seconds stops reading as a transition and starts
            // reading as the lesson having stalled.
            'duration' => max(0.0, min(3.0, (float) $value)),
            default => null,
        };

        if ($clean === null) {
            return;
        }

        $config = $this->selectedScene['config'] ?? [];
        $transition = ($config['transition'] ?? []) + ['type' => 'crossfade', 'duration' => 0.8, 'ease' => 'move'];
        $transition[$key] = $clean;

        $config['transition'] = $transition;
        $this->selectedScene['config'] = $config;
        $this->saveSelected();
    }

    /** The "Questions" number field must add/remove draft slots, not just save a number. */
    public function updatedSelectedScene($value, string $key): void
    {
        if ($key === 'quiz_question_count') {
            $this->syncQuizDraftCount((int) $value);
        }
    }

    public function saveSelected(): void
    {
        if (! $this->selectedScene || ! $this->selectedSceneId) {
            return;
        }

        $scene = Scene::where('lesson_id', $this->lesson->id)
            ->findOrFail($this->selectedSceneId);

        $payload = collect($this->selectedScene)->only(self::EDITABLE_FIELDS)->all();
        foreach (['animation_clip_id', 'strategy_game_id', 'kb_direction'] as $nullable) {
            if (array_key_exists($nullable, $payload) && $payload[$nullable] === '') {
                $payload[$nullable] = null;
            }
        }
        $payload = $this->withStoredDiorama($payload, $scene);
        $payload = $this->withCleanTeamGame($payload, $scene);
        $payload = $this->withCleanPredict($payload);
        $payload = $this->withCleanMoment($payload, $scene);
        $payload = $this->withStoredSceneLinks($payload, $scene);
        $scriptDirty = ($scene->script_segment ?? '') !== ($payload['script_segment'] ?? '');

        // Detect changes that should re-paint the 3D stage so the canvas updates.
        $stageDirty = (int) ($payload['animation_clip_id'] ?? 0) !== (int) ($scene->animation_clip_id ?? 0)
            || ($payload['year'] ?? null) !== ($scene->year ?? null)
            || ($payload['location'] ?? null) !== ($scene->location ?? null)
            || ($payload['scene_view'] ?? null) !== ($scene->scene_view ?? null)
            // Motion + backdrop settings re-paint the canvas so the teacher SEES the change.
            || ($payload['background_color'] ?? null) !== ($scene->background_color ?? null)
            // Config carries the map block's year/projection (and other per-kind settings) —
            // without this, editing the map YEAR saved fine but never re-fired scene:load,
            // so the live preview kept filtering borders/cities by the old year.
            // Not the timeline: its panel drives the canvas live, and a re-fired scene:load
            // replayed the scene (a quiz started over) on every length or keyframe change.
            || Arr::except($payload['config'] ?? [], 'timeline') != Arr::except($scene->config ?? [], 'timeline');

        // Entering a location is how a teacher asks for the caption; see Scene::showsCaption().
        $newLocation = trim((string) ($payload['location'] ?? ''));
        if ($newLocation !== '' && $newLocation !== trim((string) $scene->location)) {
            $payload['config'] = ['show_caption' => true] + ($payload['config'] ?? $scene->config ?? []);
            $stageDirty = true;
        }

        $scene->update($payload);

        if ($scriptDirty) {
            $scene->update(['audio_script_hash' => null]);
        }

        if ($stageDirty) {
            $this->selectSceneInternal($scene->id);
        }
    }

    /**
     * The diorama block has its own writers (diorama:import, agents, JEV), so the page's snapshot
     * of it is stale by design: always keep what is stored, never what the page loaded.
     *
     * @param  array<string, mixed>  $payload
     * @return array<string, mixed>
     */
    private function withStoredDiorama(array $payload, Scene $scene): array
    {
        if (! array_key_exists('config', $payload) || (! is_array($payload['config']) && ! $scene->isDiorama() && ! $scene->isStage25d())) {
            return $payload;
        }
        $config = is_array($payload['config']) ? $payload['config'] : [];
        unset($config['diorama'], $config['stage25d']);
        if ($scene->isDiorama()) {
            $config['diorama'] = $scene->config['diorama'];
        }
        // The stage25d block has its own writers (lessons:import-25d, the stage editor): same rule.
        if ($scene->isStage25d()) {
            $config['stage25d'] = $scene->config['stage25d'];
        }

        return [...$payload, 'config' => $config];
    }

    // ── Map block: territory picker ──────────────────────────────────────
    // Search the corpus for a polity and link its Wikidata QID so the map fits + paints an
    // accurate historical boundary (red). Mirrors Step 2's hero picker. The map block's QID
    // otherwise only auto-fills from a `polity:` catalog topic, leaving city/free-text lessons blank.
    public string $territoryQuery = '';

    /** Map block: live query for the focus-city typeahead (searches the cities corpus). */
    public string $cityQuery = '';

    /** The scene's chosen year (drives which polities existed then). */
    private function sceneYear(): ?int
    {
        $y = $this->selectedScene['config']['year'] ?? null;

        return is_numeric($y) ? (int) $y : null;
    }

    /**
     * Reference point for "surrounding-first" ranking: the already-linked territory's centroid, else
     * the first focus city placed on the map. Lets neighbours of what's on screen rank above far-off
     * homonyms.
     *
     * @return array{0: float, 1: float}|null [lat, lng]
     */
    private function territoryRefPoint(): ?array
    {
        $qid = $this->selectedScene['config']['qid'] ?? null;
        if ($qid) {
            $t = \App\Models\Corpus\Topic::resilient(
                fn () => \App\Models\Corpus\Topic::query()
                    ->where('id', 'like', 'polity:%')->where('qid', $qid)
                    ->first(['region_lat', 'region_lng'])
            );
            if ($t && $t->region_lat !== null && $t->region_lng !== null) {
                return [(float) $t->region_lat, (float) $t->region_lng];
            }
        }
        foreach (($this->selectedScene['config']['annotations'] ?? []) as $a) {
            if (($a['type'] ?? null) === 'focus' && isset($a['lat'], $a['lng']) && is_numeric($a['lat']) && is_numeric($a['lng'])) {
                return [(float) $a['lat'], (float) $a['lng']];
            }
        }

        return null;
    }

    #[Computed]
    public function territoryResults()
    {
        $q = trim($this->territoryQuery);
        if (mb_strlen($q) < 2) {
            return collect();
        }

        $year = $this->sceneYear();
        $ref = $this->territoryRefPoint();
        $tol = 10; // small slack only — a polity must be ACTIVE at the year; one that ended decades
        // earlier (e.g. Kingdom of Hungary †1546 for a 1614 scene) must not appear

        // Pull a wider set, then rank in PHP by name match + proximity (surrounding) + era closeness.
        $fetch = fn (bool $byYear) => \App\Models\Corpus\Topic::query()
            ->where('id', 'like', 'polity:%')
            ->where('name', 'ilike', '%'.$q.'%')
            ->when($byYear && $year !== null, function ($query) use ($year, $tol) {
                // keep only polities whose lifespan overlaps [year-tol, year+tol] (unknown era passes)
                $query->where(fn ($w) => $w->whereNull('era_start')->orWhere('era_start', '<=', $year + $tol))
                    ->where(fn ($w) => $w->whereNull('era_end')->orWhere('era_end', '>=', $year - $tol));
            })
            ->limit(40)
            ->get(['id', 'qid', 'name', 'region_label', 'era_start', 'era_end', 'region_lat', 'region_lng', 'sitelinks']);

        return \App\Models\Corpus\Topic::resilient(function () use ($fetch, $q, $year, $ref) {
            // In-era only — never surface out-of-era homonyms (a 20th-c. state for a 1614 scene).
            // If nothing existed then, the picker stays empty and the view nudges to the ruling empire.
            $rows = $fetch(true);
            $ql = mb_strtolower($q);

            return $rows->sortBy(function ($t) use ($ql, $year, $ref) {
                $name = mb_strtolower($t->name);
                $score = str_starts_with($name, $ql) ? 0.0 : 2.0;                 // name-prefix matches first
                if ($ref && $t->region_lat !== null && $t->region_lng !== null) { // surrounding first
                    $dLat = (float) $t->region_lat - $ref[0];
                    $dLng = ((float) $t->region_lng - $ref[1]) * cos(deg2rad($ref[0]));
                    $score += sqrt($dLat * $dLat + $dLng * $dLng) * 0.03;
                }
                if ($year !== null && $t->era_start !== null && $t->era_end !== null) { // closest era next
                    $score += abs((($t->era_start + $t->era_end) / 2) - $year) * 0.0015;
                }
                $score += mb_strlen((string) $t->name) * 0.01;
                $score -= min((int) ($t->sitelinks ?? 0), 200) * 0.0008;          // nudge well-known polities up

                return $score;
            })->take(8)->values();
        }) ?? collect();
    }

    /**
     * Map preview click → link the clicked Cliopatria polity as this block's territory.
     * The QID comes straight from the tile feature, so it may not exist in the topic
     * catalog — linkTerritory()'s $fallbackName covers that case.
     */
    #[On('mapTerritoryClicked')]
    public function linkTerritoryFromMap(?int $sceneId = null, ?string $qid = null, ?string $name = null): void
    {
        if (! $this->selectedScene || ! $this->selectedSceneId) {
            return;
        }
        if ($sceneId !== null && $sceneId !== $this->selectedSceneId) {
            return; // stale click from a previously selected scene's map
        }
        if (! is_string($qid) || ! preg_match('/^Q\d+$/', $qid)) {
            return;
        }

        $fallback = is_string($name) && trim($name) !== '' ? mb_substr(trim($name), 0, 120) : null;
        $this->linkTerritory($qid, $fallback);

        // A qid change alone isn't "stage dirty" (see unlinkTerritory) — re-fire scene:load so
        // the preview re-mounts with the new QID even when the location string didn't change.
        $this->selectSceneInternal($this->selectedSceneId);
    }

    public function linkTerritory(string $qid, ?string $fallbackName = null): void
    {
        if (! $this->selectedScene) {
            return;
        }

        $topic = \App\Models\Corpus\Topic::resilient(
            fn () => \App\Models\Corpus\Topic::query()
                ->where('id', 'like', 'polity:%')
                ->where('qid', $qid)
                ->first()
        );
        if (! $topic) {
            if ($fallbackName === null) {
                return;
            }
            // Clicked polity isn't in the curated catalog — link the raw QID with the
            // tile feature's name. No era seeding (the tiles don't define one canonical span).
            $this->selectedScene['config']['qid'] = $qid;
            $this->selectedScene['location'] = $fallbackName;
            $this->applyCapitalFocus($qid);
            $this->territoryQuery = '';
            $this->saveSelected();
            $this->dispatch('focusAnnotationsRefresh', annotations: $this->selectedScene['config']['annotations'] ?? []);

            return;
        }

        $start = $topic->era_start;
        $end = $topic->era_end;
        $midYear = ($start !== null && $end !== null) ? (int) (($start + $end) / 2) : ($start ?? $end);

        $this->selectedScene['config']['qid'] = $topic->qid;
        // Seed the time slider to the polity's mid-life only if the teacher hasn't set a year.
        if ($midYear !== null && empty($this->selectedScene['config']['year'])) {
            $this->selectedScene['config']['year'] = $midYear;
        }
        $this->selectedScene['location'] = $topic->name;

        // Auto-add the polity's capital as a ★ focus marker (if it's in our cities corpus).
        $this->applyCapitalFocus($topic->qid);

        $this->territoryQuery = '';
        unset($this->territoryResults);
        $this->saveSelected();   // location change → stageDirty → scene:load → map re-renders with the new QID
        // Push the fresh annotations to the live preview so the capital marker appears without a re-mount.
        $this->dispatch('focusAnnotationsRefresh', annotations: $this->selectedScene['config']['annotations'] ?? []);
    }

    public function unlinkTerritory(): void
    {
        if (! $this->selectedScene) {
            return;
        }
        $this->selectedScene['config']['qid'] = null;
        // Remove the auto-added capital marker now that no territory is linked.
        $this->applyCapitalFocus(null);
        $this->saveSelected();
        // Re-fire scene:load so the map re-mounts with qid=null — otherwise the old red boundary
        // lingers (a bare qid change doesn't mark the scene "stage dirty").
        $this->selectSceneInternal($this->selectedSceneId);
        $this->dispatch('focusAnnotationsRefresh', annotations: $this->selectedScene['config']['annotations'] ?? []);
    }

    // ── Map block: focus-city annotations ────────────────────────────────
    // The map preview (editable) drops/drags red "focus" dots and dispatches the whole array
    // back here. Annotations live in scene.config.annotations as:
    //   ['type' => 'focus', 'lng' => <float>, 'lat' => <float>, 'label' => <string ≤80>]
    // Designed for extension: unknown future types (arrows, markers) pass through untouched so
    // older data is never destroyed; phase 1 only coerces 'focus' items.
    private const FOCUS_LABEL_MAX = 80;

    /** Hard cap on persisted annotations — the array arrives from the browser unauthenticated
     *  by anything but the session, so it must not be a vector for unbounded config growth. */
    private const ANNOTATIONS_MAX = 50;

    /**
     * Typeahead over the cities corpus: matches modern OR historical name, well-known cities
     * first (scalerank). Returns nothing under 2 chars so we don't run a wildcard on a single
     * letter. Dual-name display ("Constantinople (Istanbul)") is built from name + historical_name.
     */
    #[Computed]
    public function cityResults()
    {
        if (mb_strlen(trim($this->cityQuery)) < 2) {
            return collect();
        }

        $q = trim($this->cityQuery);

        return City::query()
            ->where(fn ($w) => $w->where('name', 'ilike', '%'.$q.'%')
                ->orWhere('historical_name', 'ilike', '%'.$q.'%'))
            // Never offer coordinate-less stub rows (seeded 0/0 when the NE import is missing) —
            // their focus pin would land at (0,0) in the Gulf of Guinea and drag the camera there.
            // Run cities:backfill-coords to fix stubs.
            ->whereNot(fn ($w) => $w->where('lat', 0)->where('lng', 0))
            ->whereNotNull('lat')->whereNotNull('lng')
            ->orderBy('scalerank')
            ->limit(8)
            ->get(['id', 'name', 'lat', 'lng', 'historical_name']);
    }

    /**
     * Add a city from the typeahead as a focus annotation. Stores the historical period name so
     * the marker can render a dual label; `capital` is false (only auto-added capitals set it).
     */
    public function addFocusCity(int $cityId): void
    {
        if (! $this->selectedScene) {
            return;
        }
        $c = City::find($cityId);
        if (! $c) {
            return;
        }
        // Belt + braces with the cityResults filter: never store a pin without real coordinates.
        if ($c->lat === null || $c->lng === null || ((float) $c->lat === 0.0 && (float) $c->lng === 0.0)) {
            return;
        }

        $annotations = $this->selectedScene['config']['annotations'] ?? [];
        $annotations[] = [
            'type' => 'focus',
            'lng' => (float) $c->lng,
            'lat' => (float) $c->lat,
            'label' => $c->name,
            'historical' => $c->historical_name,
        ];
        $this->selectedScene['config']['annotations'] = array_values($annotations);

        $this->cityQuery = '';
        unset($this->cityResults);
        $this->saveSelected();
        $this->dispatch('focusAnnotationsRefresh', annotations: $this->selectedScene['config']['annotations'] ?? []);
    }

    /**
     * Sync the auto-added capital marker to the linked territory. Always strips the previous
     * capital first (so re-linking never leaves a stale ★), then appends the new one when the
     * polity QID resolves to a curated capital that exists in our cities corpus. A null QID just
     * removes the capital (used on unlink). The capital marker carries `capital => true` so it
     * survives sanitize and renders with a gold ring + ★.
     */
    private function applyCapitalFocus(?string $qid): void
    {
        if (! $this->selectedScene) {
            return;
        }

        $annotations = $this->selectedScene['config']['annotations'] ?? [];
        // Drop any existing auto-added capital — there is at most one at a time.
        $annotations = array_values(array_filter(
            $annotations,
            fn ($a) => ! (is_array($a) && ($a['capital'] ?? false) === true)
        ));

        if ($qid !== null) {
            $row = PolityCapitals::for($qid);
            if ($row) {
                $city = City::query()
                    ->where('wikidata_qid', $row['qid'])
                    ->orWhere('name', 'ilike', $row['city'])
                    ->first(['id', 'name', 'lat', 'lng', 'historical_name', 'wikidata_qid']);
                if ($city) {
                    $annotations[] = [
                        'type' => 'focus',
                        'lng' => (float) $city->lng,
                        'lat' => (float) $city->lat,
                        'label' => $city->name,
                        'historical' => $city->historical_name,
                        'capital' => true,
                    ];
                }
            }
        }

        $this->selectedScene['config']['annotations'] = array_values($annotations);
    }

    /** Teacher text annotations ([T] tool) — persisted per scene in config['texts']. */
    #[On('scene:selection-changed')]
    public function selectInspectorTarget(?string $objectId = null): void
    {
        $this->activeLayerId = null;
        $this->activeTextId = null;
        $this->activeDioramaId = null;
        $this->activeStage25dLayer = null;
        $this->activeBalloonId = null;
        $this->panelView = 'scene';

        if (! $objectId) {
            return;
        }

        if (str_starts_with($objectId, 'bal_')) {
            $lines = array_values((array) ($this->selectedScene['config']['lines'] ?? []));
            if (SpeechBalloons::index($objectId, $lines) !== null) {
                $this->activeBalloonId = $objectId;
            }

            return;
        }

        // A stage25d layer (the stage selects 's25_layer-<n>'): its own Format panel.
        if (preg_match('/^s25_(layer-(\d+)|band-(\d+)|group-([A-Za-z0-9_-]+)|sky|terrain|camera|world)$/', $objectId, $m) === 1) {
            $set = $this->selectedScene['config']['stage25d']['set'] ?? [];
            $exists = match (true) {
                $m[1] === 'camera', $m[1] === 'world' => isset($this->selectedScene['config']['stage25d']),
                $m[1] === 'sky' => isset($set['sky']) || \App\Services\Stage25d\Daylight::isOwn($set),
                // Strips alone are terrain too: the stage builds its slot from them (engine.js terrainSlot).
                $m[1] === 'terrain' => ! empty($set['groundSlots']) || ! empty($set['groundBands']) || ! str_starts_with((string) ($set['ground'] ?? '#'), '#'),
                str_starts_with($m[1], 'band-') => isset($set['groundBands'][(int) $m[3]]),
                str_starts_with($m[1], 'group-') => collect($set['groups'] ?? [])->contains('id', $m[4]),
                default => isset($set['layers'][(int) $m[2]]),
            };
            if ($exists) {
                $this->activeStage25dLayer = $m[1];
            }

            return;
        }

        // A diorama item (DioramaStage selects 'dio_<id>'): its own Format panel.
        if (str_starts_with($objectId, 'dio_')) {
            $itemId = substr($objectId, 4);
            if (collect($this->selectedScene['config']['diorama']['items'] ?? [])->contains('id', $itemId)) {
                $this->activeDioramaId = $itemId;
            }

            return;
        }

        if (preg_match('/^art_(\d+)$/', $objectId, $matches)) {
            $assetId = (int) $matches[1];
            if (collect($this->sceneArtworkLayers())->contains('asset_id', $assetId)) {
                $this->activeLayerId = $assetId;
            }

            return;
        }

        if (collect($this->selectedScene['config']['texts'] ?? [])
            ->contains(fn ($text) => is_array($text) && ($text['id'] ?? null) === $objectId)) {
            $this->activeTextId = $objectId;
        }
    }

    public function clearActiveText(): void
    {
        $this->activeTextId = null;
    }

    /** The selected text box or backing panel, read from the current scene snapshot. */
    #[Computed]
    public function activeText(): ?array
    {
        if (! $this->activeTextId) {
            return null;
        }

        return collect($this->selectedScene['config']['texts'] ?? [])
            ->first(fn ($text) => is_array($text) && ($text['id'] ?? null) === $this->activeTextId);
    }

    /** Update one selected text or backing-panel formatting property from the Format panel. */
    public function updateSceneText(string $textId, string $field, mixed $value): void
    {
        if (! $this->selectedSceneId || $textId === '') {
            return;
        }

        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);
        $config = $scene->config ?? [];
        $texts = array_values((array) ($config['texts'] ?? []));
        $index = collect($texts)->search(fn ($text) => is_array($text) && ($text['id'] ?? null) === $textId);

        if ($index === false || ! is_array($texts[$index])) {
            return;
        }

        $text = $texts[$index];
        if (($text['kind'] ?? null) === 'rect') {
            $this->patchBackingPanel($textId, [$field => $value]);

            return;
        }
        $valid = ['font', 'size', 'align', 'list', 'bg', 'bgColor', 'bgOpacity', 'x', 'y', 'w', ...TextLayerStyle::FIELDS];

        if (! in_array($field, $valid, true)) {
            return;
        }

        // A text's colour, scale, rotation, blur, blend, opacity and grayscale (TextLayerStyle).
        // Anything that is not a value for the field leaves the text as it was.
        $next = in_array($field, TextLayerStyle::FIELDS, true)
            ? TextLayerStyle::value($field, $value)
            : match ($field) {
                'font' => in_array($value, self::TEXT_FONTS, true) ? $value : $text['font'] ?? 'sans',
                'size' => in_array($value, ['sm', 'md', 'lg', 'xl'], true) ? $value : $text['size'] ?? 'md',
                'align' => in_array($value, ['left', 'center', 'right'], true) ? $value : $text['align'] ?? 'left',
                'list' => in_array($value, ['none', 'bullet', 'number'], true) ? $value : $text['list'] ?? 'none',
                'bg' => $value === true || $value === '1' || $value === 1 ? 'glass' : 'none',
                'bgColor' => preg_match('/^#[0-9a-fA-F]{6}$/', (string) $value)
                ? (string) $value : ($text[$field] ?? '#0f172a'),
                'bgOpacity' => max(0.05, min(0.95, (float) $value)),
                'x', 'y' => max(0.0, min(100.0, (float) $value)),
                'w' => max(5.0, min(95.0, (float) $value)),
            };
        if ($next === null) {
            return;
        }

        $text[$field] = $next;
        $texts[$index] = $text;
        $config['texts'] = $texts;
        $scene->update(['config' => $config]);

        if ($this->selectedScene !== null) {
            $this->selectedScene['config'] = $config;
        }
        unset($this->activeText);

        $this->dispatch('scene:text-updated', sceneId: $scene->id, textId: $textId, text: $text);
    }

    /**
     * Change a backing panel (BackingPanel): one field from a control, or several at once from a
     * preset. A picture must be one of this scene's own (BackingPanel::sceneImages); anything else
     * is ignored, never stored.
     *
     * @param  array<string, mixed>  $fields
     */
    public function patchBackingPanel(string $textId, array $fields): void
    {
        if (! $this->selectedSceneId || $textId === '') {
            return;
        }

        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);
        $config = $scene->config ?? [];
        $texts = array_values((array) ($config['texts'] ?? []));
        $index = collect($texts)->search(fn ($text) => is_array($text) && ($text['id'] ?? null) === $textId);
        if ($index === false || ! is_array($texts[$index]) || ($texts[$index]['kind'] ?? null) !== 'rect') {
            return;
        }

        $fields = array_intersect_key($fields, array_flip(BackingPanel::FIELDS));
        if (array_key_exists('image', $fields) && $fields['image'] !== null
            && ! in_array($fields['image'], BackingPanel::sceneImages($scene->image_path, $config, $scene->shots), true)) {
            unset($fields['image']);
        }
        if ($fields === []) {
            return;
        }

        $merged = array_filter([...$texts[$index], ...$fields], fn ($v) => $v !== null);
        // A new picture starts on its middle, uncropped.
        if (array_key_exists('image', $fields) && ! array_key_exists('focus', $fields)) {
            unset($merged['focus']);
        }
        $text = BackingPanel::clean($merged, $textId);
        $texts[$index] = $text;
        $config['texts'] = $texts;
        $scene->update(['config' => $config]);

        if ($this->selectedScene !== null) {
            $this->selectedScene['config'] = $config;
        }
        unset($this->activeText);

        // The canvas merges a patch into what it has, so a field the panel dropped goes as null.
        $patch = [...array_fill_keys(BackingPanel::FIELDS, null), ...$text];
        $this->dispatch('scene:text-updated', sceneId: $scene->id, textId: $textId, text: $patch);
    }

    /**
     * The pictures a backing panel can crop: this scene's own (BackingPanel::sceneImages).
     *
     * @return list<string>
     */
    #[Computed]
    public function backingPanelImages(): array
    {
        $scene = $this->selectedSceneId ? $this->lesson->scenes()->find($this->selectedSceneId) : null;

        return $scene ? BackingPanel::sceneImages($scene->image_path, $scene->config ?? [], $scene->shots) : [];
    }

    /** Put one of the ready-made looks (App\Support\TextStylePresets) on a text layer: one click, one save. */
    public function applyTextStyle(string $textId, string $presetId): void
    {
        if (! $this->selectedSceneId || $textId === '') {
            return;
        }

        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);
        $config = $scene->config ?? [];
        $texts = array_values((array) ($config['texts'] ?? []));
        $index = collect($texts)->search(fn ($text) => is_array($text) && ($text['id'] ?? null) === $textId);

        if ($index === false || ! is_array($texts[$index]) || ($texts[$index]['kind'] ?? null) === 'rect') {
            return;
        }

        $text = TextStylePresets::apply($texts[$index], $presetId);
        if ($text === null) {
            return;
        }

        $texts[$index] = $text;
        $config['texts'] = $texts;
        $scene->update(['config' => $config]);

        if ($this->selectedScene !== null) {
            $this->selectedScene['config'] = $config;
        }
        unset($this->activeText);

        // The canvas merges a patch into what it has, so a look field the preset dropped goes as null.
        $patch = [...array_fill_keys(TextStylePresets::LOOK_FIELDS, null), ...$text];
        $this->dispatch('scene:text-updated', sceneId: $scene->id, textId: $textId, text: $patch);
    }

    public function deleteSceneText(string $textId): void
    {
        if (! $this->selectedSceneId || $textId === '') {
            return;
        }

        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);
        $config = $scene->config ?? [];
        $texts = collect($config['texts'] ?? [])
            ->reject(fn ($text) => is_array($text) && ($text['id'] ?? null) === $textId)
            ->values()
            ->all();

        if (count($texts) === count($config['texts'] ?? [])) {
            return;
        }

        $config['texts'] = $texts;
        $scene->update(['config' => $config]);
        if ($this->selectedScene !== null) {
            $this->selectedScene['config'] = $config;
        }
        $this->activeTextId = null;
        unset($this->activeText);

        $this->dispatch('scene:text-removed', sceneId: $scene->id, textId: $textId);
    }

    /**
     * One delete for any object-list item, routed by its id: `art_<assetId>` → a clipart/image
     * layer, `txt_`/`rect_` → a text box / backing panel, `__bg__` → the background (not
     * deletable). Fired from the object-list row's × and the Backspace/Delete shortcut.
     */
    #[On('scene:delete-object')]
    public function deleteObject(string $objectId): void
    {
        if ($objectId === '' || $objectId === '__bg__') {
            return;
        }
        if (preg_match('/^art_(\d+)$/', $objectId, $m)) {
            $this->detachArtwork((int) $m[1]);

            return;
        }
        if (str_starts_with($objectId, 'dio_')) {
            $this->removeDioramaItem(substr($objectId, 4));

            return;
        }
        if (preg_match('/^s25_layer-(\d+)$/', $objectId, $m) === 1) {
            $this->removeStage25dLayer((int) $m[1]);

            return;
        }
        if (preg_match('/^s25_group-([A-Za-z0-9_-]+)$/', $objectId, $m) === 1) {
            $this->removeStage25dGroup($m[1]);   // the group with its layers, as in Photoshop

            return;
        }
        if (str_starts_with($objectId, 's25_')) {
            return;   // the ground, the sky and the camera: one each, swapped but never deleted
        }
        if (str_starts_with($objectId, 'bal_')) {
            $this->deleteBalloon($objectId);

            return;
        }
        $this->deleteSceneText($objectId);
    }

    /** Teacher text annotations ([T] tool) — persisted per scene in config['texts']. */
    #[On('sceneTextsChanged')]
    public function saveSceneTexts(?int $sceneId, array $texts, ?string $selectedTextId = null): void
    {
        // Fall back to the open scene — the JS layer can fire before its first scene:load
        // has stamped a scene id (e.g. [T] pressed right after page load).
        $sceneId ??= $this->selectedSceneId;

        $scene = $sceneId ? $this->lesson->scenes()->find($sceneId) : null;
        if (! $scene) {
            return;
        }

        $clean = collect($texts)
            // Keep text boxes with content and rectangle panels (which carry no text).
            ->filter(fn ($t) => is_array($t) && (
                ($t['kind'] ?? null) === 'rect' || trim((string) ($t['text'] ?? '')) !== ''
            ))
            ->map(function (array $t) {
                // The id is client-supplied — cap it so it can't be used to bloat scene config.
                $id = mb_substr((string) ($t['id'] ?? ''), 0, 64);

                // Backing panel: where it sits, its colour or picture, its watercolour edge (BackingPanel).
                if (($t['kind'] ?? null) === 'rect') {
                    return BackingPanel::clean($t, $id !== '' ? $id : uniqid('rect_'));
                }

                // Map-pinned labels carry a lng/lat; anything malformed falls back to screen.
                $anchor = ($t['anchor'] ?? 'screen') === 'map' ? 'map' : 'screen';
                $lng = isset($t['lng']) && is_numeric($t['lng']) ? max(-180.0, min(180.0, (float) $t['lng'])) : null;
                $lat = isset($t['lat']) && is_numeric($t['lat']) ? max(-85.0, min(85.0, (float) $t['lat'])) : null;
                if ($anchor === 'map' && ($lng === null || $lat === null)) {
                    $anchor = 'screen';
                    $lng = $lat = null;
                }
                $font = $t['font'] ?? 'sans';
                $size = $t['size'] ?? 'md';
                $list = $t['list'] ?? 'none';
                $bg = $t['bg'] ?? 'none';
                $bgColor = (string) ($t['bgColor'] ?? '#0f172a');
                $align = $t['align'] ?? 'left';

                return [
                    'id' => $id !== '' ? $id : uniqid('txt_'),
                    // A little more room for multi-line lists; still capped against abuse.
                    'text' => mb_substr(trim((string) $t['text']), 0, 600),
                    'x' => max(0, min(100, (float) ($t['x'] ?? 40))),
                    'y' => max(0, min(100, (float) ($t['y'] ?? 40))),
                    // Optional resized width (% of host); null = auto (default max-width).
                    'w' => (isset($t['w']) && is_numeric($t['w'])) ? max(5.0, min(95.0, (float) $t['w'])) : null,
                    'font' => in_array($font, self::TEXT_FONTS, true) ? $font : 'sans',
                    'size' => in_array($size, ['sm', 'md', 'lg', 'xl'], true) ? $size : 'md',
                    'list' => in_array($list, ['bullet', 'number'], true) ? $list : 'none',
                    'align' => in_array($align, ['center', 'right'], true) ? $align : 'left',
                    'bg' => $bg === 'glass' ? 'glass' : 'none',
                    'bgColor' => preg_match('/^#[0-9a-fA-F]{6}$/', $bgColor) ? $bgColor : '#0f172a',
                    'bgOpacity' => (isset($t['bgOpacity']) && is_numeric($t['bgOpacity'])) ? max(0.05, min(0.95, (float) $t['bgOpacity'])) : 0.3,
                    'anchor' => $anchor,
                    'lng' => $anchor === 'map' ? $lng : null,
                    'lat' => $anchor === 'map' ? $lat : null,
                    // Stacking order set by drag-reorder in the object list (higher = in front).
                    'z' => (isset($t['z']) && is_numeric($t['z'])) ? (int) $t['z'] : null,
                    // Colour, scale, rotation, blur, blend, opacity, grayscale: kept through every
                    // canvas save, or moving a text would throw its look away.
                    ...TextLayerStyle::of($t),
                    // Locked on the canvas (LocksSceneObjects): absent means unlocked.
                    ...(! empty($t['locked']) ? ['locked' => 1] : []),
                ];
            })
            ->take(12)
            ->values()
            ->all();

        $scene->config = array_merge($scene->config ?? [], ['texts' => $clean]);
        $scene->save();

        if ($this->selectedSceneId === $sceneId && $this->selectedScene !== null) {
            $this->selectedScene['config'] = array_merge($this->selectedScene['config'] ?? [], ['texts' => $clean]);
        }

        if ($selectedTextId && collect($clean)->contains(fn ($text) => ($text['id'] ?? null) === $selectedTextId)) {
            $this->activeLayerId = null;
            $this->activeDioramaId = null;
            $this->activeStage25dLayer = null;
            $this->activeTextId = $selectedTextId;
            $this->panelView = 'scene';
            unset($this->activeText);
        }
    }

    /**
     * Edit / hide the scene identity overlay (flag + title + year + location) from the canvas.
     * year/location map to the scene columns; a title override and hide flag live in config.
     */
    /**
     * How long the teacher expects a scene the student paces to take (a map to explore, a gallery),
     * in minutes. It sizes the scene's segment on the player's chapter bar and counts towards the
     * lesson's total. Empty clears it back to the default (Scene::defaultEstimateSeconds).
     */
    public function setSceneEstimate(int $sceneId, int|float|string|null $minutes): void
    {
        $scene = $this->lesson->scenes()->find($sceneId);
        if (! $scene || ! $scene->takesTeacherEstimate()) {
            return;
        }

        $config = $scene->config ?? [];
        // Clamp the float BEFORE casting: (int) of a huge float is undefined and came out as 0.
        $seconds = is_numeric($minutes) ? (float) $minutes * 60 : 0.0;
        if ($seconds > 0) {
            $config['estimate_seconds'] = (int) round(max(self::ESTIMATE_MIN_SECONDS, min(self::ESTIMATE_MAX_SECONDS, $seconds)));
        } else {
            unset($config['estimate_seconds']);
        }
        $scene->config = $config;
        $scene->save();

        if ($this->selectedSceneId === $scene->id && $this->selectedScene !== null) {
            $this->selectedScene['config'] = $scene->config;
        }
    }

    #[On('sceneIdentityChanged')]
    public function updateSceneIdentity(array $patch): void
    {
        $sceneId = (int) ($patch['sceneId'] ?? $this->selectedSceneId);
        $scene = $sceneId ? $this->lesson->scenes()->find($sceneId) : null;
        if (! $scene) {
            return;
        }

        if (array_key_exists('year', $patch)) {
            $scene->year = mb_substr(trim((string) $patch['year']), 0, 40) ?: null;
        }
        if (array_key_exists('location', $patch)) {
            $scene->location = mb_substr(trim((string) $patch['location']), 0, 120) ?: null;
        }

        $config = $scene->config ?? [];
        if (array_key_exists('title', $patch)) {
            $title = mb_substr(trim((string) $patch['title']), 0, 80);
            if ($title !== '') {
                $config['identity_title'] = $title;
            } else {
                unset($config['identity_title']);
            }
        }
        if (array_key_exists('hidden', $patch)) {
            $config['show_caption'] = ! (bool) $patch['hidden'];
        }
        $scene->config = $config;
        $scene->save();

        // Keep the inspector's year/location fields in step with a canvas edit.
        if ($this->selectedSceneId === $scene->id && $this->selectedScene !== null) {
            $this->selectedScene['year'] = $scene->year;
            $this->selectedScene['location'] = $scene->location;
            $this->selectedScene['config'] = $scene->config;
        }
    }

    /** Inspector toggle: show/hide the on-canvas caption (flag · title · year · location). */
    public function toggleCaption(): void
    {
        if (! $this->selectedSceneId) {
            return;
        }
        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);
        $config = $scene->config ?? [];
        $config['show_caption'] = ! (bool) ($config['show_caption'] ?? false);
        $scene->config = $config;
        $scene->save();

        // Re-dispatch scene:load so the canvas overlay reflects the new hide flag.
        $this->selectSceneInternal($scene->id);
    }

    #[On('annotationsChanged')]
    public function updateAnnotations(int $sceneId, array $annotations): void
    {
        $scene = $this->lesson->scenes()->find($sceneId);
        if (! $scene) {
            return;
        }

        $clean = $this->sanitizeAnnotations($annotations);

        $scene->config = array_merge($scene->config ?? [], ['annotations' => $clean]);
        $scene->save();

        // Keep the inspector list in sync if this is the scene currently open.
        if ($this->selectedSceneId === $sceneId && $this->selectedScene !== null) {
            $this->selectedScene['config'] = array_merge(
                $this->selectedScene['config'] ?? [],
                ['annotations' => $clean]
            );
        }
    }

    public function renameFocus(int $index, string $label): void
    {
        if (! $this->selectedScene) {
            return;
        }
        $annotations = $this->selectedScene['config']['annotations'] ?? [];
        if (! array_key_exists($index, $annotations) || ($annotations[$index]['type'] ?? null) !== 'focus') {
            return;
        }
        $annotations[$index]['label'] = mb_substr(trim($label), 0, self::FOCUS_LABEL_MAX);
        $this->selectedScene['config']['annotations'] = $annotations;
        $this->saveSelected();
        // Push the fresh annotations back to the live preview so the marker label updates without a re-mount.
        $this->dispatch('focusAnnotationsRefresh', annotations: $this->selectedScene['config']['annotations'] ?? []);
    }

    public function removeFocus(int $index): void
    {
        if (! $this->selectedScene) {
            return;
        }
        $annotations = $this->selectedScene['config']['annotations'] ?? [];
        if (! array_key_exists($index, $annotations)) {
            return;
        }
        array_splice($annotations, $index, 1);
        $this->selectedScene['config']['annotations'] = array_values($annotations);
        $this->saveSelected();
        // Push the fresh annotations back to the live preview so the removed marker disappears immediately.
        $this->dispatch('focusAnnotationsRefresh', annotations: $this->selectedScene['config']['annotations'] ?? []);
    }

    /**
     * Map block: the atlas's modern place names (show_cities) and the territory borders + fill
     * (show_borders). Both OFF when absent (Bart 2026-10-26), so every existing block hides them;
     * the teacher can turn either on, and off again.
     */
    public function setMapDetail(string $key, $value): void
    {
        if (! $this->selectedScene || ! in_array($key, ['show_cities', 'show_borders'], true)) {
            return;
        }
        $this->selectedScene['config'][$key] = filter_var($value, FILTER_VALIDATE_BOOLEAN);
        $this->saveSelected();
        $this->dispatch('mapDetailChanged', key: $key, value: $this->selectedScene['config'][$key]);
    }

    /**
     * Map block: one field of the linked territory's look (config.territory, see App\Support\TerritoryLook).
     * The live map takes the whole cleaned look at once, so the preview and the save never disagree.
     */
    public function setTerritoryLook(string $key, $value): void
    {
        if (! $this->selectedScene) {
            return;
        }
        $clean = TerritoryLook::clean($key, $value);
        if ($clean === null) {
            return;
        }
        $stored = $this->selectedScene['config']['territory'] ?? [];
        $stored = is_array($stored) ? $stored : [];
        $stored[$key] = $clean;
        $this->selectedScene['config']['territory'] = $stored;
        $this->saveSelected();
        $this->dispatch('territoryLookChanged', look: TerritoryLook::from($stored));
    }

    /** Map block: flip the projection between flat 2D (mercator) and 3D globe; persists in scene.config. */
    public function setProjection(string $type): void
    {
        if (! $this->selectedScene) {
            return;
        }
        $this->selectedScene['config']['projection'] = in_array($type, ['mercator', 'globe'], true) ? $type : 'mercator';
        $this->saveSelected();
    }

    // ── Voyage lesson: per-lesson editable route/fleet copy + scene editors ──────────────
    // Route geometry, legs (from/to) and fleet live in the shared, git-committed catalog
    // (resources/js/timemap/voyages.json) that the student player AND the standalone history
    // Time-Map both read. So the CMS never edits that file: on the first edit we clone the chosen
    // voyage into the lesson's own game_config['voyage_def'], and every reader (player + wizard
    // preview) prefers the lesson-local copy, falling back to the catalog by id.

    /** Per-scene stop-image pins and gallery images are capped so config can't grow unbounded. */
    private const STOP_IMAGES_MAX = 6;

    private const GALLERY_IMAGES_MAX = 12;

    /**
     * The voyage definition to render in the inspector + preview: the lesson's editable copy if
     * it exists, else the shared catalog entry (read-only until the first edit clones it).
     *
     * @return array<string,mixed>|null
     */
    #[Computed]
    /**
     * Which voyage the SELECTED scene belongs to.
     *
     * A lesson is a sequence of scenes, and the scene carries the voyage — Abel Tasman sailed
     * twice, so one lesson holds tasman-1642 and tasman-1644 scenes side by side. The lesson-level
     * key is only a hint for the single-voyage lessons that set it.
     */
    private function selectedVoyageId(): ?string
    {
        $id = $this->selectedScene['config']['voyage']
            ?? ($this->lesson->game_config['voyage'] ?? null)
            ?? $this->nearestVoyageId();

        return is_string($id) && $id !== '' ? $id : null;
    }

    /**
     * A voyage inserted into a story lesson sets no lesson-level hint, so "Route" from a story
     * scene extends the voyage sailed last before it (or the first one, when none comes before).
     */
    private function nearestVoyageId(): ?string
    {
        $voyages = $this->lesson->scenes()->where('kind', 'voyage')->ordered()->get(['id', 'order', 'config']);
        if ($voyages->isEmpty()) {
            return null;
        }
        $at = (int) ($this->selectedScene['order'] ?? PHP_INT_MAX);
        $scene = $voyages->last(fn (Scene $s) => (int) $s->order <= $at) ?? $voyages->first();

        return $scene->config['voyage'] ?? null;
    }

    public function voyageDef(): ?array
    {
        return $this->voyageDefFor($this->selectedVoyageId());
    }

    /**
     * The selected leg's dates, for its crossing on the timeline (resources/js/anim/sail-clip.js); on the itinerary, its
     * journey and the preset's seconds. Null on anything that sails nothing: another kind of scene, or an itinerary set
     * to draw its route or show it at once.
     *
     * @return array{depart: string, arrive: string}|null
     */
    public function sailLeg(): ?array
    {
        $scene = $this->selectedScene;
        if (! $scene || ($scene['kind'] ?? null) !== 'voyage') {
            return null;
        }
        // The itinerary's journey is a clip too (Bart 2026-11-30): its length is how long the whole voyage takes.
        // Same rule as journeyLeg() in resources/js/anim/sail-clip.js.
        if (! empty($scene['config']['overview'])) {
            $anim = $scene['config']['overview_anim'] ?? [];
            if (($anim['route'] ?? 'sail') !== 'sail') {
                return null;
            }
            $set = (float) ($anim['duration'] ?? 0);
            $legs = count($this->voyageDef()['legs'] ?? []);

            return ['journey' => true, 'seconds' => $set > 0 ? $set : (float) max(10, min(90, 2 * max(1, $legs)))];
        }
        $leg = $this->voyageDef()['legs'][(int) ($scene['config']['leg'] ?? 0)] ?? null;
        if (! is_array($leg)) {
            return null;
        }

        return ['depart' => (string) ($leg['depart'] ?? ''), 'arrive' => (string) ($leg['arrive'] ?? '')];
    }

    /**
     * The editable route copy for ONE voyage, falling back to the shared catalogue.
     *
     * Takes the voyage explicitly because the scene payload is built per scene: asking for "the"
     * lesson's copy would hand every voyage scene whichever route happened to be selected.
     */
    private function voyageDefFor(?string $id): ?array
    {
        $gc = $this->lesson->game_config ?? [];

        // The per-voyage store is the source of truth.
        if ($id && isset($gc['voyage_defs'][$id]['legs'])) {
            return $gc['voyage_defs'][$id];
        }

        // A lesson edited before the store existed keeps one copy — good only for its own voyage.
        $legacy = $gc['voyage_def'] ?? null;
        if (isset($legacy['legs'])) {
            $legacyId = $legacy['id'] ?? ($gc['voyage'] ?? null);
            if (! $id || ! $legacyId || $legacyId === $id) {
                return $legacy;
            }
        }

        return $id ? $this->catalogVoyage($id) : null;
    }

    /**
     * Save game_config, keeping the per-voyage store in step with the working copy.
     *
     * Every writer edits `voyage_def` — the copy for whichever voyage is selected — so this is the
     * one place that files it under its own id. Without the funnel, a lesson holding two voyages
     * would overwrite one route with the other's legs.
     */
    private function saveGameConfig(array $gc): void
    {
        $id = $gc['voyage_def']['id'] ?? $this->selectedVoyageId();
        if ($id && isset($gc['voyage_def']['legs'])) {
            $gc['voyage_defs'][$id] = $gc['voyage_def'];
        }

        $this->lesson->update(['game_config' => $gc]);
    }

    /** Look up one voyage entry in the shared catalog by id. */
    private function catalogVoyage(string $id): ?array
    {
        $catalog = json_decode(File::get(resource_path('js/timemap/voyages.json')), true);

        return collect($catalog['voyages'] ?? [])->firstWhere('id', $id);
    }

    /**
     * Ensure the lesson has its own editable copy of the voyage definition, cloned verbatim from
     * the catalog on first edit (a FULL copy — waypoints + legs + fleet + unknown — so wp-index
     * lookups against catalog ship geometry stay consistent while only dates are editable in
     * phase 1). Returns the full game_config array with voyage_def guaranteed present when possible.
     *
     * @return array<string,mixed>
     */
    private function ensureVoyageDef(): array
    {
        $gc = $this->lesson->game_config ?? [];
        $id = $this->selectedVoyageId();
        if (! $id) {
            return $gc;
        }

        // Already the working copy for this voyage — nothing to swap.
        if (($gc['voyage_def']['id'] ?? null) === $id && isset($gc['voyage_def']['legs'])) {
            return $gc;
        }

        // File the outgoing voyage before loading this one, so a teacher moving between the 1642
        // and 1644 scenes does not leave the first voyage's edits behind in a discarded copy.
        $outgoing = $gc['voyage_def']['id'] ?? null;
        if ($outgoing && isset($gc['voyage_def']['legs'])) {
            $gc['voyage_defs'][$outgoing] = $gc['voyage_def'];
        }

        $entry = $gc['voyage_defs'][$id]
            ?? (($gc['voyage_def']['legs'] ?? null) && (($gc['voyage_def']['id'] ?? $gc['voyage'] ?? null) === $id)
                ? $gc['voyage_def']                       // adopt the pre-store copy
                : $this->catalogVoyage($id));
        if (! $entry) {
            return $gc;
        }

        $entry['id'] = $id;                               // so the funnel knows where to file it
        $gc['voyage_def'] = $entry;
        $gc['voyage_defs'][$id] = $entry;
        $this->lesson->update(['game_config' => $gc]);
        $this->lesson->refresh();
        unset($this->voyageDef);   // bust the computed cache

        return $gc;
    }

    /**
     * Give every voyage scene its OWN leg. Legacy lessons could have two scenes pointing at the same
     * leg (the old "add leg" reused the last catalog leg), which made their destinations move together.
     * For each duplicate, append a fresh leg continuing from the shared leg's landfall and repoint it.
     * Idempotent: once every scene owns a distinct leg it does nothing (and never clones the catalog).
     */
    private function ensureUniqueVoyageLegs(): void
    {
        // The itinerary sails nothing — its `leg` is only a seed for the map's era and style, so it
        // is NOT a claim on leg 0. Counting it as one made it collide with the first real leg, and
        // the repair below dutifully pushed that leg's scene to the end of the voyage.
        $scenes = $this->lesson->scenes()->where('kind', 'voyage')->orderBy('order')->get()
            ->reject(fn ($s) => ! empty($s->config['overview']))
            ->values();
        if ($scenes->isEmpty()) {
            return;
        }

        // Cheap scan first — bail (no catalog clone) unless a leg index is genuinely shared WITHIN
        // one voyage. Tasman's 1642 and 1644 voyages both have a leg 0; that is no duplicate.
        $voyageOf = fn (Scene $s) => $s->config['voyage'] ?? ($this->lesson->game_config['voyage'] ?? null);
        $hasDupe = $scenes->groupBy($voyageOf)
            ->contains(fn ($run) => $run->map(fn (Scene $s) => (int) ($s->config['leg'] ?? 0))->duplicates()->isNotEmpty());
        if (! $hasDupe) {
            return;
        }

        $gc = $this->ensureVoyageDef();
        if (empty($gc['voyage_def']['waypoints']) || empty($gc['voyage_def']['legs'])) {
            return;
        }
        // Repair only the voyage whose route copy is loaded: another voyage's legs index another route.
        $loaded = $gc['voyage_def']['id'] ?? $this->selectedVoyageId();
        $scenes = $scenes->filter(fn (Scene $s) => $voyageOf($s) === $loaded)->values();
        $wps = array_values($gc['voyage_def']['waypoints']);
        $legs = array_values($gc['voyage_def']['legs']);

        $used = [];
        foreach ($scenes as $scene) {
            $leg = (int) ($scene->config['leg'] ?? 0);
            if (! isset($used[$leg]) && isset($legs[$leg])) {
                $used[$leg] = true;

                continue;
            }
            // Duplicate (or dangling) leg → append a new one continuing from this leg's landfall.
            $src = $legs[$leg] ?? end($legs);
            $startIdx = (int) ($src['wp'][1] ?? 0);
            $startWp = $wps[$startIdx] ?? [0.0, 20.0];
            $wps[] = [max(-179.0, min(179.0, (float) $startWp[0] + 12.0)), (float) $startWp[1]];
            $endIdx = count($wps) - 1;
            $depart = $src['arrive'] ?? '1500-01-01';
            $arrive = date('Y-m-d', strtotime($depart.' +14 days'));
            $legs[] = ['depart' => $depart, 'arrive' => $arrive, 'wp' => [$startIdx, $endIdx]];
            $newLeg = count($legs) - 1;
            $used[$newLeg] = true;

            $cfg = $scene->config ?? [];
            $cfg['leg'] = $newLeg;
            $scene->update(['config' => $cfg]);
        }

        $gc['voyage_def']['waypoints'] = $wps;
        $gc['voyage_def']['legs'] = $legs;
        $this->saveGameConfig($gc);
        $this->lesson->refresh();
        unset($this->voyageDef);
    }

    /** Default look of the sailed route line, merged over the lesson's saved overrides. */
    private const ROUTE_LINE_DEFAULTS = [
        'enabled' => true, 'color' => '#7c2d12', 'opacity' => 0.9, 'thickness' => 3.0, 'wobble' => 0.3, 'curve' => 'bezier',
    ];

    /**
     * The route-line style for this voyage lesson (one setting for every leg), defaults filled in.
     *
     * @return array<string,mixed>
     */
    #[Computed]
    public function routeLine(): array
    {
        return array_merge(self::ROUTE_LINE_DEFAULTS, $this->lesson->game_config['route_line'] ?? []);
    }

    /** Edit one route-line setting (lesson-wide). Coerces each field, then repaints the preview. */
    public function setRouteLine(string $key, $value): void
    {
        if (! array_key_exists($key, self::ROUTE_LINE_DEFAULTS)) {
            return;
        }
        $current = $this->routeLine();
        $coerced = match ($key) {
            'enabled' => filter_var($value, FILTER_VALIDATE_BOOLEAN),
            'color' => preg_match('/^#[0-9a-fA-F]{6}$/', (string) $value) ? (string) $value : $current['color'],
            'curve' => in_array($value, ['bezier', 'straight'], true) ? $value : 'bezier',
            'opacity' => max(0.0, min(1.0, (float) $value)),
            'thickness' => max(0.5, min(12.0, (float) $value)),
            'wobble' => max(0.0, min(1.0, (float) $value)),
            default => $value,
        };

        $gc = $this->lesson->game_config ?? [];
        $gc['route_line'] = array_merge($this->routeLine(), [$key => $coerced]);
        $this->saveGameConfig($gc);
        $this->lesson->refresh();
        unset($this->routeLine);

        if ($this->selectedSceneId) {
            $this->selectSceneInternal($this->selectedSceneId);   // re-fire scene:load → preview repaints
        }
    }

    // Lesson-wide voyage-map detail: modern city names and political borders are anachronisms on a
    // period map, so both are OFF unless the teacher turns them on (Bart 2026-10-26); period place
    // labels (drawn from the landfalls) stay on.
    private const VOYAGE_MAP_DEFAULTS = [
        'cities' => false, 'borders' => false, 'labels' => true,
        // Per-element style (applied live over the base atlas palette). Defaults match lesson-map.js.
        'label_color' => '#3a2c1a', 'label_size' => 1.0,
        'city_color' => '#3a2c1a', 'city_size' => 1.0,
        'border_color' => '#5b4a36', 'border_width' => 0.6, 'border_opacity' => 0.3,
        // Ship + camera (whole-voyage). ship_scale = on-screen size multiplier; ship_anchored = the
        // ship is pinned to the map (grows/shrinks with zoom) instead of a constant screen size.
        // ocean_zoom (0–100) = how far the sailing camera pulls back: 0 = tight on the ship + a small
        // island, 100 = a continental view (never the whole world). cam_dolly_arrival = extra zoom in
        // as the ship makes landfall. The camera moves play during the sail (Preview / student player).
        'ship_scale' => 1.0, 'ship_anchored' => false,
        // How far the traveller's idle animation swings, 0–100. The rocking was tuned for an ocean
        // and can read as too much on a classroom projector, so the amount is the teacher's call.
        'motion' => 100,
        // Where the date and place are written: 'bottom' is the design's single quiet line in the
        // corner, 'top' the older centred date pill with the place beneath it. ONE of them, never
        // both — showing the pair said the same thing twice on one map.
        'info_position' => 'bottom',
        'ocean_zoom' => 30, 'cam_dolly_arrival' => false,
        // Fog-of-war: when true, ALL land along the route is "undiscovered" (water-coloured) except a
        // known-world set; the ship's range unmasks land as it nears + draws the coastline on landfall.
        // Replaces the manual fog paint. (Render engine: increments 2-4 in voyage-fog-of-war-plan.)
        'fog_auto' => false,
    ];

    /** @return array<string,bool> */
    #[Computed]
    public function voyageMap(): array
    {
        return array_merge(self::VOYAGE_MAP_DEFAULTS, $this->lesson->game_config['voyage_map'] ?? []);
    }

    /** Set one voyage-map option: a visibility toggle (cities/borders/labels) or a style value. */
    public function setVoyageMap(string $key, $value): void
    {
        if (! array_key_exists($key, self::VOYAGE_MAP_DEFAULTS)) {
            return;
        }
        $coerced = match (true) {
            in_array($key, ['cities', 'borders', 'labels', 'ship_anchored', 'cam_dolly_arrival', 'fog_auto'], true) => filter_var($value, FILTER_VALIDATE_BOOLEAN),
            in_array($key, ['ocean_zoom', 'motion'], true) => max(0, min(100, (int) $value)),
            $key === 'info_position' => in_array($value, ['bottom', 'top'], true) ? $value : 'bottom',
            str_ends_with($key, '_color') => preg_match('/^#[0-9a-fA-F]{6}$/', (string) $value) ? (string) $value : self::VOYAGE_MAP_DEFAULTS[$key],
            $key === 'border_opacity' => max(0.0, min(1.0, (float) $value)),
            in_array($key, ['label_size', 'city_size'], true) => max(0.3, min(3.0, (float) $value)),
            $key === 'border_width' => max(0.0, min(8.0, (float) $value)),
            $key === 'ship_scale' => max(0.4, min(2.5, (float) $value)),
            default => $value,
        };

        $gc = $this->lesson->game_config ?? [];
        $gc['voyage_map'] = array_merge($this->voyageMap(), [$key => $coerced]);
        $this->saveGameConfig($gc);
        $this->lesson->refresh();
        unset($this->voyageMap);

        if ($this->selectedSceneId) {
            $this->selectSceneInternal($this->selectedSceneId);   // re-fire scene:load → preview repaints
        }
    }

    // Teacher-painted "undiscovered" fog regions (lesson-wide) — polygon rings [[lng,lat],…] the
    // teacher brushes onto the voyage map. Merged with the catalog fog at render.
    private const VOYAGE_FOG_MAX = 60;

    /** @return array<int,array<int,array{0:float,1:float}>> */
    #[Computed]
    public function voyageFog(): array
    {
        return array_values((array) ($this->lesson->game_config['voyage_fog'] ?? []));
    }

    /**
     * Append one painted region (a ring of [lng,lat] pairs). Sanitised: numeric coords only, in
     * range, capped in length; ignored if degenerate.
     *
     * @param  array<int,mixed>  $ring
     */
    public function addFogRegion(array $ring): void
    {
        $clean = [];
        foreach ($ring as $pt) {
            if (! is_array($pt) || count($pt) < 2) {
                continue;
            }
            $lng = (float) $pt[0];
            $lat = (float) $pt[1];
            if ($lng < -180 || $lng > 180 || $lat < -90 || $lat > 90) {
                continue;
            }
            $clean[] = [round($lng, 3), round($lat, 3)];
            if (count($clean) >= 400) {
                break;
            }
        }
        if (count($clean) < 4) {
            return;   // not a usable polygon
        }

        $fog = $this->voyageFog();
        if (count($fog) >= self::VOYAGE_FOG_MAX) {
            return;
        }
        $fog[] = $clean;

        $gc = $this->lesson->game_config ?? [];
        $gc['voyage_fog'] = array_values($fog);
        $this->saveGameConfig($gc);
        $this->lesson->refresh();
        unset($this->voyageFog);
    }

    /**
     * Replace the whole painted-fog set. The erase BRUSH recomputes the surviving rings client-side
     * (turf.difference of the brush footprint) and sends them here. Sanitised like addFogRegion.
     *
     * @param  array<int,mixed>  $rings
     */
    public function setVoyageFog(array $rings): void
    {
        $clean = [];
        foreach ($rings as $ring) {
            if (! is_array($ring)) {
                continue;
            }
            $pts = [];
            foreach ($ring as $pt) {
                if (! is_array($pt) || count($pt) < 2) {
                    continue;
                }
                $lng = (float) $pt[0];
                $lat = (float) $pt[1];
                if ($lng < -180 || $lng > 180 || $lat < -90 || $lat > 90) {
                    continue;
                }
                $pts[] = [round($lng, 3), round($lat, 3)];
                if (count($pts) >= 400) {
                    break;
                }
            }
            if (count($pts) >= 4) {
                $clean[] = $pts;
            }
            if (count($clean) >= self::VOYAGE_FOG_MAX) {
                break;
            }
        }

        $gc = $this->lesson->game_config ?? [];
        if (empty($clean)) {
            unset($gc['voyage_fog']);
        } else {
            $gc['voyage_fog'] = array_values($clean);
        }
        $this->saveGameConfig($gc);
        $this->lesson->refresh();
        unset($this->voyageFog);
    }

    /** Remove one painted region by index (legacy click-eraser path). Live, no re-mount. */
    public function removeFogRegion(int $index): void
    {
        $fog = $this->voyageFog();
        if ($index < 0 || $index >= count($fog)) {
            return;
        }
        array_splice($fog, $index, 1);

        $gc = $this->lesson->game_config ?? [];
        if (empty($fog)) {
            unset($gc['voyage_fog']);
        } else {
            $gc['voyage_fog'] = array_values($fog);
        }
        $this->saveGameConfig($gc);
        $this->lesson->refresh();
        unset($this->voyageFog);
    }

    /** Undo the last painted region (CMD-Z / Undo button). Re-fires scene:load so the preview follows. */
    /**
     * How many route edits Cmd-Z can walk back. Deep enough to rescue a run of accidental drags,
     * shallow enough that the history never bloats game_config.
     */
    private const VOYAGE_UNDO_DEPTH = 25;

    /**
     * Snapshot the route before changing it, so an accidental drag can be taken back.
     *
     * Fog painting had undo; dragging a waypoint or bending the sailing line did not, so a slip of
     * the mouse silently rewrote the route with no way back. Every mutator calls this FIRST.
     * History lives in game_config so it survives the Livewire round trip a drag ends with.
     */
    private function pushVoyageUndo(): void
    {
        $gc = $this->lesson->game_config ?? [];
        $def = $gc['voyage_def'] ?? null;

        // A lesson starts with NO edited voyage_def — it rides on the catalogue route until the
        // first drag materialises one. Record that absence as null rather than skipping the push,
        // or the very first edit (exactly the one a teacher fat-fingers) would be the one thing
        // undo could not reach.
        $stack = array_values($gc['voyage_undo'] ?? []);
        $stack[] = is_array($def) ? $def : null;
        if (count($stack) > self::VOYAGE_UNDO_DEPTH) {
            $stack = array_slice($stack, -self::VOYAGE_UNDO_DEPTH);
        }

        $gc['voyage_undo'] = $stack;
        $this->saveGameConfig($gc);
        $this->lesson->refresh();
    }

    /** True when there is a route edit to take back — drives the Undo button's disabled state. */
    #[Computed]
    public function canUndoVoyage(): bool
    {
        return ! empty(($this->lesson->game_config ?? [])['voyage_undo'] ?? []);
    }

    /** Cmd-Z for the route: restore the geometry as it was before the last edit. */
    public function undoVoyage(): void
    {
        $gc = $this->lesson->game_config ?? [];
        $stack = array_values($gc['voyage_undo'] ?? []);
        if (empty($stack)) {
            return;
        }

        $previous = array_pop($stack);
        if (is_array($previous)) {
            $gc['voyage_def'] = $previous;
        } else {
            unset($gc['voyage_def']);   // back to before any edit: ride the catalogue route again
        }
        if (empty($stack)) {
            unset($gc['voyage_undo']);
        } else {
            $gc['voyage_undo'] = $stack;
        }

        $this->saveGameConfig($gc);
        $this->lesson->refresh();
        unset($this->canUndoVoyage);

        if ($this->selectedSceneId) {
            $this->selectSceneInternal($this->selectedSceneId);   // re-fire scene:load → map follows
        }
        $this->dispatch('toast', type: 'info', message: __('Route change undone.'));
    }

    public function undoFog(): void
    {
        $fog = $this->voyageFog();
        if (empty($fog)) {
            return;
        }
        array_pop($fog);

        $gc = $this->lesson->game_config ?? [];
        if (empty($fog)) {
            unset($gc['voyage_fog']);
        } else {
            $gc['voyage_fog'] = array_values($fog);
        }
        $this->saveGameConfig($gc);
        $this->lesson->refresh();
        unset($this->voyageFog);

        if ($this->selectedSceneId) {
            $this->selectSceneInternal($this->selectedSceneId);   // re-fire scene:load → preview drops that region
        }
    }

    /** Clear all teacher-painted fog regions (back to just the catalog fog). */
    public function clearFog(): void
    {
        $gc = $this->lesson->game_config ?? [];
        unset($gc['voyage_fog']);
        $this->saveGameConfig($gc);
        $this->lesson->refresh();
        unset($this->voyageFog);

        if ($this->selectedSceneId) {
            $this->selectSceneInternal($this->selectedSceneId);   // re-fire scene:load → preview clears painted fog
        }
    }

    /**
     * Landfall labels for the voyage map: every voyage scene's location, tagged with its leg index
     * (the JS resolves the leg to its arrival waypoint coordinate).
     *
     * @return array<int,array{text:string,leg:int}>
     */
    public function voyageLegLabels(): array
    {
        return $this->lesson->scenes()->where('kind', 'voyage')->whereNotNull('location')->ordered()->get()
            ->map(fn ($s) => [
                'text' => (string) $s->location,
                'leg' => (int) ($s->config['leg'] ?? 0),
                // The overview scene names the port the voyage LEAVES from; every other scene names
                // the landfall its leg arrives at. Both sit on leg 0 to begin with, so without this
                // the start city's name was drawn on the first landfall instead of on itself.
                'at' => ($s->config['overview'] ?? false) ? 'depart' : 'arrive',
            ])
            ->all();
    }

    /**
     * The itinerary: every place the voyage calls at, in sailing order.
     *
     * Stop 1 is where it leaves from (the overview scene names it — that scene stops nowhere, so its
     * own location is the departure port); stop 2 onwards is each leg's landfall. Names come from the
     * leg's own title where the teacher set one, otherwise from the scene that plays that leg, which
     * is what the map labels already use — one name per place, not two that can disagree.
     *
     * @return array<int,array{n:int,leg:int|null,title:string,scene_id:int|null}>
     */
    public function voyageStops(): array
    {
        $def = $this->voyageDef();
        $legs = $def['legs'] ?? [];
        if (! $legs) {
            return [];
        }

        $scenes = $this->lesson->scenes()->where('kind', 'voyage')->ordered()->get();
        $overview = $scenes->first(fn ($s) => (bool) ($s->config['overview'] ?? false));
        $sceneForLeg = $scenes->reject(fn ($s) => (bool) ($s->config['overview'] ?? false))
            ->keyBy(fn ($s) => (int) ($s->config['leg'] ?? 0));

        $nameOfLeg = function (int $i) use ($legs, $sceneForLeg): string {
            $scene = $sceneForLeg[$i] ?? null;

            return trim((string) ($legs[$i]['title'] ?? '')) ?: (string) ($scene->location ?? '');
        };

        // Only the scenes ON the route are listed, numbered from the first landfall: stop 1 is the
        // first place the voyage arrives at, not the port it left from. The overview is not a place
        // the voyage calls at — it is the screen that shows them all — so it has no row of its own,
        // and the departure port carries no number of its own either (it is where stop 1 sails from).
        $stops = [];
        foreach ($legs as $i => $leg) {
            $scene = $sceneForLeg[$i] ?? null;
            $stops[] = [
                'n' => $i + 1,
                'leg' => $i,
                'title' => $nameOfLeg($i),
                'scene_id' => $scene?->id,
            ];
        }

        return $stops;
    }

    /**
     * How many of this voyage's stops the tour pack could fill: a leg scene whose date, gallery title
     * story or name is still empty. 0 hides the "Fill in the stops" button.
     */
    public function fillableStops(): int
    {
        $voyageId = $this->selectedVoyageId();
        $legs = (array) ($this->voyageDef()['legs'] ?? []);
        $copy = $voyageId ? app(VoyageLessonBuilder::class)->stopCopy($voyageId, $legs, $this->lesson->language) : [];
        if (! $copy) {
            return 0;
        }
        $open = $this->stopFieldOpen($voyageId, $legs);

        return $this->voyageLegScenes($voyageId)->filter(function (Scene $scene) use ($copy, $open): bool {
            $leg = (int) ($scene->config['leg'] ?? 0);
            $stop = $copy[$leg] ?? [];
            $gallery = (array) ($scene->config['gallery'] ?? []);
            foreach (['title', 'date_label', 'story'] as $field) {
                if (($stop[$field] ?? '') !== '' && $stop[$field] !== ($gallery[$field] ?? null) && $open($leg, $field, $gallery[$field] ?? '')) {
                    return true;
                }
            }

            return (($stop['place'] ?? '') !== '' && $stop['place'] !== $scene->location && $open($leg, 'place', $scene->location, true))
                || (($stop['story'] ?? '') !== '' && $stop['story'] !== $scene->script_segment && $open($leg, 'story', $scene->script_segment));
        })->count();
    }

    /**
     * Whether a stop's field may take the pack's copy: it is empty, or it still holds a pack's copy in another
     * language, which the editor put there and no teacher wrote (Bart 2026-11-21: "Venetië is in dutch, while the
     * lesson is in english"). A name only counts as empty when asked for; a name in the wrong language always may go.
     *
     * @return \Closure(int, string, ?string, bool=): bool
     */
    private function stopFieldOpen(string $voyageId, array $legs, bool $emptyNames = true): \Closure
    {
        $foreign = app(VoyageLessonBuilder::class)->foreignStopCopy($voyageId, $legs, $this->lesson->language);

        return function (int $leg, string $field, ?string $value, bool $isName = false) use ($foreign, $emptyNames): bool {
            $value = trim((string) $value);
            if ($value === '') {
                return ! $isName || $emptyNames;
            }

            return in_array($value, $foreign[$leg][$field] ?? [], true);
        };
    }

    /**
     * Fill this voyage's EMPTY stops from its tour pack (Bart 2026-11-20: "Can we auto populate the stops of
     * Marco Polo?"): each leg's date, gallery title and short story, the story also as its script. The stop's name is left alone unless
     * asked for. Never overwrites anything a teacher typed.
     */
    public function fillVoyageStops(bool $withNames = false): void
    {
        $voyageId = $this->selectedVoyageId();
        $legs = (array) ($this->voyageDef()['legs'] ?? []);
        $copy = $voyageId ? app(VoyageLessonBuilder::class)->stopCopy($voyageId, $legs, $this->lesson->language) : [];
        if (! $copy) {
            return;
        }
        $open = $this->stopFieldOpen($voyageId, $legs, $withNames);
        $filled = 0;
        $gc = $this->ensureVoyageDef();
        $namesChanged = false;
        foreach ($this->voyageLegScenes($voyageId) as $scene) {
            $leg = (int) ($scene->config['leg'] ?? 0);
            $stop = $copy[$leg] ?? [];
            $config = $scene->config;
            $gallery = (array) ($config['gallery'] ?? []);
            $changed = false;
            foreach (['title', 'date_label', 'story'] as $field) {
                if (($stop[$field] ?? '') !== '' && $open($leg, $field, $gallery[$field] ?? '')) {
                    $gallery[$field] = $stop[$field];
                    $changed = true;
                }
            }
            $updates = [];
            if ($changed) {
                $config['gallery'] = $gallery;
                $updates['config'] = $config;
            }
            // The story is also the stop's script (Bart 2026-11-20: "add the text to the story in the writing of the
            // script"), so the narration says it. Only into an empty script (or one still in another language's copy).
            if (($stop['story'] ?? '') !== '' && $open($leg, 'story', $scene->script_segment)) {
                $updates['script_segment'] = $stop['story'];
            }
            $title = $gc['voyage_def']['legs'][$leg]['title'] ?? null;
            if (($stop['place'] ?? '') !== '' && isset($gc['voyage_def']['legs'][$leg])
                && $open($leg, 'place', $scene->location, true) && $open($leg, 'place', $title)) {
                $gc['voyage_def']['legs'][$leg]['title'] = $stop['place'];
                $updates['location'] = $stop['place'];
                $namesChanged = true;
            }
            if ($updates) {
                $scene->update($updates);
                $filled++;
            }
        }
        if ($namesChanged) {
            $this->saveGameConfig($gc);
        }
        $this->lesson->refresh();
        unset($this->voyageDef);
        if ($this->selectedSceneId) {
            $this->selectSceneInternal((int) $this->selectedSceneId);
        }
        $this->dispatch('toast', type: 'success', message: trans_choice('{0} Every stop was already filled in.|{1} Filled in 1 stop.|[2,*] Filled in :count stops.', $filled, ['count' => $filled]));
    }

    /** This voyage's leg scenes (not its overview). */
    private function voyageLegScenes(string $voyageId): \Illuminate\Support\Collection
    {
        return $this->lesson->scenes()->where('kind', 'voyage')->ordered()->get()
            ->reject(fn (Scene $s) => (bool) ($s->config['overview'] ?? false))
            ->filter(fn (Scene $s) => ($s->config['voyage'] ?? $voyageId) === $voyageId)
            ->values();
    }

    /** Does the last leg end where the first one began (within ~100 km)? */
    private function voyageReturnsHome(array $def): bool
    {
        $legs = array_values($def['legs'] ?? []);
        $points = $def['waypoints'] ?? [];
        if (count($legs) < 2) {
            return false;
        }
        $start = $points[$legs[0]['wp'][0]] ?? null;
        $end = $points[$legs[count($legs) - 1]['wp'][1]] ?? null;
        if (! is_array($start) || ! is_array($end)) {
            return false;
        }

        return abs((float) $start[0] - (float) $end[0]) < 1.0 && abs((float) $start[1] - (float) $end[1]) < 1.0;
    }

    /**
     * The name of the port a voyage leaves from, when nothing has named it yet.
     *
     * Most historical voyages are round trips, so the place the route ends at IS the place it began
     * — Tasman left Batavia and came home to Batavia. Reading the name back off the returning leg
     * beats making the teacher type a name the lesson already knows. A one-way voyage returns ''
     * and the row shows its placeholder instead of a wrong guess.
     *
     * @param  callable(int):string  $nameOfLeg
     */
    private function homePortName(array $def, callable $nameOfLeg): string
    {
        $legs = array_values($def['legs'] ?? []);

        return $this->voyageReturnsHome($def) ? $nameOfLeg(count($legs) - 1) : '';
    }

    /**
     * Re-sail the voyage in a new order of calls: `$order` is the leg indices as they should now run.
     *
     * A leg owns the waypoints from just after its departure up to and including its landfall — its
     * bends belong to that crossing — so reordering moves those BLOCKS and re-chains them onto the
     * origin. Each leg keeps its own bends, dates and title; what changes is where it sails from,
     * which is the whole point of reordering an itinerary. The scenes that play the legs are
     * renumbered and re-ordered to match, so the rail and the itinerary can never disagree.
     */
    /**
     * Add the itinerary scene — the whole trip on one screen, before anyone sets off.
     *
     * It carries no geometry of its own (the renderer derives the route and every stop from
     * voyage_def), so all it needs is the flag and a leg to seed the map's era and style from.
     */
    private function addVoyageOverviewScene(): void
    {
        $this->addSceneOpen = false;
        $scene = Scene::create([
            'lesson_id' => $this->lesson->id,
            'kind' => 'voyage',
            'status' => 'ready',
            'order' => ((int) $this->lesson->scenes()->max('order')) + 1,
            'title' => __('The whole voyage'),
            'config' => [
                'voyage' => $this->lesson->game_config['voyage'] ?? ($this->voyageDef()['id'] ?? null),
                'overview' => true,
                'leg' => 0,
                'view' => 'flat',
                'intro' => false,
            ],
        ]);
        $this->placeSceneAfterSelected($scene, $this->takeInsertionPoint());
        $this->lesson->refresh();
        $this->dispatch('scenesUpdated');
        $this->selectSceneInternal($scene->id);
    }

    /**
     * The itinerary scene's own animation: the route drawing itself, and its stops numbering as it
     * goes. Lives on the scene (Animate tab) because it is that scene's motion, not a map setting.
     */
    public function setOverviewAnim(string $key, $value): void
    {
        if (! $this->selectedScene || ($this->selectedScene['kind'] ?? null) !== 'voyage') {
            return;
        }
        $anim = ($this->selectedScene['config']['overview_anim'] ?? []) + ['route' => 'sail', 'stops' => true];
        $anim[$key] = match ($key) {
            'route' => in_array($value, ['draw', 'sail', 'none'], true) ? $value : 'sail',
            // Sailing the whole voyage takes a while; drawing a line does not (Bart 2026-11-21).
            'duration' => max(0.5, min($anim['route'] === 'sail' ? 90.0 : 10.0, (float) $value)),
            'stops' => filter_var($value, FILTER_VALIDATE_BOOLEAN),
            default => null,
        };
        if ($anim[$key] === null) {
            return;
        }
        // The preset: picking "Sail the whole voyage" gives it room to sail (two seconds a leg), and going back to a
        // plain draw brings the time back inside what a draw allows.
        if ($key === 'route') {
            $legs = count($this->voyageDef()['legs'] ?? []);
            $anim['duration'] = $value === 'sail'
                ? (float) max(10, min(90, 2 * max(1, $legs)))
                : min(10.0, (float) ($anim['duration'] ?? 3.0));
        }
        // The journey's clip on the timeline and this field are one length: a time typed here resizes the clip.
        $clip = $this->selectedScene['config']['timeline']['sail'] ?? null;
        if ($anim['route'] === 'sail' && isset($anim['duration']) && is_array($clip) && is_numeric($clip['start'] ?? null)) {
            $this->selectedScene['config']['timeline']['sail']['end'] = round((float) $clip['start'] + (float) $anim['duration'], 2);
        }
        $this->selectedScene['config']['overview_anim'] = $anim;
        $this->saveSelected();
    }

    /**
     * Timeline tab: the scene's keyframed animation.
     *
     * Written into the scene config SNAPSHOT and saved through saveSelected(), like every other
     * config edit — writing straight to the model is overwritten by the next save, which rebuilds
     * config from that snapshot.
     *
     * The payload comes from the browser, so it is rebuilt here field by field rather than
     * trusted: a track names an object and one of its properties, and carries keyframes of
     * {time, value, easing}. Anything else is dropped.
     *
     * @param  array{duration?: mixed, tracks?: mixed}  $timeline
     */
    public function setTimeline(array $timeline): void
    {
        if (! $this->selectedScene || ! $this->selectedSceneId) {
            return;
        }
        $before = $this->timelineAtStart();
        $stored = $this->storedTimeline($timeline);

        // A stage25d layer's keys live on the layer, not in the timeline (resources/js/anim/stage25d-keys.js).
        if (is_array($timeline['stage25dKeys'] ?? null)) {
            $this->saveStage25dKeys($timeline['stage25dKeys'], $stored['duration'], (int) ($timeline['sceneId'] ?? 0));
        }

        $this->selectedScene['config']['timeline'] = $stored;
        // The itinerary's journey clip, resized on the timeline, is the time its Animate tab shows (setOverviewAnim).
        if (isset($stored['sail']) && ! empty($this->selectedScene['config']['overview'])
            && ($this->selectedScene['config']['overview_anim']['route'] ?? 'sail') === 'sail') {
            $this->selectedScene['config']['overview_anim'] = ($this->selectedScene['config']['overview_anim'] ?? [])
                + ['route' => 'sail', 'stops' => true];
            $this->selectedScene['config']['overview_anim']['duration'] = max(0.5, min(90.0, $stored['sail']['end'] - $stored['sail']['start']));
        }
        $this->saveSelected();
        // Only a stage layer's keys changed (a bone posed, a figure moved at the playhead): the stage and the panel show
        // them already, like a plain move on the stage (isQuietCall). A render here made the next Cmd-Z wait behind it.
        if ($stored == $before) {
            $this->skipQuietRender();
            $this->renderedFingerprint = $this->lessonFingerprint();
        }
    }

    /** The selected scene's timeline as this request found it, before any setTimeline in it changed it. */
    private function timelineAtStart(): ?array
    {
        if (! $this->timelineAtStartRead) {
            $this->timelineAtStartRead = true;
            $this->timelineAtStart = $this->selectedScene['config']['timeline'] ?? null;
        }

        return $this->timelineAtStart;
    }

    private bool $timelineAtStartRead = false;

    private ?array $timelineAtStart = null;

    /**
     * A timeline from the browser as it is stored, rebuilt field by field.
     *
     * @param  array<string, mixed>  $timeline
     * @return array{duration: float, durationSet?: true, targets: list<string>, tracks: list<array<string, mixed>>, sail?: array{start: float, end: float}}
     */
    private function storedTimeline(array $timeline): array
    {
        $duration = max(0.0, min(3600.0, (float) ($timeline['duration'] ?? 0)));

        // The objects on this scene. A camera EXISTS whether or not anything is keyed on it, so it
        // cannot be inferred from the tracks — inferring it is what left scenes holding an empty
        // track for a property that no longer exists.
        $targets = [];
        foreach ((array) ($timeline['targets'] ?? []) as $target) {
            if (is_string($target) && in_array(strtok($target, ':'), ['camera'], true)) {
                $targets[] = $target;
            }
        }

        $tracks = [];

        foreach ((array) ($timeline['tracks'] ?? []) as $track) {
            if (! is_array($track)) {
                continue;
            }

            $target = (string) ($track['target'] ?? '');
            $property = (string) ($track['property'] ?? '');
            // The vocabulary is shared with resources/js/anim/properties.js, which plays it back.
            $allowed = match (strtok($target, ':')) {
                'camera' => ['lng', 'lat', 'zoom', 'heading', 'tilt'],
                // Every row the timeline offers a text (properties.js): X and Y alone dropped its look.
                'text' => ['x', 'y', 'w', 'scale', 'rotation', 'blur', 'opacity', 'color', 'colorOpacity', 'reveal', 'revealWords'],
                // A background picture, or a split panel's: its crop and opacity (background-crop.js).
                'bg' => ['x', 'y', 'zoom', 'opacity'],
                'rect' => ['opacity'],
                'art' => ['x', 'y', 'width', 'height', 'scale', 'rotation', 'blur', 'opacity', 'tint', 'tint_opacity'],
                // A vector arrow: its start (x, y) and its end, bend, width and head (SceneArrow::KEYS).
                'arw' => ['x', 'y', ...SceneArrow::KEYS],
                'bal' => SpeechBalloons::TIMELINE_PROPERTIES,
                // The map block's territory (map/territory-look.js) and each focus city on it (map-annotations.js).
                'terr' => ['fill', 'border', 'draw', 'year'],
                'city' => ['opacity', 'ring'],
                default => [],
            };

            if (! in_array($property, $allowed, true)) {
                continue;
            }

            // A colour (a tint, a text colour) is '#rrggbb' or ''; every other property is a number.
            $value = in_array($property, ['tint', 'color'], true)
                ? fn ($v): string => is_string($v) && preg_match('/^#[0-9a-f]{6}$/i', $v) ? strtolower($v) : ''
                : fn ($v): float => is_numeric($v) ? (float) $v : 0.0;

            $keyframes = [];
            foreach ((array) ($track['keyframes'] ?? []) as $key) {
                if (! is_array($key) || ! isset($key['time']) || ! is_numeric($key['time'])) {
                    continue;
                }
                $keyframe = [
                    'time' => max(0.0, min($duration ?: 3600.0, (float) $key['time'])),
                    'value' => $value($key['value'] ?? null),
                ];
                // Only an easing someone CHOSE is stored. Writing a default onto every key made
                // every segment "chosen", which switched off the positional ease-in / linear /
                // ease-out that keyframes.js gives a key with none.
                if (is_string($key['easing'] ?? null) && $key['easing'] !== '') {
                    $keyframe['easing'] = $key['easing'];
                }
                $keyframes[] = $keyframe;
            }

            if ($keyframes === []) {
                continue;
            }

            usort($keyframes, fn (array $a, array $b): int => $a['time'] <=> $b['time']);
            $stored = ['target' => $target, 'property' => $property, 'keyframes' => $keyframes];
            // The value before the property was keyed: what Reset returns to.
            if (array_key_exists('base', $track) && $track['base'] !== null) {
                $stored['base'] = $value($track['base']);
            }
            $tracks[] = $stored;
        }

        $stored = ['duration' => $duration, 'targets' => array_values(array_unique($targets)), 'tracks' => $tracks];
        // The teacher typed a Length; without it a scene with narration is as long as its clip (timeline-panel.js followNarration).
        if (($timeline['durationSet'] ?? false) === true) {
            $stored['durationSet'] = true;
        }

        // A voyage leg's crossing as a clip (resources/js/anim/sail-clip.js): when the ship sets off, when it lands.
        $sail = $timeline['sail'] ?? null;
        if (is_array($sail) && is_numeric($sail['start'] ?? null) && is_numeric($sail['end'] ?? null)) {
            $start = max(0.0, min(3600.0, round((float) $sail['start'], 2)));
            $end = max(0.0, min(3600.0, round((float) $sail['end'], 2)));
            if ($end - $start >= 0.5) {
                $stored['sail'] = ['start' => $start, 'end' => $end];
            }
        }

        // The stage's size in px when its keys were set: a picture pinned to the map moves over the map, so in another
        // stage its keyed x/y is scaled about the centre by this (ArtworkOverlay.setKeyBox).
        $box = $timeline['box'] ?? null;
        if (is_array($box) && is_numeric($box['w'] ?? null) && is_numeric($box['h'] ?? null) && (float) $box['w'] >= 50 && (float) $box['h'] >= 50) {
            $stored['box'] = ['w' => round(min(20000.0, (float) $box['w']), 1), 'h' => round(min(10000.0, (float) $box['h']), 1)];
        }

        // When the narration starts on the scene's clock (timeline-panel.js startNarrationDrag); 0 is not stored.
        $narrationStart = $timeline['narrationStart'] ?? null;
        if (is_numeric($narrationStart) && (float) $narrationStart > 0) {
            $stored['narrationStart'] = min(3600.0, round((float) $narrationStart, 2));
        }

        return $stored;
    }

    /**
     * Give a leg that has no scene one, so the class can actually see that stop.
     *
     * A route can end up with more legs than scenes — an added crossing, a deleted scene — and the
     * itinerary is where that finally shows: a stop nobody can watch. The new scene is built like
     * every other leg scene (see addScene's voyage branch) and lands in sailing order.
     */
    public function addVoyageSceneForLeg(int $leg): void
    {
        $def = $this->voyageDef();
        $legs = $def['legs'] ?? [];
        if (! isset($legs[$leg])) {
            return;
        }
        $voyageScenes = $this->lesson->scenes()->where('kind', 'voyage')->ordered()->get();
        // Never a second scene for the same leg: two scenes on one leg is the bug this repairs.
        if ($voyageScenes->contains(fn ($s) => ! ($s->config['overview'] ?? false) && (int) ($s->config['leg'] ?? 0) === $leg)) {
            return;
        }

        $scene = Scene::create([
            'lesson_id' => $this->lesson->id,
            'kind' => 'voyage',
            'status' => 'ready',
            // Lesson-wide max, not the voyage scenes' — scene order is unique across the lesson, and
            // a quiz sitting after the last leg already owns that number.
            'order' => ($this->lesson->scenes()->max('order') ?? 0) + 1,
            'location' => trim((string) ($legs[$leg]['title'] ?? '')) ?: null,
            'config' => [
                'voyage' => $this->lesson->game_config['voyage'] ?? ($def['id'] ?? null),
                'leg' => $leg,
                'view' => 'flat',
                'intro' => false,
                'stop_images' => [],
                'gallery' => ['title' => '', 'date_label' => '', 'story' => '', 'images' => []],
            ],
        ]);

        $this->lesson->refresh();
        $this->dispatch('scenesUpdated');
        $this->selectSceneInternal($scene->id);
    }

    #[On('reorderVoyageStops')]
    public function reorderVoyageStops(array $order): void
    {
        $gc = $this->ensureVoyageDef();
        $def = $gc['voyage_def'] ?? $this->voyageDef();
        $legs = array_values($def['legs'] ?? []);
        $points = array_values($def['waypoints'] ?? []);
        $order = array_values(array_unique(array_map('intval', $order)));
        // Ignore anything that isn't a clean permutation — a half-applied route is worse than none.
        if (count($order) !== count($legs) || array_diff($order, array_keys($legs))) {
            return;
        }

        $this->applyLegOrder($order);
    }

    /**
     * Delete a stop: the crossing that ends there stops being part of the voyage.
     *
     * A stop only exists because a leg arrives at it, so removing the stop means removing that leg
     * and sailing straight on to the next one — which is exactly a re-chain over the legs that are
     * left. Its scene goes with it: a scene that points at a leg which no longer exists would show
     * an empty map. The last leg cannot go, or there would be no voyage.
     */
    public function deleteVoyageStop(int $leg): void
    {
        $def = $this->voyageDef();
        $legs = array_values($def['legs'] ?? []);
        if (count($legs) < 2 || ! array_key_exists($leg, $legs)) {
            return;
        }

        $this->lesson->scenes()
            ->where('kind', 'voyage')
            ->get()
            ->filter(fn ($s) => ! ($s->config['overview'] ?? false) && (int) ($s->config['leg'] ?? 0) === $leg)
            ->each(fn ($s) => $s->delete());

        $this->applyLegOrder(array_values(array_diff(array_keys($legs), [$leg])));
    }

    /**
     * Re-chain the route over `$order` — the legs to keep, in the order they are sailed.
     *
     * Shared by reordering (a permutation) and deleting (a subset). Each leg keeps its own bends and
     * dates; only where it starts and ends is recomputed, so dragging a crossing around the itinerary
     * never straightens the course the teacher drew.
     *
     * @param  int[]  $order  leg indices into the CURRENT def
     */
    private function applyLegOrder(array $order): void
    {
        $gc = $this->ensureVoyageDef();
        $def = $gc['voyage_def'] ?? $this->voyageDef();
        $legs = array_values($def['legs'] ?? []);
        $points = array_values($def['waypoints'] ?? []);
        if (! $order || array_diff($order, array_keys($legs))) {
            return;
        }

        $origin = $points[$legs[0]['wp'][0]] ?? null;
        if ($origin === null) {
            return;
        }

        $rebuiltPoints = [$origin];
        $rebuiltLegs = [];
        foreach ($order as $legIndex) {
            $leg = $legs[$legIndex];
            [$from, $to] = [(int) $leg['wp'][0], (int) $leg['wp'][1]];
            $block = array_slice($points, $from + 1, max(0, $to - $from));   // this leg's bends + its landfall
            if (! $block) {
                return;                                                      // malformed leg — leave the route alone
            }
            $start = count($rebuiltPoints) - 1;
            $rebuiltPoints = array_merge($rebuiltPoints, $block);
            $rebuiltLegs[] = array_merge($leg, ['wp' => [$start, count($rebuiltPoints) - 1]]);
        }

        $this->pushVoyageUndo();          // a reorder is a route edit like any other — take it back with Undo
        $gc = $this->lesson->game_config ?? [];
        $def['waypoints'] = $rebuiltPoints;
        $def['legs'] = $rebuiltLegs;
        $gc['voyage_def'] = $def;
        $this->saveGameConfig($gc);
        $this->lesson->refresh();
        unset($this->voyageDef);

        // Renumber the scenes onto their leg's new index, then lay them out in sailing order behind
        // the overview scene. Done in one pass so no scene is ever left pointing at a stale leg.
        $newIndexOf = array_flip($order);
        $scenes = $this->lesson->scenes()->where('kind', 'voyage')->ordered()->get();
        $legScenes = [];
        foreach ($scenes as $scene) {
            if ((bool) ($scene->config['overview'] ?? false)) {
                continue;
            }
            $old = (int) ($scene->config['leg'] ?? 0);
            if (! array_key_exists($old, $newIndexOf)) {
                continue;
            }
            $config = $scene->config;
            $config['leg'] = $newIndexOf[$old];
            $scene->update(['config' => $config]);
            $legScenes[$newIndexOf[$old]] = $scene;
        }
        ksort($legScenes);
        $order0 = $scenes->min('order');
        $next = $order0 + ($scenes->contains(fn ($s) => (bool) ($s->config['overview'] ?? false)) ? 1 : 0);
        // Park them past every existing order first: scene order is unique per lesson, so assigning
        // the final numbers in place collides with whichever scene still holds the one we want.
        $parking = ($this->lesson->scenes()->max('order') ?? 0) + 1;
        foreach ($legScenes as $scene) {
            $scene->update(['order' => $parking++]);
        }
        foreach ($legScenes as $scene) {
            $scene->update(['order' => $next++]);
        }

        $this->dispatch('scenesUpdated');
        if ($this->selectedSceneId) {
            $this->selectSceneInternal($this->selectedSceneId);   // re-fire scene:load → the live map re-chains
        }
    }

    /**
     * The voyage's map projection (flat 2D vs 3D globe). GLOBAL to the whole voyage — every waypoint
     * shares it, like all the other voyage map settings — so it lives in game_config, not scene.config.
     */
    public function voyageView(): string
    {
        // Only the Globe switch counts (game_config.voyage_globe, 2026-11-30). The older 'voyage_view' and
        // per-scene 'view' values date from before the chart went flat and are often 'globe' on lessons
        // nobody meant to turn round, so they are not read; the player reads the same key.
        return ($this->lesson->game_config['voyage_globe'] ?? false) === true ? 'globe' : 'flat';
    }

    /** The Globe switch: flat chart or globe for the whole voyage (game_config.voyage_globe). */
    public function setVoyageGlobe(bool $on): void
    {
        $gc = $this->lesson->game_config ?? [];
        $gc['voyage_globe'] = $on;
        $this->saveGameConfig($gc);
        $this->lesson->refresh();
        // Re-fire scene:load so the running tour applies the new projection in place (no re-mount).
        $this->selectSceneInternal($this->selectedSceneId);
    }

    /**
     * Voyage scene: is this scene the itinerary (the whole trip on one screen) or one waypoint?
     *
     * Saved on the scene, not held in the panel: a teacher who sets a scene to the overview, walks
     * off to another scene and comes back must find it still on the overview — and so must the
     * student, since this same flag is what makes the player open the itinerary instead of sailing
     * a leg. The leg index is kept either way, so flipping back lands on the waypoint it came from.
     */
    public function setVoyageOverview(bool $on): void
    {
        if (! $this->selectedScene || ($this->selectedScene['kind'] ?? null) !== 'voyage') {
            return;
        }
        $this->selectedScene['config']['overview'] = $on;
        $this->saveSelected();
    }

    /** Voyage scene: toggle the "from space" intro fly-in (only meaningful on the first leg). */
    public function setVoyageIntro(bool $on): void
    {
        if (! $this->selectedScene) {
            return;
        }
        $this->selectedScene['config']['intro'] = $on;
        $this->saveSelected();
    }

    /** Voyage scene: edit this leg's departure date (writes voyage_def, not scene.config). */
    public function setLegDepart(string $date): void
    {
        $this->setLegDate('depart', $date);
    }

    /** Voyage scene: edit this leg's arrival date (writes voyage_def, not scene.config). */
    public function setLegArrive(string $date): void
    {
        $this->setLegDate('arrive', $date);
    }

    /**
     * Shared leg-date writer. The leg lives in the lesson's voyage_def, not in scene.config, so
     * saveSelected() (which only diffs scene.config) would not repaint — we re-fire scene:load
     * ourselves after persisting.
     */
    private function setLegDate(string $field, string $date): void
    {
        if (! $this->selectedScene || ! $this->selectedSceneId) {
            return;
        }
        // Only accept the YYYY-MM-DD shape renderVoyageTour's Date.parse relies on.
        if (! preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
            return;
        }
        $leg = (int) ($this->selectedScene['config']['leg'] ?? 0);
        $gc = $this->ensureVoyageDef();
        if (! isset($gc['voyage_def']['legs'][$leg])) {
            return;
        }
        $gc['voyage_def']['legs'][$leg][$field] = $date;

        // Soft validation: a crossed pair still animates (duration is clamped) but shows a
        // nonsensical date chip — warn, don't block.
        $depart = $gc['voyage_def']['legs'][$leg]['depart'] ?? null;
        $arrive = $gc['voyage_def']['legs'][$leg]['arrive'] ?? null;
        if ($depart && $arrive && strtotime($arrive) <= strtotime($depart)) {
            $this->dispatch('toast', message: __('Arrival is on or before departure. Check the dates.'), type: 'warning');
        }

        $this->saveGameConfig($gc);
        $this->lesson->refresh();
        unset($this->voyageDef);
        $this->selectSceneInternal($this->selectedSceneId);   // repaint the voyage preview
    }

    /**
     * The waypoint's STOP TITLE — the landfall's name (e.g. "Hispaniola"). Stored in the voyage format
     * (voyage_def.legs[i].title), NOT the gallery title. It is the single source for the landfall name
     * everywhere: the green map label, the date chip and the scene-rail label. We mirror it into
     * scene.location too, because the map's place labels (voyageLegLabels) and the rail read from there.
     */
    public function setLegTitle(string $title): void
    {
        if (! $this->selectedScene || ! $this->selectedSceneId) {
            return;
        }
        $title = trim($title);
        $leg = (int) ($this->selectedScene['config']['leg'] ?? 0);
        $gc = $this->ensureVoyageDef();
        if (! isset($gc['voyage_def']['legs'][$leg])) {
            return;
        }
        $gc['voyage_def']['legs'][$leg]['title'] = $title;
        $this->saveGameConfig($gc);
        // Keep the landfall name in sync on the scene itself → map place labels + rail update.
        $this->lesson->scenes()->whereKey($this->selectedSceneId)->update(['location' => $title !== '' ? $title : null]);
        $this->lesson->refresh();
        unset($this->voyageDef);
        $this->selectSceneInternal($this->selectedSceneId);
    }

    /**
     * Rename a stop right in the itinerary list, with or without a scene of its own (Bart 2026-11-21: "So how do I
     * change Acre into Jerusalem"). Same storage as setLegTitle: the leg's title, mirrored into the leg scene's
     * location when there is one.
     */
    public function renameVoyageStop(int $leg, string $title): void
    {
        $title = mb_substr(trim($title), 0, 80);
        $gc = $this->ensureVoyageDef();
        if (! isset($gc['voyage_def']['legs'][$leg])) {
            return;
        }
        $gc['voyage_def']['legs'][$leg]['title'] = $title;
        $this->saveGameConfig($gc);
        $this->lesson->scenes()->where('kind', 'voyage')->get()
            ->filter(fn ($s) => empty($s->config['overview']) && (int) ($s->config['leg'] ?? 0) === $leg)
            ->each(fn ($s) => $s->update(['location' => $title !== '' ? $title : null]));
        $this->lesson->refresh();
        unset($this->voyageDef);
        if ($this->selectedSceneId) {
            $this->selectSceneInternal($this->selectedSceneId);
        }
    }

    // ── How this leg was travelled ────────────────────────────────────────────────────────────
    // Transport is a property of the CROSSING, not of the stop at either end: Marco Polo rode out
    // of Venice's hinterland, crossed the desert by camel and came home by sea, all between fixed
    // places. So it is edited per leg, and the marker swaps as the traveller passes each landfall.

    /**
     * The transport models a teacher can choose from, straight out of the shared catalogue that the
     * map renderer reads (resources/js/timemap/transports.json) — one list, so a model added there
     * shows up here without a second copy to keep in step.
     *
     * @return array<int,array{id:string,label:string,terrain:string,thumb:string,hint:string}>
     */
    #[Computed]
    public function transports(): array
    {
        $json = json_decode(File::get(resource_path('js/timemap/transports.json')), true);
        // The catalogue is English data; each word is listed here so lang:audit sees it.
        $words = [
            'Ship' => __('Ship'), 'Horse' => __('Horse'), 'Camel' => __('Camel'),
            'Sailed' => __('Sailed'), 'Rode overland' => __('Rode overland'), 'Crossed desert or steppe' => __('Crossed desert or steppe'),
        ];
        $say = fn (string $text) => $words[$text] ?? $text;

        return collect($json['transports'] ?? [])
            ->filter(fn ($t) => is_array($t) && ! empty($t['id']))
            ->map(fn ($t) => [
                'id' => (string) $t['id'],
                'label' => $say((string) ($t['label'] ?? $t['id'])),
                'terrain' => ($t['terrain'] ?? 'water') === 'land' ? 'land' : 'water',
                'thumb' => (string) ($t['thumb'] ?? ''),
                'hint' => $say((string) ($t['hint'] ?? '')),
            ])
            ->values()
            ->all();
    }

    /**
     * Set how THIS leg was travelled — a transport id from the catalogue.
     *
     * Choosing a model also clears any picture marker on the leg: the two are alternatives, and a
     * teacher who just picked the camel expects to see the camel, not the photo that quietly wins.
     */
    public function setLegTransport(string $transport): void
    {
        if (! $this->selectedScene || ! $this->selectedSceneId) {
            return;
        }
        if (! in_array($transport, array_column($this->transports(), 'id'), true)) {
            return;
        }
        $leg = (int) ($this->selectedScene['config']['leg'] ?? 0);
        $gc = $this->ensureVoyageDef();
        if (! isset($gc['voyage_def']['legs'][$leg])) {
            return;
        }
        $gc['voyage_def']['legs'][$leg]['transport'] = $transport;
        unset($gc['voyage_def']['legs'][$leg]['marker_image']);

        $this->persistVoyageDef($gc);
    }

    /**
     * Travel this leg as a PICTURE instead of a model — a painting or photo, drawn on the map as a
     * round portrait with a ring. For the journeys no model covers (on foot, by sledge, by canoe).
     */
    public function setLegMarkerImage(string $url): void
    {
        if (! $this->selectedScene || ! $this->selectedSceneId) {
            return;
        }
        $url = trim($url);
        // Same gate as every other teacher-supplied URL that ends up in a lesson: http(s) or a path
        // under this app. A marker is fetched by the student's browser, so it must not become a way
        // to point one at file:// or a javascript: payload.
        if ($url === '' || ! (str_starts_with($url, '/') || preg_match('#^https?://#i', $url))) {
            return;
        }
        $leg = (int) ($this->selectedScene['config']['leg'] ?? 0);
        $gc = $this->ensureVoyageDef();
        if (! isset($gc['voyage_def']['legs'][$leg])) {
            return;
        }
        $gc['voyage_def']['legs'][$leg]['marker_image'] = $url;

        $this->persistVoyageDef($gc);
    }

    /** Drop this leg's picture marker and fall back to its transport model. */
    public function clearLegMarkerImage(): void
    {
        if (! $this->selectedScene || ! $this->selectedSceneId) {
            return;
        }
        $leg = (int) ($this->selectedScene['config']['leg'] ?? 0);
        $gc = $this->ensureVoyageDef();
        if (! isset($gc['voyage_def']['legs'][$leg])) {
            return;
        }
        unset($gc['voyage_def']['legs'][$leg]['marker_image']);

        $this->persistVoyageDef($gc);
    }

    /**
     * Save an edited voyage_def and repaint. The leg lives in the lesson's game_config, not in
     * scene.config, so saveSelected() (which only diffs scene.config) would never fire — the
     * scene:load has to be re-fired here for the map to pick the change up.
     */
    private function persistVoyageDef(array $gc): void
    {
        $this->saveGameConfig($gc);
        $this->lesson->refresh();
        unset($this->voyageDef);
        $this->selectSceneInternal((int) $this->selectedSceneId);
    }

    /**
     * Move this leg's FROM or TO endpoint to a [lng,lat] — the teacher drags the landfall on the map.
     * Writes the shared voyage_def waypoint (so the FROM end is the previous leg's landfall too).
     */
    #[On('voyageLegEndpointMoved')]
    public function setLegWaypoint(int $sceneId, string $which, $lng, $lat): void
    {
        if (! $this->selectedScene || (int) ($this->selectedScene['id'] ?? 0) !== $sceneId) {
            return;
        }
        if (! in_array($which, ['from', 'to'], true)) {
            return;
        }
        $lng = (float) $lng;
        $lat = (float) $lat;
        if (! is_finite($lng) || $lat < -90 || $lat > 90) {
            return;
        }
        $leg = (int) ($this->selectedScene['config']['leg'] ?? 0);
        $gc = $this->ensureVoyageDef();
        $wp = $gc['voyage_def']['legs'][$leg]['wp'] ?? null;
        if (! is_array($wp)) {
            return;
        }
        $idx = (int) ($which === 'from' ? ($wp[0] ?? 0) : ($wp[1] ?? 0));
        if (! isset($gc['voyage_def']['waypoints'][$idx])) {
            return;
        }
        // Antimeridian-safe: unwrap to sit within ±180° of the neighbouring waypoint (see setVoyageWaypoint).
        $ref = $gc['voyage_def']['waypoints'][$idx - 1][0] ?? ($gc['voyage_def']['waypoints'][$idx + 1][0] ?? null);
        $lng = self::unwrapLngNear($lng, $ref === null ? null : (float) $ref);
        $gc['voyage_def']['waypoints'][$idx] = [round($lng, 3), round($lat, 3)];
        $this->saveGameConfig($gc);
        $this->lesson->refresh();
        unset($this->voyageDef);
        $this->selectSceneInternal($this->selectedSceneId);   // re-render the route to the new landfall
    }

    /**
     * Unwrap a longitude to within ±180° of a reference so a route stays contiguous across the
     * antimeridian. Pacific waypoints legitimately exceed ±180° (Tonga ≈ 185°E); storing them wrapped
     * to [-180,180] put them ~360° from their neighbours and drew the route around the whole world.
     */
    private static function unwrapLngNear(float $lng, ?float $ref): float
    {
        if ($ref === null || ! is_finite($lng)) {
            return $lng;
        }
        while ($lng - $ref > 180) {
            $lng -= 360;
        }
        while ($lng - $ref < -180) {
            $lng += 360;
        }

        return $lng;
    }

    /**
     * Recover a route tangled by edits: drop the lesson's edited voyage_def so the pristine CATALOG
     * route is used again. Map settings + fog are lesson-wide and untouched. Also re-contiguates any
     * already-stored waypoints as a belt-and-braces (older data saved before the antimeridian fix).
     */
    public function resetVoyageRoute(): void
    {
        if (! isset(($this->lesson->game_config ?? [])['voyage_def'])) {
            return;
        }
        $this->pushVoyageUndo();   // a reset throws away every edit, so it must be reversible too

        $gc = $this->lesson->game_config ?? [];
        unset($gc['voyage_def']);
        $this->saveGameConfig($gc);
        $this->lesson->refresh();
        unset($this->voyageDef);
        if ($this->selectedSceneId) {
            $this->selectSceneInternal($this->selectedSceneId);
        }
    }

    /**
     * Move ANY of the current leg's waypoints (destination or an intermediate "bend") by its global
     * voyage_def index — the teacher drags a route point around land (e.g. through Gibraltar).
     */
    #[On('voyageWaypointMoved')]
    public function setVoyageWaypoint(int $sceneId, int $wpIndex, $lng, $lat): void
    {
        if (! $this->selectedScene || (int) ($this->selectedScene['id'] ?? 0) !== $sceneId) {
            return;
        }
        $lng = (float) $lng;
        $lat = (float) $lat;
        if (! is_finite($lng) || $lat < -90 || $lat > 90) {
            return;
        }
        $leg = (int) ($this->selectedScene['config']['leg'] ?? 0);
        $this->pushVoyageUndo();
        $gc = $this->ensureVoyageDef();
        $wp = $gc['voyage_def']['legs'][$leg]['wp'] ?? null;
        // Only points that belong to THIS leg's span may be moved from here.
        if (! is_array($wp) || $wpIndex < (int) $wp[0] || $wpIndex > (int) $wp[1] || ! isset($gc['voyage_def']['waypoints'][$wpIndex])) {
            return;
        }
        // Unwrap the dragged longitude to sit within ±180° of the neighbour so a Pacific crossing stays
        // contiguous (Tonga ≈ 185°E) instead of jumping ~360° and drawing the route around the world.
        $ref = $gc['voyage_def']['waypoints'][$wpIndex - 1][0] ?? ($gc['voyage_def']['waypoints'][$wpIndex + 1][0] ?? null);
        $lng = self::unwrapLngNear($lng, $ref === null ? null : (float) $ref);
        $gc['voyage_def']['waypoints'][$wpIndex] = [round($lng, 3), round($lat, 3)];
        $this->saveGameConfig($gc);
        $this->lesson->refresh();
        unset($this->voyageDef);
        $this->selectSceneInternal($this->selectedSceneId);
    }

    /**
     * Drag a numbered stop on the itinerary (overview) scene: moves that stop's own waypoint, the landfall of
     * whichever leg ends there (or the home port). Bart 2026-11-21: "would be nice to just drag the location on
     * the map … the number". Only a stop moves from here, never a bend: bends belong to their leg's own scene.
     */
    #[On('voyageStopMoved')]
    public function setVoyageStop(int $sceneId, int $wpIndex, $lng, $lat): void
    {
        if (! $this->selectedScene || (int) ($this->selectedScene['id'] ?? 0) !== $sceneId
            || empty($this->selectedScene['config']['overview'])) {
            return;
        }
        $lng = (float) $lng;
        $lat = (float) $lat;
        if (! is_finite($lng) || $lat < -90 || $lat > 90) {
            return;
        }
        $this->pushVoyageUndo();
        $gc = $this->ensureVoyageDef();
        $legs = array_values((array) ($gc['voyage_def']['legs'] ?? []));
        $stops = array_map(fn ($L) => (int) ($L['wp'][1] ?? -1), $legs);
        if ($legs) {
            $stops[] = (int) ($legs[0]['wp'][0] ?? -1);
        }
        if (! in_array($wpIndex, $stops, true) || ! isset($gc['voyage_def']['waypoints'][$wpIndex])) {
            return;
        }
        $ref = $gc['voyage_def']['waypoints'][$wpIndex - 1][0] ?? ($gc['voyage_def']['waypoints'][$wpIndex + 1][0] ?? null);
        $lng = self::unwrapLngNear($lng, $ref === null ? null : (float) $ref);
        $gc['voyage_def']['waypoints'][$wpIndex] = [round($lng, 3), round($lat, 3)];
        $this->saveGameConfig($gc);
        $this->lesson->refresh();
        unset($this->voyageDef);
        $this->selectSceneInternal($this->selectedSceneId);
    }

    /**
     * Insert a NEW bend waypoint into the current leg at an arbitrary position — fired when the teacher
     * drags the route line itself to bend it around land. The bend lands just after $afterWpIndex (which
     * must be inside the current leg), and every later leg index shifts by one to stay valid.
     */
    #[On('voyageWaypointInserted')]
    public function insertVoyageWaypoint(int $sceneId, int $afterWpIndex, $lng, $lat): void
    {
        if (! $this->selectedScene || (int) ($this->selectedScene['id'] ?? 0) !== $sceneId) {
            return;
        }
        $lng = (float) $lng;
        $lat = (float) $lat;
        if (! is_finite($lng) || $lat < -90 || $lat > 90) {
            return;
        }
        $leg = (int) ($this->selectedScene['config']['leg'] ?? 0);
        $this->pushVoyageUndo();
        $gc = $this->ensureVoyageDef();
        $wp = $gc['voyage_def']['legs'][$leg]['wp'] ?? null;
        // The bend must fall between two of THIS leg's own waypoints: start <= afterWpIndex < end.
        if (! is_array($wp) || $afterWpIndex < (int) $wp[0] || $afterWpIndex >= (int) $wp[1]) {
            return;
        }
        $wps = array_values($gc['voyage_def']['waypoints']);
        $legs = array_values($gc['voyage_def']['legs']);
        $insertAt = $afterWpIndex + 1;
        // Keep the bend contiguous with the point it follows (antimeridian-safe, see setVoyageWaypoint).
        $lng = self::unwrapLngNear($lng, isset($wps[$afterWpIndex][0]) ? (float) $wps[$afterWpIndex][0] : null);
        array_splice($wps, $insertAt, 0, [[round($lng, 3), round($lat, 3)]]);
        foreach ($legs as &$L) {
            if ((int) $L['wp'][0] >= $insertAt) {
                $L['wp'][0] = (int) $L['wp'][0] + 1;
            }
            if ((int) $L['wp'][1] >= $insertAt) {
                $L['wp'][1] = (int) $L['wp'][1] + 1;
            }
        }
        unset($L);

        $gc['voyage_def']['waypoints'] = $wps;
        $gc['voyage_def']['legs'] = $legs;
        $this->saveGameConfig($gc);
        $this->lesson->refresh();
        unset($this->voyageDef);
        $this->selectSceneInternal($this->selectedSceneId);
    }

    /**
     * Save the route the editor drew with its ship stretches sent round the land (resources/js/timemap/
     * sea-route.js). A lesson's copy of a route can predate the catalog fix, or have a bend dragged
     * over an island; the editor draws it at sea, and this stores what it drew, so the waypoint
     * numbers its handles send keep matching the route on screen.
     *
     * Only bends may be added or moved: every leg keeps its other fields, and every stop (a leg's
     * first and last waypoint) keeps its exact place.
     *
     * @param  array<int, mixed>  $waypoints
     * @param  array<int, mixed>  $legWps
     */
    #[On('voyageRouteKeptAtSea')]
    public function keepVoyageRouteAtSea(int $sceneId, array $waypoints, array $legWps, $labelAt = null): void
    {
        if (! $this->selectedScene || (int) ($this->selectedScene['id'] ?? 0) !== $sceneId) {
            return;
        }
        $old = $this->voyageDefFor($this->selectedVoyageId());
        $oldWps = array_values($old['waypoints'] ?? []);
        $oldLegs = array_values($old['legs'] ?? []);
        $n = count($waypoints);
        // Fewer points is fine (a bend the route no longer needs goes); every stop is checked below.
        if (! $oldLegs || $n < 2 || $n > count($oldWps) + 400 || count($legWps) !== count($oldLegs)) {
            return;
        }

        $wps = [];
        foreach (array_values($waypoints) as $p) {
            if (! is_array($p) || count($p) < 2 || ! is_numeric($p[0] ?? null) || ! is_numeric($p[1] ?? null)) {
                return;
            }
            $lng = (float) $p[0];
            $lat = (float) $p[1];
            if (! is_finite($lng) || abs($lng) > 720 || $lat < -90 || $lat > 90) {
                return;
            }
            $wps[] = [round($lng, 3), round($lat, 3)];
        }

        $same = fn (array $a, array $b): bool => abs((float) $a[0] - (float) $b[0]) < 1e-3 && abs((float) $a[1] - (float) $b[1]) < 1e-3;
        $legs = $oldLegs;
        foreach (array_values($legWps) as $i => $wp) {
            if (! is_array($wp) || count($wp) !== 2 || ! is_int($wp[0] ?? null) || ! is_int($wp[1] ?? null)) {
                return;
            }
            $was = $oldLegs[$i]['wp'] ?? null;
            foreach ([0, 1] as $k) {
                if ($wp[$k] < 0 || $wp[$k] >= $n || ! is_array($was) || ! isset($oldWps[$was[$k]]) || ! $same($wps[$wp[$k]], $oldWps[$was[$k]])) {
                    return;
                }
            }
            $legs[$i]['wp'] = [$wp[0], $wp[1]];
        }

        $this->pushVoyageUndo();
        $gc = $this->ensureVoyageDef();
        if (! isset($gc['voyage_def']['legs'])) {
            return;
        }
        $gc['voyage_def']['waypoints'] = $wps;
        $gc['voyage_def']['legs'] = $legs;
        if (is_int($labelAt) && $labelAt >= 0 && $labelAt < $n) {
            $gc['voyage_def']['label_at'] = $labelAt;
        }
        $this->saveGameConfig($gc);
        $this->lesson->refresh();
        unset($this->voyageDef);
        $this->selectSceneInternal($this->selectedSceneId);
    }

    /**
     * Drop a bend the teacher double-clicked on the map. Only an INTERIOR point of the current leg
     * may go: its start is the previous landfall and its end is this leg's landfall, and removing
     * either would re-route a different scene.
     */
    #[On('voyageWaypointRemoved')]
    public function removeVoyageWaypoint(int $sceneId, int $wpIndex): void
    {
        if (! $this->selectedScene || (int) ($this->selectedScene['id'] ?? 0) !== $sceneId) {
            return;
        }
        $leg = (int) ($this->selectedScene['config']['leg'] ?? 0);
        // Push BEFORE materialising, exactly like the drag/insert handlers: ensureVoyageDef() re-reads
        // game_config, so the undo entry survives instead of being clobbered by a stale copy.
        $this->pushVoyageUndo();
        $gc = $this->ensureVoyageDef();
        $wp = $gc['voyage_def']['legs'][$leg]['wp'] ?? null;
        if (! is_array($wp) || $wpIndex <= (int) $wp[0] || $wpIndex >= (int) $wp[1] || ! isset($gc['voyage_def']['waypoints'][$wpIndex])) {
            return;
        }

        $wps = array_values($gc['voyage_def']['waypoints']);
        $legs = array_values($gc['voyage_def']['legs']);
        array_splice($wps, $wpIndex, 1);
        foreach ($legs as &$L) {
            if ((int) $L['wp'][0] > $wpIndex) {
                $L['wp'][0] = (int) $L['wp'][0] - 1;
            }
            if ((int) $L['wp'][1] > $wpIndex) {
                $L['wp'][1] = (int) $L['wp'][1] - 1;
            }
        }
        unset($L);

        $gc['voyage_def']['waypoints'] = $wps;
        $gc['voyage_def']['legs'] = $legs;
        $this->saveGameConfig($gc);
        $this->lesson->refresh();
        unset($this->voyageDef);
        $this->selectSceneInternal($this->selectedSceneId);
    }

    /**
     * Add a draggable "bend" waypoint to the current leg (just before its landfall), so the teacher
     * can steer the route around land. Inserted into the shared waypoints array with every later leg
     * index shifted to stay valid.
     */
    public function addLegWaypoint(): void
    {
        if (! $this->selectedScene || ! $this->selectedSceneId) {
            return;
        }
        $leg = (int) ($this->selectedScene['config']['leg'] ?? 0);
        $gc = $this->ensureVoyageDef();
        if (! isset($gc['voyage_def']['legs'][$leg]['wp'])) {
            return;
        }
        $wps = array_values($gc['voyage_def']['waypoints']);
        $legs = array_values($gc['voyage_def']['legs']);
        [$start, $end] = [(int) $legs[$leg]['wp'][0], (int) $legs[$leg]['wp'][1]];
        // New bend halfway between the point before the landfall and the landfall.
        $a = $wps[$end - 1] ?? $wps[$start] ?? [0.0, 20.0];
        $b = $wps[$end] ?? [0.0, 20.0];
        $mid = [round(((float) $a[0] + (float) $b[0]) / 2, 3), round(((float) $a[1] + (float) $b[1]) / 2, 3)];

        $insertAt = $end;   // slot the bend just before the landfall
        array_splice($wps, $insertAt, 0, [$mid]);
        foreach ($legs as &$L) {
            if ((int) $L['wp'][0] >= $insertAt) {
                $L['wp'][0] = (int) $L['wp'][0] + 1;
            }
            if ((int) $L['wp'][1] >= $insertAt) {
                $L['wp'][1] = (int) $L['wp'][1] + 1;
            }
        }
        unset($L);

        $gc['voyage_def']['waypoints'] = $wps;
        $gc['voyage_def']['legs'] = $legs;
        $this->saveGameConfig($gc);
        $this->lesson->refresh();
        unset($this->voyageDef);
        $this->selectSceneInternal($this->selectedSceneId);
    }

    /** Voyage scene: append a coastal thumbnail pin (URL string) shown at the landfall. */
    public function addStopImage(string $url): void
    {
        if (! $this->selectedScene) {
            return;
        }
        $url = trim($url);
        if ($url === '') {
            return;
        }
        $imgs = array_values((array) ($this->selectedScene['config']['stop_images'] ?? []));
        if (count($imgs) >= self::STOP_IMAGES_MAX) {
            $this->dispatch('toast', message: __('Maximum of :n stop images reached.', ['n' => self::STOP_IMAGES_MAX]), type: 'warning');

            return;
        }
        $imgs[] = $url;
        $this->selectedScene['config']['stop_images'] = $imgs;
        $this->saveSelected();
    }

    /** Voyage scene: remove the stop image at $index. */
    public function removeStopImage(int $index): void
    {
        if (! $this->selectedScene) {
            return;
        }
        $imgs = array_values((array) ($this->selectedScene['config']['stop_images'] ?? []));
        if (! isset($imgs[$index])) {
            return;
        }
        array_splice($imgs, $index, 1);
        $this->selectedScene['config']['stop_images'] = array_values($imgs);
        $this->saveSelected();
    }

    /** Voyage scene: reorder a stop image from one slot to another. */
    public function moveStopImage(int $from, int $to): void
    {
        if (! $this->selectedScene) {
            return;
        }
        $imgs = array_values((array) ($this->selectedScene['config']['stop_images'] ?? []));
        if (! isset($imgs[$from]) || $to < 0 || $to >= count($imgs)) {
            return;
        }
        $moved = array_splice($imgs, $from, 1);
        array_splice($imgs, $to, 0, $moved);
        $this->selectedScene['config']['stop_images'] = array_values($imgs);
        $this->saveSelected();
    }

    // Two gallery shapes share these mutators: a VOYAGE landfall gallery lives at
    // config.gallery.images (opened by the hotspot), while a STANDALONE story slide (kind 'gallery',
    // the intro/outro) keeps its images at config.images. Route to the right path by scene kind so
    // the same add/remove/reorder buttons work for both.
    private function galleryImagesAtRoot(): bool
    {
        return ($this->selectedScene['kind'] ?? null) === 'gallery';
    }

    /** @return array<int,array{url:string,credit:string}> */
    private function galleryImages(): array
    {
        $cfg = $this->selectedScene['config'] ?? [];
        $imgs = $this->galleryImagesAtRoot() ? ($cfg['images'] ?? []) : ($cfg['gallery']['images'] ?? []);

        return array_values((array) $imgs);
    }

    /** @param  array<int,mixed>  $imgs */
    private function setGalleryImages(array $imgs): void
    {
        if ($this->galleryImagesAtRoot()) {
            $this->selectedScene['config']['images'] = array_values($imgs);
        } else {
            $this->selectedScene['config']['gallery']['images'] = array_values($imgs);
        }
        $this->saveSelected();
    }

    /**
     * The stop inspector's "Opens when the class arrives" switch (config.gallery.button): off, the class gets no button
     * to open this stop. See App\Support\VoyageStopButton for the default while it is unset.
     */
    public function setStopButton(bool $on): void
    {
        if (! $this->selectedScene || ($this->selectedScene['kind'] ?? null) !== 'voyage') {
            return;
        }
        $this->selectedScene['config']['gallery']['button'] = $on;
        $this->saveSelected();
    }

    /** How gallery images sit in the frame: 'cover' (fill, may crop) or 'fit' (letterbox + blur). */
    public function setGalleryFit(string $fit): void
    {
        if (! $this->selectedScene) {
            return;
        }
        $fit = $fit === 'cover' ? 'cover' : 'fit';
        if ($this->galleryImagesAtRoot()) {
            $this->selectedScene['config']['fit'] = $fit;
        } else {
            $this->selectedScene['config']['gallery']['fit'] = $fit;
        }
        $this->saveSelected();
    }

    /** Voyage gallery: append an image ({url, credit}). */
    public function addGalleryImage(string $url, string $credit = ''): void
    {
        if (! $this->selectedScene) {
            return;
        }
        $url = trim($url);
        if ($url === '') {
            return;
        }
        $imgs = $this->galleryImages();
        if (count($imgs) >= self::GALLERY_IMAGES_MAX) {
            $this->dispatch('toast', message: __('Maximum of :n gallery images reached.', ['n' => self::GALLERY_IMAGES_MAX]), type: 'warning');

            return;
        }
        $imgs[] = ['url' => $url, 'credit' => trim($credit)];
        $this->setGalleryImages($imgs);
    }

    /** Voyage gallery: remove the image at $index. */
    public function removeGalleryImage(int $index): void
    {
        if (! $this->selectedScene) {
            return;
        }
        $imgs = $this->galleryImages();
        if (! isset($imgs[$index])) {
            return;
        }
        array_splice($imgs, $index, 1);
        $this->setGalleryImages($imgs);
    }

    /** Voyage gallery: reorder an image from one slot to another. */
    public function moveGalleryImage(int $from, int $to): void
    {
        if (! $this->selectedScene) {
            return;
        }
        $imgs = $this->galleryImages();
        if (! isset($imgs[$from]) || $to < 0 || $to >= count($imgs)) {
            return;
        }
        $moved = array_splice($imgs, $from, 1);
        array_splice($imgs, $to, 0, $moved);
        $this->setGalleryImages($imgs);
    }

    /** Voyage gallery: edit the credit line on the image at $index. */
    public function setGalleryImageCredit(int $index, string $credit): void
    {
        if (! $this->selectedScene) {
            return;
        }
        $imgs = $this->galleryImages();
        if (! isset($imgs[$index])) {
            return;
        }
        $imgs[$index]['credit'] = trim($credit);
        $this->setGalleryImages($imgs);
    }

    /**
     * Inline-edit the gallery title / date / story straight on the scene (the teacher edits the
     * text where it's shown, not only in the side drawer). Fired by the gallery overlay's
     * contenteditable fields via the 'galleryTextChanged' event.
     */
    #[On('galleryTextChanged')]
    public function setGalleryText(int $sceneId, string $field, string $value): void
    {
        if (! $this->selectedScene || (int) ($this->selectedScene['id'] ?? 0) !== $sceneId) {
            return;
        }
        if (! in_array($field, ['title', 'date_label', 'story'], true)) {
            return;
        }
        $this->selectedScene['config']['gallery'][$field] = $value;
        $this->saveSelected();
    }

    /**
     * Persist the teacher-dragged position of a voyage leg's info hotspot (the gallery opener), as a
     * geo coordinate on the scene config. `config.hotspot` is excluded from the JS re-mount key, so
     * saving it applies live without glitching the map.
     */
    #[On('voyageHotspotMoved')]
    public function setVoyageHotspot(int $sceneId, $lng, $lat): void
    {
        if (! $this->selectedScene || (int) ($this->selectedScene['id'] ?? 0) !== $sceneId) {
            return;
        }
        $lng = (float) $lng;
        $lat = (float) $lat;
        if ($lng < -180 || $lng > 180 || $lat < -90 || $lat > 90) {
            return;
        }
        $this->selectedScene['config']['hotspot'] = ['lng' => round($lng, 4), 'lat' => round($lat, 4)];
        $this->saveSelected();
    }

    /**
     * Coerce focus items to a safe shape; pass unknown types through untouched so future
     * annotation kinds survive a phase-1 save. Drops malformed focus items.
     *
     * @param  array<int,mixed>  $annotations
     * @return array<int,array<string,mixed>>
     */
    private function sanitizeAnnotations(array $annotations): array
    {
        $clean = [];
        foreach ($annotations as $a) {
            if (count($clean) >= self::ANNOTATIONS_MAX) {
                break;
            }
            if (! is_array($a)) {
                continue;
            }
            $type = $a['type'] ?? null;

            if ($type === 'focus') {
                if (! isset($a['lng'], $a['lat']) || ! is_numeric($a['lng']) || ! is_numeric($a['lat'])) {
                    continue;
                }
                // Preserve the dual-name period and the auto-capital flag alongside the core fields.
                $historical = isset($a['historical']) && $a['historical'] !== null && $a['historical'] !== ''
                    ? mb_substr(trim((string) $a['historical']), 0, self::FOCUS_LABEL_MAX)
                    : null;
                $clean[] = [
                    'type' => 'focus',
                    'lng' => (float) $a['lng'],
                    'lat' => (float) $a['lat'],
                    'label' => mb_substr(trim((string) ($a['label'] ?? '')), 0, self::FOCUS_LABEL_MAX),
                    'historical' => $historical,
                    'capital' => (bool) ($a['capital'] ?? false),
                ];

                continue;
            }

            // Unknown/future type — keep as-is so we never destroy data we don't yet understand.
            if ($type !== null) {
                $clean[] = $a;
            }
        }

        return $clean;
    }

    public function setSceneView(string $view): void
    {
        if ($this->selectedScene) {
            $this->selectedScene['scene_view'] = $view;
        }
        $this->saveSelected();
    }

    #[On('reorder')]
    public function reorder(array $orderedIds): void
    {
        DB::transaction(function () use ($orderedIds) {
            foreach ($orderedIds as $idx => $id) {
                Scene::where('lesson_id', $this->lesson->id)
                    ->where('id', (int) $id)
                    ->update(['order' => -1 * ($idx + 1)]);
            }
            foreach ($orderedIds as $idx => $id) {
                Scene::where('lesson_id', $this->lesson->id)
                    ->where('id', (int) $id)
                    ->update(['order' => $idx + 1]);
            }
        });

        $this->syncGameSceneIndexes();
    }

    public function generateSkyboxImage(int $sceneId): void
    {
        if ($this->guestDemoCannotGenerate()) {
            return;
        }

        $scene = $this->lesson->scenes()->findOrFail($sceneId);

        if (! $scene->image_path) {
            $this->dispatch('toast', message: 'Generate the flat image first.', type: 'warning');

            return;
        }

        $scene->update(['status' => 'generating', 'error_message' => null]);
        GenerateSkyboxImage::dispatch($sceneId);

        if ($this->selectedSceneId === $sceneId) {
            $this->selectSceneInternal($sceneId);
        }
    }

    /**
     * Kick off the 4-candidate panorama flow. The teacher will pick one of the results,
     * which then becomes the scene's skybox via selectSkyboxCandidate().
     */
    public function generateSkyboxCandidates(int $sceneId): void
    {
        if ($this->guestDemoCannotGenerate()) {
            return;
        }

        $scene = $this->lesson->scenes()->findOrFail($sceneId);

        if (! $scene->image_path) {
            $this->dispatch('toast', message: 'Generate the flat image first.', type: 'warning');

            return;
        }

        $scene->update(['status' => 'generating', 'error_message' => null]);
        GenerateSkyboxCandidates::dispatch($sceneId);

        if ($this->selectedSceneId === $sceneId) {
            $this->selectSceneInternal($sceneId);
        }
    }

    /**
     * Promote a chosen candidate to the scene's skybox: it becomes skybox_image_path
     * (which the player/preview render on the 3D sphere) and the candidate set is cleared.
     */
    public function selectSkyboxCandidate(int $sceneId, int $index): void
    {
        $scene = $this->lesson->scenes()->findOrFail($sceneId);

        $cands = $scene->skybox_candidates ?? [];
        if (! isset($cands[$index])) {
            return;
        }

        $scene->update([
            'skybox_image_path' => $cands[$index],
            'skybox_candidates' => null,
            'status' => 'ready',
        ]);

        if ($this->selectedSceneId === $sceneId) {
            $this->selectSceneInternal($sceneId);
        }
    }

    public function enhanceSkybox(int $sceneId): void
    {
        if ($this->guestDemoCannotGenerate()) {
            return;
        }

        $scene = $this->lesson->scenes()->findOrFail($sceneId);

        if (! $scene->skybox_image_path) {
            $this->dispatch('toast', message: 'Generate the panorama image first before enhancing.', type: 'warning');

            return;
        }

        $scene->update(['status' => 'generating', 'error_message' => null]);
        EnhanceSkyboxImage::dispatch($sceneId);

        if ($this->selectedSceneId === $sceneId) {
            $this->selectSceneInternal($sceneId);
        }
    }

    /**
     * Remove a scene's background image (and its shot storyboard). The scene falls back to
     * the solid brand-navy backdrop; Regenerate brings an image back at any time.
     */
    public function deleteSceneImage(int $sceneId): void
    {
        $scene = $this->lesson->scenes()->findOrFail($sceneId);

        $paths = array_filter(array_merge(
            [$scene->image_path],
            array_column($scene->shots ?? [], 'image_path'),
        ));
        foreach ($paths as $path) {
            if (! MediaUrl::isRemote($path)) {   // a CDN picture may be shared by other lessons
                \Illuminate\Support\Facades\Storage::disk('public')->delete($path);
            }
        }

        $scene->update([
            'image_path' => null,
            'shots' => null,
            'background_color' => self::BRAND_BACKGROUND,
        ]);

        if ($this->selectedSceneId === $sceneId) {
            $this->selectSceneInternal($sceneId);
        }
    }

    // ── Painting backgrounds (corpus artworks) ───────────────────────────
    // Public-domain paintings from Wikimedia Commons, pre-linked to corpus QIDs.
    // Picking one downloads the 1920px rendition into lesson storage (no hotlinking
    // at student runtime) and records attribution on the scene — zero generation credits.

    public bool $paintingPickerOpen = false;

    public string $paintingQuery = '';

    /**
     * Live Wikimedia Commons results are opt-in per picker session: fetching them
     * inside the open/render path made that request slow enough for the 3s status
     * poll's stale response to morph the modal shut again (open-state race).
     */
    public bool $paintingCommonsLoaded = false;

    /** Wikimedia rate-limited the last search, so an empty grid means "ask again", not "none exist". */
    public bool $paintingSearchThrottled = false;

    /** Shelf: 'library', 'stage' (painted stage art), 'painting', 'city_map' (Braun & Hogenberg-style plans). */
    public string $paintingKind = 'library';

    /** The scene's derived match target {core, themes, actor_qids, era} — drives the scored grid. */
    public array $matchTarget = [];

    /**
     * Region focus for the picker: '' = Auto (follow the lesson subject — colonisation reaches
     * the Americas, VOC reaches Asia), 'european' to force Europe, 'americas'|'asia'|'africa' to
     * browse another region, or 'all'. Region is only a soft ranking nudge — the subject decides.
     */
    public string $paintingRegion = '';

    /** False until the wire:init prep runs — lets the modal paint instantly with a skeleton. */
    public bool $paintingReady = false;

    /** False until the Library shelf's own pictures have painted; then our collection loads. */
    public bool $libraryCollectionReady = false;

    /** Whether the collapsible search bar is open (entangled with Alpine so it survives re-renders). */
    public bool $searchOpen = false;

    /** Which subject region(s) to PREFER in scoring for the current focus (soft, never a gate). */
    private function regionPreference(): array
    {
        return match ($this->paintingRegion) {
            'all' => ['european', 'americas', 'asia', 'africa', 'universal'],
            'european' => ['european'],
            'americas' => ['americas'],
            'asia' => ['asia'],
            'africa' => ['africa'],
            default => $this->matchTarget['regions'] ?? ['european'],   // Auto: from the lesson subject
        };
    }

    private const PAINTING_GRID_LIMIT = 30;

    /**
     * Width to request for a picker grid card, in pixels.
     *
     * The cards are ~230 CSS px wide, so 400 still has pixels to spare on a 2× display. The grid
     * used to ask for 800: on one measured painting that is 186 KB per card against 47 KB, so a
     * full grid pulled megabytes before the teacher had picked anything. The full-size image is
     * fetched only once, when a painting is actually chosen.
     */
    private const PAINTING_THUMB_WIDTH = 400;

    /** 'background' — the chosen painting replaces the scene background; 'layer' — it's added as an
     *  editable image layer on top (the "Image" header button). Routed in applyPaintingChoice(). */
    public string $paintingPickerMode = 'background';

    /**
     * A picture dragged straight onto the canvas from the desktop.
     *
     * Deliberately NOT routed through $uploadImage/$paintingPickerMode like the Add-image modal is.
     * That mode is sticky — it keeps whatever the last opened picker set — so a teacher who had last
     * added a gallery image and then dropped a file on the canvas would have silently got another
     * gallery image. A drop carries its own intent and nothing else's.
     */
    public $droppedImage;

    /** A picture dropped on the background slot in the inspector, which means the background, always. */
    public $droppedBackground;

    /** A picture pasted onto the stage with Cmd/Ctrl-V: always a layer (updatedPastedImage). */
    public $pastedImage;

    /** The picture (WebP, or PNG) the quick mask produced for the active layer (uploaded by the mask dialog, then saveMaskedLayer). */
    public $maskedImage;

    /**
     * Quick mask → save. The masked picture becomes the teacher's own asset and replaces the layer's
     * picture in this scene only; the original (a shared library icon, say) is never touched, so other
     * lessons that use it keep it as it was.
     */
    public function saveMaskedLayer(int $assetId): void
    {
        $old = \App\Models\SvgAsset::query()->availableTo((int) auth()->id())->find($assetId);
        if (! $old || ! $this->selectedSceneId) {
            $this->reset('maskedImage');
            $this->dispatch('toast', message: __('That layer is gone. Select it again and retry.'), type: 'error');

            return;
        }

        try {
            $this->validate(['maskedImage' => 'image|mimes:png,webp|max:'.UploadLimit::kilobytes(self::DROPPED_IMAGE_CEILING_BYTES)]);
        } catch (ValidationException $e) {
            $this->reset('maskedImage');
            $this->dispatch('toast', message: $e->validator->errors()->first('maskedImage'), type: 'error');

            return;
        }

        $path = WebpEncoder::storeUpload($this->maskedImage, "lessons/{$this->lesson->id}/uploads");
        $this->reset('maskedImage');

        $asset = $this->upsertPictureAsset('mask', md5((string) $path), [
            'source_url' => '/storage/'.$path,
            'title' => $old->title,
            'license' => $old->license,
            'attribution' => $old->attribution,
            'width' => $old->width,
            'height' => $old->height,
            'svg_path' => $path,
        ]);

        // path first: writeLayerField finds the layer by asset_id, so the id changes last.
        $this->writeLayerField($assetId, 'path', $path);
        $this->writeLayerField($assetId, 'asset_id', $asset->id);
        $this->setActiveLayer($asset->id);
        $this->dispatch('toast', message: __('Mask saved.'), type: 'success');
    }

    /** What we are willing to take for a dropped picture, before PHP gets a say (UploadLimit takes the smaller). */
    private const DROPPED_IMAGE_CEILING_BYTES = 8 * 1024 * 1024;

    /**
     * Dropped on the canvas. Where it lands depends on what the scene already has.
     *
     * A scene with a backdrop gets the picture as a LAYER on top; a scene with none gets it as the
     * background. `hasBackdrop()` is the right question rather than `image_path` alone, because a
     * map or voyage scene draws its own backdrop and has no image_path — dropping a picture on one
     * of those must add a layer, not replace the map with a still and turn the scene into a
     * slideshow. Bart: "not convert the scene".
     */
    public function updatedDroppedImage(): void
    {
        if ($this->isDroppedVideo('droppedImage')) {
            $this->applyDroppedLoop('droppedImage');

            return;
        }
        $path = $this->storeDroppedImage('droppedImage', $name);
        if ($path === null) {
            return;
        }

        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);

        if ($this->showsAPicture($scene)) {
            // A layer sits on top of something, so a drawing on white paper loses its paper.
            // Only as a layer: a background keeps its white.
            $this->cutOutWhite($path);

            // A local /storage URL: libraryImagePath() reuses the file in place rather than
            // re-fetching it, so this costs nothing beyond the upload we already did.
            $this->addLibraryImageLayer('/storage/'.$path, $name);

            return;
        }

        $this->applyUploadedBackground($path);
    }

    /**
     * Pasted onto the stage with Cmd/Ctrl-V (resources/js/ui/paste-router.js). Unlike a drop this is
     * always a LAYER, centred and selected: a paste lands where the teacher is working, it never
     * swaps the backdrop. Same validation and storage as a drop.
     */
    public function updatedPastedImage(): void
    {
        $path = $this->storeDroppedImage('pastedImage');
        if ($path === null) {
            return;
        }

        $this->cutOutWhite($path);
        $assetId = $this->addLibraryImageLayer('/storage/'.$path, __('Image'), x: 50.0, y: 50.0);
        if ($assetId === null) {
            return;
        }

        // The page selects the last id once scene:load has redrawn the stage (the duplicate path's).
        $this->dispatch('scene:objects-duplicated', sceneId: $this->selectedSceneId, objectIds: ['art_'.$assetId]);
        $this->dispatch('toast', message: __('Image pasted.'), type: 'success');
    }

    /**
     * Make the white around an uploaded layer picture transparent, in place (WhiteCutout: only white
     * connected to the edge, only when the picture sits on white). A photo is left as it is.
     */
    private function cutOutWhite(string $path): void
    {
        $disk = \Illuminate\Support\Facades\Storage::disk('public');
        if (strtolower(pathinfo($path, PATHINFO_EXTENSION)) !== 'webp' || ! function_exists('imagewebp')) {
            return;   // a GIF keeps its frames; without WebP support there is nothing to write
        }
        $img = WhiteCutout::apply((string) $disk->get($path));
        if ($img === null) {
            return;
        }
        ob_start();
        imagewebp($img, null, WebpEncoder::UPLOAD_QUALITY);
        $disk->put($path, (string) ob_get_clean());
        imagedestroy($img);
    }

    /**
     * Does this scene already show the teacher a backdrop they would not want silently replaced?
     *
     * NOT `hasBackdrop()`, which asks "can a layer sit on this" and answers yes to a background
     * COLOUR too. Selecting a scene gives it `background_color` '#000000', so a brand-new scene —
     * the one whose own inspector reads "no background selected" — claimed to have a backdrop, and
     * every drop became a layer instead of a background. What matters here is what is actually on
     * screen: a picture, or a map/voyage/panorama that draws itself.
     */
    private function showsAPicture(Scene $scene): bool
    {
        return filled($scene->image_path) || $scene->drawsOwnBackdrop();
    }

    /** Dropped on the background slot. The teacher pointed at the background, so it is the background. */
    public function updatedDroppedBackground(): void
    {
        if ($this->isDroppedVideo('droppedBackground')) {
            $this->applyDroppedLoop('droppedBackground');

            return;
        }
        $path = $this->storeDroppedImage('droppedBackground');
        if ($path === null) {
            return;
        }

        $this->applyUploadedBackground($path);
    }

    /**
     * Validate and store a dropped picture, or say why not.
     *
     * Returns the stored path, or null when nothing should happen — and in that case it has already
     * told the teacher why. A drop has no modal and no field to hang an error message under, so a
     * failure that only lands in the error bag is a drop that appears to do nothing at all.
     */
    private function storeDroppedImage(string $property, ?string &$name = null): ?string
    {
        if (! $this->selectedSceneId) {
            $this->reset($property);
            $this->dispatch('toast', message: __('Select a scene first, then drop the picture on it.'), type: 'warning');

            return null;
        }

        try {
            $this->validate([
                $property => 'image|mimes:jpg,jpeg,png,webp,gif|max:'.UploadLimit::kilobytes(self::DROPPED_IMAGE_CEILING_BYTES),
            ]);
        } catch (ValidationException $e) {
            $this->reset($property);
            $this->dispatch('toast', message: $e->validator->errors()->first($property), type: 'error');

            return null;
        }

        // The name the teacher's file had on their desktop, captured before the reset. Laravel's
        // stored filename is a random hash, and a layer titled with one is unreadable in the
        // object list.
        $name = pathinfo((string) $this->{$property}->getClientOriginalName(), PATHINFO_FILENAME) ?: null;

        $path = WebpEncoder::storeUpload($this->{$property}, "lessons/{$this->lesson->id}/uploads");
        $this->reset($property);

        return $path ?: null;
    }

    public function openPaintingPicker(): void   // "Browse paintings" → set as the background
    {
        $this->paintingPickerMode = 'background';
        $this->openPaintingPickerCommon();
    }

    /** "Image" header button → pick a public-domain painting and drop it on as an image LAYER. */
    #[On('open-image-library')]
    public function openImageLibrary(): void
    {
        $this->paintingPickerMode = 'layer';
        $this->openPaintingPickerCommon();
    }

    /** Voyage inspector "+ Add image" → pick art to pin at the landfall as a stop image. */
    public function openStopImagePicker(): void
    {
        $this->paintingPickerMode = 'voyage_stop';
        $this->openPaintingPickerCommon();
        $this->seedLandfallImageSearch();
    }

    /**
     * "3D model" → search Sketchfab in OUR modal.
     *
     * This used to be a window.prompt asking for a pasted link, which sent the teacher off to
     * another site to hunt for a URL and copy it back. Same modal as the paintings, same grid,
     * same search box; only the source behind it differs.
     */
    public function openModelPicker(): void
    {
        $this->paintingPickerMode = 'model3d';
        $this->openPaintingPickerCommon();
        // Seed from what the scene is about, so the grid opens on something relevant.
        $scene = $this->selectedSceneModel();
        $this->paintingQuery = trim((string) ($scene?->location ?: $this->lesson->topic ?: ''));
        $this->revealSeededSearch();
    }

    /** Voyage inspector "Use a picture" → pick the art that travels this leg instead of a model. */
    public function openMarkerImagePicker(): void
    {
        $this->paintingPickerMode = 'voyage_marker';
        $this->openPaintingPickerCommon();
        $this->seedLandfallImageSearch();
    }

    /** Gallery inspector "+ Add image" → pick art to append to the gallery slideshow. */
    public function openGalleryImagePicker(): void
    {
        $this->paintingPickerMode = 'gallery_image';
        $this->openPaintingPickerCommon();
        $this->seedGalleryImageSearch();
    }

    /**
     * Seed the picker for whichever gallery the teacher opened it from.
     *
     * A voyage landfall seeds from its place name. A STANDALONE gallery scene has no place and no
     * voyage, so seeding it the landfall way produced an empty query — and because that seeder also
     * force-enables Commons search, the grid opened completely blank with "No paintings found".
     * Seed from the most specific text the teacher has already written instead.
     */
    private function seedGalleryImageSearch(): void
    {
        $scene = $this->selectedSceneModel();

        if ($scene?->kind === 'voyage') {
            $this->seedLandfallImageSearch();

            return;
        }

        $config = $scene?->config ?? [];
        $term = collect([
            $config['title'] ?? null,          // what the teacher called this gallery
            $scene?->location ?? null,          // the place, if the scene names one
            $this->lesson->topic ?? null,       // else the lesson's own subject
        ])->map(fn ($v) => trim((string) $v))->first(fn (string $v) => $v !== '') ?? '';

        $this->paintingQuery = $term;
        // Only reach past the corpus to Commons once there is something to search for; an empty
        // term with Commons on is exactly what produced the blank grid.
        $this->paintingCommonsLoaded = $term !== '';
        $this->revealSeededSearch();
    }

    /**
     * Auto-search the picker for a voyage landfall: pre-fill the query from the scene's place
     * (e.g. "Mauritius") and turn on Commons live-search, since landfalls are usually too obscure
     * for the paintings corpus. Runs AFTER openPaintingPickerCommon() (which clears both).
     */
    private function seedLandfallImageSearch(): void
    {
        $scene = $this->selectedSceneModel();
        // Place, minus any parenthetical qualifier: "Moordenaarsbaai (Golden Bay, NZ)" → "Moordenaarsbaai".
        $place = trim(preg_replace('/\s*\(.*$/', '', (string) ($scene?->location ?? '')));
        // Pair it with the voyage/explorer name so the search lands on PERIOD works ("Mauritius Abel
        // Tasman" → Tasman's chart of Mauritius) instead of the modern namesake (HMS Mauritius, 1942).
        $voyageName = trim((string) ($this->voyageDef()['name'] ?? ''));
        $this->paintingQuery = trim($place.' '.$voyageName);
        $this->paintingCommonsLoaded = true;   // landfalls are usually too obscure for the corpus alone
        $this->revealSeededSearch();
    }

    /**
     * Show the search bar whenever the picker was opened with a pre-filled query.
     *
     * The bar is hidden behind a magnifier by default, which is right for an unfiltered grid — but
     * a SEEDED grid is already filtered by a term the teacher never typed and cannot see. They are
     * then left guessing why a gallery called "The three ships" turned up nursery illustrations,
     * with no obvious way to change it. Reveal the term so it reads as an editable starting point.
     */
    private function revealSeededSearch(): void
    {
        $this->searchOpen = trim($this->paintingQuery) !== '';
    }

    /**
     * Teacher uploaded their own image in the Add-image modal — store it and apply it to whatever
     * the modal was opened for (landfall thumbnail, gallery image, or the scene background).
     * Fires automatically on file selection (wire:model="uploadImage").
     */
    public function updatedUploadImage(): void
    {
        $mode = $this->paintingPickerMode;

        // A video chosen in the picker is the scene's moving picture, the same as one dropped on the
        // canvas (Bart, 2026-11-21: "the upload image field must be an image" for a Marco Polo loop).
        // Landfall, marker and gallery images are pictures shown by URL, so a video has no place there.
        if ($this->isDroppedVideo('uploadImage')) {
            if (! $this->pickerTakesVideo()) {
                $this->reset('uploadImage');
                $this->addError('uploadImage', __('A video can only be a scene\'s moving picture. Choose a picture here.'));

                return;
            }
            $this->paintingPickerOpen = false;
            $this->applyDroppedLoop('uploadImage');

            return;
        }

        $this->validate(['uploadImage' => 'image|mimes:jpg,jpeg,png,webp,gif|max:8192']);   // 8 MB

        $this->paintingPickerOpen = false;

        // Landfall/gallery images are referenced by URL in scene config, so host them on Cloudinary
        // (falls back to local storage when Cloudinary isn't configured). The scene BACKGROUND uses a
        // relative image_path rendered via asset('storage/…'), so that one stays local for now.
        if (in_array($mode, ['voyage_stop', 'voyage_marker', 'gallery_image', 'checkpoint_image'], true)) {
            $cloud = app(\App\Services\CloudinaryService::class);
            $url = $cloud->configured()
                ? $cloud->uploadBytes($this->uploadImage->get(), "lessons/{$this->lesson->id}")
                : null;
            $url ??= '/storage/'.WebpEncoder::storeUpload($this->uploadImage, "lessons/{$this->lesson->id}/uploads");
            $this->reset('uploadImage');
            match ($mode) {
                'voyage_stop' => $this->addStopImage($url),
                'voyage_marker' => $this->setLegMarkerImage($url),
                'checkpoint_image' => $this->addPickedCheckpointImage($url),
                default => $this->addGalleryImage($url, ''),
            };

            return;
        }

        $name = pathinfo((string) $this->uploadImage->getClientOriginalName(), PATHINFO_FILENAME) ?: null;
        $path = WebpEncoder::storeUpload($this->uploadImage, "lessons/{$this->lesson->id}/uploads");
        $this->reset('uploadImage');

        // "Add an image on the slide" means a layer. This branch used to fall through to the
        // background, so a teacher's own picture replaced the backdrop it was meant to sit on.
        if ($mode === 'layer' && $this->selectedSceneId) {
            $this->cutOutWhite($path);
            $this->addLibraryImageLayer('/storage/'.$path, $name);

            return;
        }

        $this->applyUploadedBackground($path);
    }

    /** Set an uploaded image as the selected scene's flat background (map/narration scenes). */
    private function applyUploadedBackground(string $path): void
    {
        if (! $this->selectedSceneId) {
            return;
        }
        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);
        $cfg = $scene->config ?? [];
        unset($cfg['bg_embed']);   // an image background replaces any 3D / video embed
        $scene->update([
            'image_path' => $this->sceneImagePath($scene, $path),
            'shots' => $this->shotsPreservingArtwork($scene, $path),
            'skybox_image_path' => null,
            'scene_view' => 'slideshow',
            'status' => 'ready',
            'config' => $cfg,
        ]);
        $this->selectSceneInternal($scene->id);
    }

    /**
     * Reuse an image ALREADY in this lesson (from posterCandidates) as the selected scene's flat
     * background. Local /storage URLs reuse their path directly; external URLs (Cloudinary / gallery)
     * are fetched once into this lesson's uploads so the background stays a local storage path.
     */
    public function useLessonImageBackground(string $url): void
    {
        $url = trim($url);
        // Called from the browser, so the URL is checked against what we own — this reuses an
        // image the lesson already has, it is not a place to name an arbitrary host.
        if ($url === '' || ! $this->selectedSceneId || ! $this->isOwnImageUrl($url)) {
            return;
        }
        $path = $this->libraryImagePath($url);
        if ($path) {
            $this->applyUploadedBackground($path);
        }
    }

    /** Store an embed as the scene's background (mutually exclusive with an image/skybox). */
    private function applyBgEmbed(array $embed): void
    {
        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);
        $cfg = $scene->config ?? [];
        $cfg['bg_embed'] = $embed;
        $scene->update([
            'config' => $cfg,
            'image_path' => null,
            'skybox_image_path' => null,
            'scene_view' => 'embed',
            'status' => 'ready',
        ]);
        $this->selectSceneInternal($scene->id);
    }

    /** Set a Sketchfab 3D model (pasted model link or full <iframe> embed) as the scene background. */
    public function setSketchfabEmbed(string $input): void
    {
        if (! $this->selectedSceneId) {
            return;
        }
        $p = app(\App\Services\EmbedParser::class)->sketchfab($input);
        if (! $p) {
            $this->dispatch('toast', message: __('That doesn\'t look like a Sketchfab model link.'), type: 'warning');

            return;
        }
        // Autostart + gently autospin, and hide ALL viewer chrome so it reads as a clean background
        // (no controls, no info panel, no watermark link, no hint/help/AR/VR/settings/fullscreen).
        $p['src'] = $p['src'].'?'.http_build_query([
            'autostart' => 1,
            'autospin' => 0.2,
            'ui_controls' => 0,
            'ui_infos' => 0,
            'ui_watermark' => 0,
            'ui_watermark_link' => 0,
            'ui_hint' => 0,
            'ui_ar' => 0,
            'ui_help' => 0,
            'ui_settings' => 0,
            'ui_vr' => 0,
            'ui_fullscreen' => 0,
            'ui_annotations' => 0,
            'ui_stop' => 0,
            'scrollwheel' => 0,
            'dnt' => 1,
        ]);
        $this->applyBgEmbed($p);
    }

    /** Set a video (YouTube / Vimeo / pasted iframe) as the scene background, with default settings. */
    public function setVideoEmbed(string $input): void
    {
        if (! $this->selectedSceneId) {
            return;
        }
        $parser = app(\App\Services\EmbedParser::class);
        $p = $parser->video($input);
        if (! $p) {
            $this->dispatch('toast', message: __('Paste a YouTube, Vimeo or embed link.'), type: 'warning');

            return;
        }
        $p['embed_base'] = $p['src'];   // bare src, so settings can be re-applied later
        $p += ['autoplay' => true, 'start' => 0, 'end' => 0, 'fit' => 'cover', 'controls' => true];
        $p['src'] = $parser->embedVideoSrc($p, $p);
        $this->applyBgEmbed($p);
    }

    /** Live-update a video background's playback settings (autoplay / start / end / fit / controls). */
    public function setEmbedOptions(array $opts): void
    {
        if (! $this->selectedSceneId) {
            return;
        }
        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);
        $cfg = $scene->config ?? [];
        $e = $cfg['bg_embed'] ?? null;
        if (! is_array($e) || ($e['kind'] ?? '') !== 'video') {
            return;
        }
        $e['autoplay'] = (bool) ($opts['autoplay'] ?? $e['autoplay'] ?? true);
        $e['start'] = max(0, (int) ($opts['start'] ?? $e['start'] ?? 0));
        $e['end'] = max(0, (int) ($opts['end'] ?? $e['end'] ?? 0));
        $e['fit'] = in_array($opts['fit'] ?? '', ['cover', 'fit'], true) ? $opts['fit'] : ($e['fit'] ?? 'cover');
        $e['controls'] = (bool) ($opts['controls'] ?? $e['controls'] ?? true);
        $e['src'] = app(\App\Services\EmbedParser::class)->embedVideoSrc(
            ['provider' => $e['provider'] ?? 'other', 'src' => $e['embed_base'] ?? $e['src']],
            $e,
        );
        $cfg['bg_embed'] = $e;
        $scene->update(['config' => $cfg]);
        $this->selectSceneInternal($scene->id);
    }

    /** Remove an embed background (back to a plain/image background). */
    public function clearBgEmbed(): void
    {
        if (! $this->selectedSceneId) {
            return;
        }
        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);
        $cfg = $scene->config ?? [];
        unset($cfg['bg_embed']);
        // A video scene stays a video scene with its link cleared — it has no other stage to fall
        // back to. Any other scene goes back to a plain/image background.
        $scene->update(['config' => $cfg, 'scene_view' => $scene->kind === 'video' ? 'embed' : null]);
        $this->selectSceneInternal($scene->id);
    }

    private function openPaintingPickerCommon(): void
    {
        $this->paintingPickerOpen = true;
        $this->paintingCommonsLoaded = false;
        $this->paintingQuery = '';
        $this->paintingKind = 'library';   // our own pictures first (Bart, 2026-10-20)
        $this->paintingRegion = '';
        $this->matchTarget = [];
        $this->paintingReady = false;   // modal opens instantly; wire:init fills the grid
        $this->libraryCollectionReady = false;
        $this->searchOpen = false;
        $this->dispatch('painting-picker:open');
    }

    /** Thumbnail click → route to background-swap / add-as-layer / voyage-stop / gallery per mode. */
    public function applyPaintingChoice(string $source, string $key): void
    {
        // A library pick is a picture we already host, so it never goes through the
        // download-and-credit path the corpus and Commons need.
        if ($source === 'library') {
            $this->applyLibraryImage($key);

            return;
        }

        match ($this->paintingPickerMode) {
            'layer' => $this->applyPaintingAsLayer($source, $key),
            'voyage_stop' => $this->applyPaintingAsStopImage($source, $key),
            'voyage_marker' => $this->applyPaintingAsMarkerImage($source, $key),
            // A Sketchfab uid is all addEmbedLayer needs — EmbedParser reads the 32-hex id.
            'model3d' => $this->applyModelChoice($key),
            'gallery_image' => $this->applyPaintingAsGalleryImage($source, $key),
            'checkpoint_image' => $this->applyPaintingAsCheckpointImage($source, $key),
            default => $this->applyPaintingBackground($source, $key),
        };
    }

    /** Download a picked painting to lesson storage and pin it as this voyage leg's stop image. */
    public function applyPaintingAsStopImage(string $source, string $key): void
    {
        if (! $this->selectedSceneId) {
            return;
        }
        $this->paintingPickerOpen = false;
        $stored = $this->storePickedPainting($source, $key, 'stop');
        if ($stored) {
            $this->addStopImage($stored['url']);
        }
    }

    /** Drop the chosen Sketchfab model onto the scene as a free-positioned 3D layer. */
    public function applyModelChoice(string $uid): void
    {
        $this->paintingPickerOpen = false;
        $this->addEmbedLayer($uid, '3d');
    }

    /** Download a picked painting to lesson storage and make it this leg's travelling marker. */
    public function applyPaintingAsMarkerImage(string $source, string $key): void
    {
        if (! $this->selectedSceneId) {
            return;
        }
        $this->paintingPickerOpen = false;
        $stored = $this->storePickedPainting($source, $key, 'marker');
        if ($stored) {
            $this->setLegMarkerImage($stored['url']);
        }
    }

    /** Download a picked painting to lesson storage and append it to this gallery scene. */
    /** Download a picked painting into lesson storage and add it to the checkpoint the picker was opened for. */
    public function applyPaintingAsCheckpointImage(string $source, string $key): void
    {
        if (! $this->selectedSceneId) {
            return;
        }
        $this->paintingPickerOpen = false;
        $stored = $this->storePickedPainting($source, $key, 'checkpoint');
        if ($stored) {
            $this->addPickedCheckpointImage($stored['url'], $stored['credit']);
        }
    }

    public function applyPaintingAsGalleryImage(string $source, string $key): void
    {
        if (! $this->selectedSceneId) {
            return;
        }
        $this->paintingPickerOpen = false;
        $stored = $this->storePickedPainting($source, $key, 'gallery');
        if ($stored) {
            $this->addGalleryImage($stored['url'], $stored['credit']);
        }
    }

    /**
     * Download a picked corpus/Commons painting into lesson storage and return its public URL + a
     * one-line credit. Shared by the voyage stop-image and gallery-image flows so picked art is
     * stored locally (no student-runtime hotlinking), mirroring applyPaintingBackground().
     *
     * @return array{url:string,credit:string}|null
     */
    private function storePickedPainting(string $source, string $key, string $prefix): ?array
    {
        [$imageUrl, $credit, $fileStem] = match ($source) {
            'corpus' => $this->corpusPaintingPayload($key),
            'commons' => $this->commonsPaintingPayload($key),
            default => [null, null, null],
        };
        if (! $imageUrl) {
            $this->dispatch('toast', message: __('Painting not found. Try another one.'), type: 'warning');

            return null;
        }

        try {
            $response = \Illuminate\Support\Facades\Http::withHeaders([
                'User-Agent' => 'HistoryPortal/1.0 (historyportal.eu; lesson voyage images)',
            ])->timeout(30)->get($imageUrl.'?width=1600');
            if (! $response->successful() || $response->body() === '') {
                throw new \RuntimeException('HTTP '.$response->status());
            }
        } catch (\Throwable $e) {
            report($e);
            $this->dispatch('toast', message: __('We could not download that painting. Try another one.'), type: 'error');

            return null;
        }

        $creditLine = trim(($credit['title'] ?? '')
            .(! empty($credit['creator']) ? ' — '.$credit['creator'] : ''));

        // Host on Cloudinary (off our storage/bandwidth); fall back to a root-relative local path.
        $cloud = app(\App\Services\CloudinaryService::class);
        $url = $cloud->configured() ? $cloud->uploadBytes($response->body(), "lessons/{$this->lesson->id}") : null;
        if (! $url) {
            $ext = str_contains((string) $response->header('Content-Type'), 'png') ? 'png' : 'jpg';
            $path = "lessons/{$this->lesson->id}/voyage/{$prefix}-{$fileStem}.{$ext}";
            \Illuminate\Support\Facades\Storage::disk('public')->put($path, $response->body());
            // Root-relative (NOT Storage::url(), which prepends APP_URL → a host-fragile absolute URL).
            $url = '/storage/'.$path;
        }

        return ['url' => $url, 'credit' => $creditLine];
    }

    /**
     * Fill the scored grid AFTER the modal has painted (called via wire:init), so opening the
     * picker is instant. Derives the scene's match target — one LLM call, cached on the scene —
     * which is the slow bit that used to block the open.
     */
    public function preparePaintings(): void
    {
        // The Library tab (where the picker opens) scores nothing, so the LLM call waits until
        // a corpus tab needs it (paintingResults) instead of holding the skeleton up.
        if ($this->paintingKind !== 'library') {
            $this->deriveMatchTarget();
        }
        $this->paintingReady = true;
    }

    private function deriveMatchTarget(): void
    {
        $scene = $this->selectedSceneModel();
        if (! $scene) {
            return;
        }
        // Never the LLM inside a click: it took 38 s and the request died behind it. The stored
        // target when there is one, else the year-based one while a job tags the scene.
        try {
            $targets = app(\App\Services\Corpus\SceneMatchTargetService::class);
            $cached = $targets->cached($scene, $this->lesson);
            // One job per scene at a time, however often the picker is opened meanwhile.
            if ($cached === null && \Illuminate\Support\Facades\Cache::add("match-target-pending:{$scene->id}", true, 120)) {
                \App\Jobs\DeriveSceneMatchTarget::dispatch($scene->id);
            }
            $this->matchTarget = $cached ?? $targets->fallback($scene, $this->lesson);
        } catch (\Throwable $e) {
            report($e);
            $this->matchTarget = [];
        }
    }

    // ── Ink artwork library ──────────────────────────────────────────────
    // Teacher-imported public-domain SVGs (Wikimedia Commons / freesvg.org),
    // drawn line-by-line in the ink style. See App\Livewire\SvgAssetLibrary.

    public bool $svgLibraryOpen = false;

    #[On('open-svg-library')]
    public function openSvgLibrary(): void
    {
        $this->svgLibraryOpen = true;
    }

    /**
     * Best-effort numeric year for the selected scene, used to surface paintings that
     * depict the same era. Handles "1453", "1204 CE", "500 BCE", and "16th century"
     * (mapped to its mid-point, ~1550). Returns null when nothing parseable is present.
     */
    private function sceneApproxYear(): ?int
    {
        $raw = trim((string) ($this->selectedScene['year'] ?? ''));
        if ($raw === '') {
            return null;
        }

        $isBce = (bool) preg_match('/\b(BCE|BC)\b/i', $raw);

        if (preg_match('/(\d+)\s*(?:st|nd|rd|th)\s*century/i', $raw, $m)) {
            $century = (int) $m[1];
            $year = ($century - 1) * 100 + 50; // mid-point of the century
        } elseif (preg_match('/\b(\d{1,4})\b/', $raw, $m)) {
            $year = (int) $m[1];
        } else {
            return null;
        }

        return $isBce ? -$year : $year;
    }

    /**
     * Picker grid: curated corpus paintings first, then live Wikimedia Commons
     * results (depicts-search by topic QID + text search) to fill the grid.
     * Every tile is normalized to one shape so the blade renders a single list.
     *
     * @return \Illuminate\Support\Collection<int,array{source:string,key:string,thumb:string,title:string,caption:string}>
     */
    /** The tijdvak this lesson is set in (LibraryEra::forLesson); null when nothing says. */
    #[Computed]
    public function pickerEra(): ?string
    {
        return \App\Support\LibraryEra::forLesson($this->lesson);
    }

    /**
     * The picker's shelves, decided by the lesson's era: only sources that hold pictures of that
     * time. Prehistory has no paintings and no city plans, so it gets our own pictures and the
     * painted stage art; city plans exist for roughly 1500-1800 only. No "Everything": it ran
     * every slow search at once and mixed periods.
     *
     * @return list<array{0:string,1:string}>
     */
    #[Computed]
    public function pickerShelves(): array
    {
        $era = $this->pickerEra;
        $shelves = [['library', __('Library')]];
        if ($this->stageBundles() !== []) {
            $shelves[] = ['stage', __('Stage art')];
        }
        if ($era !== 'hunters-farmers') {
            $shelves[] = ['painting', __('Paintings')];
        }
        if ($era === null || in_array($era, ['discoverers-reformers', 'regents-rulers', 'wigs-revolutions'], true)) {
            $shelves[] = ['city_map', __('City plans')];
        }

        return $shelves;
    }

    /** A shelf the lesson's era does not offer (or a crafted value) falls back to the Library. */
    public function updatedPaintingKind(string $kind): void
    {
        if (! in_array($kind, array_column($this->pickerShelves, 0), true)) {
            $this->paintingKind = 'library';
        }
    }

    /** What a new 3D scene is built from: the painted bundle of the lesson's era, else the one its 3D scenes use, else the first there is. */
    #[Computed]
    public function eraStageBundle(): ?string
    {
        return \App\Support\LibraryEra::stageBundleFor($this->lesson)
            ?? $this->stageBundles()[0]
            ?? \App\Services\Stage25d\LibraryBundle::names()[0]
            ?? null;
    }

    /** @return list<string> the painted stage bundles this lesson's stage25d scenes use */
    private function stageBundles(): array
    {
        return $this->scenes
            ->filter(fn (Scene $s) => $s->kind === 'stage25d')
            ->map(fn (Scene $s) => $s->config['stage25d']['bundle'] ?? null)
            ->filter(fn ($b) => is_string($b))
            ->unique()
            ->values()
            ->all();
    }

    /**
     * The painted stage art of this lesson's bundles, in the lesson's era only.
     *
     * @return \Illuminate\Support\Collection<int,array<string,mixed>>
     */
    private function stageResults(): Collection
    {
        $term = mb_strtolower(trim($this->paintingQuery));
        $era = $this->pickerEra;

        return collect($this->stageBundles())
            ->flatMap(fn (string $bundle) => \App\Services\Stage25d\LibraryBundle::assets($bundle))
            ->filter(fn (array $a) => $era === null || \App\Support\LibraryEra::forLabel(is_string($a['era'] ?? null) ? $a['era'] : null) === $era)
            ->filter(fn (array $a) => $term === '' || str_contains(mb_strtolower($a['id'].' '.implode(' ', (array) ($a['tags'] ?? []))), $term))
            ->map(fn (array $a) => [
                'source' => 'library',
                'key' => $a['url'],
                'thumb' => $a['url'],
                'title' => \Illuminate\Support\Str::of($a['id'])->replaceMatches('/-\d+$/', '')->replace('-', ' ')->ucfirst()->toString(),
                'caption' => __('Stage art'),
                'kind' => 'library',
                'provenance' => __('Stage art'),
                'correctness' => null,
            ])
            ->unique('key')
            ->values();
    }

    #[Computed]
    public function paintingResults()
    {
        // Nothing to compute until the modal has painted and wire:init prep has run — keeps
        // opening the picker instant (the skeleton shows meanwhile).
        if (! $this->paintingPickerOpen || ! $this->paintingReady) {
            return collect();
        }

        // 3D models come from Sketchfab, not the artwork corpus — same modal, different shelf.
        if ($this->paintingPickerMode === 'model3d') {
            return $this->modelResults();
        }

        // "Library" is our own imagery — no corpus, no Commons.
        if ($this->paintingKind === 'library') {
            return $this->libraryResults();
        }
        if ($this->paintingKind === 'stage') {
            return $this->stageResults();
        }

        if ($this->matchTarget === []) {
            $this->deriveMatchTarget();
        }

        try {
            $term = trim($this->paintingQuery);
            $topicQid = preg_match('/^(?:figure|polity|event):(Q\d+)$/', (string) $this->lesson->topic_id, $m) ? $m[1] : null;
            $eventQid = preg_match('/^event:(Q\d+)$/', (string) $this->lesson->topic_id, $m) ? $m[1] : null;
            $location = trim((string) ($this->selectedScene['location'] ?? ''));

            $kind = $this->paintingKind ?: null;
            $target = $this->matchTarget;
            $preferRegions = $this->regionPreference();
            // Corpus failure (down, or the artworks table absent) must NOT take down the Commons
            // top-up below — obscure landfalls (Mauritius, Tonga) live on Commons, not the corpus.
            $corpus = collect();
            // The corpus lives on Supabase in us-east-2: a warm round trip is ~350ms and a search
            // that returns a full grid ~1.1s. Livewire re-evaluates this computed property on
            // EVERY render, so without a cache the same query is paid again on each keystroke,
            // each poll tick and each unrelated re-render. Commons has had a cache all along;
            // this gives the corpus the same treatment, keyed on everything that shapes the query.
            $corpusKey = 'picker.corpus.v1.'.md5(serialize([
                $term, $kind, $target, $preferRegions, $topicQid, $location,
                $this->sceneApproxYear(), self::PAINTING_GRID_LIMIT,
            ]));
            try {
                $corpus = Cache::remember($corpusKey, now()->addMinutes(15), fn () => \App\Models\Corpus\Topic::resilient(function () use ($term, $topicQid, $location, $kind, $target, $preferRegions) {
                    if ($term !== '') {
                        // Search: the term filters, but rank by the lesson's subject/region context so
                        // "Revolution" in a French-Revolution lesson floats French works to the top.
                        $found = \App\Models\Corpus\Artwork::matchScene(
                            [],                              // no core gate — the term is the filter
                            $target['themes'] ?? [],
                            $target['actor_qids'] ?? [],
                            $target['era'] ?? null,
                            self::PAINTING_GRID_LIMIT,
                            $kind,
                            $preferRegions,
                            $term,
                        )->get();

                        // Untagged works aren't in the scored index — fall back to a plain search only
                        // when the scored search finds nothing.
                        return $found->isNotEmpty()
                            ? $found
                            : \App\Models\Corpus\Artwork::search($term, self::PAINTING_GRID_LIMIT, $kind)->get();
                    }
                    // Match-scored view: gate on what the scene must SHOW (core tags), then rank by
                    // correctness (theme + actor + era + quality). This is the source-blind ranker.
                    if (! empty($target['core'])) {
                        $scored = \App\Models\Corpus\Artwork::matchScene(
                            $target['core'],
                            $target['themes'] ?? [],
                            $target['actor_qids'] ?? [],
                            $target['era'] ?? null,
                            self::PAINTING_GRID_LIMIT,
                            $kind,
                            $preferRegions,
                        )->get();
                        if ($scored->isNotEmpty()) {
                            return $scored;
                        }
                    }
                    // Fallback blend (no derived target, or the gate found nothing): depicts-by-topic
                    // + near-era + location cityscapes.
                    $suggested = collect();
                    if ($topicQid) {
                        $suggested = \App\Models\Corpus\Artwork::depicting($topicQid, self::PAINTING_GRID_LIMIT, $kind)->get();
                    }
                    $approxYear = $this->sceneApproxYear();
                    if ($approxYear !== null && $suggested->count() < self::PAINTING_GRID_LIMIT) {
                        $suggested = $suggested
                            ->concat(\App\Models\Corpus\Artwork::nearYear($approxYear, 60, self::PAINTING_GRID_LIMIT, $kind)->get())
                            ->unique('qid')
                            ->values();
                    }
                    if ($location !== '' && $suggested->count() < self::PAINTING_GRID_LIMIT) {
                        $suggested = $suggested
                            ->concat(\App\Models\Corpus\Artwork::search($location, self::PAINTING_GRID_LIMIT, $kind)->get())
                            ->unique('qid')
                            ->values();
                    }

                    return $suggested;
                }));
            } catch (\Throwable $corpusErr) {
                report($corpusErr);   // degrade to Commons-only rather than an empty grid
            }

            // Hand-matched story images (scraped → resolved to open Commons originals) lead the
            // grid for an event lesson — the teacher still sees the rest of the corpus below them.
            // Skipped while searching so a typed term keeps priority.
            if ($eventQid && $term === '') {
                $curated = \App\Models\Corpus\Topic::resilient(
                    fn () => \App\Models\Corpus\Artwork::storyFor($eventQid, self::PAINTING_GRID_LIMIT, $kind)->get()
                );
                if ($curated->isNotEmpty()) {
                    $corpus = $curated->concat($corpus)->unique('qid')->values()->take(self::PAINTING_GRID_LIMIT);
                }
            }

            // "Correctness n/m": soft criteria satisfied (themes + actors + era) out of the total.
            $softMax = count($target['themes'] ?? []) + count($target['actor_qids'] ?? []) + (! empty($target['era']) ? 1 : 0);

            $tiles = $corpus->map(fn ($art) => [
                'source' => 'corpus',
                'key' => $art->qid,
                'thumb' => $art->renditionUrl(self::PAINTING_THUMB_WIDTH),
                'title' => $art->title ?? __('Untitled'),
                'caption' => $art->caption(),
                'kind' => $art->kind,
                'provenance' => $art->collection ?: __('Wikimedia'),
                'correctness' => (isset($art->soft_hits) && $softMax > 0)
                    ? min($softMax, (int) $art->soft_hits).'/'.$softMax
                    : null,
            ]);

            // Top up from Commons live search — finds files the Wikidata harvest can't
            // (most Commons images have no Wikidata item of their own). City-map browsing
            // stays corpus-only: the curated Braun & Hogenberg set IS the map catalog.
            //
            // A TYPED term always reaches Commons, without waiting for the teacher to press a
            // button. The corpus is a sample, not a canon (it holds 94 Rembrandts but not The
            // Night Watch), so "nothing in the curated collection" was a dead end in front of an
            // archive that has the painting. Results are cached per term, so the cost lands once.
            $searchingWide = $term !== '' && mb_strlen($term) >= 3;
            if (($this->paintingCommonsLoaded || $searchingWide) && $this->paintingKind !== 'city_map' && $tiles->count() < self::PAINTING_GRID_LIMIT) {
                $commons = app(\App\Services\CommonsImageService::class);
                $live = collect();
                // Landfall art is often maps / engravings / views, not "paintings" — appending that
                // word buries the good period results, so search the raw term for voyage modes.
                $isLandfall = in_array($this->paintingPickerMode, ['voyage_stop', 'gallery_image', 'checkpoint_image'], true);
                if ($term !== '') {
                    $live = collect($commons->searchText($isLandfall ? $term : $term.' painting'));
                } else {
                    if ($topicQid) {
                        $live = collect($commons->searchDepicting($topicQid));
                    }
                    if ($location !== '') {
                        $live = $live->concat($commons->searchText($location.' painting'));
                    }
                }
                // Remember a throttle so the empty grid can say so. "No paintings found" in front
                // of an archive that HAS the painting is the worst answer we can give.
                $this->paintingSearchThrottled = $commons->lastError === 'throttled';
                $tiles = $tiles->concat($live->unique('file_title')->map(fn ($f) => [
                    'source' => 'commons',
                    'key' => $f['file_title'],
                    'thumb' => $f['thumb_url'],
                    'title' => $f['title'],
                    'caption' => trim(($f['artist'] ?? '').' · '.$f['license'], ' ·'),
                    'kind' => 'painting',
                    'provenance' => __('Wikimedia Commons'),
                    'correctness' => null,
                ]));
            }

            $grid = $tiles->unique(fn ($t) => mb_strtolower($t['title']))
                ->take(self::PAINTING_GRID_LIMIT)
                ->values();

            // A source tab shows its source or its empty state, which offers the Commons search:
            // falling back to the library there made every tab look the same (Bart, 2026-10-16).
            return $grid;
        } catch (\Throwable $e) {
            // Corpus / Commons unavailable (e.g. a dropped Supabase pooler connection that didn't
            // recover on the single retry): the picker still OPENS instead of rendering a 500 that
            // reads as "can't open Browse paintings".
            report($e);

            return collect();
        }
    }

    /**
     * Sketchfab search results shaped like painting tiles, so the existing grid renders them
     * unchanged. The author's name rides in the caption — attribution travels with the model.
     *
     * @return \Illuminate\Support\Collection<int,array<string,mixed>>
     */
    private function modelResults(): Collection
    {
        $term = trim($this->paintingQuery);
        if ($term === '') {
            return collect();
        }

        $sketchfab = app(\App\Services\SketchfabService::class);
        $models = $sketchfab->search($term, self::PAINTING_GRID_LIMIT);
        $this->paintingSearchThrottled = $sketchfab->lastError === 'throttled';

        return collect($models)->map(fn (array $m) => [
            'source' => 'sketchfab',
            'key' => $m['uid'],
            'thumb' => $m['thumb'],
            'title' => $m['name'],
            'caption' => trim($m['author'].($m['license'] !== '' ? ' · '.$m['license'] : ''), ' ·'),
            'kind' => '3d',
            'provenance' => 'Sketchfab',
            'correctness' => null,
        ])->values();
    }

    /**
     * The Library shelf: pictures we already have. This lesson's own imagery comes first (the
     * teacher just put it there, so it is the likeliest pick), then everything on our Cloudinary
     * account. Shaped like painting tiles so the one grid renders all three shelves.
     *
     * This is also the fallback when the corpus and Commons both come up empty — "nothing found"
     * in front of a collection we own is a dead end we can always avoid.
     *
     * @return \Illuminate\Support\Collection<int,array<string,mixed>>
     */
    private function libraryResults(): Collection
    {
        $term = trim($this->paintingQuery);
        $cloud = app(\App\Services\CloudinaryService::class);

        $tiles = collect($this->lesson->posterCandidates())
            ->filter(fn (array $c) => $term === '' || mb_stripos($c['label'].' '.$c['url'], $term) !== false)
            ->map(fn (array $c) => [
                'source' => 'library',
                'key' => $c['url'],
                'thumb' => $cloud->thumb($this->libraryImageSrc($c['url'])),
                'title' => $c['label'],
                'caption' => __('In this lesson'),
                'kind' => 'library',
                'provenance' => __('This lesson'),
                'correctness' => null,
            ]);

        // A lesson image that lives on Cloudinary appears in both shelves under two different
        // delivery transforms, so the same picture would show up twice. The public id (the last
        // path segment) is what identifies it; a local /storage image dedupes on its own URL.
        $identity = fn (array $t) => str_contains($t['key'], 'res.cloudinary.com')
            ? pathinfo((string) parse_url($t['key'], PHP_URL_PATH), PATHINFO_FILENAME)
            : $t['key'];
        $tiles = $tiles->unique($identity)->values();

        // Our collection is one slow search (up to 20 s on a cold cache), so the lesson's own
        // shelf renders first and the collection follows via wire:init (loadLibraryCollection).
        if (! $this->libraryCollectionReady) {
            return $tiles;
        }

        // Only the collection is capped: every picture of THIS lesson stays findable.
        $own = $tiles->map($identity)->flip();
        // Only pictures whose folder belongs to the lesson's era (config lesson-taxonomy.library_eras):
        // a prehistory lesson must not be offered Tasman's ships. A folder with no era is left out
        // once the era is known; an unknown era shows the whole collection.
        $era = $this->pickerEra;
        $collection = collect($cloud->library($term))
            ->filter(fn (array $img) => $era === null
                || \App\Support\LibraryEra::resolve(null, preg_match('#history-line/[^/]+/([^/]+)/#', $img['public_id'] ?? '', $m) ? $m[1] : null) === $era)
            ->map(fn (array $img) => [
                'source' => 'library',
                'key' => $img['url'],
                'thumb' => $img['thumb'],
                'title' => $img['title'],
                'caption' => __('Our collection'),
                'kind' => 'library',
                'provenance' => __('Our collection'),
                'correctness' => null,
            ])
            ->reject(fn (array $t) => $own->has($identity($t)))
            ->unique($identity)
            ->take(self::PAINTING_GRID_LIMIT);

        return $tiles->concat($collection)->values();
    }

    /**
     * The 3 s wire:poll. A render is the whole editor (about 1 MB on a long lesson, a long morph in
     * the browser), and the teacher's clicks queue behind it on shared hosting, so the editor froze.
     * So the poll renders only when the lesson changed under it (a job finished a scene, a picture
     * landed: lessonFingerprint), or when a painting shelf's real match target has landed. The two
     * status checks only dispatch events to the canvas, which go out without a render.
     */
    public function poll(): void
    {
        $selected = $this->selectedSceneId ? $this->lesson->scenes()->find($this->selectedSceneId) : null;
        $this->pollWorldStatus($selected);
        $this->pollSceneReady($selected);

        if ($this->paintingPickerOpen) {
            // Nothing else the poll refreshes is visible under the picker (and a render recomputes its grid).
            if (! (in_array($this->paintingKind, ['painting', 'city_map'], true) && $this->adoptLandedMatchTarget())) {
                $this->skipQuietRender();
            }

            return;
        }
        if ($this->lessonFingerprint() === $this->renderedFingerprint) {
            $this->skipQuietRender();
        }
    }

    /** Calls that may go out without a render (they change nothing the editor draws, or draw it later). */
    private const QUIET_CALLS = ['poll', 'saveStage25dStill', 'startEditStep'];   // startEditStep: the undo's gesture marker rides along with saves (editor/edit-steps.js)

    /**
     * A call that changes nothing the server draws: a quiet one, or a stage25d layer moved, sized, turned, faded or
     * posed on the stage, or a ground strip's values (`stage25d:layer` without a new picture, depth, keys or motion),
     * which the stage and its Format panel already show.
     *
     * @param  array<string,mixed>  $call
     */
    private function isQuietCall(array $call): bool
    {
        if (in_array($call['method'] ?? null, self::QUIET_CALLS, true)) {
            return true;
        }
        if (($call['method'] ?? null) === 'setTimeline') {   // keys on stage layers only: its own tracks are what the request found
            return is_array($call['params'][0] ?? null) && $this->selectedScene !== null
                && $this->storedTimeline($call['params'][0]) == $this->timelineAtStart();
        }
        if (($call['method'] ?? null) === '__dispatch' && ($call['params'][0] ?? null) === 'stage25d:soil') {
            return true;   // the soil colour: the stage shows it already
        }
        $patch = ($call['params'][1] ?? [])['patch'] ?? null;
        if (($call['method'] ?? null) !== '__dispatch' || ($call['params'][0] ?? null) !== 'stage25d:layer' || ! is_array($patch) || $patch === []) {
            return false;
        }
        // a ground strip's distance, size or opacity, not another picture
        $band = $patch['band'] ?? null;
        if (is_array($band) && count($patch) === 1) {
            return array_diff(array_keys($band), ['index', 'x', 'z', 'scale', 'opacity']) === [];
        }

        return array_diff(array_keys($patch), [...LayerKeys::FIELDS, 'water']) === [];   // water: the stage shows it already
    }

    /**
     * Skip this request's render, unless a teacher's action rode along: Livewire sends calls made at the same moment
     * in one request (the poll tick and a selection, say), and a skipped render would swallow that action's change.
     */
    protected function skipQuietRender(): void
    {
        foreach ((array) request()->input('components', []) as $component) {
            $memo = json_decode((string) ($component['snapshot'] ?? '{}'), true)['memo'] ?? [];
            if (($memo['id'] ?? null) !== $this->getId()) {
                continue;
            }
            $loud = array_filter((array) ($component['calls'] ?? []), fn ($call) => ! $this->isQuietCall((array) $call));
            if (! empty($component['updates']) || $loud !== []) {
                return;
            }
        }
        $this->skipRender();
    }

    /** What the scene rail last drew (SceneRail::fingerprint). */
    #[Locked]
    public ?string $railShown = null;

    /** The lesson as the editor last drew it (lessonFingerprint): the poll renders only when it changed. */
    #[Locked]
    public ?string $renderedFingerprint = null;

    /** What a render shows of the lesson changes with: its scenes (added, removed, a status, a picture: each bumps
     *  updated_at) and the lesson row itself. One small query each. */
    protected function lessonFingerprint(): string
    {
        $scenes = $this->lesson->scenes()->orderBy('id')->get(['id', 'status', 'updated_at'])
            ->map(fn (Scene $s) => $s->id.':'.$s->status.':'.$s->updated_at?->getTimestamp())->implode(',');

        return md5($scenes.'|'.Lesson::query()->whereKey($this->lesson->id)->value('updated_at'));
    }

    private function adoptLandedMatchTarget(): bool
    {
        $scene = $this->selectedSceneModel();
        $landed = $scene ? app(\App\Services\Corpus\SceneMatchTargetService::class)->cached($scene, $this->lesson) : null;
        if ($landed === null || $landed === $this->matchTarget) {
            return false;
        }
        $this->matchTarget = $landed;
        unset($this->paintingResults);

        return true;
    }

    /** wire:init after the lesson's own shelf has painted: now fetch our Cloudinary collection. */
    public function loadLibraryCollection(): void
    {
        $this->libraryCollectionReady = true;
    }

    /**
     * Use one of our own pictures — routed to whatever the picker was opened for. Nothing is
     * downloaded from a third party here: the image is already on our CDN or our public disk.
     */
    private function applyLibraryImage(string $url): void
    {
        $url = trim($url);
        // The key arrives from the browser, so it is checked against what we actually own rather
        // than trusted — otherwise this would fetch any URL a crafted call names.
        if ($url === '' || ! $this->selectedSceneId || ! $this->isOwnImageUrl($url)) {
            return;
        }
        $this->paintingPickerOpen = false;

        match ($this->paintingPickerMode) {
            'layer' => $this->addLibraryImageLayer($url),
            'voyage_stop' => $this->addStopImage($url),
            'voyage_marker' => $this->setLegMarkerImage($url),
            'gallery_image' => $this->addGalleryImage($url),
            'checkpoint_image' => $this->addPickedCheckpointImage($url),
            default => $this->useLessonImageBackground($url),
        };
    }

    /**
     * Drop one of our own pictures on the slide as an editable image layer. Mirrors
     * applyPaintingAsLayer(), minus the download and the attribution — this picture is ours.
     */
    /** @return int|null the new layer's asset id, or null when the picture could not be used */
    private function addLibraryImageLayer(string $url, ?string $title = null, ?float $x = null, ?float $y = null): ?int
    {
        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);

        // No backdrop requirement. A layer used to be refused unless the scene already had one,
        // which was wrong in three ways at once: icons reach attachArtwork() directly and were
        // never checked, so the same product refused a painting and accepted a camel; a slideshow
        // scene shows pictures without carrying an image_path, so a teacher looking straight at
        // artwork was told to "generate a scene background first"; and building a scene by placing
        // the figure before the backdrop is a perfectly ordinary way to work. Bart: "Should add
        // icons as layers regardless if there's a background image."
        //
        // A scene with nothing behind it still has background_color, so a layer always has
        // something to sit on.
        $path = $this->libraryImagePath($url);
        if (! $path) {
            $this->dispatch('toast', message: __('We could not use that image. Try another one.'), type: 'error');

            return null;
        }

        // The layer machinery (move / scale / reorder / delete) is keyed on an SvgAsset, so wrap
        // the picture in one. The URL is the dedupe key, hashed to fit the source_ref column.
        $asset = $this->upsertPictureAsset('library', md5($url), [
            'source_url' => $url,
            // A dropped file passes its own name. Without it the title falls back to the URL's
            // filename, which for an upload is Laravel's random hash — the object list would list
            // the teacher's picture as "lAgWKTCXn8FpkeFGMVJ".
            'title' => $title ?: (pathinfo((string) parse_url($url, PHP_URL_PATH), PATHINFO_FILENAME) ?: __('Image')),
            'license' => 'own',
            'attribution' => null,
            'svg_path' => $path,
        ]);

        $this->attachArtwork($asset->id, $x, $y);

        return $asset->id;
    }

    /**
     * The asset behind a picture layer, created or refreshed.
     *
     * withTrashed, because (user, source, source_ref) is unique and a soft delete leaves the row
     * in place: a plain updateOrCreate on a picture the teacher had deleted inserted a second one
     * and died on the constraint — a 500 in the middle of "add an image". Picking it again is a
     * perfectly reasonable way to say "I want it back", so un-delete it.
     */
    private function upsertPictureAsset(string $source, string $ref, array $attributes): \App\Models\SvgAsset
    {
        $asset = \App\Models\SvgAsset::withTrashed()->firstOrNew([
            'user_id' => (int) auth()->id(),
            'source' => $source,
            'source_ref' => $ref,
        ]);

        $asset->fill($attributes)->forceFill(['deleted_at' => null])->save();

        return $asset;
    }

    /**
     * Public-disk path for an image we already own — what a scene background and an artwork layer
     * both store. An image already on the public disk is reused where it lies; the other two homes
     * our own pictures have (public/ itself, for imagery a lesson builder shipped, and our
     * Cloudinary CDN) are copied into this lesson's uploads once.
     */
    private function libraryImagePath(string $url): ?string
    {
        $relative = $this->ownRelativePath($url);
        if ($relative !== null) {
            $disk = \Illuminate\Support\Facades\Storage::disk('public');
            if ($disk->exists($relative)) {
                return $relative;
            }

            // public/lessons/<slug>/… — shipped with the lesson, next to the public disk rather
            // than on it. The storage disk cannot see those files, so copy the bytes in.
            $absolute = public_path($relative);

            return is_file($absolute)
                ? $this->storeLibraryImage((string) file_get_contents($absolute), pathinfo($absolute, PATHINFO_EXTENSION))
                : null;
        }

        try {
            $resp = \Illuminate\Support\Facades\Http::timeout(15)->get($url);
            if (! $resp->successful() || $resp->body() === '') {
                return null;
            }

            return $this->storeLibraryImage($resp->body(), pathinfo((string) parse_url($url, PHP_URL_PATH), PATHINFO_EXTENSION));
        } catch (\Throwable $e) {
            report($e);   // network / decode failure

            return null;
        }
    }

    /** Copy a picture we own into this lesson's uploads and return its public-disk path. */
    private function storeLibraryImage(string $bytes, string $extension): string
    {
        $ext = strtolower($extension);
        if (! in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif'], true)) {
            $ext = 'jpg';
        }
        $path = "lessons/{$this->lesson->id}/uploads/reuse-".\Illuminate\Support\Str::random(10).'.'.$ext;
        \Illuminate\Support\Facades\Storage::disk('public')->put($path, $bytes);

        return $path;
    }

    /**
     * Is this a picture we host? Our own public disk and our own Cloudinary cloud always are, and
     * so is anything already sitting in this lesson (a gallery image may be hosted elsewhere).
     */
    private function isOwnImageUrl(string $url): bool
    {
        $cloud = app(\App\Services\CloudinaryService::class)->cloudName();
        if ($this->ownRelativePath($url) !== null
            || ($cloud && str_starts_with($url, "https://res.cloudinary.com/{$cloud}/"))) {
            return true;
        }

        return collect($this->lesson->posterCandidates())->contains(fn (array $c) => $c['url'] === $url);
    }

    /**
     * The path behind an image reference of ours, relative to the public root, or null when it
     * names another host. Voyage and gallery configs hold every shape: a /storage URL, a
     * root-relative public path ("/lessons/tasman/mauritius-voc.jpg"), and the bare path with no
     * leading slash — the last two were fetched over HTTP as if they were URLs, which sent the
     * picker looking for a host called "lessons" and told the teacher the image was unusable.
     */
    private function ownRelativePath(string $url): ?string
    {
        $path = preg_match('#/storage/(.+)$#', $url, $m)
            ? rawurldecode($m[1])
            : (preg_match('#^[a-z][a-z0-9+.-]*://#i', $url) ? null : ltrim($url, '/'));

        // "/storage/../../.env" is a path on the disk too. It is not one of ours.
        return ($path === null || $path === '' || str_contains($path, '..')) ? null : $path;
    }

    /**
     * Display URL for a library tile. Same shapes as ownRelativePath() — a bare path would
     * otherwise resolve against the wizard's own URL and render as a broken thumbnail.
     */
    private function libraryImageSrc(string $url): string
    {
        if (preg_match('#^([a-z][a-z0-9+.-]*://|/)#i', $url)) {
            return $url;
        }

        $disk = \Illuminate\Support\Facades\Storage::disk('public');

        return $disk->exists($url) ? $disk->url($url) : '/'.$url;
    }

    public function applyPaintingBackground(string $source, string $key): void
    {
        if (! $this->selectedSceneId) {
            return;
        }

        // Dismiss immediately: a download can take a while, and a poll response must not leave
        // the picker covering the scene after the teacher has made a choice.
        $this->paintingPickerOpen = false;

        [$imageUrl, $credit, $fileStem] = match ($source) {
            'corpus' => $this->corpusPaintingPayload($key),
            'commons' => $this->commonsPaintingPayload($key),
            default => [null, null, null],
        };
        if (! $imageUrl) {
            $this->dispatch('toast', message: __('Painting not found. Try another one.'), type: 'warning');

            return;
        }

        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);

        try {
            $response = \Illuminate\Support\Facades\Http::withHeaders([
                'User-Agent' => 'HistoryPortal/1.0 (historyportal.eu; lesson backgrounds)',
            ])->timeout(30)->get($imageUrl.'?width=1920');
            if (! $response->successful() || $response->body() === '') {
                throw new \RuntimeException('HTTP '.$response->status());
            }
        } catch (\Throwable $e) {
            report($e);
            $this->dispatch('toast', message: __('We could not download that painting. Try another one.'), type: 'error');

            return;
        }

        $ext = str_contains((string) $response->header('Content-Type'), 'png') ? 'png' : 'jpg';
        $path = "lessons/{$this->lesson->id}/paintings/{$fileStem}.{$ext}";
        \Illuminate\Support\Facades\Storage::disk('public')->put($path, $response->body());

        // Now the file is local, its SHAPE can be measured — the one signal the corpus cannot give.
        // Corpus artworks carry tags but no dimensions, so a full-length standing portrait tagged
        // {battle, soldiers, war} came through as 'center' and rendered cropped to the sitter's
        // waist. Upgrade to a top crop whenever the pixels say portrait, keeping any 'top' the
        // tags or title already established.
        $focus = $credit['focus'] ?? PortraitFocus::CENTER;
        if ($focus !== PortraitFocus::TOP) {
            $size = @getimagesize(\Illuminate\Support\Facades\Storage::disk('public')->path($path));
            if ($size !== false && PortraitFocus::isPortraitShape($size[0] ?? null, $size[1] ?? null)) {
                $focus = PortraitFocus::TOP;
            }
        }
        $credit['focus'] = $focus;

        $config = array_merge($scene->config ?? [], [
            'background_source' => 'painting',
            'background_credit' => $credit,
            'background_focus' => $focus,   // 'top' anchors portraits
        ]);
        // City plans double as layout ground truth: the image/3D pipeline reads
        // config.layout_reference to keep generated streets & squares historically placed.
        if (($credit['kind'] ?? null) === 'city_map') {
            $config['layout_reference'] = [
                'type' => 'historical_city_plan',
                'title' => $credit['title'],
                'city' => $credit['city'] ?? null,
                'atlas' => $credit['atlas'] ?? null,
                'image_url' => $credit['source_url'],
            ];
        }

        $scene->update([
            'image_path' => $this->sceneImagePath($scene, $path),
            // A painting replaces the storyboard, but keep any clipart the teacher attached.
            'shots' => $this->shotsPreservingArtwork($scene, $path),
            // A generated equirectangular skybox belongs to the old background and can otherwise
            // reappear when the canvas or its view mode refreshes.
            'skybox_image_path' => null,
            'skybox_candidates' => null,
            'scene_view' => 'slideshow', // paintings are flat images
            'config' => $config,
            'status' => 'ready',
            'upscale_status' => null,
            'error_message' => null,
        ]);

        $this->selectSceneInternal($scene->id);
    }

    /**
     * Add the chosen corpus/Commons painting as an editable IMAGE LAYER on the scene — above the
     * background, below the text — instead of replacing the background. The download is stored and
     * wrapped in an SvgAsset so it reuses the whole clipart-layer machinery (move / scale / reorder
     * / delete via the object list), then attached with attachArtwork().
     */
    public function applyPaintingAsLayer(string $source, string $key): void
    {
        if (! $this->selectedSceneId) {
            return;
        }
        $this->paintingPickerOpen = false;

        [$imageUrl, $credit, $fileStem] = match ($source) {
            'corpus' => $this->corpusPaintingPayload($key),
            'commons' => $this->commonsPaintingPayload($key),
            default => [null, null, null],
        };
        if (! $imageUrl) {
            $this->dispatch('toast', message: __('Painting not found. Try another one.'), type: 'warning');

            return;
        }

        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);
        // No backdrop requirement here either — see addLibraryImageLayer(). This check and the one
        // there were meant to "agree with attachArtwork", and never did: attachArtwork has no such
        // guard, so icons were always allowed and only pictures were refused.

        try {
            $response = \Illuminate\Support\Facades\Http::withHeaders([
                'User-Agent' => 'HistoryPortal/1.0 (historyportal.eu; lesson image layers)',
            ])->timeout(30)->get($imageUrl.'?width=1600');
            if (! $response->successful() || $response->body() === '') {
                throw new \RuntimeException('HTTP '.$response->status());
            }
        } catch (\Throwable $e) {
            report($e);
            $this->dispatch('toast', message: __('We could not download that painting. Try another one.'), type: 'error');

            return;
        }

        $ext = str_contains((string) $response->header('Content-Type'), 'png') ? 'png' : 'jpg';
        $path = "lessons/{$this->lesson->id}/paintings/layer-{$fileStem}.{$ext}";
        \Illuminate\Support\Facades\Storage::disk('public')->put($path, $response->body());

        // Wrap the painting in an asset so it becomes a first-class artwork layer (move / scale /
        // reorder / delete). Deduped on the (user, source, source_ref) unique key; a Commons file
        // title is bounded, so only a hand-built key long enough to overflow the column is hashed.
        $asset = $this->upsertPictureAsset(
            'commons',
            'painting:'.(mb_strlen($key) > 200 ? md5($key) : $key),
            [
                'source_url' => $credit['source_url'] ?? '',
                'title' => $credit['title'] ?? __('Painting'),
                'license' => $credit['license'] ?? 'Public domain',
                'attribution' => $credit['creator'] ?? null,
                'svg_path' => $path,
            ],
        );

        $this->attachArtwork($asset->id);   // appends it to shots[0].layers (below text) + reloads the scene
    }

    /** @return array{0:?string,1:?array,2:?string} [imageUrl base, credit payload, storage file stem] */
    private function corpusPaintingPayload(string $key): array
    {
        // Keys are Wikidata QIDs, synthetic ids ('bh-12345'), or synthetic 'commons:<filename>'
        // qids whose filenames carry spaces, accents, apostrophes and punctuation
        // (e.g. "commons:Anon - 'Les Noyades de Nantes' … c. 1799.jpg"). find() is a parameterized
        // lookup and the file stem is separately sanitised, so we only bound the length and reject
        // control characters here — a strict allowlist silently dropped every Commons-ingested work.
        if (mb_strlen($key) > 200 || preg_match('/[\x00-\x1F\x7F]/', $key)) {
            return [null, null, null];
        }
        $artwork = \App\Models\Corpus\Topic::resilient(
            fn () => \App\Models\Corpus\Artwork::find($key)
        );
        if (! $artwork) {
            return [null, null, null];
        }

        $tagList = is_array($artwork->tags)
            ? $artwork->tags
            : array_filter(explode(',', trim((string) $artwork->tags, '{}')));

        return [$artwork->image_url, [
            'kind' => $artwork->kind,
            'qid' => $artwork->qid,
            'title' => $artwork->title,
            'creator' => $artwork->creator_name,
            'year' => $artwork->inception_year,
            'city' => $artwork->extra['city'] ?? null,
            'atlas' => $artwork->extra['atlas'] ?? null,
            'license' => 'public domain',
            'source' => 'Wikimedia Commons',
            'source_url' => $artwork->image_url,
            // A cover-fit into the 16:9 stage decapitates a centred sitter, so portraits anchor top.
            'focus' => PortraitFocus::forTags($tagList),
        ], preg_replace('/[^A-Za-z0-9_-]/', '-', $key)];
    }

    /** @return array{0:?string,1:?array,2:?string} */
    private function commonsPaintingPayload(string $fileTitle): array
    {
        $meta = app(\App\Services\CommonsImageService::class)->fileMeta($fileTitle);
        if (! $meta) {
            return [null, null, null];
        }

        return [$meta['image_url'], [
            'kind' => 'painting',
            'file_title' => $meta['file_title'],
            'title' => $meta['title'],
            'creator' => $meta['artist'],
            'license' => $meta['license'],
            'source' => 'Wikimedia Commons',
            'source_url' => $meta['file_page'],
            // Commons files carry no corpus tags, so the portrait test uses the title and the canvas
            // shape. Omitting this was the bug behind a teacher-picked Columbus portrait rendering
            // with his face cropped out of frame.
            'focus' => PortraitFocus::forImage(
                $meta['title'].' '.$meta['file_title'],
                $meta['width'] ?? null,
                $meta['height'] ?? null,
            ),
        ], 'commons-'.substr(md5($meta['file_title']), 0, 12)];
    }

    /**
     * Set the scene background from a pasted image URL — downloads it into lesson storage
     * (no student-runtime hotlinking) and records the source.
     */
    public function applyImageUrl(int $sceneId, string $url): void
    {
        $url = trim($url);
        $guard = app(SafeOutboundUrl::class);
        if (! $guard->isAllowed($url)) {
            $this->dispatch('toast', message: __('Enter a valid public image URL (http/https).'), type: 'warning');

            return;
        }
        $scene = $this->lesson->scenes()->findOrFail($sceneId);

        try {
            $response = \Illuminate\Support\Facades\Http::withHeaders([
                'User-Agent' => 'HistoryPortal/1.0 (historyportal.eu; lesson backgrounds)',
            ])
                // Image URLs redirect constantly (http→https, CDN shuffles), so redirects stay ON —
                // but every hop is re-checked, because validating only the URL the teacher typed let
                // a public host 302 the request into internal space after the guard had passed.
                ->withOptions(['allow_redirects' => $guard->redirectGuard()])
                ->timeout(30)->get($url);
            $type = (string) $response->header('Content-Type');
            if (! $response->successful() || ! str_starts_with($type, 'image/') || $response->body() === '') {
                throw new \RuntimeException('not an image ('.$type.')');
            }
        } catch (\Throwable $e) {
            report($e);
            $this->dispatch('toast', message: __('We could not load that image. Check the link.'), type: 'error');

            return;
        }

        $ext = str_contains($type, 'png') ? 'png' : (str_contains($type, 'webp') ? 'webp' : 'jpg');
        $path = "lessons/{$this->lesson->id}/url/".substr(md5($url), 0, 12).".{$ext}";
        \Illuminate\Support\Facades\Storage::disk('public')->put($path, $response->body());

        $scene->update([
            'image_path' => $this->sceneImagePath($scene, $path),
            // Keep any clipart the teacher attached when swapping to a pasted-URL background.
            'shots' => $this->shotsPreservingArtwork($scene, $path),
            'skybox_image_path' => null,
            'skybox_candidates' => null,
            'scene_view' => 'slideshow',
            'config' => array_merge($scene->config ?? [], [
                'background_source' => 'url',
                'background_credit' => ['kind' => 'url', 'source_url' => $url],
            ]),
            'status' => 'ready',
            'upscale_status' => null,
            'error_message' => null,
        ]);

        if ($this->selectedSceneId === $sceneId) {
            $this->selectSceneInternal($sceneId);
        }
        $this->dispatch('toast', message: __('Image set as the scene background.'), type: 'success');
    }

    /**
     * Summarize the scene's narration into a short bullet list and drop it onto the slide
     * as a frosted-glass text card (auto-blurs the moving image behind it).
     */
    public function summarizeScriptToList(int $sceneId): void
    {
        if ($this->guestDemoCannotGenerate()) {
            return;
        }

        $scene = $this->lesson->scenes()->findOrFail($sceneId);
        $script = trim((string) $scene->script_segment);
        if ($script === '') {
            $this->dispatch('toast', message: __('This scene has no script to summarize yet.'), type: 'warning');

            return;
        }

        try {
            $result = app(\App\Services\OpenAiLlmService::class)->json(
                'You condense a lesson narration into an on-screen summary for students. '
                .'Return JSON {"points": ["…"]} with 3 to 5 very short bullet points, max ~8 words each, '
                .'plain text (no markdown, no leading bullets/numbers), in the SAME language as the narration.',
                $script,
            );
        } catch (\Throwable $e) {
            report($e);
            $this->dispatch('toast', message: __('We could not summarise the script. Please try again.'), type: 'error');

            return;
        }

        $points = collect($result['points'] ?? [])
            ->filter(fn ($p) => is_string($p) && trim($p) !== '')
            ->map(fn ($p) => mb_substr(trim(preg_replace('/^[\s\-\*•\d\.\)]+/u', '', $p)), 0, 120))
            ->filter()
            ->take(6)
            ->values()
            ->all();

        if ($points === []) {
            $this->dispatch('toast', message: __('The summary came back empty. Please try again.'), type: 'warning');

            return;
        }

        $texts = $scene->config['texts'] ?? [];
        // Backing panel — covers the left half, dark navy at 80% opacity.
        $texts[] = [
            'id' => uniqid('rect_'),
            'kind' => 'rect',
            'side' => 'left',
            'color' => '#0f172a',
            'opacity' => 0.8,
        ];
        // Bullet summary sits on top of the panel — a small left inset (~40px on a typical stage)
        // and size "M" (medium) so it stays readable without dominating the slide. All named sizes
        // are viewport-responsive (clamp() with a vw middle term) in TextOverlayLayer.
        $texts[] = [
            'id' => uniqid('txt_'),
            'text' => implode("\n", $points),
            'x' => 4,
            'y' => 18,
            'font' => 'sans',
            'size' => 'md',
            'list' => 'bullet',
            'bg' => 'none',
            'anchor' => 'screen',
        ];
        $scene->config = array_merge($scene->config ?? [], ['texts' => array_slice($texts, 0, 12)]);
        $scene->save();

        // Refresh the live overlay (and the inspector snapshot) so the card appears at once.
        if ($this->selectedSceneId === $sceneId) {
            $this->selectSceneInternal($sceneId);
        }
        $this->dispatch('toast', message: __('Summary added to the slide.'), type: 'success');
    }

    protected function restyleSubject(string $kind, int $id): ?\Illuminate\Database\Eloquent\Model
    {
        return $kind === 'scene' ? $this->lesson->scenes()->find($id) : null;
    }

    /** Keep / Undo changed which picture the scene points at: reload it so the canvas redraws at once. */
    protected function restyleRefreshed(\Illuminate\Database\Eloquent\Model $subject): void
    {
        if ($this->selectedSceneId === $subject->id) {
            $this->selectSceneInternal($subject->id);
        }
    }

    public function regenerate(int $sceneId, string $asset): void
    {
        if ($this->guestDemoCannotGenerate()) {
            return;
        }

        $scene = $this->lesson->scenes()->findOrFail($sceneId);
        $updates = ['status' => 'generating', 'error_message' => null];
        if ($asset === 'image') {
            $config = $scene->config ?? [];
            unset($config['background_source'], $config['background_credit'], $config['background_focus'], $config['layout_reference']);
            $updates['config'] = $config;
        }
        $scene->update($updates);

        match ($asset) {
            'script' => GenerateSceneScript::dispatch($scene->id),
            // Multi-shot storyboard when enabled; the job itself falls back to the single image.
            'image' => \App\Jobs\GenerateSceneShots::dispatch($scene->id),
            // its own queue: the pass below takes THIS narration, not the oldest job of a lesson being made
            'audio' => GenerateSceneAudio::dispatch($scene->id)->onQueue('narrate'),
            'world' => $this->generateWorld($scene->id),
            default => null,
        };

        // A narration is a few seconds of Azure, but prod's queue runs from a once-a-minute cron, so a
        // click waited up to a minute before it began (Bart 11-16: "forever going on prod"). The job
        // stays queued, so its retries and timeout still hold; one worker pass starts as this request
        // ends, after the response has gone. Cut off by the host, the queue retries it as before.
        if ($asset === 'audio') {
            // Start the Script panel's countdown from what recordings like this one have taken.
            $provider = (string) config('services.tts.provider_override', '') ?: (string) ($scene->lesson->narrator?->voice_provider ?? 'elevenlabs');
            \App\Services\Support\NarrationEta::requested($scene->id, $provider, mb_strlen((string) ($scene->script_segment ?? '')));
            app()->terminating(fn () => \Illuminate\Support\Facades\Artisan::call('queue:work', ['--once' => true, '--queue' => 'narrate', '--tries' => 3]));
        }

        // Re-select so scene:load fires and the panel shows the scene as it now is — generating,
        // with no stale Play button offering to play the clip that is being replaced. generateWorld
        // below already did this; regenerate did not, so pressing Regenerate left the editor holding
        // the state from before the click and the transport simply disappeared.
        if ($this->selectedSceneId === $sceneId) {
            $this->selectSceneInternal($sceneId);
        }
    }

    public function generateWorld(int $sceneId): void
    {
        if ($this->guestDemoCannotGenerate()) {
            return;
        }

        $scene = $this->lesson->scenes()->findOrFail($sceneId);

        if (! $scene->image_path) {
            $this->dispatch('toast', message: 'Generate the panorama image first before creating a WorldLabs world.', type: 'warning');

            return;
        }

        $scene->update(['world_labs_status' => 'pending', 'scene_view' => 'world']);
        GenerateWorldLabsScene::dispatch($scene->id);

        // Reload via selectSceneInternal so scene:load fires → canvas switches to waiting state
        if ($this->selectedSceneId === $sceneId) {
            $this->selectSceneInternal($sceneId);
        }
    }

    public function addScene(string $kind = 'narration', ?string $gameType = null, $destLng = null, $destLat = null): void
    {
        $this->addSceneOpen = false;
        session()->forget($this->voyageInsertKey());   // the insert is no longer the last structural edit
        // The itinerary is not its own kind — it is a route scene that stops nowhere, flagged with
        // `overview`. Adding it from the picker is the one place that distinction has a name.
        $wantsOverview = $kind === 'voyage-overview';
        if ($wantsOverview) {
            $kind = 'voyage';
        }
        // Every lesson takes every kind: a voyage, a Decision point and a 3D scene are things a
        // teacher adds to make it more immersive, never a form the lesson was locked into at birth.
        $allowed = ['game', 'map', 'voyage', 'gallery', 'branch', 'video', 'stage25d'];
        $kind = in_array($kind, $allowed, true) ? $kind : 'narration';
        if ($wantsOverview && $kind === 'voyage') {
            $this->addVoyageOverviewScene();

            return;
        }

        // A Decision point is choices on a scene the lesson already has, not new scenes (Bart 2026-11-21:
        // "there is a keuzemoment, it adds 3 scenes"): the scene the menu was opened at gets two choices.
        if ($kind === 'branch') {
            $this->addChoicesToScene($this->takeInsertionPoint());

            return;
        }
        $gameType = in_array($gameType, ['quiz', 'strategy', 'debate', 'predict'], true) ? $gameType : null;
        $insertAfterSceneId = $this->takeInsertionPoint();
        $next = ((int) $this->lesson->scenes()->max('order')) + 1;

        $payload = [
            'lesson_id' => $this->lesson->id,
            'order' => $next,
            'kind' => $kind,
            'image_style' => $this->lesson->image_style,
            // map/voyage/gallery/video generate nothing — their content is authored by hand — so they
            // are born ready. Creating them 'pending' would make them permanent publish blockers: the
            // publish gate demands every scene be ready, and there is no "generate" button to press.
            'status' => in_array($kind, ['map', 'voyage', 'gallery', 'video'], true) ? 'ready' : 'pending',
        ];

        // A 3D scene: two empty parts, the sky and the ground, on the house camera, born ready; a plus on each opens
        // the pictures that fit (stage25d `empty`), the rest comes from the Decor shelf.
        if ($kind === 'stage25d') {
            $bundle = $this->eraStageBundle;
            if ($bundle === null) {
                return;
            }
            $scene = Scene::create([
                ...$payload,
                'status' => 'ready',
                'duration_seconds' => 8,
                'config' => ['stage25d' => StageSet::blank($bundle, 's'.$next)],
            ]);
            $this->placeSceneAfterSelected($scene, $insertAfterSceneId);
            $this->selectSceneInternal($scene->id);

            return;
        }

        // A video scene IS the film: the stage is the embed, so it starts black and empty and the
        // teacher pastes the link in the inspector.
        if ($kind === 'video') {
            $payload += [
                'scene_view' => 'embed',
                'background_color' => '#000000',
            ];
            $scene = Scene::create($payload);
            $this->placeSceneAfterSelected($scene, $insertAfterSceneId);
            $this->selectSceneInternal($scene->id);

            return;
        }

        if ($kind === 'voyage') {
            // Append a REAL new leg to the lesson's editable voyage copy: it sails from the previous
            // landfall (the last waypoint) to a NEW waypoint dropped just east of it, which the teacher
            // then drags to the real landfall. Dates continue from the previous leg. No generation.
            $gc = $this->ensureVoyageDef();
            $def = $gc['voyage_def'] ?? null;
            if (! $def || empty($def['waypoints'])) {
                return;   // no catalog geometry to extend
            }
            $wps = array_values($def['waypoints']);
            $legs = array_values($def['legs'] ?? []);
            $last = ! empty($legs) ? $legs[count($legs) - 1] : null;
            $startIdx = $last ? (int) ($last['wp'][1] ?? 0) : 0;
            $startWp = $wps[$startIdx] ?? [0.0, 20.0];
            // Drop the new landfall at the teacher's current map centre (they pan to roughly where the
            // leg should end); fall back to 12° east of the previous landfall when no centre is given.
            $hasDest = is_numeric($destLng) && is_numeric($destLat)
                && (float) $destLng >= -180 && (float) $destLng <= 180 && (float) $destLat >= -90 && (float) $destLat <= 90;
            $wps[] = $hasDest
                ? [round((float) $destLng, 3), round((float) $destLat, 3)]
                : [max(-179.0, min(179.0, (float) $startWp[0] + 12.0)), (float) $startWp[1]];
            $endIdx = count($wps) - 1;
            $depart = $last['arrive'] ?? '1500-01-01';
            $arrive = date('Y-m-d', strtotime($depart.' +14 days'));
            $legs[] = ['depart' => $depart, 'arrive' => $arrive, 'wp' => [$startIdx, $endIdx]];
            $def['waypoints'] = $wps;
            $def['legs'] = $legs;
            $gc['voyage_def'] = $def;
            $this->saveGameConfig($gc);
            $this->lesson->refresh();
            unset($this->voyageDef);

            $payload += [
                'location' => null,
                'config' => [
                    'voyage' => $gc['voyage'] ?? ($def['id'] ?? null),
                    'leg' => count($legs) - 1,
                    'view' => 'flat',
                    'intro' => false,
                    'stop_images' => [],
                    'gallery' => ['title' => '', 'date_label' => '', 'story' => '', 'images' => []],
                ],
            ];
            $scene = Scene::create($payload);
            $this->placeSceneAfterSelected($scene, $insertAfterSceneId);
            $this->selectSceneInternal($scene->id);

            return;
        }

        if ($kind === 'gallery') {
            $payload += [
                'scene_view' => 'slideshow',
                'config' => ['title' => '', 'date_label' => '', 'story' => '', 'fit' => 'cover', 'images' => []],
            ];
            $scene = Scene::create($payload);
            $this->placeSceneAfterSelected($scene, $insertAfterSceneId);
            $this->selectSceneInternal($scene->id);

            return;
        }

        if ($kind === 'map') {
            $payload += Scene::mapPayloadForLesson($this->lesson);
            $scene = Scene::create($payload);
            $this->placeSceneAfterSelected($scene, $insertAfterSceneId);
            $this->selectSceneInternal($scene->id);

            return;
        }

        if ($kind === 'game') {
            $gameCount = $this->lesson->scenes()->where('kind', 'game')->count();
            // The scene carries its own game type; the lesson's is never read or written for it.
            $gameType ??= 'quiz';

            $payload += [
                'game_type' => $gameType,
                'game_segment_index' => $gameCount + 1,
                'duration_seconds' => $gameType === 'strategy' ? 600 : 180,
                'quiz_question_count' => $gameType === 'quiz' ? (int) ($this->lesson->quiz_question_count ?? 4) : null,
                'quiz_timing' => $gameType === 'quiz' ? ($this->lesson->quiz_timing ?? 'after') : null,
                // No game until the teacher picks one: a preselected "Cross the Rubicon" reached
                // classes whose teacher never chose it (pair test 2026-10-24).
                'strategy_game_id' => null,
                'team_count' => $gameType === 'strategy' ? (int) ($this->lesson->team_count ?? 2) : null,
            ];
            // A predict moment needs nothing generated: the teacher writes the question and rubric.
            if ($gameType === 'predict') {
                $payload['config'] = ['predict' => PredictSpec::normalize([])];
                $payload['duration_seconds'] = 120;
                $payload['background_color'] = '#0f172a';
            }

            $this->lesson->update(['game_split_count' => $gameCount + 1]);
            $this->lesson->refresh();
        }

        $scene = Scene::create($payload);

        $this->placeSceneAfterSelected($scene, $insertAfterSceneId);
        $this->selectSceneInternal($scene->id);
    }

    /** @return array<string,string> catalog voyages that can be sailed (have legs), as [id => name] */
    #[Computed]
    public function voyageOptions(): array
    {
        return app(VoyageLessonBuilder::class)->playableVoyages();
    }

    /**
     * Insert a historical voyage at the chosen spot of THIS lesson: its itinerary and one scene per
     * leg, the same run "Start from a historical voyage" builds a voyage lesson from. The route is
     * filed under its own id in game_config.voyage_defs, and the lesson's type and arc are left alone.
     * ONE voyage per lesson (PM 11-17: "creative freedom with limitations, easy to understand the
     * structure"). Reloads the editor on the first leg: the voyage renderer only loads on a page
     * whose lesson sails (step3 head-scripts). One Cmd-Z there takes the whole insert back.
     */
    public function insertVoyage(string $voyageId = ''): void
    {
        $this->addSceneOpen = false;
        if (! array_key_exists($voyageId, $this->voyageOptions)) {
            $this->dispatch('toast', type: 'error', message: __('Choose a voyage from the list.'));

            return;
        }
        if ($this->lesson->hasVoyage()) {
            $this->dispatch('toast', type: 'error', message: __('A lesson sails one voyage. Delete its voyage scenes first to sail another.'));

            return;
        }
        $def = $this->catalogVoyage($voyageId);
        if (! $def) {
            return;
        }

        $gc = $this->lesson->game_config ?? [];
        $before = array_intersect_key($gc, array_flip(self::VOYAGE_INSERT_KEYS));
        // A route-edit history or working copy left from a voyage the teacher deleted is not this one's.
        unset($gc['voyage_undo'], $gc['voyage_def']);
        $gc['voyage_defs'][$voyageId] = ['id' => $voyageId] + $def;
        if (empty($gc['voyage_fog']) && ! empty($def['unknown']) && is_array($def['unknown'])) {
            $gc['voyage_fog'] = array_values($def['unknown']);
        }
        $this->lesson->update(['game_config' => $gc]);

        $after = $this->takeInsertionPoint();
        $next = ((int) $this->lesson->scenes()->max('order')) + 1;
        $created = [];
        foreach (app(VoyageLessonBuilder::class)->routeScenes($voyageId, $this->lesson->language) as $i => $payload) {
            $created[] = Scene::create(['lesson_id' => $this->lesson->id, 'order' => $next + $i, ...$payload]);
        }
        // Keep the run together, in order, after whatever was selected (as a Decision point does).
        foreach ($created as $scene) {
            $this->placeSceneAfterSelected($scene, $after);
            $after = $after === null ? null : $scene->id;
        }

        // The undo slot outlives the reload below, so it lives in the session, one deep like deletedScene.
        $this->deletedScene = null;
        session()->put($this->voyageInsertKey(), [
            'voyage' => $voyageId,
            'scenes' => array_map(fn (Scene $s) => $s->id, $created),
            'before' => $before,
        ]);

        $this->redirect(route('teacher.lessons.wizard', [
            'lesson' => $this->lesson->id, 'step' => 4, 'scene' => $created[0]->id,
        ]));
    }

    /** The game_config keys an inserted voyage writes, and its undo puts back. */
    private const VOYAGE_INSERT_KEYS = ['voyage_defs', 'voyage_fog', 'voyage_undo', 'voyage_def'];

    private function voyageInsertKey(): string
    {
        return 'voyage-insert-undo.'.$this->lesson->id;
    }

    /**
     * Take the last inserted voyage back in one step: every scene it added and its route. Only from
     * one of its own scenes, and only while nothing structural happened since (addScene and
     * deleteScene drop the slot). Returns false when there is no such insert to take back.
     */
    private function undoVoyageInsert(): bool
    {
        $slot = session($this->voyageInsertKey());
        if (! is_array($slot) || ! in_array($this->selectedSceneId, $slot['scenes'] ?? [], true)) {
            return false;
        }
        session()->forget($this->voyageInsertKey());

        DB::transaction(function () use ($slot): void {
            $this->lesson->scenes()->whereIn('id', $slot['scenes'])->forceDelete();
            $this->renumberScenes();
            $gc = array_diff_key($this->lesson->game_config ?? [], array_flip(self::VOYAGE_INSERT_KEYS));
            $this->lesson->update(['game_config' => $gc + (array) ($slot['before'] ?? [])]);
        });
        $this->lesson->refresh();

        $first = $this->lesson->scenes()->ordered()->first();
        if ($first) {
            $this->selectSceneInternal($first->id);
        } else {
            $this->selectedSceneId = null;
            $this->selectedScene = null;
        }
        $this->dispatch('toast', type: 'info', message: __('Voyage taken back.'));

        return true;
    }

    private function placeSceneAfterSelected(Scene $scene, ?int $afterSceneId): void
    {
        if ($afterSceneId === null) {
            return;
        }

        $sceneIds = $this->lesson->scenes()->ordered()->pluck('id')
            ->map(fn ($id) => (int) $id)
            ->all();
        // 0 = the "+" above the first scene, straight after the title screen.
        $afterIndex = $afterSceneId === 0 ? -1 : array_search($afterSceneId, $sceneIds, true);

        if ($afterIndex === false) {
            return;
        }

        $sceneIds = array_values(array_filter($sceneIds, fn (int $id) => $id !== $scene->id));
        array_splice($sceneIds, $afterIndex + 1, 0, [$scene->id]);

        DB::transaction(function () use ($sceneIds): void {
            foreach ($sceneIds as $index => $sceneId) {
                Scene::where('lesson_id', $this->lesson->id)
                    ->where('id', $sceneId)
                    ->update(['order' => -1 * ($index + 1)]);
            }
            foreach ($sceneIds as $index => $sceneId) {
                Scene::where('lesson_id', $this->lesson->id)
                    ->where('id', $sceneId)
                    ->update(['order' => $index + 1]);
            }
        });

        if ($scene->kind === 'game') {
            $this->syncGameSceneIndexes();
        }
    }

    public function deleteScene(int $sceneId): void
    {
        $scene = $this->lesson->scenes()->findOrFail($sceneId);
        $wasGame = $scene->kind === 'game';
        $wasOrder = (int) $scene->order;

        // Park the row's order out of the way before soft-deleting it: (lesson_id, order) is unique,
        // and the renumbering below would otherwise collide with the scene we just took out.
        $scene->update(['order' => $this->parkingOrder()]);
        $scene->delete();
        $this->deletedScene = ['id' => $sceneId, 'order' => $wasOrder, 'at' => now()->getTimestampMs() / 1000];
        session()->forget($this->voyageInsertKey());   // a newer structural edit: Cmd-Z means the delete now

        DB::transaction(fn () => $this->renumberScenes());

        if ($wasGame) {
            $this->syncGameSceneIndexes();
        }

        if ($this->selectedSceneId === $sceneId) {
            $first = $this->lesson->scenes()->ordered()->first();
            if ($first) {
                $this->selectSceneInternal($first->id);
            } else {
                $this->selectedSceneId = null;
                $this->selectedScene = null;
            }
        }

        // No confirm dialog on the way in — the way back out is the message itself, so it stays up
        // longer than a plain notification: the teacher has to read it and decide.
        $this->dispatch('toast', type: 'info', message: __('Scene deleted.'), duration: 9000, action: [
            'label' => __('Undo'),
            'event' => 'scene:undo-delete',
        ]);
    }

    /**
     * A copy of the scene straight after it, with its own quiz questions. The copy shares the original's media
     * files (same paths): scenes are soft-deleted, so deleting either never takes the other's pictures away.
     */
    public function duplicateScene(int $sceneId): void
    {
        $scene = $this->lesson->scenes()->findOrFail($sceneId);

        $copy = DB::transaction(function () use ($scene): Scene {
            $copy = $scene->replicate();
            $copy->order = $this->parkingOrder();
            $copy->save();
            QuizQuestion::where('scene_id', $scene->id)->get()->each(function (QuizQuestion $q) use ($copy): void {
                $dup = $q->replicate();
                $dup->scene_id = $copy->id;
                $dup->save();
            });

            return $copy;
        });
        $this->placeSceneAfterSelected($copy, $scene->id);

        if ($copy->kind === 'game') {
            $this->syncGameSceneIndexes();
        }
        $this->selectSceneInternal($copy->id);
        $this->dispatch('toast', type: 'success', message: __('Scene duplicated.'));
    }

    /** An order no live scene holds, so a soft-deleted row cannot collide with the renumbering. */
    private function parkingOrder(): int
    {
        return (int) $this->lesson->scenes()->withTrashed()->max('order') + 1000;
    }

    /**
     * The live scenes numbered 1..n again in their running order. Two passes, because (lesson_id, order)
     * is unique: negative first, then the real numbers, both over ONE list read before either (read again,
     * the negatives sort backwards). Call it inside a transaction.
     */
    private function renumberScenes(): void
    {
        $scenes = $this->lesson->scenes()->ordered()->get();
        foreach ($scenes as $i => $s) {
            $s->update(['order' => -1 * ($i + 1)]);
        }
        foreach ($scenes as $i => $s) {
            $s->update(['order' => $i + 1]);
        }
    }

    /**
     * Cmd-Z / Ctrl-Z. The SERVER picks what to take back, newest kind of edit first, because the
     * browser cannot know: a delete and its undo can be a keystroke apart, and asking the page
     * "is a delete pending?" raced the response that would have told it.
     */
    public function undoLastEdit(): void
    {
        // A cut made after every other edit goes first: it took one scene and made two.
        if ($this->cutIsNewest()) {
            $this->undoSceneCut();

            return;
        }
        // A deleted scene waits while the open scene holds a NEWER edit: delete a scene, then a layer,
        // and Cmd-Z brought the scene back and left the layer gone (Bart 11-19).
        $editAt = $this->selectedSceneId ? SceneHistory::lastStepAt($this->selectedSceneId) : null;
        if ($this->deletedScene && ($editAt === null || $editAt <= (float) ($this->deletedScene['at'] ?? 0))) {
            $this->undoSceneDelete();

            return;
        }

        // The route only on the voyage scene: anywhere else Cmd-Z silently took back a route edit.
        // A route edit made after inserting the voyage goes first; then the insert itself.
        if ($this->selectedScene && ($this->selectedScene['kind'] ?? null) === 'voyage') {
            if ($this->canUndoVoyage || ! $this->undoVoyageInsert()) {
                $this->undoVoyage();
            }

            return;
        }

        $this->undoSceneEdit();
    }

    /**
     * Put the last deleted scene back where it was. Reached by Cmd-Z or the Undo in the toast — the
     * same path, so the shortcut and the link can never disagree.
     */
    public function undoSceneDelete(): void
    {
        $pending = $this->deletedScene;
        $this->deletedScene = null;
        if (! $pending) {
            return;
        }

        $scene = $this->lesson->scenes()->withTrashed()->find($pending['id']);
        if (! $scene || ! $scene->trashed()) {
            return;
        }

        $target = max(1, (int) $pending['order']);

        // Make room at `target` by pushing everything from there down, working from the END so each
        // move lands on a free slot — (lesson_id, order) is unique, so order matters.
        DB::transaction(function () use ($scene, $target) {
            $shift = $this->lesson->scenes()->ordered()->get()
                ->filter(fn (Scene $s) => (int) $s->order >= $target)
                ->reverse();

            foreach ($shift as $s) {
                $s->update(['order' => (int) $s->order + 1]);
            }

            $scene->restore();
            $scene->update(['order' => $target]);
        });

        if ($scene->kind === 'game') {
            $this->syncGameSceneIndexes();
        }

        $this->selectSceneInternal($scene->id);
        $this->dispatch('toast', type: 'success', message: __('Scene restored.'));
    }

    public function setSceneGameType(int $sceneId, string $gameType): void
    {
        if (! in_array($gameType, ['quiz', 'strategy', 'debate', 'team', 'predict'], true)) {
            return;
        }

        $scene = $this->lesson->scenes()->findOrFail($sceneId);
        if ($scene->kind !== 'game') {
            return;
        }

        // A team game keeps whatever game it had (switching away and back gives it back); a scene
        // that never had one starts with a blank budget game.
        if ($gameType === 'team' && ! is_array(($scene->config ?? [])['team'] ?? null)) {
            $scene->config = array_merge($scene->config ?? [], ['team' => TeamGameSpec::normalize([])]);
        }
        // Same for a predict moment: switching away and back keeps its question and rubric.
        if ($gameType === 'predict' && ! is_array(($scene->config ?? [])['predict'] ?? null)) {
            $scene->config = array_merge($scene->config ?? [], ['predict' => PredictSpec::normalize([])]);
        }

        $scene->update([
            'game_type' => $gameType,
            'duration_seconds' => $gameType === 'strategy'
                ? ($scene->duration_seconds ?: 600)
                : ($scene->duration_seconds ?: 180),
            'quiz_question_count' => $gameType === 'quiz' ? (int) ($scene->quiz_question_count ?? $this->lesson->quiz_question_count ?? 4) : null,
            'quiz_timing' => $gameType === 'quiz' ? ($scene->quiz_timing ?? $this->lesson->quiz_timing ?? 'after') : null,
            'strategy_game_id' => $gameType === 'strategy' ? $scene->strategy_game_id : null,
            'team_count' => $gameType === 'strategy' ? (int) ($scene->team_count ?? $this->lesson->team_count ?? 2) : null,
        ]);

        if ($this->selectedSceneId === $sceneId) {
            $this->selectSceneInternal($sceneId);
        }
    }

    private function syncGameSceneIndexes(): void
    {
        $games = $this->lesson->scenes()->where('kind', 'game')->ordered()->get();
        foreach ($games as $idx => $game) {
            $game->update(['game_segment_index' => $idx + 1]);
        }

        $this->lesson->update([
            'include_game' => $games->isNotEmpty(),
            'game_split_count' => max(1, $games->count()),
        ]);
        $this->lesson->refresh();
    }

    public function saveWorldSettings(float $yOffset, float $scale, float $charScale): void
    {
        if (! $this->selectedSceneId) {
            return;
        }
        Scene::where('lesson_id', $this->lesson->id)
            ->findOrFail($this->selectedSceneId)
            ->update([
                'world_y_offset' => $yOffset,
                'world_scale' => $scale,
                'world_char_scale' => $charScale,
            ]);
        if ($this->selectedScene) {
            $this->selectedScene['world_y_offset'] = $yOffset;
            $this->selectedScene['world_scale'] = $scale;
            $this->selectedScene['world_char_scale'] = $charScale;
        }
    }

    /**
     * Play a music bed under the narration (or don't).
     *
     * There is one soundtrack (config/audio.php) and the player shuffles it, so the only decision
     * here is whether a class hears it at all. Off by default: most lessons run on a classroom
     * speaker, where music under a voice makes the narration harder to follow, not richer.
     */
    public function setBackgroundMusic(bool $on): void
    {
        $this->lesson->update(['background_music' => $on]);
        $this->lesson->refresh();
        $this->dispatch('toast', message: $on ? __('Background music is on for this lesson.') : __('Background music is off for this lesson.'), type: 'success');
    }

    /** Override the lesson poster — only a URL that's actually one of the lesson's own images. */
    public function selectPoster(string $url): void
    {
        $url = trim($url);
        $isOwn = collect($this->lesson->posterCandidates())->contains(fn ($c) => $c['url'] === $url);
        if ($url === '' || ! $isOwn) {
            return;
        }
        // Our own files are kept as a same-site path, never as the host they were shown on.
        $this->lesson->update(['poster_image' => preg_replace('#^(?:https?:)?//[^/]+(?=/storage/)#i', '', $url)]);
        $this->lesson->refresh();
    }

    /** A poster uploaded in the Settings panel ("Image"). Stored as WebP like every picture we keep. */
    #[Validate('nullable|image|max:8192')]
    public $posterUpload = null;

    public function updatedPosterUpload(): void
    {
        $this->validateOnly('posterUpload');
        if (! $this->posterUpload) {
            return;
        }
        $path = WebpEncoder::storeUpload($this->posterUpload, "lessons/{$this->lesson->id}/poster");
        $this->lesson->update(['poster_image' => $path]);
        $this->lesson->refresh();
        $this->posterUpload = null;
    }

    /** Clear the override → the lesson auto-picks its poster again. */
    public function resetPoster(): void
    {
        $this->lesson->update(['poster_image' => null]);
        $this->lesson->refresh();
    }

    #[On('open-lesson-settings')]
    public function openSettings(): void
    {
        $this->selectInspectorTarget(null);   // a selected object's panel would otherwise stay on screen under the Lesson tab
        $this->panelView = 'settings';
    }

    /**
     * Start this lesson with narration subtitles showing (or not).
     *
     * The teacher decides the starting state — a class that needs captions should not have to
     * hunt for the button once the lesson is already playing — and students can still toggle
     * them mid-lesson.
     */
    public function setSubtitles(bool $on): void
    {
        $this->lesson->update(['subtitles' => $on]);
        $this->lesson->refresh();
        $this->dispatch('toast', message: $on ? __('Subtitles are on for this lesson.') : __('Subtitles are off for this lesson.'), type: 'success');
    }

    #[On('open-lesson-format')]
    public function openFormat(): void
    {
        $this->panelView = 'scene';
    }

    /**
     * Inline script edit from the Script panel — persist the edited narration text.
     * Guards against data loss: a focusout can fire while the panel is being rebuilt on a
     * scene switch, dispatching empty text. Never wipe a scene to empty.
     *
     * The panel names the scene its words belong to, and they are saved THERE, selected or not. This used
     * to drop a save aimed at a scene the editor had already left, as "stale". But the words were the
     * teacher's: an edit still waiting when the panel was replaced (a duplicate, a click on another scene)
     * vanished, and the scene came back after a reload with its old script (Bart 11-27).
     */
    #[On('scene:update-script')]
    public function updateSceneScript(string $text, ?int $sceneId = null, bool $tagged = false): void
    {
        $sceneId ??= $this->selectedSceneId;
        if (! $sceneId) {
            return;
        }
        if (trim($text) === '') {
            return;   // inline editing never clears all narration (delete the scene instead)
        }
        $scene = $this->lesson->scenes()->find($sceneId);
        if (! $scene) {
            return;   // deleted meanwhile
        }
        $selected = $sceneId === $this->selectedSceneId && $this->selectedScene;
        if (! $selected && ($user = auth()->user())) {
            // The claim guard judged this call by the scene on screen; the words go to another one.
            app(LessonCollaboration::class)->authorizeEdit($this->lesson, $user, LessonCollaboration::sceneTarget($sceneId));
        }

        // Editing narration is the one keystroke in this app that becomes an ElevenLabs invoice, so
        // a lesson has an allowance for it — see App\Support\NarrationBudget. Only the CHANGE is
        // charged: fixing a typo costs about a character, not the length of the paragraph.
        //
        // Charged BEFORE the save, because charge() is also what decides. It checks and takes the
        // characters in one locked step, so two panels autosaving at once cannot both read the same
        // balance and both spend it. False means the teacher has run out and nothing was taken.
        // From the Voice tags view the text carries audio tags: the words go to script_segment, the
        // tagged text to voice_script (VoiceTags). From the plain view only the words change, and each
        // paragraph whose words still match keeps its tags.
        $voiceBefore = $scene->voiceScript();
        $voiceScript = $tagged ? (VoiceTags::has($text) ? trim($text) : null) : $scene->voice_script;
        $before = (string) ($scene->script_segment ?? '');
        $after = $tagged ? trim(VoiceTags::strip($text)) : trim($text);
        if ($after === '') {
            return;   // only tags: there is nothing to read
        }
        $voiceAfter = VoiceTags::merge($voiceScript, $after);
        // Tags are read by the voice too (ElevenLabs counts them), so they count like words.
        $cost = NarrationBudget::costOfEdit($voiceBefore, $voiceAfter);

        if (! NarrationBudget::charge($this->lesson, $cost)) {
            $this->warnBudgetSpent();
            // Say it to the panel as well as to the teacher. The panel writes an edit down as
            // saved the moment it sends it, so a refusal left it believing the scene held words
            // it does not: the next save was skipped as "no change", and a re-narration would
            // have spoken the OLD script while the new one sat on screen looking safe.
            $this->dispatch('scene:script-rejected', sceneId: $sceneId);

            return;   // the edit is refused, so nothing is charged and nothing is re-narrated
        }

        $wasFresh = $scene->hasFreshAudio();
        if ($tagged && $scene->voice_script !== $voiceScript) {
            $scene->forceFill(['voice_script' => $voiceScript])->saveQuietly();
        }
        if ($selected) {
            $this->selectedScene['script_segment'] = $after;
            $this->saveSelected();
        } elseif ($before !== $after) {
            $scene->update(['script_segment' => $after, 'audio_script_hash' => null]);
        }

        // Only punctuation, capitals or spaces changed (Bart 11-24: "if it's just one word, or a . ... it's really
        // crazy we need to redo a whole paragraph"): the narrator says the same words, so the recording stays and
        // counts as matching the script. Nothing to re-narrate, and the panel is told so. A tag added or taken
        // away is a change in what the narrator does, so that one does need a new recording.
        if ($wasFresh && self::spokenWords($voiceBefore) === self::spokenWords($voiceAfter)) {
            $scene->refresh();
            $scene->forceFill(['audio_script_hash' => $scene->narrationHash()])->saveQuietly();
            $this->dispatch('scene:audio-still-fresh', sceneId: $scene->id);
        }
    }

    /** The words a narrator says, without punctuation, capitals or spacing: "Ravenna, 1321." = "ravenna 1321". */
    public static function spokenWords(string $text): string
    {
        $words = preg_replace('/[\p{P}\p{S}]+/u', ' ', mb_strtolower($text)) ?? '';

        return trim(preg_replace('/\s+/u', ' ', $words) ?? '');
    }

    /**
     * Tell the teacher the allowance is gone, and where to get more.
     *
     * A demo guest is sent somewhere else entirely: they cannot buy credits (the buy screen is
     * behind RestrictGuestDemo, like every other teacher route), so offering them the button would
     * be a link to a 403.
     */
    private function warnBudgetSpent(): void
    {
        $total = NarrationBudget::allowanceFor($this->lesson);

        if (auth()->user()?->isGuestDemo()) {
            $this->dispatch('toast', type: 'warning', message: __(
                'This demo includes :total characters of script editing, and they are used up. An account of your own can buy more.',
                ['total' => $total],
            ));

            return;
        }

        // A teacher whose credits ran out of time needs telling THAT, not "you have used them" —
        // they did not use them, and being told they did is how a support ticket starts.
        $expired = app(NarrationCreditLedger::class)
            ->expiredBatchesFor((int) $this->lesson->teacher_id)
            ->sum('characters');

        $message = $expired > 0
            ? __(':count of your credits ran out and can no longer be spent.', ['count' => number_format((int) $expired)])
            : __(
                'You have used this lesson\'s :total characters of script editing. Add credits to keep editing.',
                ['total' => $total],
            );

        $this->dispatch(
            'toast',
            type: 'warning',
            message: $message,
            duration: 9000,
            action: ['label' => __('Add credits'), 'event' => 'billing:buy-credits'],
        );
    }

    /**
     * Re-narrate a scene's audio after its script was edited in the Script panel.
     * Flips the scene to "generating"; the status poll re-fires scene:load with the
     * fresh audio URL, and the Script panel reloads its waveform from that payload.
     */
    /**
     * The Script panel asks this every 2 s while it waits for a re-narration. The editor's own poll answers only
     * when the selected scene's status changes and only every few seconds, and a recording that came back in two
     * seconds could slip past it: Bart 11-24, one word changed, the audio was on the server two seconds later and
     * the panel kept spinning for minutes. No render, one row.
     *
     * @return array{status: string, audioUrl?: ?string, audioFresh?: bool, audioAlignment?: array<int, mixed>, errorMessage?: ?string, etaSeconds?: ?int, etaTotal?: ?int}
     */
    #[Renderless]
    public function narrationState(int $sceneId): array
    {
        $scene = $this->lesson->scenes()->find($sceneId);
        if (! $scene) {
            return ['status' => 'gone'];
        }

        $eta = $scene->status === 'generating' ? \App\Services\Support\NarrationEta::remaining($scene->id) : null;

        return [
            'status' => (string) $scene->status,
            'audioUrl' => $scene->audioUrl(),
            'audioFresh' => $scene->hasFreshAudio(),
            // The timings of that recording: the timeline's clip (which the Script tab plays too) takes it from here.
            'audioAlignment' => $scene->audio_alignment ?? [],
            'errorMessage' => $scene->error_message,
            // Seconds left on the countdown, from measured recordings; null when nobody is counting.
            'etaSeconds' => $eta['remaining'] ?? null,
            'etaTotal' => $eta['total'] ?? null,
        ];
    }

    #[On('scene:renarrate')]
    public function renarrateScene(int $sceneId): void
    {
        $scene = $this->lesson->scenes()->find($sceneId);
        if (! $scene) {
            return;
        }
        $this->regenerate($sceneId, 'audio');
    }

    /**
     * Rewrite ONE focused script paragraph from a short teacher prompt (Script panel toolbar).
     * Stateless: returns the rewritten paragraph to the client via scene:paragraph-result — the
     * Script editor swaps it into that box and saves through the normal update-script path.
     */
    #[On('scene:regenerate-paragraph')]
    public function regenerateScriptParagraph(int $sceneId, string $text, string $prompt = ''): void
    {
        if ($this->guestDemoCannotGenerate()) {
            return;
        }

        if ($sceneId !== $this->selectedSceneId) {
            return;   // stale request from a scene we already left
        }
        $text = trim($text);
        if ($text === '') {
            $this->dispatch('scene:paragraph-result', sceneId: $sceneId, text: null);

            return;
        }

        $instruction = trim($prompt) !== '' ? trim($prompt) : 'Improve the flow and clarity without changing the meaning.';

        try {
            $rewritten = app(\App\Services\Llm\LlmRouter::class)->for('improve')->text(
                'You rewrite ONE paragraph of a lesson narration that is read aloud by text-to-speech. '
                .'Rules: spoken prose only — no markdown, headings, lists, quotes, or bracket tags; only use '
                .'facts already present in the paragraph (never invent); keep roughly the same length unless the '
                .'instruction says otherwise; reply in the SAME language as the paragraph. '
                .'Reply with ONLY the rewritten paragraph text, nothing else.',
                "Paragraph:\n".$text."\n\nInstruction: ".$instruction,
            );
        } catch (\Throwable $e) {
            report($e);
            $this->dispatch('toast', message: __('We could not rewrite the paragraph. Please try again.'), type: 'error');
            $this->dispatch('scene:paragraph-result', sceneId: $sceneId, text: null);

            return;
        }

        // Guard against the model wrapping the answer in quotes / stray tags.
        $clean = trim((string) preg_replace('/\s*\n\s*/', ' ', strip_tags((string) $rewritten)));
        $clean = trim($clean, "\"'“”‘’ \t");

        $this->dispatch('scene:paragraph-result', sceneId: $sceneId, text: $clean !== '' ? $clean : null);
    }

    /**
     * Auto-tag: add ElevenLabs audio tags ([softly], [slowly], [pause]) to a scene's narration, the way the
     * Auto tag button in ElevenLabs' own editor does (bart 2026-12-19). The words are never changed: the
     * model's tags are lifted onto the teacher's own text (VoiceTags::transplant), and an answer whose
     * words differ is refused. Nothing is saved here; the panel shows the result and saves it like any
     * edit, so it can be read over (and undone) first.
     *
     * @return array{text: ?string, error?: string}
     */
    #[Renderless]
    public function autoTagScript(int $sceneId, string $text, string $amount = 'medium'): array
    {
        if ($this->guestDemoCannotGenerate() || ! $this->lesson->scenes()->whereKey($sceneId)->exists()) {
            return ['text' => null];
        }
        $words = trim(VoiceTags::strip($text));
        if ($words === '') {
            return ['text' => null];
        }

        $density = match ($amount) {
            'light' => 'LIGHT: only a few tags, about one for every three or four sentences, where the mood clearly turns.',
            'rich' => 'RICH: a tag at nearly every sentence, plus pauses ([pause], [long pause]) at dramatic moments.',
            default => 'MEDIUM: about one tag for every one or two sentences, wherever the delivery should change.',
        };

        try {
            $answer = app(\App\Services\Llm\LlmRouter::class)->for('improve')->text(
                'You direct a narrator who reads a history lesson aloud to a class, in the third person, like a '
                .'good audiobook reader. You add ElevenLabs audio tags: a short English direction in square '
                .'brackets, placed right before the words it changes. Good narrator tags: [softly], [quietly], '
                .'[whispers], [slowly], [warmly], [with awe], [gravely], [tense], [excited], [curious], [sadly], '
                .'[thoughtful], [hopeful], [ominous], [pause], [long pause], [sighs]. Rules: copy every word and '
                .'every punctuation mark of the text exactly, in its own language, and keep the blank lines '
                .'between paragraphs; ONLY insert tags; never add or change words, never add dialogue, sound '
                .'effects, accents, laughter or character voices; tags are always in English. '.$density
                .' Reply with only the tagged text.',
                $words,
            );
        } catch (\Throwable $e) {
            report($e);

            return ['text' => null, 'error' => __('Auto-tag did not work this time. Please try again.')];
        }

        $answer = trim(trim((string) $answer), "\"'“”‘’`");
        $tagged = VoiceTags::transplant($words, $answer);
        if ($tagged === null || ! VoiceTags::has($tagged)) {
            return ['text' => null, 'error' => __('Auto-tag changed some of the words, so nothing was added. Please try again.')];
        }

        return ['text' => $tagged];
    }

    /** Script-panel entry point for the existing summarize-to-list; signals the toolbar to stop spinning. */
    #[On('scene:summarize-to-list')]
    public function summarizeToListFromScript(int $sceneId): void
    {
        if ($sceneId === $this->selectedSceneId) {
            $this->summarizeScriptToList($sceneId);
        }
        $this->dispatch('scene:summarize-done', sceneId: $sceneId);
    }

    /**
     * Name the asset a story scene is actually waiting on, or null when the status speaks for itself.
     *
     * A narration scene only becomes 'ready' once it has script + image + audio (MarksSceneReady),
     * so a hand-built scene with a written script and narration but no background image sits at
     * 'generating' forever. Reporting that as "still generating" tells the teacher to wait for
     * something that is never coming; naming the missing piece tells them what to click.
     */
    private function missingAssetReason(Scene $scene): ?string
    {
        if ($scene->kind !== 'narration' || $scene->status === 'failed') {
            return null;
        }

        $missing = [];
        if (trim((string) $scene->script_segment) === '') {
            $missing[] = __('a script');
        }
        if ($scene->image_path === null) {
            $missing[] = __('a background image');
        }
        if ($scene->audio_path === null) {
            $missing[] = __('narration audio');
        }

        if ($missing === []) {
            return null;   // nothing identifiable missing → let the raw status describe it
        }

        // Comma-separate all but the last ("a script, a background image and narration audio").
        // A space-padded `__(' and ')` key was both fragile for translators and gave the
        // three-item case "a script and a background image and narration audio".
        $last = array_pop($missing);
        $list = $missing === []
            ? $last
            : implode(', ', $missing).' '.__('and').' '.$last;

        return __('needs :list', ['list' => $list]);
    }

    /**
     * Share this lesson with every teacher, or take it back.
     *
     * Separate from publishing on purpose: publishing decides whether a CLASS can play it, sharing
     * decides whether other TEACHERS can find and copy it. A lesson can sensibly be one without the
     * other — a draft shared with a colleague for a second opinion, or a published lesson a school
     * keeps to itself.
     *
     * The rules live in LessonSharing, which the library page uses too, so there is one answer to
     * "who may share this" rather than one per screen.
     */
    /** Returns whether the lesson is shared afterwards: the Publish menu's switch shows that, not a guess. */
    public function toggleSharing(): bool
    {
        try {
            app(\App\Services\LessonSharing::class)
                ->setPublic($this->lesson, auth()->user(), ! $this->lesson->is_public);
        } catch (\RuntimeException $e) {
            $this->dispatch('toast', message: $e->getMessage(), type: 'error');

            return (bool) $this->lesson->is_public;
        }

        $this->lesson->refresh();
        $this->dispatch('toast', message: $this->lesson->is_public
            ? __('Shared. Other teachers can now find and copy this lesson.')
            : __('No longer shared. Only you can see this lesson.'));

        return (bool) $this->lesson->is_public;
    }

    /**
     * Who can find the lesson once it is published: public, unlisted or private (LessonVisibility).
     * Returns what the lesson has afterwards, which is what the Publish menu shows.
     */
    public function setVisibility(string $visibility): string
    {
        $wanted = \App\Enums\LessonVisibility::tryFrom($visibility);
        if ($wanted !== null && $wanted !== $this->lesson->visibility) {
            $this->lesson->update(['visibility' => $wanted]);
            // The home carousel caches its list for a while; an unlisted lesson must leave it now.
            \App\Http\Controllers\Public\HomeController::forget();
            $this->dispatch('toast', message: $wanted->hint());
        }

        return $this->lesson->visibility->value;
    }

    /**
     * The code the class types to open the lesson (historyportal.eu/CODE), changed from the Publish
     * menu. The rules and the redirect from the old code live in LessonCode. Returns what the menu
     * shows: the code the lesson has afterwards, and why a code was refused.
     *
     * @return array{code: string, error: ?string}
     */
    public function changeLessonCode(string $code): array
    {
        $error = auth()->user()?->isGuestDemo()
            ? __('Create an account to publish a lesson.')
            : LessonCode::problem($code, $this->lesson);
        if ($error !== null) {
            return ['code' => (string) $this->lesson->lesson_code, 'error' => $error];
        }

        // No toast: the open menu already shows the new code, and a toast there covered it.
        return ['code' => LessonCode::change($this->lesson, $code), 'error' => null];
    }

    /**
     * Publish the lesson from the toolbar. Gate: every scene must be "ready".
     * NOTE: public-visibility moderation (abuse/adult-content screening) is a
     * separate gate still to be built — see the lesson-publishing plan.
     */
    #[On('lesson:publish')]
    public function publish(): void
    {
        // A landing-page guest is editing a throwaway copy. Publishing it would put an anonymous
        // visitor's edits on the public catalogue, so the control is hidden from them and the
        // method refuses them.
        if (auth()->user()?->isGuestDemo()) {
            $this->publishOk = false;
            $this->publishNotice = __('Create an account to publish a lesson.');

            return;
        }

        $notReady = $this->lesson->scenes()
            ->where('status', '!=', 'ready')
            ->orderBy('order')
            ->get();

        if ($notReady->isNotEmpty()) {
            // Name the offending scenes (and why) so the teacher knows exactly what to fix,
            // instead of a blanket "every scene must be ready".
            $rail = $this->lesson->scenes()->orderBy('order')->pluck('id')->values();
            $railNumber = fn (Scene $s): int => ((int) $rail->search($s->id)) + 1;   // as the rail counts, not the stored order
            $labels = $notReady->map(function (Scene $s) use ($railNumber): string {
                $kind = $s->kind === 'game'
                    ? ucfirst((string) ($s->game_type ?: 'game'))
                    : ucfirst((string) $s->kind);
                // Everything a blank scene lacks in one phrase first ("needs a script, a background
                // image and narration audio"); else the checker's words (LessonProblems) as the dot and
                // the Problems view say it, without their full stop since the notice adds its own.
                $checker = \App\Support\LessonProblems::forScene($s)[0]['message'] ?? null;
                $why = $this->missingAssetReason($s) ?? ($checker !== null ? rtrim($checker, '.') : null) ?? match ((string) $s->status) {
                    'generating' => __('still generating'),
                    'failed' => __('failed, regenerate it'),
                    'pending' => __('not generated yet'),
                    default => (string) $s->status,
                };

                return __('Scene :n (:kind): :why', ['n' => $railNumber($s), 'kind' => $kind, 'why' => $why]);
            })->all();

            $this->publishOk = false;
            $this->publishNotice = __('These scenes aren\'t ready: :list. Generate or remove them, then publish.', [
                'list' => implode('; ', $labels),
            ]);

            return;
        }

        // A story game whose choices have no consequences yet is not ready for a class.
        if (($groups = $this->lesson->incompleteStoryGameGroups()) !== []) {
            $this->publishOk = false;
            $this->publishNotice = __('Story game incomplete: choice :groups still missing game effects on an option. Open Configure and fill both options\' meter effects first.', [
                'groups' => implode(', ', $groups),
            ]);

            return;
        }

        $this->lesson->update(['status' => LessonStatus::Published, 'scheduled_publish_at' => null]);

        // Publishing succeeds either way — a lesson in the wrong voice still teaches, and
        // stranding a teacher over it would be worse. But say it out loud: a scene read by the
        // machine voice instead of the narrator the lesson names shipped unnoticed for months
        // precisely because nothing ever mentioned it.
        $downgraded = $this->lesson->scenes()
            ->whereNotNull('audio_provider')
            ->with('lesson.narrator')          // narrationWasDowngraded() reads the lesson's narrator
            ->orderBy('order')
            ->get(['id', 'lesson_id', 'order', 'audio_provider', 'audio_path'])
            ->filter(fn (Scene $s): bool => $s->narrationWasDowngraded());

        if ($downgraded->isNotEmpty()) {
            $this->publishOk = false;
            $this->publishNotice = __('Lesson published, but :count of its scenes (:list) were narrated by a stand-in voice, not the lesson\'s narrator. Regenerate their audio to fix that.', [
                'count' => $downgraded->count(),
                'list' => $downgraded->map(fn (Scene $s): string => (string) $s->order)->implode(', '),
            ]);

            return;
        }

        $this->publishOk = true;
        $this->publishNotice = __('Lesson published.');
    }

    /** Schedule the lesson to auto-publish at a future time (lessons:publish-due does the flip). */
    public function schedulePublish(string $when): void
    {
        if (auth()->user()?->isGuestDemo()) {
            $this->publishOk = false;
            $this->publishNotice = __('Create an account to publish a lesson.');

            return;
        }

        if ($this->lesson->scenes()->where('status', '!=', 'ready')->exists()) {
            $this->publishOk = false;
            $this->publishNotice = __('All scenes must be ready before you can schedule publishing.');

            return;
        }
        try {
            $at = \Illuminate\Support\Carbon::parse($when);
        } catch (\Throwable) {
            $this->publishOk = false;
            $this->publishNotice = __('That date/time could not be read.');

            return;
        }
        if ($at->isPast()) {
            $this->publishOk = false;
            $this->publishNotice = __('Pick a time in the future.');

            return;
        }
        $this->lesson->update(['scheduled_publish_at' => $at]);
        $this->publishOk = true;
        $this->publishNotice = __('Scheduled to publish on :when.', ['when' => $at->isoFormat('D MMM YYYY, HH:mm')]);
    }

    /** Clear a pending publish schedule. */
    public function cancelSchedule(): void
    {
        $this->lesson->update(['scheduled_publish_at' => null]);
        $this->publishOk = true;
        $this->publishNotice = __('Publish schedule cleared.');
    }

    /**
     * The editor's Play: the real player (what the class sees) opens over the editor at the
     * selected scene (the play overlay in step3-scene-configurator.blade.php); X and Esc come back.
     */
    #[On('lesson:play')]
    public function openPlay(): void
    {
        $this->prepareToPlay();
        $this->dispatch('play-lesson-open');
    }

    /** The player serves Published and Previewable lessons: one being edited becomes Previewable. */
    public function prepareToPlay(): void
    {
        if ($this->lesson->status !== LessonStatus::Published) {
            $this->lesson->update(['status' => LessonStatus::Previewable]);
        }
    }

    /** Called on every poll tick — pushes updated world status to the canvas. */
    public function pollWorldStatus(?Scene $scene): void
    {
        if (! $scene || $scene->scene_view !== 'world') {
            return;
        }

        $semantics = $scene->world_semantics ?? [];
        $this->dispatch('scene:worldstatus', payload: [
            'sceneId' => $scene->id,
            'worldLabsStatus' => (string) ($scene->world_labs_status ?? ''),
            'worldPanoUrl' => $scene->world_pano_path ? asset('storage/'.$scene->world_pano_path) : null,
            'worldSpzUrl' => $scene->world_spz_path ? asset('storage/'.$scene->world_spz_path) : null,
            'worldGlbUrl' => $scene->world_glb_path ? asset('storage/'.$scene->world_glb_path) : null,
            'worldSemantics' => [
                'groundPlaneOffset' => (float) ($semantics['ground_plane_offset'] ?? 0),
                'flipY' => (bool) ($semantics['flip_y'] ?? true),
                'metricScaleFactor' => (float) ($semantics['metric_scale_factor'] ?? 1),
            ],
        ]);
    }

    /** Re-fire scene:load whenever the selected scene's status changes. */
    private function pollSceneReady(?Scene $scene): void
    {
        if (! $scene) {
            return;
        }

        $currentStatus = (string) $scene->status;

        if ($currentStatus !== $this->prevSelectedStatus) {
            // A background status change must not pull the teacher off the title screen.
            $this->loadStageScene($scene->id);
        }

        $this->prevSelectedStatus = $currentStatus;
    }

    public function render()
    {
        // what this render shows: the poll skips its own render until the lesson changes (poll())
        $this->renderedFingerprint = $this->lessonFingerprint();
        // the scene rail renders on its own, only when what it draws changed (SceneRail)
        $rail = SceneRail::fingerprint($this->lesson, $this->scenes, $this->problemsByScene);
        if ($this->railShown !== null && $rail !== $this->railShown) {
            $this->dispatch('rail-refresh')->to(SceneRail::class);
        }
        $this->railShown = $rail;

        return view('livewire.wizard.step3-scene-configurator', ['pollEvery' => $this->isMaking() ? '3s' : '15s']);
    }

    /**
     * Something for this lesson is being made in the background (a voice, a picture, a world, a painting
     * search): the editor polls every 3 s. Otherwise every 15 s, which still brings in what changed
     * elsewhere (the crew, another tab) without a request every 3 s from every open editor.
     */
    private function isMaking(): bool
    {
        return $this->paintingPickerOpen
            || in_array($this->lesson->status, [LessonStatus::Pending, LessonStatus::Generating, LessonStatus::ScenesGenerating], true)
            || $this->lesson->scenes()
                ->where(fn ($q) => $q->awaitingMedia()->orWhereIn('world_labs_status', ['pending', 'generating']))
                ->exists();
    }
}
