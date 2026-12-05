<?php

declare(strict_types=1);

namespace App\Livewire\Wizard\Concerns;

use App\Models\Scene;
use App\Models\SvgAsset;
use App\Services\Editor\ArtworkGroups;
use App\Services\Editor\Drawings;
use App\Services\SceneArrow;
use App\Services\SceneLayers;
use App\Services\Support\LayerAmbient;
use App\Services\Support\LayerCrop;
use App\Services\Support\LayerFrames;
use App\Services\Support\LayerSitIn;
use App\Services\Support\ShotCamera;
use App\Services\Support\SpeechBalloons;
use App\Support\LayerEntrances;
use Livewire\Attributes\Computed;
use Livewire\Attributes\On;

trait EditsSceneArtwork
{
    /** Asset id of the layer whose settings fill the inspector (Keynote "active object"). */
    public ?int $activeLayerId = null;

    /**
     * An icon was picked in the Icons panel, or an SVG in the teacher's own library.
     *
     * A click carries no position and lands mid-stage; a drag carries the drop point, and over a
     * live map it also carries the place under the cursor so the icon is pinned there.
     */
    #[On('svg-asset:attach')]
    public function onSvgAssetAttach(int $assetId, ?float $x = null, ?float $y = null, ?float $lng = null, ?float $lat = null, ?int $panel = null): void
    {
        // A drop on a split stage names the panel under it: the figure goes there, not on the active one.
        if ($panel !== null && $panel !== $this->activePanel) {
            $this->selectPanel($panel);
        }
        $this->attachArtwork($assetId, $x, $y, $lng, $lat);
    }

    /** A layer was selected on the canvas / object list → its settings take over the inspector. */
    #[On('layer:selected')]
    public function setActiveLayer(int $assetId): void
    {
        $this->activeLayerId = $assetId;
        $this->activeTextId = null;
        $this->panelView = 'scene';   // never on the global Settings tab while editing a layer
    }

    /** Deselected (bg/text selected, empty canvas, or the back button) → inspector returns to scene. */
    #[On('layer:deselected')]
    public function clearActiveLayer(): void
    {
        $this->activeLayerId = null;
    }

    /** The active layer's enriched data (title, url, all fields), or null. */
    #[Computed]
    public function activeLayer(): ?array
    {
        if (! $this->activeLayerId) {
            return null;
        }

        return collect($this->sceneArtworkLayers())->firstWhere('asset_id', $this->activeLayerId);
    }

    /**
     * @param  float|null  $x  drop point on the stage (% , centre anchor); null = the default spot
     * @param  float|null  $lng  the place under the drop point when a map is live beneath the stage
     */
    public function attachArtwork(int $assetId, ?float $x = null, ?float $y = null, ?float $lng = null, ?float $lat = null): void
    {
        if (! $this->selectedSceneId) {
            $this->dispatch('toast', message: 'No scene selected.', type: 'warning');

            return;
        }

        // The teacher's own imports AND the icons that ship with the app — an icon belongs to
        // nobody, so ownedBy() would refuse every one of them.
        $asset = SvgAsset::query()
            ->availableTo((int) auth()->id())
            ->findOrFail($assetId);

        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);

        $shots = $scene->shots ?? [];
        // Free position on the stage (centre anchor, % of the stage) — teacher drags it on the
        // canvas. Without a drop point it takes SceneLayers' default spot, just below centre.
        $newLayer = SceneLayers::forAsset($asset, array_filter([
            'x' => $x !== null ? max(0.0, min(100.0, $x)) : null,
            'y' => $y !== null ? max(0.0, min(100.0, $y)) : null,
        ], fn ($v) => $v !== null));

        // Dropped over a live map → the icon belongs to that PLACE, not to that pixel, so it
        // keeps sitting on it through every pan and zoom. Same anchor a text label uses. An arrow is
        // the exception: its two ends and its bend cannot all follow one place, so it stays on the stage.
        if ($lng !== null && $lat !== null && $newLayer['kind'] !== SceneArrow::KIND) {
            $newLayer['anchor'] = 'map';
            $newLayer['lng'] = max(-180.0, min(180.0, $lng));
            $newLayer['lat'] = max(-90.0, min(90.0, $lat));
        }

        // Immutable transformation: build new arrays, never mutate in place
        if (empty($shots)) {
            // One shot: the scene image as a cover under the asset, or the asset alone when there
            // is no image. Scenes that draw their own backdrop (map, voyage, panorama) have none,
            // and neither does a scene the teacher is building figure-first. Bart: "Should add
            // icons as layers regardless if there's a background image." A scene with nothing
            // behind it still has background_color, so a layer always has something to sit on.
            $shots = [SceneLayers::shot($scene->image_path, [$newLayer])];
        } else {
            // Shots exist. Append layers to each, preserving order with foreach.
            $updatedShots = [];
            foreach ($shots as $i => $shot) {
                // A split scene: the figure goes on the panel being edited, not on both.
                if (! $this->editsShot($scene, (int) $i)) {
                    $updatedShots[] = $shot;

                    continue;
                }
                // Check if this asset is already attached to avoid duplicates.
                $existing = collect($shot['layers'] ?? [])->firstWhere('asset_id', $newLayer['asset_id']);
                if ($existing) {
                    $updatedShots[] = $shot; // Already attached, skip.

                    continue;
                }

                $layers = $shot['layers'] ?? [];

                // If no layers but there's an image_path and no bg_path, prepend a cover layer.
                if (empty($layers) && ! empty($shot['image_path']) && empty($shot['bg_path'])) {
                    $layers[] = SceneLayers::cover($shot['image_path']);
                }

                // Append the new asset layer.
                $layers[] = $newLayer;

                $updatedShots[] = array_merge($shot, ['layers' => $layers]);
            }
            $shots = $updatedShots;
        }

