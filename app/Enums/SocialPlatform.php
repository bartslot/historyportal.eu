<?php

declare(strict_types=1);

namespace App\Enums;

/**
 * Where Publish > Share to social media can send a lesson (bart, 2026-12-20: "like CapCut does").
 *
 * Three ways in, because the platforms differ:
 *  - oauth:  the teacher connects the account once and we upload for them (TikTok, Instagram, YouTube, Vimeo);
 *  - feed:   Spotify has no upload API, so the audio goes into the teacher's own podcast feed, which they hand
 *            to Spotify for Creators once; every new episode then shows up there by itself;
 *  - manual: Skool has no public API at all, so we make the file and the post text and open the community.
 */
enum SocialPlatform: string
{
    case TikTok = 'tiktok';
    case Instagram = 'instagram';
    case YouTube = 'youtube';
    case Vimeo = 'vimeo';
    case Spotify = 'spotify';
    case Skool = 'skool';

    public function label(): string
    {
        return match ($this) {
            self::TikTok => 'TikTok',
            self::Instagram => 'Instagram',
            self::YouTube => 'YouTube',
            self::Vimeo => 'Vimeo',
            self::Spotify => 'Spotify',
            self::Skool => 'Skool',
        };
    }

    /**
     * The platform's own logo, from Simple Icons (CC0), in resources/brand-logos. Skool has none there: its
     * mark is the lettered wordmark, drawn in the component.
     */
    public function logo(): ?string
    {
        $file = resource_path("brand-logos/{$this->value}.svg");

        return is_file($file) ? (string) file_get_contents($file) : null;
    }

    /** The tile behind the white logo, in the platform's brand colour (Instagram: its gradient). */
    public function brandBackground(): string
    {
        return match ($this) {
            self::TikTok => '#000000',
            self::Instagram => 'radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)',
            self::YouTube => '#FF0000',
            self::Vimeo => '#1AB7EA',
            self::Spotify => '#1ED760',
            self::Skool => '#ffffff',
        };
    }

    /** oauth | feed | manual, see the class note. */
    public function connection(): string
    {
        return match ($this) {
            self::Spotify => 'feed',
            self::Skool => 'manual',
            default => 'oauth',
        };
    }

    public function usesOAuth(): bool
    {
        return $this->connection() === 'oauth';
    }

    /** @return list<SocialFormat> what this platform takes, the usual one first */
    public function formats(): array
    {
        return match ($this) {
            self::TikTok, self::Instagram => [SocialFormat::Short],
            self::YouTube => [SocialFormat::Short, SocialFormat::Full],
            self::Vimeo => [SocialFormat::Full, SocialFormat::Short],
            self::Spotify => [SocialFormat::Audio],
            self::Skool => [SocialFormat::Full, SocialFormat::Short],
        };
    }

    public function defaultFormat(): SocialFormat
    {
        return $this->formats()[0];
    }

    /** The longest text a post on this platform may carry. */
    public function captionLimit(): int
    {
        return match ($this) {
            self::TikTok => 2200,
            self::Instagram => 2200,
            self::YouTube => 5000,
            self::Vimeo => 5000,
            self::Spotify => 4000,
            self::Skool => 10000,
        };
    }

    /** Is this platform's developer app filled in (config/social.php)? Feed and manual need none. */
    public function isSetUp(): bool
    {
        if (! $this->usesOAuth()) {
            return true;
        }

        return filled(config("social.{$this->value}.client_id")) && filled(config("social.{$this->value}.client_secret"));
    }
}
