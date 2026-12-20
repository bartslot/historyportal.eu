<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Enums\SocialRenderStatus;
use App\Models\SocialRender;
use App\Services\Llm\Llm;
use App\Services\OpenAiLlmService;
use App\Services\Social\ShortScript;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Throwable;

/** Writes a short's script (App\Services\Social\ShortScript); the teacher reads it before the video is made. */
class WriteShortScript implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 1;

    public int $timeout = 180;

    public function __construct(public int $renderId) {}

    public function handle(#[Llm('script')] OpenAiLlmService $llm): void
    {
        $render = SocialRender::with('lesson')->find($this->renderId);
        if ($render === null || $render->lesson === null) {
            return;
        }
        try {
            $script = (new ShortScript($llm))->write($render->lesson);
            $render->update([
                'status' => SocialRenderStatus::Script,
                'script' => $script['lines'],
                'title' => $script['title'],
                'caption' => $script['caption'],
                'error' => null,
            ]);
        } catch (Throwable $e) {
            report($e);
            $render->update(['status' => SocialRenderStatus::Failed, 'error' => mb_substr($e->getMessage(), 0, 500)]);
        }
    }
}
