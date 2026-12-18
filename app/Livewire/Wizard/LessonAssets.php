<?php

declare(strict_types=1);

namespace App\Livewire\Wizard;

use App\Jobs\GenerateLessonArt;
use App\Models\Lesson;
use App\Models\LessonArtRequest;
use App\Models\Scene;
use App\Models\SvgAsset;
use App\Services\Editor\LessonAssets as Assets;
use App\Services\Imaging\ImageRoute;
use App\Services\Lessons\LibraryLayers;
use App\Services\Stage25d\LibraryBundle;
use App\Support\LibraryEra;
use Illuminate\Contracts\View\View;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Livewire\Attributes\Locked;
use Livewire\Attributes\Validate;
use Livewire\Component;
use Livewire\WithFileUploads;

/**
 * The bottom dock's Assets tab, "In this lesson" (bart's mockup, 2026-12-18): every picture the lesson uses, by type,
 * with the scenes it is in. Search, type and scene filters, a size slider and a list view run in the browser; the
 * server lists (App\Services\Editor\LessonAssets), adds to the lesson's shelf (Browse library, Import) and sets a
 * scene's backdrop. Placing a figure or prop goes through the editor's own calls (svg-asset:attach, the stage).
 */
class LessonAssets extends Component
{
    use WithFileUploads;

    /** Pictures a Browse library search shows at most. */
    private const PAGE = 120;

    #[Locked]
    public int $lessonId;

    /** Import: the picture and the type the teacher gives it. */
    #[Validate('required|image|mimes:png,webp,jpg,jpeg|max:20480')]
    public $importFile = null;

    #[Validate('required|in:backdrop,character,vessel,prop')]
    public string $importType = 'prop';

    public function mount(int $lessonId): void
    {
        $this->lessonId = $lessonId;
        $this->authorizeLesson();
    }

    /**
     * The lesson's pictures and scenes, for the tab's Alpine side.
     *
     * @return array{items: list<array<string,mixed>>, scenes: list<array<string,mixed>>}
     */
    public function assets(): array
    {
        return Assets::for($this->lesson());
    }

    /**
     * Browse library: pictures that ship with the app (and the lesson's stage libraries), not in the lesson yet.
     * `era` '' is every era; `style` a collection name or 'stage'.
     *
     * @return list<array<string,mixed>>
     */
    public function library(string $query = '', string $era = '', string $style = ''): array
    {
        $lesson = $this->lesson();
        $have = array_column(Assets::for($lesson)['items'], 'key');
        $q = trim(Str::limit($query, 80, ''));
        $out = [];

        if ($style !== 'stage') {
            $rows = SvgAsset::query()->bundled()
                ->whereNotNull('collection')
                ->when($style !== '', fn ($b) => $b->where('collection', $style))
                ->when($era !== '' && LibraryEra::isKnown($era), fn ($b) => $b->where('era', $era))
                ->when($q !== '', fn ($b) => $b->where(fn ($b) => $b->where('title', 'like', "%{$q}%")->orWhere('source_ref', 'like', "%{$q}%")))
                ->orderBy('collection')->orderBy('title')
                ->limit(self::PAGE * 2)->get();
            foreach ($rows as $asset) {
                $item = Assets::svgItem($asset);
                if (! in_array($item['key'], $have, true)) {
                    $out[] = $item + ['era' => $asset->era ? LibraryEra::label($asset->era) : null];
                }
            }
        }

        if ($style === '' || $style === 'stage') {
            foreach ($this->stageBundles($lesson) as $bundle) {
                foreach (LibraryBundle::assets($bundle) as $row) {
                    $key = "s25:{$bundle}/".($row['id'] ?? '');
                    $label = (string) ($row['label'] ?? $row['id'] ?? '');
                    if (in_array($key, $have, true) || ($q !== '' && ! Str::contains(Str::lower($label.' '.($row['id'] ?? '')), Str::lower($q)))
                        || in_array($row['layer'] ?? null, ['sky', 'ground'], true)) {
                        continue;
                    }
                    $out[] = Assets::stageItem($bundle, $row) + ['era' => null];
                }
            }
        }

        return array_slice($out, 0, self::PAGE);
    }

