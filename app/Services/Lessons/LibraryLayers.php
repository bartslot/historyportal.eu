<?php

declare(strict_types=1);

namespace App\Services\Lessons;

use App\Models\Lesson;
use App\Models\Scene;
use App\Models\SvgAsset;
use App\Services\SceneLayers;
use App\Services\Support\LayerAmbient;
use App\Services\Support\LayerCrop;
use App\Services\Support\LayerFrames;
use App\Services\Support\LayerSitIn;
use Illuminate\Support\Facades\Storage;

/**
 * The art-library side of LessonComposer: a spec's `backdrop`, `asset:` gallery images and figure
 * `layers`, resolved against the bundled SvgAsset library and copied into the lesson.
 */
class LibraryLayers
{
    public function __construct(private readonly LibraryCdn $cdn) {}

    /**
     * Resolve every library ref in the spec without writing anything. Throws what the build
     * itself would throw, so an invalid spec never gets as far as deleting the old lesson.
     *
     * @param  array<string,mixed>  $spec
     */
    public function preflight(array $spec): void
    {
        foreach (array_values((array) ($spec['scenes'] ?? [])) as $i => $s) {
            $order = $i + 1;
            if (! empty($s['backdrop'])) {
                $this->libraryAsset((string) $s['backdrop'], $this->sceneLabel($s, $order));
            }
            $this->buildLayers($s, $order);
            if (($s['type'] ?? 'story') === 'gallery') {
                foreach ((array) ($s['images'] ?? []) as $entry) {
                    if (is_string($entry) && str_starts_with($entry, 'asset:')) {
                        $this->libraryAsset(substr($entry, 6), "Spec scene #{$order} gallery");
                    }
                }
            }
        }
    }

    /**
     * Layer keys a spec may set, beyond `asset`. The editor's per-layer settings
     * (EditsSceneArtwork::updateArtworkLayer) plus the map pin, the ambient motion keys and the
     * "blend into the scene" keys (LayerSitIn; mirroring is flip_x/flip_y, a tilt is rotation).
     * `occlude` 1: the parts of the backdrop that are nearer than the layer hide it (its depth map).
     */
    /** A spec layer's `kind`: a cut-out figure, a whole picture (cover) or a repeating strip. */
    public const KINDS = ['figure', 'cover', 'strip'];

    public const LAYER_KEYS = [
        'kind', 'depth', 'scale', 'height', 'x', 'y', 'opacity', 'blend', 'edge', 'mask_shape', 'crop', 'white_key', 'rotation',
        'blur', 'wobble', 'sway', 'grayscale', 'tint', 'tint_opacity', 'z',
        'anim', 'anim_delay', 'anim_duration', 'anim_ease',
        'anim_out', 'anim_out_delay', 'anim_out_ease', 'anim_out_duration', 'anim_until',
        'ambient', 'ambient_speed', 'ambient_amount',
        'flip_x', 'flip_y', ...LayerSitIn::KEYS,
        'occlude',
        // A sprite sheet beside the picture (LayerFrames): {count, columns}; how it plays.
        'frames', 'frames_play', 'frames_fps',
        'ink_preset', 'ink_fill', 'draw_time',
        'anchor', 'lng', 'lat',
    ];

    /**
     * A bundled library asset, by its source_ref without the extension
     * ('history-line/figures/dante/dante-giovane'). A miss throws: a typo in a spec must fail the
     * compose, never quietly drop a figure from the scene.
     */
    private function libraryAsset(string $ref, string $where): SvgAsset
    {
        $ref = trim($ref, '/ ');
        $asset = SvgAsset::query()
            ->bundled()
            ->where('source', 'bundled')
            ->where(fn ($q) => $q->where('source_ref', $ref)
                ->orWhere('source_ref', 'like', str_replace(['\\', '%', '_'], ['\\\\', '\%', '\_'], $ref).'.%'))
            ->get()
            // LIKE 'a/b.%' also matches 'a/b.old/x.png' — only a bare extension counts.
            ->first(fn (SvgAsset $a) => $a->source_ref === $ref || ! str_contains(substr($a->source_ref, strlen($ref) + 1), '/'));

        if (! $asset || (! $asset->cdn_url && ! Storage::disk('public')->exists($asset->svg_path))) {
            throw new \InvalidArgumentException("{$where}: no library asset '{$ref}'. Is it in resources/icons, and has `php artisan icons:import` run?");
        }

        return $asset;
    }

