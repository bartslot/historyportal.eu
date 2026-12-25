<?php

declare(strict_types=1);

namespace App\Enums;

enum SocialRenderStatus: string
{
    /** The short's script is being written. */
    case Writing = 'writing';
    /** The short's script waits for the teacher to read it. */
    case Script = 'script';
    case Rendering = 'rendering';
    case Ready = 'ready';
    case Failed = 'failed';

    public function isBusy(): bool
    {
        return $this === self::Writing || $this === self::Rendering;
    }

    public function label(): string
    {
        return match ($this) {
            self::Writing => __('Writing the script…'),
            self::Script => __('Script ready to read'),
            self::Rendering => __('Making the file…'),
            self::Ready => __('Ready'),
            self::Failed => __('Failed'),
        };
    }
}