    /**
     * The filters Browse library offers: the lesson's era first, then every era and every style.
     *
     * @return array{era: string, eras: list<array{0:string,1:string}>, styles: list<array{0:string,1:string}>}
     */
    public function libraryFilters(): array
    {
        $lesson = $this->lesson();
        $eras = SvgAsset::query()->bundled()->whereNotNull('era')->distinct()->pluck('era')
            ->filter(fn ($e) => LibraryEra::isKnown((string) $e))
            ->sortBy(fn ($e) => LibraryEra::order((string) $e))
            ->map(fn ($e) => [(string) $e, LibraryEra::label((string) $e)])->values()->all();
        $styles = SvgAsset::query()->bundled()->whereNotNull('collection')->distinct()->pluck('collection')
            ->map(fn ($c) => [(string) $c, $c === 'history-line' ? 'History Lines' : ucfirst(str_replace('-', ' ', (string) $c))])
            ->sortBy(fn ($s) => $s[0] === 'history-line' ? '0' : '1'.$s[0])->values()->all();
        if ($this->stageBundles($lesson) !== []) {
            $styles[] = ['stage', __('Stage library')];
        }
        $era = LibraryEra::forLesson($lesson);

        return ['era' => $era !== null && in_array($era, array_column($eras, 0), true) ? $era : '', 'eras' => $eras, 'styles' => $styles];
    }

    /**
     * Put pictures on the lesson's shelf: they show under "Not placed" until a scene uses them.
     *
     * @param  list<string>  $keys
     */
    public function addToLesson(array $keys): int
    {
        $keys = array_values(array_filter(array_slice(array_values(array_filter($keys, 'is_string')), 0, self::PAGE), fn ($key) => $this->exists($key)));
        $added = 0;
        Assets::changeShelf($this->lesson(), function (array $shelf) use ($keys, &$added): array {
            $have = array_column($shelf, 'key');
            foreach (array_unique($keys) as $key) {
                if (! in_array($key, $have, true)) {
                    $shelf[] = ['key' => $key, 'type' => null];
                    $added++;
                }
            }

            return $shelf;
        });

        return $added;
    }

    /** Take a picture off the shelf. One a scene shows stays in the lesson: it is listed for that scene. */
    public function removeFromLesson(string $key): void
    {
        Assets::changeShelf($this->lesson(), fn (array $shelf) => array_filter($shelf, fn ($row) => $row['key'] !== $key));
    }

    /** Import: the teacher's own picture, kept with this lesson, on its shelf with the type they chose. */
    public function import(): ?string
    {
        $this->validate();
        $lesson = $this->lesson();
        $path = $this->importFile->store("lessons/{$lesson->id}/assets", 'public');
        [$w, $h] = @getimagesize(Storage::disk('public')->path($path)) ?: [null, null];
        $title = Str::limit(trim(Str::of($this->importFile->getClientOriginalName())->beforeLast('.')->replace(['-', '_'], ' ')->toString()), 60, '');
        $asset = SvgAsset::create([
            'user_id' => auth()->id(),
            'lesson_id' => $lesson->id,
            'source' => 'lesson-import',
            'source_ref' => pathinfo($path, PATHINFO_FILENAME),
            'source_url' => '',
            'title' => $title !== '' ? Str::ucfirst($title) : __('Imported picture'),
            'license' => __('Own picture'),
            'svg_path' => $path,
            'width' => $w,
            'height' => $h,
        ]);
        $key = 'svg:'.$asset->id;
        $type = $this->importType;
        Assets::changeShelf($lesson, fn (array $shelf) => [...$shelf, ['key' => $key, 'type' => $type]]);
        $this->reset('importFile');

        return $key;
    }

    /**
     * Set backdrop: the picture becomes the scene's background. A library backdrop goes in the way a composed lesson
     * puts it there (LibraryLayers), so its depth map and paper come along; the teacher's own picture or a scene's
     * picture is used as it is.
     */
    public function setBackdrop(int $sceneId, string $key, LibraryLayers $layers): bool
    {
        $lesson = $this->lesson();
        $scene = $lesson->scenes()->find($sceneId);
        if (! $scene instanceof Scene || $scene->isStage25d()) {
            return false;
        }
        if (preg_match('/^svg:(\d+)$/', $key, $m)) {
            $asset = SvgAsset::query()->availableTo((int) auth()->id())->find((int) $m[1]);
            if ($asset === null) {
                return false;
            }
            if ($asset->user_id === null) {
                $layers->attachLibraryBackdrop($scene, (string) preg_replace('/\.[a-z0-9]+$/i', '', (string) $asset->source_ref), (int) $scene->order);
            } else {
                $scene->update(['image_path' => $asset->svg_path, 'config' => array_diff_key((array) ($scene->config ?? []), ['backdrop' => 1, 'backdrop_depth' => 1])]);
            }
            $scene->refresh();
            $scene->update(['shots' => Assets::backdropShots($scene, (string) $scene->image_path)]);

            return true;
        }
        if (str_starts_with($key, 'img:') && in_array($key, array_column(Assets::for($lesson)['items'], 'key'), true)) {
            $path = substr($key, 4);
            $scene->update(['image_path' => $path, 'shots' => Assets::backdropShots($scene, $path), 'config' => array_diff_key((array) ($scene->config ?? []), ['backdrop' => 1, 'backdrop_depth' => 1])]);

            return true;
        }

        return false;
    }

