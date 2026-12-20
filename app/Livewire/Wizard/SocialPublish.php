<?php

declare(strict_types=1);

namespace App\Livewire\Wizard;

use App\Enums\SocialFormat;
use App\Enums\SocialPlatform;
use App\Enums\SocialPostStatus;
use App\Enums\SocialRenderStatus;
use App\Jobs\PublishSocialPost;
use App\Jobs\RenderSocialCut;
use App\Jobs\WriteShortScript;
use App\Models\Lesson;
use App\Models\SocialAccount;
use App\Models\SocialPost;
use App\Models\SocialRender;
use App\Services\Social\Publishers\TikTokPublisher;
use App\Services\Social\ShortScript;
use App\Services\Social\SocialOAuth;
use Illuminate\Contracts\View\View;
use Illuminate\Support\Collection;
use Livewire\Attributes\On;
use Livewire\Component;
use Throwable;

/**
 * Publish > Share to social media, built to behave like CapCut's export (bart, 2026-12-20: "make that flow behave
 * like capcut"). Two steps in one window, the video always on the left:
 *
 *  1. Export:   pick what to make (a short, the whole lesson, the audio), see its size, press Export and watch the
 *               bar fill. A short first gets its own script, which the teacher reads and can change
 *               (App\Services\Social\ShortScript); CapCut has no script, we need one because we write the words.
 *  2. Share to: a row of the platforms' own logos. Pick one and its post panel opens: who it posts as, the text,
 *               who can see it, the platform's own switches. Share sends it; then pick the next platform.
 *
 * Accounts are connected in Settings > Social accounts (App\Livewire\SocialAccounts), or from the panel itself.
 */
class SocialPublish extends Component
{
    public Lesson $lesson;

    public bool $open = false;

    /** export | share */
    public string $step = 'export';

    /** The file being made or shared: a SocialFormat value. */
    public string $format = 'short';

    /** The platform whose post panel is open in Share to. */
    public string $platform = '';

    /** @var array<string, array{title: string, caption: string, privacy: string, comment?: bool, duet?: bool, stitch?: bool}> */
    public array $fields = [];

    /** @var list<array{text: string, scene_id: int}> the short's script while the teacher edits it */
    public array $script = [];

    /** The render this window is exporting; Share to opens by itself once it is ready, as in CapCut. */
    public ?int $exporting = null;

    /** @var array<string, mixed> TikTok's own posting options for this creator (nickname, privacy levels) */
    public array $tiktok = [];

    /** TikTok asks every poster to agree to its music terms first. */
    public bool $tiktokConsent = false;

    /** Where Connect comes back to: this editor. */
    public string $backUrl = '';

    public string $notice = '';

    public function mount(Lesson $lesson): void
    {
        $this->authorizeLesson($lesson);
        $this->lesson = $lesson;
        $this->backUrl = '/'.ltrim(request()->path(), '/');
        // Came back from connecting an account: open again where the teacher was, on Share to.
        if (session()->has('social_connected') || session()->has('social_error')) {
            $this->open = true;
            $this->notice = (string) (session('social_connected') ?? session('social_error'));
            $last = SocialRender::where('lesson_id', $lesson->id)->where('status', SocialRenderStatus::Ready->value)->latest('id')->first();
            if ($last !== null) {
                $this->format = $last->format->value;
                $this->step = 'share';
            }
        }
        $this->loadScript();
    }

    #[On('social:open')]
    public function show(): void
    {
        $this->authorizeLesson($this->lesson);
        $this->open = true;
        $this->step = 'export';
        $this->notice = '';
        $this->loadScript();
    }

    public function close(): void
    {
        $this->open = false;
        $this->notice = '';
    }

    public function chooseFormat(string $format): void
    {
        $this->format = SocialFormat::from($format)->value;
        $this->notice = '';
    }

    /** Export: a short's script first. */
    public function writeScript(): void
    {
        $this->authorizeLesson($this->lesson);
        $render = $this->newRender(SocialFormat::Short, SocialRenderStatus::Writing);
        WriteShortScript::dispatch($render->id);
        $this->script = [];
    }

    public function addLine(): void
    {
        $last = end($this->script);
        $this->script[] = ['text' => '', 'scene_id' => (int) ($last['scene_id'] ?? 0)];
    }

    public function removeLine(int $index): void
    {
        unset($this->script[$index]);
        $this->script = array_values($this->script);
    }