    /** "scene #3 'campaldino-1289'" — how an error names the scene a spec got wrong. */
    private function sceneLabel(array $s, int $order): string
    {
        $name = $s['id'] ?? $s['chapter'] ?? $s['location'] ?? null;

        return "Spec scene #{$order}".($name ? " '{$name}'" : '');
    }

    /**
     * The depth of the cover layer under composed figures. Depth 1, the same as a standing figure:
     * people stand ON the backdrop's floor, so they must move with it. At the editor's default
     * (SceneLayers::COVER_DEPTH) the floor slid under their feet and every figure looked afloat.
     * Clouds and birds keep their own lower depth and still parallax.
     */
    public const COVER_DEPTH = 1.0;

    /**
     * What a line-art backdrop sets in the scene config. Ink on white paper: the player's backdrop
     * shade would grey it, and the plate is drawn as one framed room, so it shows WHOLE (the
     * editor's "Whole image" fit), letterboxed on the same white paper.
     */
    public const LINE_ART_CONFIG = ['backdrop_shade' => false, 'background_fit' => 'contain'];

    /**
     * What a history-line backdrop sets in the scene config. A painted plate is no ink drawing (it
     * fills the frame), but it is a light watercolour all the same: the player's dark shade would
     * dim it, so it is off for both.
     *
     * @return array<string,mixed>
     */
    public static function backdropConfig(string $ref): array
    {
        if (! str_starts_with(trim($ref, '/ '), 'history-line/')) {
            return [];
        }

        return self::isLineArt($ref) ? self::LINE_ART_CONFIG : ['backdrop_shade' => false];
    }

    /** The paper the line-art plates are drawn on: the letterbox around a whole plate. */
    private const LINE_ART_PAPER = '#ffffff';

    /** The history-line library: ink drawings on white paper. */
    public static function isLineArt(string $ref): bool
    {
        $ref = trim($ref, '/ ');

        return str_starts_with($ref, 'history-line/')
            && ! array_filter(self::PAINTED_PLATES, fn (string $dir): bool => str_starts_with($ref, $dir));
    }

    /**
     * Library folders that hold full-colour watercolour plates, not ink on white paper: they fill the
     * frame and may move with a camera (Bart, 2026-10-13: no black-and-white pictures in a lesson).
     */
    private const PAINTED_PLATES = ['history-line/backdrops/tasman/', 'history-line/backdrops/marco-polo/'];

    /**
     * Background from the art library: its Cloudinary URL, uploaded on first use. Without Cloudinary
     * the file is COPIED into the scene's own folder, the same place a sourced background lands, so
     * removing an asset from the library never blanks a lesson.
     */
    public function attachLibraryBackdrop(Scene $scene, string $ref, int $order): void
    {
        $asset = $this->libraryAsset($ref, $this->sceneLabel(['location' => $scene->location, 'chapter' => $scene->chapter_name], $order));
        $path = $this->cdn->ensure($asset);
        if ($path === null) {
            $ext = pathinfo($asset->svg_path, PATHINFO_EXTENSION) ?: 'png';
            $path = "lessons/{$scene->lesson_id}/scenes/{$scene->id}/bg.{$ext}";
            Storage::disk('public')->copy($asset->svg_path, $path);
        }

        $scene->update([
            'image_path' => $path,
            // A composed line-art stage keeps its camera still: a Ken Burns push crops the room and
            // drags the floor away from the figures. The life comes from the layers' ambient motion.
            ...(self::isLineArt($ref) ? ['kb_animated' => false, 'background_color' => self::LINE_ART_PAPER] : []),
            'config' => array_merge(array_diff_key((array) ($scene->config ?? []), ['backdrop_depth' => true]), [
                'image_credit' => $asset->credit(),
                'background_focus' => 'center',
                // The ref itself, so lessons:export can write `backdrop` back instead of a copy
                // under this scene's folder that no other machine has.
                'backdrop' => trim($ref, '/ '),
                // Its depth map (art:depth), for occlusion and "fit to this spot". `src` is the
                // picture it belongs to: a teacher who swaps the picture must not keep its depth.
                ...($asset->depthUrl() ? ['backdrop_depth' => ['src' => $path, 'url' => $asset->depthUrl()]] : []),
            ], self::backdropConfig($ref)),
        ]);
    }

