<?php

declare(strict_types=1);

namespace App\Livewire;

use App\Enums\SocialPlatform;
use App\Models\SocialAccount;
use Illuminate\Contracts\View\View;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Livewire\Attributes\Validate;
use Livewire\Component;

/**
 * Settings > Social accounts: connect TikTok, Instagram, YouTube and Vimeo (off to the platform and back, see
 * App\Http\Controllers\Social\SocialConnectController), set up the podcast feed for Spotify, and keep the Skool
 * community link. The editor's Share dialog posts to what is set up here.
 */
class SocialAccounts extends Component
{
    #[Validate('required|string|max:120')]
    public string $showTitle = '';

    #[Validate('nullable|string|max:1000')]
    public string $showDescription = '';

    #[Validate('nullable|string|max:120')]
    public string $author = '';

    #[Validate('nullable|email|max:190')]
    public string $ownerEmail = '';

    #[Validate('nullable|url:https|max:500')]
    public string $coverUrl = '';

    #[Validate('nullable|url:https|max:300|starts_with:https://www.skool.com/,https://skool.com/')]
    public string $skoolUrl = '';

    public function mount(): void
    {
        $spotify = $this->account(SocialPlatform::Spotify);
        $this->showTitle = (string) ($spotify?->meta('show_title') ?? '');
        $this->showDescription = (string) ($spotify?->meta('show_description') ?? '');
        $this->author = (string) ($spotify?->meta('author') ?? auth()->user()->name);
        $this->ownerEmail = (string) ($spotify?->meta('owner_email') ?? '');
        $this->coverUrl = (string) ($spotify?->meta('cover_url') ?? '');
        $this->skoolUrl = (string) ($this->account(SocialPlatform::Skool)?->meta('community_url') ?? '');
    }

    public function disconnect(string $platform): void
    {
        $platform = SocialPlatform::from($platform);
        $account = SocialAccount::where('user_id', auth()->id())->where('platform', $platform->value)->first();
        if ($account === null) {
            return;
        }
        if ($platform === SocialPlatform::YouTube && filled($account->refresh_token ?: $account->access_token)) {
            // Also end the grant on Google's side, so our app leaves the teacher's Google permissions list.
            try {
                Http::asForm()->timeout(10)->post('https://oauth2.googleapis.com/revoke', ['token' => $account->refresh_token ?: $account->access_token]);
            } catch (\Throwable) {
                // Disconnecting here must work even when Google is unreachable; the key is deleted below either way.
            }
        }
        $account->delete();
    }

    public function savePodcast(): void
    {
        $this->validateOnly('showTitle');
        $this->validateOnly('showDescription');
        $this->validateOnly('author');
        $this->validateOnly('ownerEmail');
        $this->validateOnly('coverUrl');
        $account = $this->account(SocialPlatform::Spotify);
        $meta = [
            'show_title' => trim($this->showTitle),
            'show_description' => trim($this->showDescription),
            'author' => trim($this->author),
            'owner_email' => trim($this->ownerEmail),
            'cover_url' => trim($this->coverUrl),
            'language' => auth()->user()->teachingLocale(),
            'feed_token' => $account?->meta('feed_token') ?: Str::random(40),
        ];
        SocialAccount::updateOrCreate(
            ['user_id' => auth()->id(), 'platform' => SocialPlatform::Spotify->value],
            ['name' => $meta['show_title'], 'meta' => $meta],
        );
        session()->flash('social_connected', __('Podcast saved.'));
    }

    /** A new feed address; the old one stops working at once. */
    public function newFeedAddress(): void
    {
        $account = $this->account(SocialPlatform::Spotify);
        if ($account !== null) {
            $account->update(['meta' => ['feed_token' => Str::random(40)] + ($account->meta ?? [])]);
        }
    }

    public function saveSkool(): void
    {
        $this->validateOnly('skoolUrl');
        if (trim($this->skoolUrl) === '') {
            $this->disconnect(SocialPlatform::Skool->value);

            return;
        }
        $url = rtrim(trim($this->skoolUrl), '/');
        SocialAccount::updateOrCreate(
            ['user_id' => auth()->id(), 'platform' => SocialPlatform::Skool->value],
            ['name' => (string) Str::of((string) parse_url($url, PHP_URL_PATH))->trim('/')->before('/'), 'meta' => ['community_url' => $url]],
        );
        session()->flash('social_connected', __('Skool community saved.'));
    }

    private function account(SocialPlatform $platform): ?SocialAccount
    {
        return SocialAccount::where('user_id', auth()->id())->where('platform', $platform->value)->first();
    }

    public function render(): View
    {
        $accounts = SocialAccount::where('user_id', auth()->id())->get()->keyBy(fn (SocialAccount $a): string => $a->platform->value);

        return view('livewire.social-accounts', [
            'platforms' => SocialPlatform::cases(),
            'accounts' => $accounts,
        ]);
    }
}
