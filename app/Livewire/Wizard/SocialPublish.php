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
 * Publish > Share to social media (bart, 2026-12-20: "like CapCut does: it publishes to TikTok, Instagram, YouTube
 * but we also want others like Vimeo, Skool and Spotify"). One dialog, three steps the teacher sees at once:
 *
 *  1. Where:  pick the platforms; each shows the account it posts as, or a Connect link.
 *  2. Files:  the files those platforms need. A short gets its own script first, which the teacher reads and
 *             can change before the narrator reads it (App\Services\Social\ShortScript). The whole lesson and
 *             the audio are made straight from the lesson.
 *  3. Post:   a title and text per platform, who may see it, then one button posts everywhere. A post waits for
 *             its file if the file is still being made.
 *
 * Accounts are set up in Settings > Social accounts (App\Livewire\SocialAccounts).
 */
class SocialPublish extends Component
{
    public Lesson $lesson;

    public bool $open = false;

    /** @var list<string> platform values */
    public array $selected = [];

    /** @var array<string, string> platform → format */
    public array $formats = [];

    /** @var array<string, array{title: string, caption: string, privacy: string}> platform → post fields */
    public array $fields = [];

    /** @var list<array{text: string, scene_id: int}> the short's script while the teacher edits it */
    public array $script = [];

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
        // Came back from connecting an account: open again where the teacher was.
        if (session()->has('social_connected') || session()->has('social_error')) {
            $this->open = true;
            $this->notice = (string) (session('social_connected') ?? session('social_error'));
        }
        $this->loadScript();
    }

    #[On('social:open')]
    public function show(): void
    {
        $this->authorizeLesson($this->lesson);
        $this->open = true;
        $this->loadScript();
    }

    public function close(): void
    {
        $this->open = false;
        $this->notice = '';
    }

    public function toggle(string $platform): void
    {
        $platform = SocialPlatform::from($platform);
        if (in_array($platform->value, $this->selected, true)) {
            $this->selected = array_values(array_diff($this->selected, [$platform->value]));

            return;
        }
        $this->selected[] = $platform->value;
        $this->formats[$platform->value] ??= $platform->defaultFormat()->value;
        $this->fields[$platform->value] ??= $this->defaultFields($platform);
        if ($platform === SocialPlatform::TikTok) {
            $this->loadTikTok();
        }
    }

    public function setFormat(string $platform, string $format): void
    {
        $platform = SocialPlatform::from($platform);
        $format = SocialFormat::from($format);
        if (in_array($format, $platform->formats(), true)) {
            $this->formats[$platform->value] = $format->value;
            $this->fields[$platform->value] = $this->defaultFields($platform);
        }
    }

    /** Step 2, a short: write its script. */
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

    /** Step 2: make a file. A short is made from the script as the teacher left it. */
    public function make(string $format): void
    {
        $this->authorizeLesson($this->lesson);
        $format = SocialFormat::from($format);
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
            $fields = ['script' => array_slice($lines, 0, 20), 'status' => SocialRenderStatus::Rendering, 'error' => null];
            if ($render->posts()->exists()) {
                // Posts already point at this short: they keep their file, the new short is a render of its own.
                $render = $this->newRender(SocialFormat::Short, SocialRenderStatus::Rendering);
                $old = $this->latestWithPosts(SocialFormat::Short);
                $fields += ['title' => $old?->title, 'caption' => $old?->caption];
            }
            $render->update($fields);
        } else {
            $render = $this->newRender($format, SocialRenderStatus::Rendering);
        }
        RenderSocialCut::dispatch($render->id);
    }

    /** Step 3: post to every selected platform. */
    public function post(): void
    {
        $this->authorizeLesson($this->lesson);
        $this->notice = '';
        if ($this->selected === []) {
            $this->notice = __('Pick at least one place to post.');

            return;
        }
        if (in_array(SocialPlatform::TikTok->value, $this->selected, true)) {
            if (! $this->tiktokConsent) {
                $this->notice = __('Agree to TikTok\'s music terms first.');

                return;
            }
            // TikTok's rule: the poster picks who can see it, from the levels TikTok offers this account.
            if (! in_array($this->fields['tiktok']['privacy'] ?? '', (array) ($this->tiktok['privacy'] ?? []), true)) {
                $this->notice = __('Choose who can see it on TikTok.');

                return;
            }
        }
        $accounts = $this->accounts();
        $made = 0;
        foreach ($this->selected as $value) {
            $platform = SocialPlatform::from($value);
            $format = SocialFormat::tryFrom($this->formats[$value] ?? '') ?? $platform->defaultFormat();
            $render = $this->latest($format);
            $account = $accounts->get($value);
            if ($account === null || ! $account->isReady() || $render === null || ! in_array($render->status, [SocialRenderStatus::Ready, SocialRenderStatus::Rendering], true)) {
                continue;
            }
            $f = $this->fields[$value] ?? $this->defaultFields($platform);
            $post = SocialPost::create([
                'social_render_id' => $render->id,
                'user_id' => auth()->id(),
                'platform' => $value,
                'status' => SocialPostStatus::Queued,
                'title' => mb_substr(trim((string) ($f['title'] ?? '')), 0, 150) ?: $this->lesson->title,
                'caption' => mb_substr(trim((string) ($f['caption'] ?? '')), 0, $platform->captionLimit()),
                'privacy' => (string) ($f['privacy'] ?? '') ?: null,
            ]);
            if ($render->status === SocialRenderStatus::Ready) {
                PublishSocialPost::dispatch($post->id);
            }
            $made++;
        }
        $this->notice = $made > 0
            ? trans_choice('{1} Sent to one place.|[2,*] Sent to :count places.', $made, ['count' => $made])
            : __('Nothing could be sent yet: connect the accounts and make the files first.');
        if ($made > 0) {
            $this->selected = [];
            $this->tiktokConsent = false;
        }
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
            $render->update(['status' => SocialRenderStatus::Rendering, 'error' => null]);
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

    private function latestWithPosts(SocialFormat $format): ?SocialRender
    {
        return SocialRender::where('lesson_id', $this->lesson->id)->where('format', $format->value)->has('posts')->latest('id')->first();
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

    /** @return array{title: string, caption: string, privacy: string} */
    private function defaultFields(SocialPlatform $platform): array
    {
        $format = SocialFormat::tryFrom($this->formats[$platform->value] ?? '') ?? $platform->defaultFormat();
        $render = $this->latest($format);
        $link = url('/'.$this->lesson->lesson_code);
        $caption = $format === SocialFormat::Short && filled($render?->caption)
            ? (string) $render->caption
            : trim((string) $this->lesson->title."\n\n".__('Play the whole story with your class:').' '.$link);

        return [
            'title' => (string) ($format === SocialFormat::Short && filled($render?->title) ? $render->title : $this->lesson->title),
            'caption' => $caption,
            // TikTok: no privacy is picked for the teacher (TikTok's rule); the others start public.
            'privacy' => $platform === SocialPlatform::TikTok ? '' : 'public',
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
        $needed = [];
        foreach ($this->selected as $value) {
            $format = SocialFormat::tryFrom($this->formats[$value] ?? '') ?? SocialPlatform::from($value)->defaultFormat();
            $needed[$format->value] = $format;
        }
        $renders = [];
        foreach (SocialFormat::cases() as $format) {
            $renders[$format->value] = $this->latest($format);
        }
        // The short's script came back while the dialog was open: show it.
        $short = $renders['short'];
        if ($short?->status === SocialRenderStatus::Script && $this->script === [] && is_array($short->script)) {
            $this->script = $short->script;
            foreach ($this->selected as $value) {
                if (($this->formats[$value] ?? null) === 'short') {
                    $this->fields[$value] = $this->defaultFields(SocialPlatform::from($value));
                }
            }
        }
        $posts = SocialPost::with('socialRender')->where('user_id', auth()->id())
            ->whereHas('socialRender', fn ($q) => $q->where('lesson_id', $this->lesson->id))
            ->latest('id')->limit(12)->get();
        $busy = collect($renders)->filter()->contains(fn (SocialRender $r): bool => $r->status->isBusy())
            || $posts->contains(fn (SocialPost $p): bool => $p->status->isBusy());

        return view('livewire.wizard.social-publish', [
            'platforms' => SocialPlatform::cases(),
            'accounts' => $this->accounts(),
            'needed' => array_values($needed),
            'renders' => $renders,
            'posts' => $posts,
            'busy' => $busy,
            'scenes' => ShortScript::narratedScenes($this->lesson)->map(fn ($s): array => [
                'id' => (int) $s->id,
                'label' => trim(($s->order + 1).'. '.($s->chapter_name ?: mb_substr((string) $s->script_segment, 0, 40))),
            ])->all(),
        ]);
    }
}