    /** Export: make the file. A short is made from the script as the teacher left it. */
    public function export(): void
    {
        $this->authorizeLesson($this->lesson);
        $this->notice = '';
        $format = SocialFormat::from($this->format);
        if ($format === SocialFormat::Short) {
            $render = $this->latest(SocialFormat::Short);
            $lines = array_values(array_filter(array_map(fn (array $l): array => [
                'text' => trim(mb_substr((string) ($l['text'] ?? ''), 0, 400)),
                'scene_id' => (int) ($l['scene_id'] ?? 0),
            ], $this->script), fn (array $l): bool => $l['text'] !== ''));
            if ($render === null || $lines === []) {
                $this->notice = __('Write the script first.');

                return;
            }
            $fields = ['script' => array_slice($lines, 0, 20), 'status' => SocialRenderStatus::Rendering, 'progress' => 0, 'error' => null];
            if ($render->posts()->exists()) {
                // Posts already point at this short: they keep their file, the new short is a render of its own.
                $old = $render;
                $render = $this->newRender(SocialFormat::Short, SocialRenderStatus::Rendering);
                $fields += ['title' => $old->title, 'caption' => $old->caption];
            }
            $render->update($fields);
        } else {
            $render = $this->newRender($format, SocialRenderStatus::Rendering);
        }
        $this->exporting = $render->id;
        RenderSocialCut::dispatch($render->id);
    }

    public function toShare(): void
    {
        if ($this->latest(SocialFormat::from($this->format))?->status === SocialRenderStatus::Ready) {
            $this->step = 'share';
            $this->notice = '';
        }
    }

    public function toExport(): void
    {
        $this->step = 'export';
        $this->notice = '';
    }

    /** Share to: open one platform's post panel. */
    public function pick(string $platform): void
    {
        $platform = SocialPlatform::from($platform);
        if (! in_array(SocialFormat::from($this->format), $platform->formats(), true)) {
            return;
        }
        $this->platform = $platform->value;
        $this->notice = '';
        $this->fields[$platform->value] ??= $this->defaultFields($platform);
        if ($platform === SocialPlatform::TikTok && $this->tiktok === []) {
            $this->loadTikTok();
        }
    }

    /** Share to: post the exported file to the open platform. */
    public function share(): void
    {
        $this->authorizeLesson($this->lesson);
        $this->notice = '';
        $platform = SocialPlatform::tryFrom($this->platform);
        $render = $this->latest(SocialFormat::from($this->format));
        $account = $platform !== null ? $this->accounts()->get($platform->value) : null;
        if ($platform === null || $render?->status !== SocialRenderStatus::Ready || $account === null || ! $account->isReady()) {
            $this->notice = __('Export the file and connect the account first.');

            return;
        }
        $f = $this->fields[$platform->value] ?? $this->defaultFields($platform);
        if ($platform === SocialPlatform::TikTok) {
            if (! in_array($f['privacy'] ?? '', (array) ($this->tiktok['privacy'] ?? []), true)) {
                $this->notice = __('Choose who can see it on TikTok.');

                return;
            }
            if (! $this->tiktokConsent) {
                $this->notice = __('Agree to TikTok\'s music terms first.');

                return;
            }
        }
        if ($platform === SocialPlatform::YouTube && ! in_array($f['kids'] ?? '', ['yes', 'no'], true)) {
            // YouTube makes every uploader say whether a video is made for kids (COPPA); never answer for the teacher.
            $this->notice = __('Say whether this video is made for kids.');

            return;
        }
        $post = SocialPost::create([
            'social_render_id' => $render->id,
            'user_id' => auth()->id(),
            'platform' => $platform->value,
            'status' => SocialPostStatus::Queued,
            'title' => mb_substr(trim((string) ($f['title'] ?? '')), 0, 150) ?: $this->lesson->title,
            'caption' => mb_substr(trim((string) ($f['caption'] ?? '')), 0, $platform->captionLimit()),
            'privacy' => (string) ($f['privacy'] ?? '') ?: null,
            'options' => match ($platform) {
                SocialPlatform::TikTok => ['comment' => (bool) ($f['comment'] ?? true), 'duet' => (bool) ($f['duet'] ?? false), 'stitch' => (bool) ($f['stitch'] ?? false)],
                SocialPlatform::YouTube => ['made_for_kids' => ($f['kids'] ?? '') === 'yes'],
                default => null,
            },
        ]);
        PublishSocialPost::dispatch($post->id);
        $this->tiktokConsent = false;
        $this->notice = __('Sent to :platform.', ['platform' => $platform->label()]);
    }

    /** Skool: the teacher posted it by hand. */
    public function markPosted(int $postId): void
    {
        $post = $this->ownPost($postId);
        $post?->update(['status' => SocialPostStatus::Published, 'published_at' => now()]);
    }

    public function retry(int $postId): void
    {
        $post = $this->ownPost($postId);
        if ($post === null || $post->status !== SocialPostStatus::Failed) {
            return;
        }
        $post->update(['status' => SocialPostStatus::Queued, 'error' => null, 'external_id' => null]);
        $render = $post->socialRender;
        if ($render->status === SocialRenderStatus::Failed) {
            // Its file was never made: make it again; RenderSocialCut sends the waiting posts when it is done.
            $render->update(['status' => SocialRenderStatus::Rendering, 'progress' => 0, 'error' => null]);
            RenderSocialCut::dispatch($render->id);
        } elseif ($render->status === SocialRenderStatus::Ready) {
            PublishSocialPost::dispatch($post->id);
        }
    }

