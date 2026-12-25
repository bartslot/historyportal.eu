<?php

declare(strict_types=1);

namespace App\Enums;

/**
 * What a social render is.
 *  - short: a new teaser script of under a minute, read by the lesson's narrator, upright 9:16, ending on the
 *           lesson's link (bart, 2026-12-20: "it generates a shorter script and tries to get people to our platform");
 *  - full:  the whole lesson's narration over its shots, 16:9;
 *  - audio: the whole lesson's narration as one MP3, for a podcast.
 */
enum SocialFormat: string
{
    case Short = 'short';
    case Full = 'full';
    case Audio = 'audio';

    public function label(): string
    {
        return match ($this) {
            self::Short => __('Short video'),
            self::Full => __('Whole lesson'),
            self::Audio => __('Audio'),
        };
    }

    public function hint(): string
    {
        return match ($this) {
            self::Short => __('Under a minute, upright, a new script that ends on your lesson link.'),
            self::Full => __('The whole story with its narration, wide.'),
            self::Audio => __('The narration as a podcast episode.'),
        };
    }

    public function isVideo(): bool
    {
        return $this !== self::Audio;
    }

    /** @return array{0: int, 1: int} width, height */
    public function size(): array
    {
        return match ($this) {
            self::Short => [1080, 1920],
            default => [1920, 1080],
        };
    }

    public function extension(): string
    {
        return $this === self::Audio ? 'mp3' : 'mp4';
    }
}