    /**
     * A gallery image from the art library: its Cloudinary URL, or without Cloudinary a copy in the
     * lesson. Root-relative for the copy, the same shape the editor stores for a picked painting
     * (Storage::url() would bake in APP_URL).
     *
     * `asset` keeps the ref, so lessons:export writes `asset:<ref>` back instead of this copy.
     *
     * @return array{url:string,credit:?string,asset:string}
     */
    public function copyLibraryImage(Lesson $lesson, string $ref, int $order): array
    {
        $asset = $this->libraryAsset($ref, "Spec scene #{$order} gallery");
        $url = $this->cdn->ensure($asset);
        if ($url === null) {
            $path = "lessons/{$lesson->id}/gallery/".basename($asset->svg_path);
            Storage::disk('public')->put($path, Storage::disk('public')->get($asset->svg_path));
            $url = '/storage/'.$path;
        }

        return ['url' => $url, 'credit' => $asset->credit(), 'asset' => trim($ref, '/ ')];
    }

    /**
     * Build shots[0] from a spec's `layers` with SceneLayers, the code the editor's attachArtwork()
     * writes through: the scene image as a cover layer first (or a layer-only shot when there is
     * none, e.g. a map), then one figure per entry, the editor's defaults under what the spec sets.
     *
     * The same asset may appear twice (two cypresses). Both layers carry the real asset_id, since
     * the editor drops a layer whose id has no SvgAsset row; the editor then selects them as one.
     *
     * @param  array<string,mixed>  $s
     */
    public function applyLayers(Scene $scene, array $s, int $order): void
    {
        $layers = $this->buildLayers($s, $order, upload: true);
        if ($layers === []) {
            return;
        }

        $scene->refresh();
        $scene->update(['shots' => [SceneLayers::shot($scene->image_path, $layers, self::COVER_DEPTH)]]);
    }

