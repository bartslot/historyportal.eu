<?php

declare(strict_types=1);

namespace App\Services\Editor;

use App\Models\Lesson;
use App\Models\Scene;
use App\Models\SvgAsset;
use App\Services\SceneLayers;
use App\Services\Stage25d\LibraryBundle;
use App\Services\Support\SceneSplit;
use App\Support\MediaUrl;
use Illuminate\Support\Facades\DB;

/**
 * Every picture a lesson uses, once each, with the scenes it is in: the editor's Assets tab ("In this lesson",
 * bart's mockup of 2026-12-18). A picture counts once however many layers show it; `scenes` says where.
 *
 * Where a picture can sit in a lesson:
 *  - a layer of a 2D shot (`shots[].layers[].asset_id`, an SvgAsset);
 *  - a scene's backdrop: the library ref in `config.backdrop` (LibraryLayers::attachLibraryBackdrop), else its own
 *    picture (`image_path`, a shot's `image_path` / `bg_path`);
 *  - any `asset:<ref>` string in a scene's config (a game's goods, a moment);
 *  - a 2.5D stage's set: its layers, sky and ground bands, pictures of the scene's library bundle, or a cut-out;
 *  - the lesson's shelf (`lessons.asset_shelf`): picked or imported, not placed yet.
 *
 * Keys: `svg:<id>`, `s25:<bundle>/<asset id>`, `img:<path>`.
 */
final class LessonAssets
{
    public const TYPES = ['backdrop', 'character', 'vessel', 'prop'];

    /** Words in a picture's name or file that make it a vessel. */
    private const VESSEL = '/ship|boat|waka|canoe|vessel|galley|sloep|schip|junk|raft|barge|caravel|carrack|fluyt|cog\b/i';

    /** @var array<string, array<string,mixed>> */
    private array $items = [];

    /** @var array<int, true> SvgAsset ids some scene floats on water */
    private array $afloat = [];

    public function __construct(private readonly Lesson $lesson) {}

    /**
     * @return array{items: list<array<string,mixed>>, scenes: list<array{id:int,n:int,label:string,kind:string,bundle:?string}>}
     */
    public static function for(Lesson $lesson): array
    {
        return (new self($lesson))->collect();
    }

    /** The shelf entries, cleaned: [{key, type}]. @return list<array{key:string,type:?string}> */
    public static function shelf(Lesson $lesson): array
    {
        return array_values(array_filter(array_map(
            fn ($row) => is_array($row) && is_string($row['key'] ?? null)
                ? ['key' => $row['key'], 'type' => in_array($row['type'] ?? null, self::TYPES, true) ? $row['type'] : null]
                : null,
            (array) ($lesson->asset_shelf ?? []),
        )));
    }

    /**
     * Change the shelf under a row lock, reading it fresh: an import, a pick from the library and a finished
     * Generate art job can land at the same moment, and none may drop what another added.
     *
     * @param  callable(list<array{key:string,type:?string}>): list<array{key:string,type:?string}>  $change
     * @return list<array{key:string,type:?string}>
     */
    public static function changeShelf(Lesson $lesson, callable $change): array
    {
        $shelf = DB::transaction(function () use ($lesson, $change): array {
            $fresh = Lesson::query()->whereKey($lesson->getKey())->lockForUpdate()->firstOrFail();
            $shelf = array_values($change(self::shelf($fresh)));
            $fresh->update(['asset_shelf' => $shelf]);

            return $shelf;
        });
        $lesson->asset_shelf = $shelf;
        $lesson->syncOriginalAttribute('asset_shelf');

        return $shelf;
    }

