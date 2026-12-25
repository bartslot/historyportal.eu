<?php

declare(strict_types=1);

namespace App\Enums;

enum SocialPostStatus: string
{
    /** Waiting for its file, or for the upload job. */
    case Queued = 'queued';
    case Uploading = 'uploading';
    /** Uploaded; the platform is still working on it. */
    case Processing = 'processing';
    case Published = 'published';
    /** Skool: the file and the text are ready for the teacher to post by hand. */
    case Manual = 'manual';
    case Failed = 'failed';

    public function isBusy(): bool
    {
        return in_array($this, [self::Queued, self::Uploading, self::Processing], true);
    }

    public function label(): string
    {
        return match ($this) {
            self::Queued => __('Waiting'),
            self::Uploading => __('Uploading…'),
            self::Processing => __('Processing…'),
            self::Published => __('Posted'),
            self::Manual => __('Ready to post'),
            self::Failed => __('Failed'),
        };
    }
}