    /**
     * Generate art: one History Lines picture through the ChatGPT route (App\Jobs\GenerateLessonArt), ink then
     * colour. It shows as a painting tile until it lands on the shelf. Null when refused, with the reason in a toast.
     */
    public function generate(string $type, string $prompt, ?string $reference = null): ?int
    {
        $lesson = $this->lesson();
        $prompt = trim(strip_tags($prompt));
        if (! in_array($type, Assets::TYPES, true) || mb_strlen($prompt) < 3 || mb_strlen($prompt) > 1000) {
            $this->dispatch('toast', type: 'warning', message: __('Describe the artwork in a few words.'));

            return null;
        }
        if (ImageRoute::usesOpenAi()) {
            $this->dispatch('toast', type: 'warning', message: __('Pictures are made by ChatGPT on the Mac, and that route is not set up here.'));

            return null;
        }
        if (LessonArtRequest::query()->where('lesson_id', $lesson->id)->whereIn('status', [LessonArtRequest::QUEUED, LessonArtRequest::INK, LessonArtRequest::COLOUR])->count() >= 4) {
            $this->dispatch('toast', type: 'warning', message: __('Four pictures are being painted. Wait for one to finish.'));

            return null;
        }
        $keys = array_column(Assets::for($lesson)['items'], 'key');
        $row = LessonArtRequest::create([
            'lesson_id' => $lesson->id,
            'user_id' => (int) auth()->id(),
            'type' => $type,
            'prompt' => $prompt,
            'reference_key' => $reference !== null && in_array($reference, $keys, true) ? $reference : null,
            'status' => LessonArtRequest::QUEUED,
        ]);
        GenerateLessonArt::dispatch($row->id);

        return $row->id;
    }

    /**
     * The lesson's Generate art requests still painting, and the failed ones not dismissed yet, newest first.
     *
     * @return list<array{id:int,type:string,prompt:string,status:string,error:?string}>
     */
    public function requests(): array
    {
        $lesson = $this->lesson();
        LessonArtRequest::query()->where('lesson_id', $lesson->id)
            ->whereIn('status', [LessonArtRequest::QUEUED, LessonArtRequest::INK, LessonArtRequest::COLOUR])
            ->where('updated_at', '<', now()->subMinutes(LessonArtRequest::STALE_MINUTES))
            ->update(['status' => LessonArtRequest::FAILED, 'error' => __('ChatGPT on the Mac did not answer. Try again.')]);

        return LessonArtRequest::query()->where('lesson_id', $lesson->id)
            ->whereIn('status', [LessonArtRequest::QUEUED, LessonArtRequest::INK, LessonArtRequest::COLOUR, LessonArtRequest::FAILED])
            ->latest('id')->limit(12)->get()
            ->map(fn (LessonArtRequest $r) => ['id' => $r->id, 'type' => $r->type, 'prompt' => $r->prompt, 'status' => $r->status, 'error' => $r->error])
            ->all();
    }

    /** A failed request off the list. */
    public function dismissRequest(int $id): void
    {
        LessonArtRequest::query()->where('lesson_id', $this->lesson()->id)->whereKey($id)
            ->where('status', LessonArtRequest::FAILED)->delete();
    }

    public function render(): View
    {
        $lesson = $this->lesson();
        $era = LibraryEra::forLesson($lesson);

        return view('livewire.wizard.lesson-assets', [
            'lessonTitle' => (string) ($lesson->title ?: $lesson->topic),
            'eraLabel' => $era !== null ? LibraryEra::label($era) : null,
        ]);
    }

    private function exists(string $key): bool
    {
        if (preg_match('/^svg:(\d+)$/', $key, $m)) {
            return SvgAsset::query()->availableTo((int) auth()->id())->whereKey((int) $m[1])->exists();
        }
        if (preg_match('#^s25:([a-z0-9][a-z0-9-]*)/(.+)$#', $key, $m)) {
            return in_array($m[1], $this->stageBundles($this->lesson()), true) && LibraryBundle::asset($m[1], $m[2]) !== null;
        }

        return false;
    }

    /** @return list<string> the stage bundles the lesson's 2.5D scenes draw from */
    private function stageBundles(Lesson $lesson): array
    {
        return $lesson->scenes()->where('kind', 'stage25d')->get(['id', 'kind', 'config'])
            ->map(fn (Scene $s) => (string) ($s->config['stage25d']['bundle'] ?? ''))
            ->filter(fn (string $b) => preg_match('/^[a-z0-9][a-z0-9-]*$/', $b) === 1)
            ->unique()->values()->all();
    }

    private function lesson(): Lesson
    {
        $lesson = Lesson::query()->findOrFail($this->lessonId);
        abort_unless((bool) auth()->user()?->canEdit($lesson), 403);

        return $lesson;
    }

    private function authorizeLesson(): void
    {
        $this->lesson();
    }
}