        $scene->update(['shots' => $shots]);
        $this->selectSceneInternal($scene->id);
        $this->svgLibraryOpen = false;
    }

    /**
     * Add a 3D (Sketchfab) or video (YouTube/Vimeo/embed) as a free-positioned LAYER on top of the
     * scene — the sibling of a clipart layer, but its node is an <iframe> instead of an <img>. Parsed
     * by the same EmbedParser as the backgrounds; stored in shots[].layers with kind='embed' and a
     * synthetic asset_id so the existing move / reorder / delete plumbing (all keyed on asset_id) works.
     *
     * $kind: '3d' (Sketchfab) or 'video' (YouTube / Vimeo / pasted iframe).
     */
    public function addEmbedLayer(string $input, string $kind): void
    {
        if (! $this->selectedSceneId) {
            $this->dispatch('toast', message: __('No scene selected.'), type: 'warning');

            return;
        }

        $parser = app(\App\Services\EmbedParser::class);
        if ($kind === '3d') {
            $p = $parser->sketchfab($input);
            if (! $p) {
                $this->dispatch('toast', message: __('That doesn\'t look like a Sketchfab model link.'), type: 'warning');

                return;
            }
            // Arrives as the teacher would want it: the studio backdrop gone, turning gently, and
            // able to be grabbed and spun. Every one of those is a switch in the layer inspector.
            $opts = ['interact' => true, 'autospin' => true, 'bg' => 'none'];
            $embed = [
                'type' => 'sketchfab',
                'title' => __('3D model'),
                'model_id' => $p['id'],   // kept so the src can be rebuilt when an option changes
                'opts' => $opts,
                'src' => $parser->sketchfabSrc($p['id'], $opts),
            ];
        } else {
            $p = $parser->video($input);
            if (! $p) {
                $this->dispatch('toast', message: __('Paste a YouTube, Vimeo or embed link.'), type: 'warning');

                return;
            }
            // A video layer autoplays muted with no controls, and letterboxes (contain) so nothing crops.
            $opts = ['autoplay' => true, 'controls' => false, 'start' => 0, 'end' => 0];
            $embed = [
                'type' => 'video',
                'title' => __('Video'),
                'provider' => $p['provider'] ?? 'other',
                'embed_base' => $p['src'],
                'src' => $parser->embedVideoSrc($p, $opts),
            ];
        }

        $newLayer = [
            'asset_id' => random_int(1_000_000_001, 1_999_999_999),   // synthetic id (no SvgAsset row)
            'kind' => 'embed',
            'embed' => $embed,
            'depth' => 1.0,
            'scale' => 1.0,
            'height' => 45,
            'x' => 50.0,
            'y' => 50.0,
        ];

        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);
        $shots = $scene->shots ?? [];

        if (empty($shots)) {
            // Map-backed (voyage) scenes get a layer-only shot: the map is the backdrop.
            $shots = [SceneLayers::shot($scene->image_path, [$newLayer])];
        } else {
            $p = $this->editedPanel($scene) ?? 0;
            $layers = $shots[$p]['layers'] ?? [];
            if (empty($layers) && ! empty($shots[$p]['image_path'])) {
                $layers[] = SceneLayers::cover($shots[$p]['image_path']);
            }
            $layers[] = $newLayer;
            $shots[$p] = array_merge($shots[$p] ?? [], ['layers' => $layers]);
        }

        $scene->update(['shots' => $shots]);
        $this->selectSceneInternal($scene->id);
    }

    /**
     * Build a shots array carrying the given background image plus any clipart layers already on
     * the scene, so swapping the background (painting / pasted URL) doesn't silently delete the
     * teacher's manually-placed clipart. Returns null when there is no clipart to preserve — the
     * caller then keeps the simpler flat-background behaviour (shots = null).
     */
    private function shotsPreservingArtwork(Scene $scene, ?string $newImagePath): ?array
    {
        // A split scene: the new picture goes on the panel being edited; the other panel, and
        // this panel's figures, camera and focus, stay as they are.
        $panel = $this->editedPanel($scene);
        if ($panel !== null) {
            $shots = array_values((array) ($scene->shots ?? []));
            $shot = (array) ($shots[$panel] ?? []);
            $figures = array_values(array_filter((array) ($shot['layers'] ?? []), fn ($l) => ($l['asset_id'] ?? null) !== null));
            unset($shot['image_path'], $shot['bg_path'], $shot['hero_path']);
            $shots[$panel] = array_merge($shot, SceneLayers::shot($newImagePath, $figures), ['order' => $panel]);

            return $shots;
        }

        $assetLayers = collect($scene->shots[0]['layers'] ?? [])
            ->filter(fn ($l) => ($l['asset_id'] ?? null) !== null)
            ->values()
            ->all();

        if ($assetLayers === []) {
            return null;
        }

        return [SceneLayers::shot($newImagePath, $assetLayers)];
    }

    public function detachArtwork(int $assetId): void
    {
        if (! $this->selectedSceneId) {
            return;
        }

        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);
        $shots = $scene->shots ?? [];

        if (empty($shots)) {
            return;
        }

        // Immutable: remove layers with this asset_id and drop layers key if only cover remains.
        $split = $this->editedPanel($scene) !== null;
        $shots = collect($shots)->map(function (array $shot, int $i) use ($assetId, $scene): array {
            if (! $this->editsShot($scene, $i)) {
                return $shot;
            }
            $layers = collect($shot['layers'] ?? [])->reject(fn ($l) => ($l['asset_id'] ?? null) === $assetId)->values()->all();
            // A group left with no picture goes too (ArtworkGroups).
            $shot = ArtworkGroups::prune([...$shot, 'layers' => $layers]);

            // If only a cover layer remains (no asset_id), drop the layers key entirely.
            if (count($layers) === 1 && ($layers[0]['asset_id'] ?? null) === null) {
                $shot = array_diff_key($shot, array_flip(['layers']));

                return $shot;
            }

            // If layers is empty, drop it.
            if (empty($layers)) {
                $shot = array_diff_key($shot, array_flip(['layers']));

                return $shot;
            }

            return array_merge($shot, ['layers' => $layers]);
        })
            // A map-backed scene's shot is layer-only (no image_path). Once its last clipart is
            // removed it carries nothing — drop the empty shot so shots collapses back to [].
            ->reject(fn (array $shot) => ! $split && empty($shot['image_path']) && empty($shot['layers'] ?? []))
            ->values()
            ->all();

        // A group pruned with its last picture takes its timeline keys with it.
        $config = ArtworkGroups::dropGoneTracks((array) ($scene->config ?? []), (array) ($scene->shots ?? []), $shots);
        $scene->update(['shots' => $shots, 'config' => $config]);
        if ($this->selectedScene !== null) {
            $this->selectedScene['config'] = $config;
        }
        $this->selectSceneInternal($scene->id);
    }

    /**
     * One camera setting of one shot (a comic panel): move, amount, duration, ease, delay, or the
     * panel's entry. Validated by ShotCamera; undo comes with the save (SceneHistory).
     *
     * A flat scene (a picture, no shot yet) gets its one shot here, a cover with nothing on it, so
     * the camera has a plate to move over: but ONLY for a real move or a real entry. Hold, fade, or
     * a timing value with no move would turn a flat scene into a layered one for nothing, and it
     * would no longer play exactly as before (Ken Burns, the flat crossfade).
     */
    public function setShotCamera(int $shot, string $key, mixed $value): void
    {
        $clean = ShotCamera::field($key, $value);
        if ($clean === null || ! $this->selectedSceneId) {
            return;
        }
        $materialise = ($key === 'move' && $clean !== 'hold') || ($key === 'entry' && $clean !== ShotCamera::DEFAULT_ENTRY);

        $this->writeShot($shot, $materialise, function (array $s) use ($key, $clean): array {
            if ($key === 'entry') {
                return array_merge($s, ['entry' => $clean]);
            }

            return array_merge($s, ['camera' => array_merge((array) ($s['camera'] ?? []), [$key => $clean])]);
        });
    }

    /**
     * Back to the default: one setting (`key`), or the whole camera and entry of the shot (null).
     * The default is the ABSENCE of the key, so a reset shot reads exactly like one never touched.
     */
    public function resetShotCamera(int $shot, ?string $key = null): void
    {
        if (! $this->selectedSceneId || ($key !== null && ! in_array($key, [...ShotCamera::KEYS, 'entry'], true))) {
            return;
        }

        // A scene with no stored shot has nothing to reset: never create one to reset it.
        $this->writeShot($shot, false, function (array $s) use ($key): array {
            if ($key === null) {
                unset($s['camera'], $s['entry']);
            } elseif ($key === 'entry') {
                unset($s['entry']);
            } else {
                $s['camera'] = array_diff_key((array) ($s['camera'] ?? []), [$key => true]);
                if ($s['camera'] === []) {
                    unset($s['camera']);
                }
            }

            return $s;
        });
    }

    /** A layer's ambient motion back to its defaults: speed 1, amount 1, the mode itself kept. */
    public function resetLayerMotion(int $assetId): void
    {
        $this->writeLayerField($assetId, 'ambient_speed', null);
        $this->writeLayerField($assetId, 'ambient_amount', null);
    }

    /**
     * "Blend into scene": the preset for this layer (a boat gets a waterline and a reflection, a
     * figure a contact shadow), all in one save so one undo takes it back.
     */
    public function blendLayerIntoScene(int $assetId): void
    {
        $layer = $this->findLayer($assetId);
        if ($layer === null) {
            return;
        }
        $ref = SvgAsset::query()->whereKey($assetId)->value('source_ref');
        $this->writeLayerFields($assetId, LayerSitIn::preset($layer, $ref));
    }

    /** Back to the default: every blend-into-scene setting off (absent), in one save. */
    public function resetLayerSitIn(int $assetId): void
    {
        $this->writeLayerFields($assetId, array_fill_keys(LayerSitIn::KEYS, null));
    }

    /**
     * Hide the layer where the backdrop is nearer than it (a ship's rail in front of a figure on
     * deck), from the backdrop's depth map. Off removes the key, so it reads as never touched.
     */
    public function setLayerOcclude(int $assetId, bool $on): void
    {
        $this->writeLayerFields($assetId, ['occlude' => $on ? 1 : null]);
    }

    /**
     * "Fit to this spot": the height the layer has standing where it is (worked out in the browser
     * from the backdrop's depth map) and the y that keeps its feet on that spot, in one save so one
     * undo takes it back.
     */
    public function fitLayerToSpot(int $assetId, float $height, float $y): void
    {
        $this->writeLayerFields($assetId, [
            'height' => max(1.0, min(200.0, $height)),
            'y' => max(0.0, min(100.0, $y)),
        ]);
    }

    /** @return array<string,mixed>|null the layer as stored in the selected scene's shots */
    private function findLayer(int $assetId): ?array
    {
        if (! $this->selectedSceneId) {
            return null;
        }
        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);
        foreach ($scene->shots ?? [] as $i => $shot) {
            if (! $this->editsShot($scene, (int) $i)) {
                continue;
            }
            foreach ($shot['layers'] ?? [] as $l) {
                if (($l['asset_id'] ?? null) === $assetId) {
                    return $l;
                }
            }
        }

        return null;
    }

    /**
     * @param  bool  $materialise  may a flat scene (picture, no shot) get its first shot for this?
     * @param  callable(array<string,mixed>): array<string,mixed>  $change
     */
    private function writeShot(int $index, bool $materialise, callable $change): void
    {
        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);
        $stored = $scene->shots ?? [];
        $shots = $stored;
        if ($shots === [] && $materialise && $index === 0 && $scene->image_path) {
            $shots = [SceneLayers::shot($scene->image_path, [])];
        }
        if (! isset($shots[$index]) || ! is_array($shots[$index])) {
            return;
        }

        $shots[$index] = $change($shots[$index]);
        if ($shots === $stored) {
            return;   // nothing changed: no save, no undo step
        }
        $scene->update(['shots' => array_values($shots)]);
        $this->selectSceneInternal($scene->id);
    }

    /** Appear's speed (LayerEntrances::SPEEDS) as the layer's entrance duration; Normal is 600 ms. */
    public function setLayerSpeed(int $assetId, string $speed): void
    {
        if (isset(LayerEntrances::SPEEDS[$speed])) {
            $natural = LayerEntrances::naturalMs(null, 'art');
            $this->updateArtworkLayer($assetId, 'anim_duration', LayerEntrances::durationFor($speed, $natural) ?? $natural);
        }
    }

    /** The timeline's layer bar dragged to start at $delay: a figure with no entrance fades in there. */
    public function setLayerAppearAt(int $assetId, float $delay): void
    {
        $layer = collect($this->sceneArtworkLayers())->firstWhere('asset_id', $assetId);
        if (in_array($layer['anim'] ?? 'none', ['', 'none'], true)) {
            $this->updateArtworkLayer($assetId, 'anim', 'fade');
        }
        $this->updateArtworkLayer($assetId, 'anim_delay', round($delay, 1));
    }

    /**
     * The timeline's layer bar: its end dragged to $at, when the layer leaves the stage (Bart, 2026-11-28:
     * the bar's end should be at the scene's end and take a drag). Null, or dragged back to the scene's
     * end, clears it: the layer stays to the end, as every layer saved before it does.
     */
    public function setLayerLeaveAt(int $assetId, ?float $at): void
    {
        if ($at === null) {
            $this->writeLayerFields($assetId, ['anim_until' => null]);

            return;
        }
        $this->updateArtworkLayer($assetId, 'anim_until', round($at, 1));
    }

    public function updateArtworkLayer(int $assetId, string $field, mixed $value): void
    {
        // Whitelist allowed fields with clamps.
        $whitelist = [
            'depth' => [0, 3],
            'scale' => [0.2, 6],   // 6x: big enough to fill the stage with one detail
            // The layer's box on the stage, both in % of stage height/width. `height` has always
            // been stored; `width` is new and OPTIONAL — absent means "take the width from the
            // image's own aspect", which is what every layer created before the Dimensions row
            // did and still does. Both are floats: the panel edits them to two decimals, and an
            // int would quietly round a locked 10:3 box off its proportion on every keystroke.
            'height' => [1, 200],
            'width' => [1, 200],
            // Where a pinned picture sits, typed into Settings > Pin to map. Dragging it saves the same two.
            'lng' => [-180, 180],
            'lat' => [-90, 90],
            'wobble' => [0, 2],
            'opacity' => [0.05, 1],
            'kind' => ['figure', 'strip', 'cover', SceneArrow::KIND],
            'blur' => [0, 2.5],
            'sway' => null, // boolean
            // 'normal' is how a teacher turns blending back OFF — without it in the list the
            // enum check below rejects the value and the select silently refuses to clear.
            'blend' => ['normal', 'multiply', 'screen', 'overlay', 'darken', 'lighten'],
            // The painted paper edge on the picture (resources/js/scene/paper-edge.js).
            'edge' => ['painted', 'straight'],
            // The Mask tab's shape: the box itself, or the largest circle in it (LayerCrop).
            'mask_shape' => LayerCrop::SHAPES,
            // Colour treatment. white_key is how much of the top of the luminance range becomes
            // transparent — 0.04 is the 4% that clears scanned paper without eating light greys.
            'white_key' => [0, 0.5],
            'tint_opacity' => [0, 1],   // how strongly the tint replaces the artwork's own colour
            'rotation' => [-180, 180],
            // Build In / Build Out. Duration is the industry term (Keynote, After Effects, CSS),
            // and it is milliseconds here to match WAAPI rather than converting at every call.
            'anim_duration' => [100, 5000],
            'anim_out' => ['none', 'fade', 'slide-left', 'slide-right', 'slide-up', 'slide-down', 'zoom', 'pop'],
            'anim_out_delay' => [0, 10],
            'anim_out_ease' => ['enter', 'move', 'exit', 'pop', 'linear'],
            'anim_out_duration' => [100, 5000],
            'grayscale' => null,   // boolean
            // Mirroring, as two independent booleans. Absent means unflipped, so nothing authored
            // before the Angle control changes. Deliberately NOT folded into rotation: a
            // 180-degree turn and a horizontal flip are identical on a symmetrical shape and
            // completely different on a ship or a portrait.
            'flip_x' => null,      // boolean
            'flip_y' => null,      // boolean
            'tint' => null,        // #rrggbb or '' to clear
            // Animate tab: how the layer arrives, how long it waits first, and on which curve.
            // The vocabulary is shared with resources/js/scene/animations.js, which plays it.
            'anim' => ['none', 'fade', 'slide-left', 'slide-right', 'slide-up', 'slide-down', 'zoom', 'pop'],
            'anim_delay' => [0, 10],   // seconds before the entrance starts
            'anim_until' => [0, 600],  // when it leaves the stage, scene seconds (absent: the scene's end)
            'anim_ease' => ['enter', 'move', 'exit', 'pop', 'linear'],
            'x' => [0, 100],   // stage position %, centre anchor
            // A vector arrow's end, bend, width and head (SceneArrow), and its look.
            ...SceneArrow::LIMITS,
            'arrow_style' => SceneArrow::STYLES,
            // Drawing-mode ink controls (per layer).
            'ink_preset' => ['production', 'brush', 'etch', 'sketch', 'liner'],
            'ink_fill' => ['auto', 'none', 'wash', 'hatch', 'cross'],
            'draw_time' => [2, 20],   // seconds for the full draw-on
            'y' => [0, 100],
            // Ambient motion, played by resources/js/scene/ambient.js.
            'ambient' => LayerAmbient::MODES,
            'ambient_speed' => LayerAmbient::SPEED,
            'ambient_amount' => LayerAmbient::AMOUNT,
            // Blend into the scene (LayerSitIn): each a share 0..1, 0 = off.
            ...array_fill_keys(LayerSitIn::KEYS, LayerSitIn::RANGE),
            // A sprite sheet's playback (LayerFrames): follow the wind, loop, or off; a loop's speed.
            'frames_play' => LayerFrames::PLAYS,
            'frames_fps' => LayerFrames::FPS,
        ];

        if (! array_key_exists($field, $whitelist)) {
            return; // Unknown field, silently reject.
        }

        if (! $this->selectedSceneId) {
            return;
        }

        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);
        $shots = $scene->shots ?? [];

        if (empty($shots)) {
            return;
        }

        // A tint is free-form colour, so it is validated here rather than against a list: either
        // "leave the artwork alone" or a hex colour. Anything else is dropped.
        // Coerce and clamp the value.
        $coercedValue = match ($field) {
            'depth', 'scale', 'opacity', 'blur', 'x', 'y', 'draw_time', 'anim_delay', 'anim_until', 'end_x', 'end_y', 'bend', 'shaft', 'head',
            'height', 'width', 'rotation', 'white_key', 'tint_opacity', 'ambient_speed', 'ambient_amount',
            'waterline', 'reflection', 'contact_shadow', 'color_match', 'foam', 'speed', 'frames_fps' => (float) $value,
            'wobble' => (int) $value,
            'sway', 'grayscale', 'flip_x', 'flip_y' => (bool) $value,
            'kind', 'blend', 'edge', 'mask_shape', 'ink_preset', 'ink_fill', 'anim', 'anim_ease', 'anim_out', 'anim_out_ease', 'ambient', 'frames_play', 'arrow_style' => (string) $value,
            default => $value,
        };

        // Apply clamping for numeric fields, then re-cast to ensure type fidelity.
        if ($whitelist[$field] !== null && is_array($whitelist[$field]) && is_numeric($coercedValue)) {
            [$min, $max] = $whitelist[$field];
            // Clamp: use floats for min/max to preserve float results when clamping floats
            $coercedValue = max((float) $min, min((float) $max, (float) $coercedValue));
            // Re-cast after clamping to preserve float/int type
            if (in_array($field, ['depth', 'scale', 'opacity', 'blur', 'x', 'y', 'anim_delay', 'anim_until', 'height', 'width', 'rotation', 'white_key', 'tint_opacity', 'end_x', 'end_y', 'bend', 'shaft', 'head'], true)) {
                $coercedValue = (float) $coercedValue;
            } elseif ($field === 'wobble') {
                $coercedValue = (int) $coercedValue;
            }
        }

        // A tint is a hex colour or empty (cleared). Anything else is dropped rather than stored,
        // because it would end up inside an SVG flood-color attribute.
        if ($field === 'tint') {
            $coercedValue = trim((string) $coercedValue);
            if ($coercedValue !== '' && ! preg_match('/^#[0-9a-fA-F]{6}$/', $coercedValue)) {
                return;
            }
            if ($coercedValue === '') {
                $coercedValue = null;
            }
        }

        // Validate enum-like fields.
        if (in_array($field, ['kind', 'blend', 'edge', 'mask_shape', 'ink_preset', 'ink_fill', 'anim', 'anim_ease', 'anim_out', 'anim_out_ease', 'ambient', 'frames_play', 'arrow_style'], true)) {
            if (! in_array($coercedValue, $whitelist[$field], true)) {
                return;
            }
        }

        // The box is the default shape: stored as nothing, so the layer reads like one never touched.
        if ($field === 'mask_shape' && $coercedValue === 'rect') {
            $this->writeLayerFields($assetId, ['mask_shape' => null]);

            return;
        }

        $this->writeLayerField($assetId, $field, $coercedValue);
    }

    /**
     * A crop dragged on the stage (the middle handles) or reset in the Mask tab, with the place that keeps the rest
     * of the picture still: one save, one undo step. A null crop is the whole picture again (LayerCrop).
     *
     * @param  array<string,mixed>|null  $crop
     */
    #[On('artwork:crop')]
    public function setLayerCrop(int $assetId, ?array $crop, float $x, float $y, ?float $lng = null, ?float $lat = null, ?int $panel = null): void
    {
        if ($panel !== null) {
            $this->activePanel = $this->panelInLayout($panel);
        }
        $fields = [
            'crop' => LayerCrop::normalize($crop),
            'x' => max(0.0, min(100.0, $x)),
            'y' => max(0.0, min(100.0, $y)),
        ];
        // A pinned picture's place is its lng/lat; only sent for a pinned layer.
        if ($lng !== null && $lat !== null) {
            $fields['lng'] = max(-180.0, min(180.0, $lng));
            $fields['lat'] = max(-90.0, min(90.0, $lat));
        }
        $this->writeLayerFields($assetId, $fields);
    }

    /**
     * Write one already-validated field onto the matching layer in every shot, immutably.
     *
     * The last step of every per-layer setting, shared so a new control cannot quietly grow its
     * own slightly-different way of saving.
     */
    private function writeLayerField(int $assetId, string $field, mixed $value): void
    {
        $this->writeLayerFields($assetId, [$field => $value], unsetNull: false);
    }

    /**
     * Several already-validated fields in ONE save (one undo step). With `unsetNull` a null
     * removes the key, so a reset layer reads exactly like one never touched.
     *
     * @param  array<string,mixed>  $fields
     */
    private function writeLayerFields(int $assetId, array $fields, bool $unsetNull = true): void
    {
        if (! $this->selectedSceneId) {
            return;
        }

        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);
        $shots = $scene->shots ?? [];
        if (empty($shots)) {
            return;
        }

        $shots = collect($shots)->map(function (array $shot, int $i) use ($assetId, $fields, $unsetNull, $scene): array {
            if (! $this->editsShot($scene, $i)) {
                return $shot;   // the same figure on the other panel keeps its own settings
            }
            $layers = collect($shot['layers'] ?? [])->map(function (array $l) use ($assetId, $fields, $unsetNull): array {
                if (($l['asset_id'] ?? null) !== $assetId) {
                    return $l;
                }
                foreach ($fields as $field => $value) {
                    if ($value === null && $unsetNull) {
                        unset($l[$field]);
                    } else {
                        $l[$field] = $value;
                    }
                }

                return $l;
            })->all();

            return array_merge($shot, ['layers' => $layers]);
        })->all();

        $update = ['shots' => $shots];
        // A new picture for the layer (a quick mask) is a new asset id: the balloons this figure
        // speaks keep pointing at it, in the same save, or their tails lose their speaker.
        if (is_int($fields['asset_id'] ?? null) && $fields['asset_id'] !== $assetId) {
            $update['config'] = SpeechBalloons::withSpeakerAsset((array) ($scene->config ?? []), $assetId, $fields['asset_id']);
        }
        $scene->update($update);   // an unchanged layer is a clean model: no save
        $this->selectSceneInternal($scene->id);
    }

    /**
     * How a placed 3D model behaves: can the class grab and spin it, does it turn by itself, and
     * what sits behind it.
     *
     * The viewer URL is rebuilt from the stored model id rather than string-patched, so the
     * parameters can never drift out of step with each other.
     *
     * @param  string  $option  interact | autospin | bg
     * @param  mixed  $value  bool for the switches; 'none' | 'glass' | '#rrggbb' for bg
     */
    public function setEmbedOption(int $assetId, string $option, mixed $value): void
    {
        if (! in_array($option, ['interact', 'autospin', 'bg'], true) || ! $this->selectedSceneId) {
            return;
        }
        $coerced = $option === 'bg'
            ? (in_array($value, ['none', 'glass'], true) || preg_match('/^#[0-9a-fA-F]{6}$/', (string) $value)
                ? (string) $value
                : 'none')
            : filter_var($value, FILTER_VALIDATE_BOOLEAN);

        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);
        $parser = app(\App\Services\EmbedParser::class);

        $shots = collect($scene->shots ?? [])->map(function (array $shot, int $i) use ($assetId, $option, $coerced, $parser, $scene): array {
            if (! $this->editsShot($scene, $i)) {
                return $shot;
            }
            $layers = collect($shot['layers'] ?? [])->map(function (array $l) use ($assetId, $option, $coerced, $parser): array {
                if (($l['asset_id'] ?? null) !== $assetId || ($l['embed']['type'] ?? null) !== 'sketchfab') {
                    return $l;
                }
                $opts = array_merge(['interact' => true, 'autospin' => true, 'bg' => 'none'], $l['embed']['opts'] ?? []);
                $opts[$option] = $coerced;
                // Older layers were stored before the model id was kept; recover it from the src.
                $id = $l['embed']['model_id'] ?? (preg_match('/([0-9a-f]{32})/i', (string) ($l['embed']['src'] ?? ''), $m) ? strtolower($m[1]) : null);
                if ($id === null) {
                    return $l;
                }
                $l['embed'] = array_merge($l['embed'], [
                    'model_id' => $id,
                    'opts' => $opts,
                    'src' => $parser->sketchfabSrc($id, $opts),
                ]);

                return $l;
            })->all();

            return array_merge($shot, ['layers' => $layers]);
        })->all();

        $scene->update(['shots' => $shots]);
        $this->selectSceneInternal($scene->id);
    }

    /**
     * An arrow's handles dragged on the canvas: its start, end, bend, width and head in ONE save, so a
     * drag is one undo step. Values are clamped to SceneArrow's bounds; nothing else is written.
     */
    #[On('artwork:arrow')]
    public function moveArrowLayer(int $assetId, array $fields, ?int $panel = null): void
    {
        if (! $this->selectedSceneId) {
            return;
        }
        if ($panel !== null) {
            $this->activePanel = $this->panelInLayout($panel);
        }

        $clean = SceneArrow::clamp($fields);
        if ($clean !== []) {
            $this->writeLayerFields($assetId, $clean, unsetNull: false);
        }
    }

    /**
     * A map view from the browser, checked: zoom 0-24, stage height and width in px. Null when any part is missing.
     *
     * @param  array<string,mixed>|null  $geo
     * @return array{zoom:float, px:float, w:float}|null
     */
    private static function cleanGeo(?array $geo): ?array
    {
        $num = fn ($v): bool => is_numeric($v) && is_finite((float) $v);
        if (! is_array($geo) || ! $num($geo['zoom'] ?? null) || ! $num($geo['px'] ?? null) || ! $num($geo['w'] ?? null)) {
            return null;
        }

        return [
            'zoom' => round(max(0.0, min(24.0, (float) $geo['zoom'])), 4),
            'px' => round(max(50.0, min(10000.0, (float) $geo['px'])), 1),
            'w' => round(max(50.0, min(20000.0, (float) $geo['w'])), 1),
        ];
    }

    /**
     * Batched move + scale from an on-canvas drag/resize. Persists all three in one call and,
     * crucially, does NOT re-dispatch scene:load — the canvas editor already holds the new
     * position, so re-broadcasting would clobber the layer mid-interaction (same guard the
     * text overlay uses). The Livewire re-render still refreshes the Layers panel thumbnails.
     */
    #[On('artwork:move')]
    public function moveArtworkLayer(int $assetId, float $x, float $y, float $scale, ?string $anchor = null, ?float $lng = null, ?float $lat = null, ?float $rotation = null, ?int $panel = null, ?array $geo = null, ?float $pivotX = null, ?float $pivotY = null): void
    {
        if (! $this->selectedSceneId) {
            return;
        }
        // A split stage says which panel the drag happened in; it may be quicker than the click
        // that made that panel the active one.
        if ($panel !== null) {
            $this->activePanel = $this->panelInLayout($panel);
        }

        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);
        $shots = $scene->shots ?? [];
        if (empty($shots)) {
            return;
        }

        $x = max(0.0, min(100.0, $x));
        $y = max(0.0, min(100.0, $y));
        $scale = max(0.2, min(6.0, $scale));   // keep in step with the Size slider + MAX_SCALE

        // A pinned layer's PLACE is what has to survive; x/y is only where the current camera
        // puts it. A pin is only accepted with real coordinates, so a projector that failed to
        // resolve one can never leave a layer anchored to nowhere.
        $pinned = $anchor === 'map' && $lng !== null && $lat !== null;
        $lng = $pinned ? max(-180.0, min(180.0, $lng)) : null;
        $lat = $pinned ? max(-90.0, min(90.0, $lat)) : null;

        // The rotate handle turns the layer on the canvas, and until now nothing carried that
        // angle back: the drag ended, the node stayed turned, and the next render put it flat
        // again because the saved layer had never heard about it. Optional, like $anchor — a
        // caller that sends none leaves the stored angle alone.
        $rotation = $rotation === null ? null : max(-180.0, min(180.0, $rotation));

        // A pinned layer's map view (zoom, stage px tall and wide), so it grows exactly with the map
        // (ArtworkOverlay geoZoomFactor). Only kept while the layer is pinned.
        $geo = $pinned ? self::cleanGeo($geo) : null;

        $shots = collect($shots)->map(function (array $shot, int $i) use ($assetId, $x, $y, $scale, $anchor, $pinned, $lng, $lat, $rotation, $geo, $scene, $pivotX, $pivotY): array {
            if (! $this->editsShot($scene, $i)) {
                return $shot;
            }
            $layers = collect($shot['layers'] ?? [])->map(function (array $l) use ($assetId, $x, $y, $scale, $anchor, $pinned, $lng, $lat, $rotation, $geo, $pivotX, $pivotY): array {
                if (($l['asset_id'] ?? null) === $assetId) {
                    $l['x'] = $x;
                    $l['y'] = $y;
                    $l['scale'] = $scale;
                    if ($rotation !== null) {
                        $l['rotation'] = $rotation;
                    }
                    // The point it turns about, after a drag of its pivot (ArtworkGroups::PIVOT).
                    if ($pivotX !== null && $pivotY !== null) {
                        $l['pivot_x'] = round(max(ArtworkGroups::PIVOT[0], min(ArtworkGroups::PIVOT[1], $pivotX)), 3);
                        $l['pivot_y'] = round(max(ArtworkGroups::PIVOT[0], min(ArtworkGroups::PIVOT[1], $pivotY)), 3);
                    }
                    // Only an overlay that knows about anchoring sends one; an older caller
                    // that doesn't leaves whatever the layer already had alone.
                    if ($anchor !== null) {
                        if ($pinned) {
                            $l['anchor'] = 'map';
                            $l['lng'] = $lng;
                            $l['lat'] = $lat;
                            // Every pinned picture keeps the map view it was pinned at, so it follows the map exactly
                            // (ArtworkOverlay geoZoomFactor), not only a drawing (Bart 12-01).
                            if ($geo !== null) {
                                $l['geo'] = $geo;
                            }
                        } else {
                            unset($l['anchor'], $l['lng'], $l['lat'], $l['geo']);
                        }
                    }
                }

                return $l;
            })->all();

            return array_merge($shot, ['layers' => $layers]);
        })->all();

        $scene->update(['shots' => $shots]);
        unset($this->sceneArtworkLayers);   // recompute the Layers panel; no scene:load re-dispatch
    }

    /**
     * Reorder clipart layers from the object-list drag. `$assetIds` is the new paint order
     * (bottom-first — the overlay draws array order, last on top). `$onTop` records whether the
     * whole clipart group now sits above the text overlay (the canvas host's z-index follows it).
     *
     * Like moveArtworkLayer, this does NOT re-dispatch scene:load — the canvas already applied the
     * new order/z client-side, so re-broadcasting would clobber the just-dropped state.
     */
    #[On('artwork:reorder')]
    public function reorderArtworkLayers(array $assetIds, bool $onTop): void
    {
        if (! $this->selectedSceneId) {
            return;
        }

        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);
        $shots = $scene->shots ?? [];
        if (empty($shots)) {
            return;
        }

        // asset_id => desired position (lower = painted earlier = visually lower).
        $rank = array_flip(array_values(array_map('intval', $assetIds)));

        $shots = collect($shots)->map(function (array $shot, int $i) use ($rank, $scene): array {
            if (! $this->editsShot($scene, $i)) {
                return $shot;
            }
            $layers = $shot['layers'] ?? [];
            // Non-asset layers (the base cover image) stay pinned at the bottom of the stack.
            $covers = array_values(array_filter($layers, fn ($l) => ($l['asset_id'] ?? null) === null));
            $assets = array_values(array_filter($layers, fn ($l) => ($l['asset_id'] ?? null) !== null));
            usort($assets, fn ($a, $b) => ($rank[$a['asset_id']] ?? PHP_INT_MAX) <=> ($rank[$b['asset_id']] ?? PHP_INT_MAX));

            return array_merge($shot, ['layers' => array_merge($covers, $assets)]);
        })->all();

        $config = $scene->config ?? [];
        $config['clipart_on_top'] = $onTop;

        $scene->update(['shots' => $shots, 'config' => $config]);

        // Mirror the config change back into the in-memory snapshot. Without this, the next
        // saveSelected() (e.g. blurring Year/Location) would write the STALE snapshot config
        // over the row and silently revert clipart_on_top — 'config' is an EDITABLE_FIELD.
        if ($this->selectedSceneId === $scene->id && $this->selectedScene !== null) {
            $this->selectedScene['config'] = $scene->config;
        }

        unset($this->sceneArtworkLayers);   // refresh the Layers panel; no scene:load re-dispatch
    }

    /**
     * How the background image fills the stage: 'cover' (fill the frame, crop the overflow) or
     * 'contain' (show the whole work, letterboxed).
     *
     * A cover fit anchors portraits to the top automatically — the renderers measure the image, so
     * there is no third "focus" control for the teacher to get wrong. See scene/background-fit.js.
     */
    public function setBackgroundFit(string $fit): void
    {
        if (! in_array($fit, ['cover', 'contain'], true)) {
            return;
        }
        if (! $this->selectedSceneId) {
            return;
        }

        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);
        $config = $scene->config ?? [];
        $config['background_fit'] = $fit;
        $scene->update(['config' => $config]);

        // Keep the snapshot in step, or saveSelected() would write the pre-edit config back.
        if ($this->selectedScene !== null) {
            $this->selectedScene['config'] = $config;
        }
        $this->selectSceneInternal($scene->id);
    }

    /**
     * The picture's edge: painted (a soft, irregular edge with paper around it, the default) or
     * straight (full-bleed). See resources/js/scene/paper-edge.js.
     */
    public function setPaperEdge(bool $painted): void
    {
        if (! $this->selectedSceneId) {
            return;
        }

        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);
        $config = $scene->config ?? [];
        $config['paper_edge'] = $painted;
        $scene->update(['config' => $config]);

        // Keep the snapshot in step, or saveSelected() would write the pre-edit config back.
        if ($this->selectedScene !== null) {
            $this->selectedScene['config'] = $config;
        }
        $this->selectSceneInternal($scene->id);
    }

    /** The edge shapes in public/images/paper (paper-edge.js PAPER_MASKS). 'book' is Bart's book mask, the default. */
    public const PAPER_MASKS = ['book', 'blot-004', 'blot-005', 'blot-011'];

    /**
     * The colour the painted edge fades into (Masker tab). null or anything but a hex colour puts
     * the paper back (config.paper_color, resources/js/scene/paper-edge.js paperLook()).
     */
    public function setPaperColor(?string $hex): void
    {
        $hex = is_string($hex) && preg_match('/^#[0-9a-fA-F]{6}$/', $hex) ? strtolower($hex) : null;
        $this->writePaperConfig('paper_color', $hex);
    }

    /** The edge's shape (Masker tab, config.paper_mask). The book mask is the default and is stored as nothing. */
    public function setPaperMask(string $mask): void
    {
        if (! in_array($mask, self::PAPER_MASKS, true)) {
            return;
        }
        $this->writePaperConfig('paper_mask', $mask === 'book' ? null : $mask);
    }

    private function writePaperConfig(string $key, ?string $value): void
    {
        if (! $this->selectedSceneId) {
            return;
        }

        $scene = $this->lesson->scenes()->findOrFail($this->selectedSceneId);
        $config = $scene->config ?? [];
        if ($value === null) {
            unset($config[$key]);
        } else {
            $config[$key] = $value;
        }
        $scene->update(['config' => $config]);

        // Keep the snapshot in step, or saveSelected() would write the pre-edit config back.
        if ($this->selectedScene !== null) {
            $this->selectedScene['config'] = $config;
        }
        $this->selectSceneInternal($scene->id);
    }

    /** @return array<int, array{asset_id: int, path: string, title: string, url: string, depth: float, scale: float, height: float, sway: bool, x?: float, y?: float, wobble?: int, opacity?: float, blur?: float, z?: int, blend?: string, kind?: string}> */
    #[Computed]
    public function sceneArtworkLayers(): array
    {
        // Read the scene fresh — the selectedScene snapshot deliberately excludes
        // the shots payload (see Step3SceneConfigurator::snapshot()).
        if (! $this->selectedSceneId) {
            return [];
        }

        $scene = $this->lesson->scenes()->find($this->selectedSceneId);
        $shots = $scene?->shots ?? [];
        if (empty($shots)) {
            return [];
        }

        // The layer list of the panel being edited (the first shot on a standard scene).
        $layers = $shots[$this->editedPanel($scene) ?? 0]['layers'] ?? [];

        if (empty($layers)) {
            return [];
        }

        // Collect asset_ids and fetch the assets in one query.
        $assetIds = collect($layers)
            ->map(fn ($l) => $l['src_asset_id'] ?? $l['asset_id'] ?? null)
            ->filter()
            ->unique()
            ->values()
            ->all();

        if (empty($assetIds)) {
            return [];
        }

        $assets = SvgAsset::whereIn('id', $assetIds)->get()->keyBy('id');

        // Build enriched layer array.
        return collect($layers)
            ->filter(fn ($l) => ($l['asset_id'] ?? null) !== null)
            ->map(function (array $l) use ($assets) {
                // A duplicate carries a synthetic asset_id; src_asset_id names the real asset.
                $asset = $assets->get($l['src_asset_id'] ?? $l['asset_id'] ?? null);
                if (! $asset) {
                    return null;
                }

                return array_merge($l, [
                    'title' => $asset->title,
                    // a drawing is drawn again on its layer with every line (EditsDrawings): show that picture
                    'url' => \App\Services\Editor\Drawings::isDrawingLayer($l) && is_string($l['path'] ?? null)
                        ? \Illuminate\Support\Facades\Storage::disk('public')->url($l['path'])
                        : $asset->url(),
                ]);
            })
            ->filter()
            ->values()
            ->all();
    }
}