    /**
     * A spec's `layers`, validated and resolved against the library (throws on any bad entry).
     *
     * @param  array<string,mixed>  $s
     * @return list<array<string,mixed>>
     */
    private function buildLayers(array $s, int $order, bool $upload = false): array
    {
        $entries = (array) ($s['layers'] ?? []);
        $where = $this->sceneLabel($s, $order);
        $layers = [];
        $used = [];
        foreach ($entries as $i => $entry) {
            $unknown = array_diff(array_keys((array) $entry), ['asset', 'speaks', ...self::LAYER_KEYS]);
            if ($unknown !== []) {
                throw new \InvalidArgumentException("{$where}, layer {$i}: unknown key(s) ".implode(', ', $unknown).'.');
            }
            // A misspelt motion would otherwise be stored and play as no motion at all.
            if (isset($entry['ambient']) && ! in_array($entry['ambient'], LayerAmbient::MODES, true)) {
                throw new \InvalidArgumentException("{$where}, layer {$i}: ambient must be one of ".implode(', ', LayerAmbient::MODES).'.');
            }
            // A share 0..1: a number out of range is clamped, anything else is a typo that would
            // otherwise play as "off".
            foreach (LayerSitIn::KEYS as $key) {
                if (array_key_exists($key, (array) $entry)) {
                    if (! is_numeric($entry[$key])) {
                        throw new \InvalidArgumentException("{$where}, layer {$i}: {$key} must be a number from 0 to 1.");
                    }
                    $entry[$key] = LayerSitIn::clamp($entry[$key]);
                }
            }
            // The Mask tab's crop ({l, t, r, b} shares hidden) and circle (LayerCrop): junk would silently draw nothing.
            if (array_key_exists('crop', (array) $entry)) {
                if (! is_array($entry['crop']) || array_diff(array_keys($entry['crop']), ['l', 't', 'r', 'b']) !== []) {
                    throw new \InvalidArgumentException("{$where}, layer {$i}: crop must be {l, t, r, b}, each a share from 0 to 0.9.");
                }
                $entry['crop'] = LayerCrop::normalize($entry['crop']);
                if ($entry['crop'] === null) {
                    unset($entry['crop']);
                }
            }
            // The kinds the player draws (Step3SceneConfigurator's payload). Any other reached it as a
            // backdrop plate, which a map scene never draws: stored, and silently never shown.
            if (isset($entry['kind']) && ! in_array($entry['kind'], self::KINDS, true)) {
                throw new \InvalidArgumentException("{$where}, layer {$i}: kind must be one of ".implode(', ', self::KINDS).'.');
            }
            if (isset($entry['mask_shape']) && ! in_array($entry['mask_shape'], LayerCrop::SHAPES, true)) {
                throw new \InvalidArgumentException("{$where}, layer {$i}: mask_shape must be one of ".implode(', ', LayerCrop::SHAPES).'.');
            }
            if (array_key_exists('occlude', (array) $entry) && ! in_array($entry['occlude'], [0, 1, true, false], true)) {
                throw new \InvalidArgumentException("{$where}, layer {$i}: occlude must be 0 or 1.");
            }
            $asset = $this->libraryAsset((string) ($entry['asset'] ?? ''), $where);
            $entry = $this->withFrames((array) $entry, $asset, "{$where}, layer {$i}");
            if ($upload) {
                $this->cdn->ensure($asset);   // preflight only resolves; the real build uploads
            }
            $layer = SceneLayers::figure($asset, array_diff_key((array) $entry, ['asset' => true, 'speaks' => true]));
            // The overlay keys every layer by asset_id, so a picture used again on this scene gets
            // its own id and names the real asset in src_asset_id, as the editor's duplicate does.
            if (isset($used[$asset->id])) {
                $layer = ['asset_id' => self::copyId($asset->id, $order, (int) $i), 'src_asset_id' => $asset->id] + $layer;
            }
            $used[$asset->id] = true;
            $layers[] = $layer;
        }

        return $layers;
    }

    /**
     * A copy's id, in the editor's synthetic range (DuplicatesSceneObjects) and the same on every
     * rebuild, so keys a teacher set on the copy still find it.
     */
    private static function copyId(int $assetId, int $order, int $index): int
    {
        return 1_000_000_001 + crc32("{$assetId}:{$order}:{$index}") % 999_999_998;
    }

    /**
     * A layer's sprite sheet: the spec gives its grid, the file is the library's
     * `<name>.frames.webp` beside the picture. A sheet not painted yet (no file) plays the picture.
     *
     * @param  array<string,mixed>  $entry
     * @return array<string,mixed>
     */
    private function withFrames(array $entry, SvgAsset $asset, string $where): array
    {
        if (isset($entry['frames_play']) && ! in_array($entry['frames_play'], LayerFrames::PLAYS, true)) {
            throw new \InvalidArgumentException("{$where}: frames_play must be one of ".implode(', ', LayerFrames::PLAYS).'.');
        }
        if (! array_key_exists('frames', $entry)) {
            return $entry;
        }
        $grid = LayerFrames::spec($entry['frames'], $where);
        $path = LayerFrames::sheetPath((string) $asset->svg_path);
        unset($entry['frames']);

        return Storage::disk('public')->exists($path) ? $entry + ['frames' => $grid + ['path' => $path]] : $entry;
    }

    /**
     * Who speaks from which layer: `'speaks' => 'dante'` on a spec layer. Only a human figure can
     * speak, so the layer must be one of the library's figures.
     *
     * @param  array<string,mixed>  $s
     * @return array<string, array{asset_id: int, ref: string}>
     */
    public function speakers(array $s, int $order): array
    {
        $where = $this->sceneLabel($s, $order);
        $speakers = [];
        foreach ((array) ($s['layers'] ?? []) as $i => $entry) {
            $voices = self::speaksIn($entry);
            if ($voices === []) {
                continue;
            }
            $ref = trim((string) ($entry['asset'] ?? ''), '/ ');
            if (! str_contains($ref, '/figures/')) {
                throw new \InvalidArgumentException("{$where}, layer {$i}: only a figure can speak, '{$ref}' is not one.");
            }
            $assetId = $this->libraryAsset($ref, $where)->id;
            foreach ($voices as $speaker => $mouth) {
                $speakers[$speaker] = ['asset_id' => $assetId, 'ref' => $ref] + ($mouth ?? []);
            }
        }

        return $speakers;
    }

