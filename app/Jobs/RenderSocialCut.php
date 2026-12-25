<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Enums\SocialPostStatus;
use App\Enums\SocialRenderStatus;
use App\Models\SocialRender;
use App\Services\Social\SocialRenderer;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Throwable;

/**
 * Makes a social render's file (App\Services\Social\SocialRenderer), then sends the posts that waited for it.
 * A whole lesson is many minutes of 1080p, so the timeout is generous.
 */
class RenderSocialCut implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 1;

    public int $timeout = 3600;

    public function __construct(public int $renderId) {}

    public function handle(SocialRenderer $renderer): void
    {
        $render = SocialRender::find($this->renderId);
        if ($render === null) {
            return;
        }
        try {
            $renderer->render($render);
        } catch (Throwable $e) {
            report($e);
            $render->update(['status' => SocialRenderStatus::Failed, 'error' => mb_substr($e->getMessage(), 0, 500)]);
            $render->posts()->where('status', SocialPostStatus::Queued->value)
                ->update(['status' => SocialPostStatus::Failed->value, 'error' => __('The file could not be made.')]);

            return;
        }
        foreach ($render->posts()->where('status', SocialPostStatus::Queued->value)->get() as $post) {
            PublishSocialPost::dispatch($post->id);
        }
    }
}