    private function ownPost(int $postId): ?SocialPost
    {
        return SocialPost::where('id', $postId)->where('user_id', auth()->id())
            ->whereHas('socialRender', fn ($q) => $q->where('lesson_id', $this->lesson->id))->first();
    }

    private function newRender(SocialFormat $format, SocialRenderStatus $status): SocialRender
    {
        return SocialRender::create([
            'lesson_id' => $this->lesson->id,
            'user_id' => auth()->id(),
            'format' => $format,
            'status' => $status,
            'title' => $this->lesson->title,
        ]);
    }

    private function latest(SocialFormat $format): ?SocialRender
    {
        return SocialRender::where('lesson_id', $this->lesson->id)->where('format', $format->value)->latest('id')->first();
    }

    /** The short's script as last saved, for the teacher to edit. */
    private function loadScript(): void
    {
        $short = $this->latest(SocialFormat::Short);
        if ($short !== null && $this->script === [] && is_array($short->script)) {
            $this->script = $short->script;
        }
    }

    private function loadTikTok(): void
    {
        $account = $this->accounts()->get(SocialPlatform::TikTok->value);
        if ($account === null || ! $account->isReady()) {
            return;
        }
        try {
            $info = (new TikTokPublisher)->creatorInfo(app(SocialOAuth::class)->fresh($account));
            $this->tiktok = [
                'nickname' => (string) ($info['creator_nickname'] ?? $account->name),
                'privacy' => array_values((array) ($info['privacy_level_options'] ?? [])),
                'max_seconds' => (int) ($info['max_video_post_duration_sec'] ?? 0),
            ];
        } catch (Throwable $e) {
            report($e);
            $this->tiktok = ['error' => __('TikTok did not answer: connect it again in Settings.')];
        }
    }

    /** @return array{title: string, caption: string, privacy: string, comment: bool, duet: bool, stitch: bool} */
    private function defaultFields(SocialPlatform $platform): array
    {
        $format = SocialFormat::from($this->format);
        $render = $this->latest($format);
        $caption = $format === SocialFormat::Short && filled($render?->caption)
            ? (string) $render->caption
            : trim((string) $this->lesson->title."\n\n".__('Play the whole story with your class:').' '.url('/'.$this->lesson->lesson_code));

        return [
            'title' => (string) ($format === SocialFormat::Short && filled($render?->title) ? $render->title : $this->lesson->title),
            'caption' => $caption,
            // TikTok: no audience is picked for the teacher (TikTok's rule); the others start public.
            'privacy' => $platform === SocialPlatform::TikTok ? '' : 'public',
            'comment' => true,
            'duet' => false,
            'stitch' => false,
            // YouTube: "made for kids" has no default, the teacher answers it.
            'kids' => '',
        ];
    }

    /** @return Collection<string, SocialAccount> */
    private function accounts(): Collection
    {
        return SocialAccount::where('user_id', auth()->id())->get()->keyBy(fn (SocialAccount $a): string => $a->platform->value);
    }

    private function authorizeLesson(Lesson $lesson): void
    {
        abort_unless((bool) auth()->user()?->canManage($lesson), 403);
    }

    public function render(): View
    {
        $format = SocialFormat::from($this->format);
        $render = $this->latest($format);
        // The short's script came back while the window was open: show it.
        $short = $format === SocialFormat::Short ? $render : $this->latest(SocialFormat::Short);
        if ($short?->status === SocialRenderStatus::Script && $this->script === [] && is_array($short->script)) {
            $this->script = $short->script;
        }
        // The export finished: on to Share to, as CapCut does.
        if ($this->exporting !== null && $render?->id === $this->exporting && $render->status === SocialRenderStatus::Ready) {
            $this->exporting = null;
            $this->step = 'share';
            $this->fields = [];
        }
        $posts = SocialPost::with('socialRender')->where('user_id', auth()->id())
            ->whereHas('socialRender', fn ($q) => $q->where('lesson_id', $this->lesson->id))
            ->latest('id')->limit(12)->get();
        $busy = ($render?->status->isBusy() ?? false) || $posts->contains(fn (SocialPost $p): bool => $p->status->isBusy());

        return view('livewire.wizard.social-publish', [
            'platforms' => SocialPlatform::cases(),
            'accounts' => $this->accounts(),
            'current' => $format,
            'render' => $render,
            'posts' => $posts,
            'busy' => $busy,
            'poster' => $this->lesson->posterUrl(),
            'scenes' => ShortScript::narratedScenes($this->lesson)->map(fn ($s): array => [
                'id' => (int) $s->id,
                'label' => trim(($s->order + 1).'. '.($s->chapter_name ?: mb_substr((string) $s->script_segment, 0, 40))),
            ])->all(),
        ]);
    }
}
