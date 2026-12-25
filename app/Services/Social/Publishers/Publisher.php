<?php

declare(strict_types=1);

namespace App\Services\Social\Publishers;

use App\Models\SocialAccount;
use App\Models\SocialPost;

/**
 * Sends one SocialPost to its platform. publish() starts it and leaves the post Published, Processing (the
 * platform is still busy: check() later) or throws. App\Jobs\PublishSocialPost drives both.
 */
interface Publisher
{
    public function publish(SocialPost $post, SocialAccount $account): void;

    /** Ask the platform how a Processing post is doing; leaves it Processing, Published, or throws. */
    public function check(SocialPost $post, SocialAccount $account): void;
}