    /**
     * The scene's shots once $path is its backdrop: every shot's old picture and cover go, the pictures placed on
     * top stay. A split scene changes its first panel only (the scene's own picture). Null when nothing is placed
     * on a standard scene: the flat picture is all it needs. Same rule as the editor's own picture swap.
     */
    public static function backdropShots(Scene $scene, string $path): ?array
    {
        $shots = array_values((array) ($scene->shots ?? []));
        $figures = fn (array $shot): array => array_values(array_filter((array) ($shot['layers'] ?? []), fn ($l) => ($l['asset_id'] ?? null) !== null));
        if (SceneSplit::of($scene->config)) {
            $shot = (array) ($shots[0] ?? []);
            unset($shot['image_path'], $shot['bg_path'], $shot['hero_path']);
            $shots[0] = array_merge($shot, SceneLayers::shot($path, $figures($shot)), ['order' => 0]);

            return $shots;
        }
        $placed = $figures((array) ($shots[0] ?? []));

        return $placed === [] ? null : [SceneLayers::shot($path, $placed)];
    }

    /** @return array{items: list<array<string,mixed>>, scenes: list<array<string,mixed>>} */
    private function collect(): array
    {
        $scenes = [];
        $svgUses = [];     // svg id => list of scene ids
        $refUses = [];     // library ref => list of scene ids
        $imgUses = [];     // picture path => list of scene ids
        $stageUses = [];   // bundle => [asset id => list of scene ids]

        foreach ($this->lesson->scenes()->ordered()->get() as $i => $scene) {
            $cfg = (array) ($scene->config ?? []);
            $bundle = $scene->isStage25d() ? (string) ($cfg['stage25d']['bundle'] ?? '') : null;
            $scenes[] = ['id' => $scene->id, 'n' => $i + 1, 'label' => $this->sceneLabel($scene, $i + 1), 'kind' => (string) $scene->kind, 'bundle' => $bundle ?: null];

            foreach ((array) ($scene->shots ?? []) as $shot) {
                foreach ((array) ($shot['layers'] ?? []) as $layer) {
                    if (is_array($layer) && is_numeric($layer['asset_id'] ?? null)) {
                        $svgUses[(int) $layer['asset_id']][] = $scene->id;
                        // a layer that sits in the water (the boat preset: waterline, foam, reflection) is a vessel
                        if (isset($layer['waterline']) || isset($layer['foam'])) {
                            $this->afloat[(int) $layer['asset_id']] = true;
                        }
                    }
                }
            }

            $backdrop = is_string($cfg['backdrop'] ?? null) ? trim($cfg['backdrop'], '/ ') : '';
            if ($backdrop !== '') {
                $refUses[$backdrop][] = $scene->id;
            } elseif (is_string($scene->image_path) && $scene->image_path !== '') {
                $imgUses[$scene->image_path][] = $scene->id;
            }
            foreach ((array) ($scene->shots ?? []) as $shot) {
                foreach (['image_path', 'bg_path'] as $key) {
                    $path = is_array($shot) ? ($shot[$key] ?? null) : null;
                    if (is_string($path) && $path !== '' && $path !== $scene->image_path) {
                        $imgUses[$path][] = $scene->id;
                    }
                }
            }

            array_walk_recursive($cfg, function ($value) use (&$refUses, $scene) {
                if (is_string($value) && str_starts_with($value, 'asset:')) {
                    $refUses[trim(substr($value, 6), '/ ')][] = $scene->id;
                }
            });

            if ($bundle) {
                $set = (array) ($cfg['stage25d']['set'] ?? []);
                $ids = [];
                foreach ((array) ($set['layers'] ?? []) as $layer) {
                    if (is_array($layer) && is_string($layer['asset'] ?? null)) {
                        $ids[] = $layer['asset'];
                    }
                }
                foreach ((array) ($set['groundBands'] ?? []) as $band) {
                    if (is_array($band) && is_string($band['asset'] ?? null)) {
                        $ids[] = $band['asset'];
                    }
                }
                if (is_string($set['sky'] ?? null)) {
                    $ids[] = $set['sky'];
                }
                foreach ($ids as $id) {
                    if (($cut = Cutouts::idOf($id)) !== null) {
                        $svgUses[$cut][] = $scene->id;
                    } else {
                        $stageUses[$bundle][$id][] = $scene->id;
                    }
                }
            }
        }

        // Library refs: one SvgAsset each (with or without the file's extension).
        foreach ($this->resolveRefs(array_keys($refUses)) as $ref => $id) {
            $svgUses[$id] = [...($svgUses[$id] ?? []), ...$refUses[$ref]];
        }

        $shelf = self::shelf($this->lesson);
        $shelfTypes = array_column($shelf, 'type', 'key');
        foreach ($shelf as $row) {
            if (preg_match('/^svg:(\d+)$/', $row['key'], $m)) {
                $svgUses[(int) $m[1]] ??= [];
            } elseif (preg_match('#^s25:([a-z0-9][a-z0-9-]*)/(.+)$#', $row['key'], $m)) {
                $stageUses[$m[1]][$m[2]] ??= [];
            } elseif (str_starts_with($row['key'], 'img:')) {
                $imgUses[substr($row['key'], 4)] ??= [];
            }
        }

        if ($svgUses !== []) {
            foreach (SvgAsset::query()->whereIn('id', array_keys($svgUses))->get() as $asset) {
                $this->add(self::svgItem($asset, isset($this->afloat[$asset->id])), $svgUses[$asset->id], $shelfTypes);
            }
        }
        foreach ($stageUses as $bundle => $assets) {
            $lib = collect(rescue(fn () => LibraryBundle::assets($bundle), [], false))->keyBy('id');
            foreach ($assets as $id => $uses) {
                if ($row = $lib->get($id)) {
                    $this->add(self::stageItem($bundle, $row), $uses, $shelfTypes);
                }
            }
        }
        foreach ($imgUses as $path => $uses) {
            $this->add($this->imageItem((string) $path), $uses, $shelfTypes);
        }

        // In story order: by the first scene that shows it; pictures no scene shows yet come last.
        $at = array_flip(array_column($scenes, 'id'));
        $first = fn (array $item): int => $item['scenes'] === [] ? PHP_INT_MAX : min(array_map(fn ($id) => $at[$id] ?? PHP_INT_MAX, $item['scenes']));
        $items = array_values($this->items);
        usort($items, fn ($a, $b) => $first($a) <=> $first($b));

        return ['items' => $items, 'scenes' => $scenes];
    }