    /**
     * Who speaks from one figure layer. `speaks => 'dante'` is one speaker whose mouth comes from the
     * figure's metadata; `speaks => ['bootsman' => [x, y, 'left'], 'matroos' => [x, y]]` is a group
     * picture where each speaker's mouth is given as a fraction of the picture (0..1), with an
     * optional facing.
     *
     * @param  array<string,mixed>  $entry
     * @return array<string, array{mouth: array{0: float, 1: float}, facing: int}|null>
     */
    public static function speaksIn(array $entry): array
    {
        $speaks = $entry['speaks'] ?? null;
        if (is_string($speaks)) {
            return $speaks === '' ? [] : [$speaks => null];
        }
        $out = [];
        foreach ((array) $speaks as $speaker => $m) {
            if (! is_string($speaker) || ! is_array($m) || ! is_numeric($m[0] ?? null) || ! is_numeric($m[1] ?? null)) {
                throw new \InvalidArgumentException("speaks: '{$speaker}' needs a mouth [x, y] in 0..1.");
            }
            $clamp = fn ($v): float => max(0.0, min(1.0, (float) $v));
            $out[$speaker] = [
                'mouth' => [$clamp($m[0]), $clamp($m[1])],
                'facing' => match ($m[2] ?? null) {
                    'right' => 1, 'left' => -1, default => 0
                },
            ];
        }

        return $out;
    }

    /**
     * The inverse of applyLayers(): a scene's shots as the spec `layers` that rebuild them, or null
     * when they hold anything a spec cannot say (a second shot, a key beyond LAYER_KEYS, an asset
     * outside the bundled library) and must travel verbatim instead.
     *
     * @param  array<int,mixed>  $shots
     * @return list<array<string,mixed>>|null
     */
    public function specLayers(array $shots, ?string $imagePath): ?array
    {
        $shot = count($shots) === 1 ? (array) $shots[0] : [];
        $layers = (array) ($shot['layers'] ?? []);
        $frame = $imagePath ? ['order' => 0, 'image_path' => $imagePath] : ['order' => 0];
        // The camera and entry are spec keys of their own (LessonExporter writes them back).
        if ($layers === [] || array_diff_key($shot, ['layers' => true, 'camera' => true, 'entry' => true]) != $frame) {
            return null;
        }
        if ($imagePath) {
            if ($layers[0] != SceneLayers::cover($imagePath, self::COVER_DEPTH)) {
                return null;
            }
            array_shift($layers);
        }

        $assets = SvgAsset::query()->bundled()->where('source', 'bundled')
            ->whereIn('id', array_filter(array_map(fn ($l) => $l['src_asset_id'] ?? $l['asset_id'] ?? null, $layers)))->get()->keyBy('id');

        $entries = [];
        foreach ($layers as $layer) {
            $asset = $assets->get($layer['src_asset_id'] ?? $layer['asset_id'] ?? null);
            $unknown = array_diff_key($layer, array_flip(['asset_id', 'src_asset_id', 'path', ...self::LAYER_KEYS]));
            if (! $asset || ! in_array($layer['path'] ?? null, [$asset->svg_path, $asset->cdn_url], true) || $unknown !== []) {
                return null;
            }
            $settings = array_filter(
                array_intersect_key($layer, array_flip(self::LAYER_KEYS)),
                fn ($value, $key) => ! array_key_exists($key, SceneLayers::FIGURE_DEFAULTS) || SceneLayers::FIGURE_DEFAULTS[$key] != $value,
                ARRAY_FILTER_USE_BOTH,
            );
            $entries[] = ['asset' => preg_replace('/\.[^.\/]+$/', '', $asset->source_ref)] + $settings;
        }

        return $entries;
    }
}
