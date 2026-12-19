<?php

declare(strict_types=1);

namespace App\Enums;

/**
 * Who can find a published lesson, the way YouTube does it.
 *
 * Publishing decides whether a lesson is finished enough to play. This decides who gets to it:
 * a piece of another lesson (the "how to play the caravan game" walkthrough) is published and
 * opens by its code, but does not belong on the home page between the real lessons.
 */
enum LessonVisibility: string
{
    /** In every list: home page, sitemap, the app's catalogue, the shared shelf. */
    case Public = 'public';
    /** In no list. Anyone with the code or the link still plays it. */
    case Unlisted = 'unlisted';
    /** Only the owner, an admin and the editors the owner added (User::canEdit). */
    case Private = 'private';

    public function label(): string
    {
        return match ($this) {
            self::Public => __('Public'),
            self::Unlisted => __('Unlisted'),
            self::Private => __('Private'),
        };
    }

    public function hint(): string
    {
        return match ($this) {
            self::Public => __('In the lesson lists, for everyone.'),
            self::Unlisted => __('In no list. Opens with the code or the link.'),
            self::Private => __('Only you and your editors can open it.'),
        };
    }
}