    /** @param  list<int>  $uses  @param  array<string,?string>  $shelfTypes */
    private function add(array $item, array $uses, array $shelfTypes): void
    {
        $key = $item['key'];
        $item['type'] = $shelfTypes[$key] ?? $item['type'];
        $item['scenes'] = array_values(array_unique([...($this->items[$key]['scenes'] ?? []), ...$uses]));
        $item['shelf'] = array_key_exists($key, $shelfTypes);
        $this->items[$key] = $item;
    }

    /** @return array<string,mixed> */
    public static function svgItem(SvgAsset $asset, bool $afloat = false): array
    {
        $ref = (string) $asset->source_ref;
        $category = strtolower((string) $asset->category);
        $type = match (true) {
            $category === 'backdrops' || str_contains($ref, '/backdrops/') => 'backdrop',
            in_array($category, ['figures', 'characters', 'people'], true) || $asset->character !== null => 'character',
            $afloat || (bool) preg_match(self::VESSEL, $ref.' '.$asset->title.' '.$asset->subcategory) => 'vessel',
            default => 'prop',
        };

        return [
            'key' => 'svg:'.$asset->id,
            'name' => (string) ($asset->title ?: pathinfo($ref, PATHINFO_FILENAME)),
            'type' => $type,
            'style' => self::styleOf($asset),
            'size' => $asset->width && $asset->height ? "{$asset->width} × {$asset->height}" : null,
            'url' => $asset->url(),
            'place' => ['kind' => 'svg', 'id' => $asset->id, 'ref' => $asset->user_id === null ? preg_replace('/\.[a-z0-9]+$/i', '', $ref) : null],
        ];
    }

    private static function styleOf(SvgAsset $asset): string
    {
        return match (true) {
            $asset->source === Cutouts::SOURCE || $asset->source === Cutouts::REMOVED => __('Cut-out'),
            $asset->source === 'lesson-import' => __('Imported'),
            $asset->source === 'lesson-art' => 'History Lines',
            $asset->collection === 'history-line' => 'History Lines',
            $asset->collection === 'line-art' => __('Line art'),
            $asset->collection !== null && $asset->collection !== '' => ucfirst(str_replace('-', ' ', (string) $asset->collection)),
            default => __('Your library'),
        };
    }

    /** @param  array<string,mixed>  $row  @return array<string,mixed> */
    public static function stageItem(string $bundle, array $row): array
    {
        $id = (string) $row['id'];
        $tags = implode(' ', array_filter((array) ($row['tags'] ?? []), 'is_string'));
        $layer = (string) ($row['layer'] ?? 'mid');
        $type = match (true) {
            in_array($layer, ['bg', 'sky', 'ground'], true) || LibraryBundle::isGroundBand($row) => 'backdrop',
            $layer === 'figure' || str_starts_with($id, 'fig-') => 'character',
            (bool) preg_match(self::VESSEL, $id.' '.$tags.' '.($row['label'] ?? '')) => 'vessel',
            default => 'prop',
        };
        $base = '/storage/'.LibraryBundle::DIR."/{$bundle}/";

        return [
            'key' => "s25:{$bundle}/{$id}",
            'name' => (string) ($row['label'] ?? $row['title'] ?? ucfirst(str_replace(['-', '_'], ' ', preg_replace('/-\d+(-l)?$/', '', $id)))),
            'type' => $type,
            'style' => __('Stage library'),
            'size' => isset($row['w'], $row['h']) ? ((int) $row['w']).' × '.((int) $row['h']) : null,
            'url' => $base.($row['thumb'] ?? $row['file'] ?? ''),
            'place' => ['kind' => 'stage', 'bundle' => $bundle, 'id' => $id],
        ];
    }

    /** @return array<string,mixed> */
    private function imageItem(string $path): array
    {
        $name = pathinfo(parse_url($path, PHP_URL_PATH) ?: $path, PATHINFO_FILENAME);

        return [
            'key' => 'img:'.$path,
            'name' => in_array($name, ['bg', 'image', 'scene'], true) || preg_match('/^[0-9a-f-]{16,}$/i', $name) ? __('Scene picture') : ucfirst(str_replace(['-', '_'], ' ', $name)),
            'type' => 'backdrop',
            'style' => __('Scene picture'),
            'size' => null,
            'url' => MediaUrl::isRemote($path) ? $path : '/storage/'.ltrim($path, '/'),
            'place' => ['kind' => 'image', 'path' => $path],
        ];
    }

    /**
     * Library refs ("history-line/props/tasman/cargo_kompas") to SvgAsset ids, matching the stored file with any
     * extension, the way LibraryLayers::libraryAsset finds them.
     *
     * @param  list<string>  $refs
     * @return array<string,int>
     */
    private function resolveRefs(array $refs): array
    {
        if ($refs === []) {
            return [];
        }
        $candidates = [];
        foreach ($refs as $ref) {
            foreach (['', '.webp', '.png', '.svg', '.jpg', '.jpeg'] as $ext) {
                $candidates[] = $ref.$ext;
            }
        }
        $found = SvgAsset::query()->bundled()->whereIn('source_ref', $candidates)->pluck('id', 'source_ref')->all();
        $out = [];
        foreach ($refs as $ref) {
            foreach (['', '.webp', '.png', '.svg', '.jpg', '.jpeg'] as $ext) {
                if (isset($found[$ref.$ext])) {
                    $out[$ref] = (int) $found[$ref.$ext];
                    break;
                }
            }
        }

        return $out;
    }

    private function sceneLabel(Scene $scene, int $n): string
    {
        $name = trim((string) ($scene->chapter_name ?: $scene->location ?: ''));

        return $name !== '' ? __('Scene :n', ['n' => $n]).' · '.$name : __('Scene :n', ['n' => $n]);
    }
}
