<?php

declare(strict_types=1);

namespace Tests\Feature\Wizard;

use App\Enums\LessonStatus;
use App\Jobs\GenerateSceneAudio;
use App\Livewire\Wizard\Step3SceneConfigurator;
use App\Models\Lesson;
use App\Models\Scene;
use App\Models\StrategyGame;
use App\Models\User;
use App\Support\SafeOutboundUrl;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Livewire\Livewire;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class Step3SceneConfiguratorTest extends TestCase
{
    use RefreshDatabase;

    private User $teacher;

    private Lesson $lesson;

    private Scene $s1;

    private Scene $s2;

    protected function setUp(): void
    {
        parent::setUp();
        $this->teacher = User::factory()->create();
        $this->lesson = Lesson::create([
            'teacher_id' => $this->teacher->id,
            'topic' => 'X', 'subject' => 'history', 'grade_level' => '9th',
            'image_style' => 'cinematic', 'status' => LessonStatus::ScenesReady,
        ]);
        $this->s1 = Scene::create([
            'lesson_id' => $this->lesson->id, 'order' => 1, 'kind' => 'narration',
            'year' => '1810', 'location' => 'Paris', 'script_segment' => 'Old script.',
            'image_path' => 'a.png', 'audio_path' => 'a.mp3', 'audio_script_hash' => sha1('Old script.'),
            'status' => 'ready',
        ]);
        $this->s2 = Scene::create([
            'lesson_id' => $this->lesson->id, 'order' => 2, 'kind' => 'game',
            'game_segment_index' => 1, 'duration_seconds' => 480,
            'script_segment' => 'Game intro.', 'image_path' => 'g.png', 'audio_path' => 'g.mp3',
            'status' => 'ready',
        ]);
    }

    /**
     * A hand-built story scene with a script and narration but no background image sits at status
     * 'generating' (MarksSceneReady only promotes when all three assets exist). The painting picker
     * used to be disabled whenever the status was 'generating', which deadlocked that scene: the
     * only control able to supply the missing image was disabled because the image was missing.
     */
    public function test_painting_picker_stays_reachable_on_a_scene_awaiting_its_image(): void
    {
        $stuck = Scene::create([
            'lesson_id' => $this->lesson->id, 'order' => 3, 'kind' => 'narration',
            'script_segment' => 'Written by hand.', 'audio_path' => 'n.mp3',
            'audio_script_hash' => sha1('Written by hand.'),
            'image_path' => null, 'status' => 'generating',
        ]);

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $stuck->id)
            ->assertDontSeeHtml('wire:click="openPaintingPicker" disabled')
            ->call('openPaintingPicker')
            ->assertSet('paintingPickerOpen', true);
    }

    /** The publish gate must name the missing asset, not report "still generating" forever. */
    public function test_publish_gate_names_the_asset_a_stalled_story_scene_is_waiting_on(): void
    {
        Scene::create([
            'lesson_id' => $this->lesson->id, 'order' => 3, 'kind' => 'narration',
            'script_segment' => 'Written by hand.', 'audio_path' => 'n.mp3',
            'audio_script_hash' => sha1('Written by hand.'),
            'image_path' => null, 'status' => 'generating',
        ]);

        $component = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('publish')
            ->assertSet('publishOk', false);

        $notice = $component->get('publishNotice');
        $this->assertStringContainsString('needs a background image', $notice);
        $this->assertStringNotContainsString('still generating', $notice);
    }

    /** Several missing assets read as a list, not "X and Y and Z". */
    public function test_publish_gate_lists_every_asset_a_blank_story_scene_is_missing(): void
    {
        Scene::create([
            'lesson_id' => $this->lesson->id, 'order' => 3, 'kind' => 'narration',
            'script_segment' => null, 'image_path' => null, 'audio_path' => null,
            'status' => 'pending',
        ]);

        $notice = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('publish')
            ->get('publishNotice');

        $this->assertStringContainsString(
            'needs a script, a background image and narration audio',
            $notice,
        );
    }

    /**
     * SSRF: applyImageUrl() makes the SERVER fetch a teacher-supplied URL. The old guard only
     * range-checked valid dotted-quad IPs, so every alternate encoding of 127.0.0.1 sailed through
     * and reached loopback. No request may leave for any of them.
     */
    #[DataProvider('ssrfPayloads')]
    public function test_apply_image_url_refuses_to_fetch_internal_addresses(string $url): void
    {
        Http::preventStrayRequests();
        Http::fake();

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('applyImageUrl', $this->s1->id, $url);

        Http::assertNothingSent();
        $this->assertNull($this->s1->fresh()->config['background_source'] ?? null);
    }

    /** @return array<string, array{0: string}> */
    public static function ssrfPayloads(): array
    {
        return [
            'loopback' => ['http://127.0.0.1/x.png'],
            'localhost' => ['http://localhost/x.png'],
            'decimal encoded loopback' => ['http://2130706433:8000/x.png'],
            'hex encoded loopback' => ['http://0x7f000001/x.png'],
            'octal encoded loopback' => ['http://017700000001/x.png'],
            'short form loopback' => ['http://127.1/x.png'],
            'cloud metadata' => ['http://169.254.169.254/latest/meta-data/'],
            'private range' => ['http://10.0.0.5/x.png'],
            'ipv6 loopback' => ['http://[::1]/x.png'],
            'non-web port' => ['http://example.com:6379/x.png'],
            'file scheme' => ['file:///etc/passwd'],
        ];
    }

    /**
     * Positive control for the SSRF test above: without this, "nothing was sent" would pass even if
     * applyImageUrl were broken for some unrelated reason, and the guard would look effective when
     * it was really just a dead code path. A public host must still be fetched and applied.
     */
    public function test_apply_image_url_still_fetches_a_public_image(): void
    {
        // Stub DNS so the guard resolves without touching the network.
        $this->app->instance(
            SafeOutboundUrl::class,
            new SafeOutboundUrl(fn (string $host): array => ['93.184.216.34']),
        );
        Http::preventStrayRequests();
        Http::fake(['*' => Http::response('PNGDATA', 200, ['Content-Type' => 'image/png'])]);
        Storage::fake('public');

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('applyImageUrl', $this->s1->id, 'https://cdn.example.com/painting.png');

        Http::assertSentCount(1);
        $this->assertSame('url', $this->s1->fresh()->config['background_source'] ?? null);
    }

    public function test_selects_the_first_scene_on_mount(): void
    {
        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->assertSet('selectedSceneId', $this->s1->id);
    }

    public function test_updates_scene_fields_via_inspector(): void
    {
        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->set('selectedSceneId', $this->s1->id)
            ->set('selectedScene.year', '1811')
            ->set('selectedScene.location', 'Versailles')
            ->call('saveSelected');

        $this->s1->refresh();
        $this->assertSame('1811', $this->s1->year);
        $this->assertSame('Versailles', $this->s1->location);
    }

    public function test_reorders_scenes(): void
    {
        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('reorder', [$this->s2->id, $this->s1->id]);

        $this->assertSame(2, $this->s1->fresh()->order);
        $this->assertSame(1, $this->s2->fresh()->order);
    }

    public function test_regenerates_a_single_asset_via_dispatch(): void
    {
        Bus::fake();
        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('regenerate', $this->s1->id, 'image');
        Bus::assertDispatched(\App\Jobs\GenerateSceneShots::class, fn ($j) => $j->sceneId === $this->s1->id);

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('regenerate', $this->s1->id, 'audio');
        Bus::assertDispatched(GenerateSceneAudio::class, fn ($j) => $j->sceneId === $this->s1->id);
    }

    public function test_scene_renarrate_re_generates_audio_and_flips_status(): void
    {
        // Script panel edit → Play re-narrates: the scene flips to "generating" and the
        // audio job is queued. The status poll then re-fires scene:load with fresh audio.
        Bus::fake();

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->dispatch('scene:renarrate', sceneId: $this->s1->id);

        Bus::assertDispatched(GenerateSceneAudio::class, fn ($j) => $j->sceneId === $this->s1->id);
        $this->assertSame('generating', $this->s1->fresh()->status);
    }

    public function test_a_renarrate_starts_a_queue_pass_right_after_the_response(): void
    {
        // Bart 11-16: "forever going on prod". Prod's queue runs from a once-a-minute cron, so a
        // click waited up to a minute before Azure (about 7 s) even began. The job stays queued (its
        // retries and timeout are the safety net); one worker pass now starts as the request ends.
        Bus::fake();
        \Illuminate\Support\Facades\Artisan::shouldReceive('call')->once()
            ->with('queue:work', \Mockery::subset(['--once' => true, '--queue' => 'narrate']));

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->dispatch('scene:renarrate', sceneId: $this->s1->id);

        // the Livewire test request ends the app itself, which runs the terminating callback; the job is on its
        // own queue, so the pass takes this narration and not the oldest job of a lesson being generated
        Bus::assertDispatched(GenerateSceneAudio::class, fn ($j) => $j->sceneId === $this->s1->id && $j->queue === 'narrate');
    }

    public function test_scene_renarrate_ignores_a_foreign_scene(): void
    {
        Bus::fake();
        $foreign = Scene::create([
            'lesson_id' => Lesson::create([
                'teacher_id' => User::factory()->create()->id,
                'topic' => 'Y', 'subject' => 'history', 'grade_level' => '9th',
            ])->id,
            'order' => 1, 'kind' => 'narration', 'script_segment' => 'x', 'status' => 'ready',
        ]);

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->dispatch('scene:renarrate', sceneId: $foreign->id);

        Bus::assertNotDispatched(GenerateSceneAudio::class);
        $this->assertSame('ready', $foreign->fresh()->status);
    }

    // ── Regenerate a script paragraph from a prompt ───────────────────────

    public function test_regenerate_script_paragraph_returns_cleaned_rewrite(): void
    {
        $llm = \Mockery::mock(\App\Services\OpenAiLlmService::class);
        $llm->shouldReceive('text')->once()->andReturn('  "A tighter, punchier paragraph."  ');
        $this->mock(\App\Services\Llm\LlmRouter::class, fn ($mock) => $mock->shouldReceive('for')->with('improve')->andReturn($llm));

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->set('selectedSceneId', $this->s1->id)
            ->dispatch('scene:regenerate-paragraph', sceneId: $this->s1->id, text: 'Old paragraph.', prompt: 'make it shorter')
            ->assertDispatched('scene:paragraph-result', sceneId: $this->s1->id, text: 'A tighter, punchier paragraph.');
    }

    public function test_regenerate_script_paragraph_ignores_a_stale_scene(): void
    {
        // No LLM should be called for a scene that is no longer selected.
        $this->mock(\App\Services\Llm\LlmRouter::class, fn ($mock) => $mock->shouldNotReceive('for'));

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->set('selectedSceneId', $this->s1->id)
            ->dispatch('scene:regenerate-paragraph', sceneId: $this->s2->id, text: 'x', prompt: 'y')
            ->assertNotDispatched('scene:paragraph-result');
    }

    public function test_summarize_to_list_injects_a_bullet_card_and_signals_done(): void
    {
        $this->mock(\App\Services\OpenAiLlmService::class, fn ($mock) => $mock
            ->shouldReceive('json')->once()->andReturn(['points' => ['First point', 'Second point', 'Third point']]));

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->set('selectedSceneId', $this->s1->id)
            ->dispatch('scene:summarize-to-list', sceneId: $this->s1->id)
            ->assertDispatched('scene:summarize-done', sceneId: $this->s1->id);

        // A medium-size bullet text card was dropped onto the scene.
        $texts = $this->s1->fresh()->config['texts'] ?? [];
        $bullet = collect($texts)->firstWhere('list', 'bullet');
        $this->assertNotNull($bullet);
        $this->assertSame('md', $bullet['size'], 'summary list uses size M');
        $this->assertStringContainsString('First point', $bullet['text']);
    }

    // ── Inline script save guards (data-loss protection) ──────────────────

    public function test_update_scene_script_saves_edited_narration(): void
    {
        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->set('selectedSceneId', $this->s1->id)
            ->dispatch('scene:update-script', text: 'A brand new narration.', sceneId: $this->s1->id);

        $this->assertSame('A brand new narration.', $this->s1->fresh()->script_segment);
    }

    public function test_update_scene_script_never_wipes_narration_to_empty(): void
    {
        // A focusout can fire mid-teardown (scene switch) with the lines already gone → empty
        // text. That must never clobber the saved script.
        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->set('selectedSceneId', $this->s1->id)
            ->dispatch('scene:update-script', text: '   ', sceneId: $this->s1->id);

        $this->assertSame('Old script.', $this->s1->fresh()->script_segment, 'empty save must be ignored');
    }

    public function test_update_scene_script_from_a_scene_we_left_lands_on_that_scene(): void
    {
        // The dispatch carries the originating sceneId. A save that arrives after the editor moved on
        // (a duplicate, a click on another scene) belongs to the scene it came from: it never touches the
        // open scene, and it is not thrown away either (Bart 11-27, the duplicate came back with old words).
        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->set('selectedSceneId', $this->s1->id)
            ->dispatch('scene:update-script', text: 'Words for scene two.', sceneId: $this->s2->id);

        $this->assertSame('Old script.', $this->s1->fresh()->script_segment, 'the open scene keeps its words');
        $this->assertSame('Words for scene two.', $this->s2->fresh()->script_segment, 'the words reach their own scene');
    }

    public function test_a_duplicate_keeps_its_own_edited_script_and_its_audio_goes_stale(): void
    {
        $component = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s1->id)
            ->call('duplicateScene', $this->s1->id);

        $copyId = (int) $component->get('selectedSceneId');
        $this->assertNotSame($this->s1->id, $copyId, 'the copy is selected');
        $this->assertTrue(\App\Models\Scene::find($copyId)->hasFreshAudio(), 'a fresh copy plays the same recording');
        // The Script panel of the copy is the copy's own, not the original's.
        $this->assertSame($copyId, $component->instance()->selectedSceneModel->id);

        $component->dispatch('scene:update-script', text: 'Only the second half.', sceneId: $copyId);

        $copy = \App\Models\Scene::find($copyId);
        $this->assertSame('Only the second half.', $copy->script_segment);
        $this->assertFalse($copy->hasFreshAudio(), 'the copied recording no longer matches the new words');
        $this->assertSame('Old script.', $this->s1->fresh()->script_segment, 'the original keeps its words');
        $this->assertTrue($this->s1->fresh()->hasFreshAudio(), 'and its recording');
    }

    public function test_scene_add_event_opens_the_scene_picker(): void
    {
        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->dispatch('scene:add')
            ->assertSet('addSceneOpen', true);
    }

    public function test_adds_a_blank_narration_scene_below_the_selected_scene(): void
    {
        $component = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('addScene');

        $newScene = $this->lesson->scenes()->whereNotIn('id', [$this->s1->id, $this->s2->id])->sole();

        $this->assertSame('narration', $newScene->kind);
        $this->assertSame([$this->s1->id, $newScene->id, $this->s2->id], $this->lesson->scenes()->ordered()->pluck('id')->all());
        $component->assertSet('selectedSceneId', $newScene->id);
    }

    /**
     * Gallery used to be missing from addScene()'s whitelist, so the picker's Gallery tile fell
     * through to a plain narration scene — a teacher could not build a gallery by hand at all.
     */
    public function test_adds_a_gallery_scene_ready_to_fill_in(): void
    {
        $component = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('addScene', 'gallery');

        $scene = $this->lesson->scenes()->where('kind', 'gallery')->sole();

        $this->assertSame('slideshow', $scene->scene_view);
        // Nothing generates for a gallery, and there is no "generate" button to press — born
        // 'pending' it would be a publish blocker the teacher could never clear.
        $this->assertSame('ready', $scene->status);
        $this->assertSame(
            ['title' => '', 'date_label' => '', 'story' => '', 'fit' => 'cover', 'images' => []],
            $scene->config,
        );
        $component->assertSet('selectedSceneId', $scene->id);
    }

    public function test_adds_game_scene_with_selected_game_type_defaults(): void
    {
        $game = StrategyGame::create([
            'slug' => 'strategy',
            'title' => 'Strategy',
            'description' => 'x',
            'subject' => 'History',
            'topic_keywords' => [],
            'instructions' => 'i',
        ]);

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('addScene', 'game', 'strategy');

        $scene = $this->lesson->scenes()->where('game_type', 'strategy')->sole();
        $this->assertSame('game', $scene->kind);
        $this->assertSame('strategy', $scene->game_type);
        // No game preselected: the teacher picks one (pair test 2026-10-24, "Cross the Rubicon" demo risk).
        $this->assertNull($scene->strategy_game_id);
        $this->assertTrue($game->exists);
        $this->assertSame(600, $scene->duration_seconds);
        $this->assertSame(2, $scene->order);
        $this->assertTrue($this->lesson->fresh()->include_game);
    }

    public function test_changes_game_scene_type_and_resets_type_specific_settings(): void
    {
        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('setSceneGameType', $this->s2->id, 'quiz');

        $scene = $this->s2->fresh();
        $this->assertSame('quiz', $scene->game_type);
        $this->assertSame(4, $scene->quiz_question_count);
        $this->assertSame('after', $scene->quiz_timing);
        $this->assertNull($scene->strategy_game_id);
    }

    public function test_ai_generates_a_question_with_linked_correct_answer_and_distractors(): void
    {
        $this->mock(\App\Services\OpenAiLlmService::class, fn ($mock) => $mock
            ->shouldReceive('json')->once()->andReturn([
                'question' => 'Why did Napoleon invade Russia?',
                'correct_answer' => 'To force the Tsar back into the Continental System.',
                'distractors' => ['To conquer Siberia.', 'To free the serfs.', 'To find a warm-water port.'],
                'explanation' => 'The invasion aimed to enforce the blockade of Britain.',
            ]));

        $component = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('addQuizQuestion')
            ->call('generateQuizQuestion', 0);

        $draft = $component->get('quizDraft')[0];
        $this->assertSame('Why did Napoleon invade Russia?', $draft['question']);
        $this->assertCount(4, array_filter($draft['options']));
        // The correct answer sits at correct_index — linked and pinned.
        $this->assertSame(
            'To force the Tsar back into the Continental System.',
            $draft['options'][$draft['correct_index']],
        );
    }

    public function test_correct_answer_text_is_editable_in_the_inspector(): void
    {
        // The correct option renders as a normal wire:model input (teachers own their
        // answers) — only the AI-redraw stays distractor-only.
        $this->s2->update(['game_type' => 'quiz']);

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s2->id)
            ->call('addQuizQuestion')
            ->set('quizDraft.0.options', ['Correct', 'Wrong A', 'Wrong B', 'Wrong C'])
            ->set('quizDraft.0.correct_index', 0)
            ->assertSeeHtml('wire:model.live.debounce.800ms="quizDraft.0.options.0"')
            ->set('quizDraft.0.options.0', 'Corrected by teacher')
            ->assertSet('quizDraft.0.options.0', 'Corrected by teacher');
    }

    public function test_a_question_takes_a_picture_that_survives_the_autosave_and_can_be_removed(): void
    {
        Storage::fake('public');
        $this->s2->update(['game_type' => 'quiz']);

        $c = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s2->id)
            ->call('addQuizQuestion')
            ->set('quizDraft.0.question', 'Who sailed?')
            ->set('quizDraft.0.options', ['Tasman', 'Cook', 'Drake', 'Hudson'])
            ->set('quizImageUploads.0', \Illuminate\Http\UploadedFile::fake()->image('ship.png', 800, 600));

        $path = $c->get('quizDraft.0.image_path');
        $this->assertStringStartsWith("/storage/lessons/{$this->lesson->id}/uploads/", $path);
        $this->assertSame($path, $this->lesson->quizQuestions()->where('scene_id', $this->s2->id)->value('image_path'));

        $c->set('quizDraft.0.question', 'Who sailed first?');   // the delete-and-recreate autosave keeps it
        $this->assertSame($path, $this->lesson->quizQuestions()->where('scene_id', $this->s2->id)->value('image_path'));

        $c->call('removeQuizImage', 0);
        $this->assertNull($this->lesson->quizQuestions()->where('scene_id', $this->s2->id)->value('image_path'));
    }

    public function test_an_open_question_saves_with_only_its_text_and_switching_back_keeps_the_answers(): void
    {
        $this->s2->update(['game_type' => 'quiz']);

        $c = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s2->id)
            ->call('addQuizQuestion')
            ->set('quizDraft.0.question', 'Who sailed?')
            ->set('quizDraft.0.options', ['Tasman', 'Cook', '', ''])
            ->call('setQuizQuestionType', 0, 'open')
            ->assertSeeHtml('data-quiz-type="open"')
            ->set('quizDraft.0.explanation', 'Abel Tasman, in 1642.');

        $saved = $this->lesson->quizQuestions()->where('scene_id', $this->s2->id)->sole();
        $this->assertSame('open', $saved->type);
        $this->assertSame([], $saved->options);
        $this->assertSame('Abel Tasman, in 1642.', $saved->explanation);
        $this->assertSame('ready', $this->s2->fresh()->status, 'a question with only its text is finished');

        // The hidden answers were kept in the draft: back to multiple choice, they are there again.
        $c->call('setQuizQuestionType', 0, 'choice');
        $this->assertSame(['Tasman', 'Cook', '', ''], $c->get('quizDraft.0.options'));
        $this->assertSame('choice', $this->lesson->quizQuestions()->where('scene_id', $this->s2->id)->sole()->type);

        $c->call('setQuizQuestionType', 0, 'essay');   // not a type: nothing changes
        $this->assertSame('choice', $c->get('quizDraft.0.type'));
    }

    public function test_question_count_field_adds_and_trims_draft_slots(): void
    {
        $component = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('addQuizQuestion')
            ->set('quizDraft.0.question', 'Filled question?');

        // Growing the count adds blank slots.
        $component->set('selectedScene.quiz_question_count', 4);
        $this->assertCount(4, $component->get('quizDraft'));

        // Shrinking removes trailing EMPTY slots only — the filled question survives
        // even when the count drops below the filled number.
        $component->set('selectedScene.quiz_question_count', 1);
        $draft = $component->get('quizDraft');
        $this->assertCount(1, $draft);
        $this->assertSame('Filled question?', $draft[0]['question']);
    }

    public function test_correct_answer_cannot_be_redrawn_but_distractors_can(): void
    {
        $this->mock(\App\Services\OpenAiLlmService::class, fn ($mock) => $mock
            ->shouldReceive('json')->once()->andReturn(['distractor' => 'A fresh plausible wrong answer.']));

        $component = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('addQuizQuestion')
            ->set('quizDraft.0.question', 'Q?')
            ->set('quizDraft.0.options', ['Correct', 'Wrong A', 'Wrong B', 'Wrong C'])
            ->set('quizDraft.0.correct_index', 0)
            // Slot 0 is the correct answer: redraw must be a no-op (no LLM call).
            ->call('regenerateQuizOption', 0, 0)
            // Slot 2 is a distractor: redraw replaces it.
            ->call('regenerateQuizOption', 0, 2);

        $draft = $component->get('quizDraft')[0];
        $this->assertSame('Correct', $draft['options'][0]);
        $this->assertSame('A fresh plausible wrong answer.', $draft['options'][2]);
    }

    public function test_reordering_answers_moves_the_correct_answer_but_keeps_it_pinned(): void
    {
        $component = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('addQuizQuestion')
            ->set('quizDraft.0.options', ['Correct', 'Wrong A', 'Wrong B', 'Wrong C'])
            ->set('quizDraft.0.correct_index', 0)
            // Drag the correct answer from slot 0 to slot 3 (A → D).
            ->call('moveQuizOption', 0, 0, 3);

        $draft = $component->get('quizDraft')[0];
        $this->assertSame(['Wrong A', 'Wrong B', 'Wrong C', 'Correct'], $draft['options']);
        $this->assertSame(3, $draft['correct_index']);

        // Drag a distractor over the correct answer: correctness shifts with its option.
        $component->call('moveQuizOption', 0, 0, 3);
        $draft = $component->get('quizDraft')[0];
        $this->assertSame(['Wrong B', 'Wrong C', 'Correct', 'Wrong A'], $draft['options']);
        $this->assertSame(2, $draft['correct_index']);
    }

    public function test_quiz_edits_autosave_complete_questions_and_keep_incomplete_drafts(): void
    {
        $this->s2->update(['game_type' => 'quiz']);

        $component = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s2->id)
            ->call('addQuizQuestion')
            ->call('addQuizQuestion')
            // Question 0 complete; question 1 only half-typed.
            ->set('quizDraft.0.question', 'Why did the empire fall?')
            ->set('quizDraft.0.options', ['Overexpansion', 'A lost bet', 'Bad weather', 'Alien invasion'])
            ->set('quizDraft.1.question', 'Unfinished question…');

        // The complete question persisted without any Save click; the half one stayed draft-only.
        $saved = $this->lesson->quizQuestions()->get();
        $this->assertCount(1, $saved);
        $this->assertSame('Why did the empire fall?', $saved->first()->question);
        $this->assertTrue($component->get('quizSaved'));
        $this->assertNotEmpty($component->get('quizErrors')[1] ?? null, 'Half-typed question shows inline errors');
        $this->assertSame('Unfinished question…', $component->get('quizDraft')[1]['question'], 'Draft keeps the incomplete question');
    }

    public function test_a_stage_edit_lands_on_the_question_the_stage_showed(): void
    {
        $this->s2->update(['game_type' => 'quiz']);

        // The stage shows the draft itself: an index on it is that question and that slot, half-typed or not.
        $component = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s2->id)
            ->call('addQuizQuestion')
            ->call('addQuizQuestion')
            ->set('quizDraft.0.question', 'Unfinished question…')
            ->set('quizDraft.1.question', 'Why did the empire fall?')
            ->set('quizDraft.1.options', ['Overexpansion', '', 'Bad weather', 'Aliens'])
            ->dispatch('quizStageEdited', question: 1, option: 1, text: 'Plague')
            ->assertDispatched('quiz:questions-updated');

        $this->assertSame('Plague', $component->get('quizDraft')[1]['options'][1]);
        $this->assertSame('Unfinished question…', $component->get('quizDraft')[0]['question']);
        $this->assertSame(['Overexpansion', 'Plague', 'Bad weather', 'Aliens'], $this->lesson->quizQuestions()->first()->options);
    }

    public function test_a_quiz_just_added_has_blank_slots_for_the_stage_and_blank_slots_save_nothing(): void
    {
        $this->s2->update(['game_type' => 'quiz', 'quiz_question_count' => 2, 'status' => 'pending']);

        $component = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s2->id);

        $this->assertCount(2, $component->get('quizDraft'));
        $this->assertSame(['', '', '', ''], $component->get('quizDraft')[0]['options']);
        $this->assertSame(0, $this->lesson->quizQuestions()->count());
        $this->assertSame('pending', $this->s2->fresh()->status, 'an empty quiz keeps the lesson from publishing');
    }

    public function test_a_half_typed_question_and_its_empty_slots_come_back_after_a_reload_and_keep_the_lesson_from_publishing(): void
    {
        $this->s2->update(['game_type' => 'quiz', 'quiz_question_count' => 2, 'status' => 'pending']);

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s2->id)
            ->set('quizDraft.0.question', 'Who sailed?')
            ->set('quizDraft.0.options', ['Tasman', 'Cook', '', ''])
            ->set('quizDraft.1.question', 'Unfinished…');

        $this->assertSame('pending', $this->s2->fresh()->status, 'a started question without answers keeps the quiz from being ready');

        $again = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s2->id);
        $this->assertCount(2, $again->get('quizDraft'));
        $this->assertSame('Unfinished…', $again->get('quizDraft')[1]['question']);

        $again->set('quizDraft.1.options', ['Yes', 'No', '', '']);
        $this->assertSame('ready', $this->s2->fresh()->status);
    }

    public function test_an_undo_brings_the_saved_questions_and_the_readiness_along_and_slots_survive_a_reload(): void
    {
        $this->s2->update(['game_type' => 'quiz', 'quiz_question_count' => 1, 'status' => 'pending']);
        \App\Services\Editor\SceneHistory::enable();

        $editor = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s2->id)
            ->set('quizDraft.0.question', 'Q1')->set('quizDraft.0.options', ['A', 'B', '', ''])
            ->call('addQuizQuestion');
        $this->assertSame(2, $this->s2->fresh()->quiz_question_count, 'the Questions field follows the slots');

        $editor->set('quizDraft.1.question', 'Q2')->set('quizDraft.1.options', ['C', 'D', '', '']);
        $this->assertSame(2, $this->lesson->quizQuestions()->where('scene_id', $this->s2->id)->count());

        $this->travel(5)->seconds();   // its own undo step, not merged with the typing before it
        $editor->call('removeQuizQuestion', 1);
        $this->assertSame(1, $this->lesson->quizQuestions()->where('scene_id', $this->s2->id)->count());

        $editor->call('undoLastEdit');
        $this->assertSame(2, $this->lesson->quizQuestions()->where('scene_id', $this->s2->id)->count(), 'the player gets back what the editor shows');
        $this->assertCount(2, $editor->get('quizDraft'));

        $editor->call('addQuizQuestion');
        $again = Livewire::actingAs($this->teacher)->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])->call('selectScene', $this->s2->id);
        $this->assertCount(3, $again->get('quizDraft'), 'an empty slot survives a reload');
    }

    public function test_the_questions_and_timing_fields_keep_the_draft_as_it_is_now(): void
    {
        $this->s2->update(['game_type' => 'quiz', 'quiz_question_count' => 1, 'quiz_timing' => 'after', 'status' => 'pending']);

        $editor = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s2->id)
            ->set('quizDraft.0.question', 'Q1')->set('quizDraft.0.options', ['A', 'B', '', ''])
            ->set('selectedScene.quiz_question_count', 3);

        $this->assertCount(3, $this->s2->fresh()->config['quiz_draft']);
        $this->assertSame(3, $this->s2->fresh()->quiz_question_count);

        $editor->set('selectedScene.quiz_timing', 'both')->call('saveSelected');   // the select's own change saves the panel's copy
        $kept = $this->s2->fresh()->config['quiz_draft'];
        $this->assertCount(3, $kept, 'the timing field saved the scene with the draft as it is now');
        $this->assertSame('Q1', $kept[0]['question']);
        $this->assertSame('both', $this->s2->fresh()->quiz_timing);
    }

    public function test_a_failed_generate_keeps_what_the_teacher_typed_and_touches_no_other_quiz(): void
    {
        $this->s2->update(['game_type' => 'quiz', 'quiz_question_count' => 1]);
        $other = $this->lesson->quizQuestions()->create(['scene_id' => $this->s1->id, 'order' => 0, 'question' => 'Elsewhere', 'options' => ['A', 'B'], 'correct_index' => 0, 'points' => 10]);
        $this->mock(\App\Services\OpenAiLlmService::class, fn ($mock) => $mock->shouldReceive('json')->andThrow(new \RuntimeException('down')));

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s2->id)
            ->set('quizDraft.0.question', 'Mine')
            ->set('quizDraft.0.options', ['Yes', 'No', '', ''])
            ->call('regenerateAllQuizQuestions')
            ->assertDispatched('quiz:generate-failed');

        $this->assertSame('Mine', $this->lesson->quizQuestions()->where('scene_id', $this->s2->id)->first()?->question);
        $this->assertNotNull($other->fresh(), 'another quiz scene keeps its questions');
    }

    public function test_quiz_autosave_marks_the_scene_ready_once_it_has_a_complete_question(): void
    {
        // A manually added quiz scene starts 'pending'; without this it never becomes ready and
        // silently blocks the whole lesson from publishing.
        $this->s2->update(['game_type' => 'quiz', 'status' => 'pending']);

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s2->id)
            ->call('addQuizQuestion')
            ->set('quizDraft.0.question', 'Why did the empire fall?')
            ->set('quizDraft.0.options', ['Overexpansion', 'A lost bet', 'Bad weather', 'Aliens'])
            ->set('quizDraft.0.correct_index', 0);

        $this->assertSame('ready', $this->s2->fresh()->status);
    }

    public function test_quiz_autosave_keeps_the_scene_pending_while_it_has_no_complete_question(): void
    {
        $this->s2->update(['game_type' => 'quiz', 'status' => 'pending']);

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s2->id)
            ->call('addQuizQuestion')
            ->set('quizDraft.0.question', 'half typed, no options');

        $this->assertSame('pending', $this->s2->fresh()->status, 'an empty quiz is not ready');
    }

    public function test_publish_names_the_scenes_that_are_not_ready(): void
    {
        $this->s1->update(['status' => 'ready']);
        $this->s2->update(['status' => 'pending', 'game_type' => 'quiz']);

        $component = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->dispatch('lesson:publish');

        $notice = (string) $component->get('publishNotice');
        $this->assertFalse($component->get('publishOk'));
        $this->assertStringContainsString('Scene 2', $notice, 'the message names the offending scene by number');
        $this->assertStringContainsString('Quiz', $notice, 'and its kind');
    }

    public function test_deleting_the_scene_image_falls_back_to_brand_navy(): void
    {
        \Illuminate\Support\Facades\Storage::fake('public');
        \Illuminate\Support\Facades\Storage::disk('public')->put('lessons/x/scene.png', 'png');
        \Illuminate\Support\Facades\Storage::disk('public')->put('lessons/x/shot_0.png', 'png');
        $this->s1->update([
            'image_path' => 'lessons/x/scene.png',
            'shots' => [['order' => 1, 'image_path' => 'lessons/x/shot_0.png', 'anchor_sentence' => 'x']],
        ]);

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('deleteSceneImage', $this->s1->id);

        $scene = $this->s1->fresh();
        $this->assertNull($scene->image_path);
        $this->assertNull($scene->shots);
        $this->assertSame(Step3SceneConfigurator::BRAND_BACKGROUND, $scene->background_color);
        \Illuminate\Support\Facades\Storage::disk('public')->assertMissing('lessons/x/scene.png');
        \Illuminate\Support\Facades\Storage::disk('public')->assertMissing('lessons/x/shot_0.png');
    }

    public function test_quiz_scope_override_persists_on_the_quiz_scene_config(): void
    {
        $this->s2->update(['game_type' => 'quiz']);

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s2->id)
            ->call('setQuizScope', 'full');

        $this->assertSame('full', $this->s2->fresh()->config['quiz_scope']);

        // Garbage scopes are ignored.
        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s2->id)
            ->call('setQuizScope', 'everything');

        $this->assertSame('full', $this->s2->fresh()->config['quiz_scope']);
    }

    public function test_difficulty_stars_persist_on_the_quiz_scene_config(): void
    {
        $this->s2->update(['game_type' => 'quiz']);

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s2->id)
            ->call('setQuizDifficulty', 3);

        $this->assertSame(3, $this->s2->fresh()->config['quiz_difficulty']);

        // Out-of-range levels are ignored.
        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s2->id)
            ->call('setQuizDifficulty', 7);

        $this->assertSame(3, $this->s2->fresh()->config['quiz_difficulty']);
    }

    public function test_regenerate_all_replaces_the_question_pool_and_reloads_the_draft(): void
    {
        $this->lesson->quizQuestions()->create([
            'order' => 1, 'question' => 'Old question?',
            'options' => ['a', 'b', 'c', 'd'], 'correct_index' => 0,
        ]);

        $this->mock(\App\Services\OpenAiLlmService::class, fn ($mock) => $mock
            ->shouldReceive('json')->once()->andReturn(['questions' => [
                ['order' => 1, 'question' => 'Why did the war start?', 'options' => ['Trade dispute', 'Royal marriage', 'Border raid', 'Famine'], 'correct_index' => 0],
                ['order' => 2, 'question' => 'What ended the siege?', 'options' => ['Winter', 'Treaty', 'Betrayal', 'Plague'], 'correct_index' => 1],
            ]]));

        $component = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('regenerateAllQuizQuestions');

        $draft = $component->get('quizDraft');
        $this->assertCount(2, $draft);
        $this->assertSame('Why did the war start?', $draft[0]['question']);
        // Generated options are stored shuffled (QuizQuestion::shuffleOptions); the right answer
        // must still be the one marked correct.
        $this->assertSame('Treaty', $draft[1]['options'][$draft[1]['correct_index']]);
    }

    public function test_background_color_sets_and_persists_in_one_call(): void
    {
        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s1->id)
            ->call('setSceneBackgroundColor', '#3f0d12');

        $this->assertSame('#3f0d12', $this->s1->fresh()->background_color);

        // Garbage input is rejected, color unchanged.
        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s1->id)
            ->call('setSceneBackgroundColor', 'javascript:alert(1)');

        $this->assertSame('#3f0d12', $this->s1->fresh()->background_color);
    }

    public function test_scene_texts_with_null_scene_id_fall_back_to_the_selected_scene(): void
    {
        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s1->id)
            ->dispatch('sceneTextsChanged', sceneId: null, texts: [
                ['id' => 'txt_a', 'text' => 'Orphan text box', 'x' => 40, 'y' => 40],
            ]);

        $this->assertSame('Orphan text box', $this->s1->fresh()->config['texts'][0]['text']);
    }

    public function test_scene_texts_save_sanitized_and_clamped(): void
    {
        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->dispatch('sceneTextsChanged', sceneId: $this->s1->id, texts: [
                ['id' => 'txt_a', 'text' => '  Napoleon crosses the Alps  ', 'x' => 120, 'y' => -5],
                ['id' => 'txt_b', 'text' => 'https://en.wikipedia.org/wiki/Napoleon', 'x' => 10, 'y' => 20],
                ['id' => 'txt_c', 'text' => '   ', 'x' => 50, 'y' => 50],   // empty → dropped
            ]);

        $texts = $this->s1->fresh()->config['texts'];
        $this->assertCount(2, $texts);
        $this->assertSame('Napoleon crosses the Alps', $texts[0]['text']);
        $this->assertEquals(100, $texts[0]['x'], 'x clamps to 0-100');
        $this->assertEquals(0, $texts[0]['y'], 'y clamps to 0-100');
        $this->assertSame('https://en.wikipedia.org/wiki/Napoleon', $texts[1]['text']);
    }

    public function test_deletes_a_scene_and_reindexes_game_segments(): void
    {
        $g2 = Scene::create([
            'lesson_id' => $this->lesson->id, 'order' => 3, 'kind' => 'game',
            'game_segment_index' => 2, 'status' => 'ready',
        ]);
        $this->lesson->update(['game_split_count' => 2]);

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('deleteScene', $this->s2->id);

        $this->assertNull(Scene::find($this->s2->id));
        $this->assertSame(1, $g2->fresh()->game_segment_index);
        $this->assertSame(1, $this->lesson->fresh()->game_split_count);
    }

    public function test_duplicates_a_scene_right_after_it_with_its_quiz_questions(): void
    {
        $this->s1->update(['kind' => 'game', 'game_type' => 'quiz', 'game_segment_index' => 1, 'location' => 'Hondsrug']);
        $this->lesson->quizQuestions()->create([
            'scene_id' => $this->s1->id, 'order' => 0, 'question' => 'Wie bouwde de hunebedden?',
            'options' => ['a', 'b', 'c', 'd'], 'correct_index' => 0,
        ]);

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('duplicateScene', $this->s1->id);

        $order = $this->lesson->scenes()->ordered()->get();
        $copy = $order[1];
        $this->assertNotSame($this->s1->id, $copy->id, 'the copy sits straight after its original');
        $this->assertSame('Hondsrug', $copy->location);
        $this->assertSame($this->s2->id, $order[2]->id);
        $this->assertSame(1, \App\Models\QuizQuestion::where('scene_id', $copy->id)->count(), 'the copy carries its own questions');
        $this->assertSame(1, \App\Models\QuizQuestion::where('scene_id', $this->s1->id)->count(), 'the original keeps its questions');
        $this->assertSame(2, $copy->game_segment_index, 'game segments renumber');
    }

    public function test_generating_a_question_preserves_the_asks_ahead_flag(): void
    {
        $this->s2->update(['game_type' => 'quiz']);
        // A prior-knowledge question flagged by the pipeline: excluded from difficulty stats.
        $this->lesson->quizQuestions()->create([
            'scene_id' => $this->s2->id, 'order' => 0, 'question' => 'What comes later?',
            'options' => ['a', 'b', 'c', 'd'], 'correct_index' => 0, 'asks_ahead' => true,
        ]);

        $this->mock(\App\Services\OpenAiLlmService::class, fn ($mock) => $mock
            ->shouldReceive('json')->once()->andReturn([
                'question' => 'What will Napoleon do at Waterloo?',
                'correct_answer' => 'Lose.',
                'distractors' => ['Win.', 'Flee to Egypt.', 'Abdicate twice.'],
                'explanation' => 'x',
            ]));

        $component = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s2->id)
            ->call('generateQuizQuestion', 0);

        // Redrawing the text must not silently reset the flag — a prior-knowledge question
        // that loses it would wrongly count toward the class's "difficult questions".
        $this->assertTrue((bool) $component->get('quizDraft')[0]['asks_ahead']);
        $this->assertTrue((bool) $this->lesson->quizQuestions()->first()->asks_ahead);
    }

    public function test_quiz_shuffle_setting_persists_and_rejects_garbage(): void
    {
        $this->s2->update(['game_type' => 'quiz']);

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s2->id)
            ->call('setQuizShuffle', 'once');
        $this->assertSame('once', $this->s2->fresh()->config['quiz_shuffle']);

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s2->id)
            ->call('setQuizShuffle', 'chaos');
        $this->assertSame('once', $this->s2->fresh()->config['quiz_shuffle']);
    }

    public function test_opens_the_teachers_own_svg_library_on_the_event(): void
    {
        // The bundled icons live in the dock's Icons tab; this modal is the way a teacher brings
        // in an SVG of their OWN. Its trigger sits in that panel (see IconPanelTest), and reaches
        // this component as an event because the panel is a separate Livewire component.
        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->assertSet('svgLibraryOpen', false)
            ->dispatch('open-svg-library')
            ->assertSet('svgLibraryOpen', true)
            ->assertSee('Import assets')
            ->assertSeeLivewire('svg-asset-library');
    }

    // ── Unified object delete (object-list × and the Backspace/Delete shortcut both dispatch
    //    scene:delete-object, routed by the object id) ─────────────────────────────────────────

    public function test_delete_object_routes_an_artwork_id_to_detach_artwork(): void
    {
        $asset = \App\Models\SvgAsset::factory()->create(['user_id' => $this->teacher->id]);

        $component = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s1->id)
            ->call('attachArtwork', $asset->id);

        $this->assertNotNull(
            collect($this->s1->fresh()->shots[0]['layers'] ?? [])->firstWhere('asset_id', $asset->id),
            'the artwork layer should be attached before we delete it',
        );

        $component->dispatch('scene:delete-object', objectId: 'art_'.$asset->id);

        $this->assertNull(
            collect($this->s1->fresh()->shots[0]['layers'] ?? [])->firstWhere('asset_id', $asset->id),
            'art_<id> must route to detachArtwork and remove the layer',
        );
    }

    public function test_delete_object_routes_a_text_id_to_delete_text(): void
    {
        $component = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s1->id)
            ->dispatch('sceneTextsChanged', sceneId: $this->s1->id, texts: [
                ['id' => 'txt_keep', 'text' => 'Keep me', 'x' => 10, 'y' => 10],
                ['id' => 'txt_kill', 'text' => 'Delete me', 'x' => 20, 'y' => 20],
            ]);

        $this->assertCount(2, $this->s1->fresh()->config['texts']);

        $component->dispatch('scene:delete-object', objectId: 'txt_kill');

        $texts = $this->s1->fresh()->config['texts'];
        $this->assertCount(1, $texts);
        $this->assertSame('txt_keep', $texts[0]['id'], 'txt_<id> must route to deleteSceneText for that id only');
    }

    public function test_delete_object_ignores_the_background_and_blank_ids(): void
    {
        $asset = \App\Models\SvgAsset::factory()->create(['user_id' => $this->teacher->id]);

        $component = Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s1->id)
            ->call('attachArtwork', $asset->id);

        $before = $this->s1->fresh()->shots;

        $component->dispatch('scene:delete-object', objectId: '__bg__');
        $component->dispatch('scene:delete-object', objectId: '');

        $this->assertEquals($before, $this->s1->fresh()->shots, 'the background and blank ids must never mutate the scene');
    }

    // ── Painting picker mode: the "Image" tool adds a layer, "Browse paintings" swaps the bg ──

    public function test_open_image_library_opens_the_picker_in_layer_mode(): void
    {
        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->assertSet('paintingPickerOpen', false)
            ->assertSeeHtml("Livewire.dispatch('open-image-library')")
            ->dispatch('open-image-library')
            ->assertSet('paintingPickerOpen', true)
            ->assertSet('paintingPickerMode', 'layer');
    }

    public function test_browse_paintings_opens_the_picker_in_background_mode(): void
    {
        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('openPaintingPicker')
            ->assertSet('paintingPickerOpen', true)
            ->assertSet('paintingPickerMode', 'background');
    }

    /** The teacher's Fit choice is persisted on the scene and survives a re-select. */
    public function test_background_fit_is_stored_on_the_scene(): void
    {
        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s1->id)
            ->call('setBackgroundFit', 'contain');

        $this->assertSame('contain', $this->s1->fresh()->config['background_fit']);

        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s1->id)
            ->call('setBackgroundFit', 'cover');

        $this->assertSame('cover', $this->s1->fresh()->config['background_fit']);
    }

    /** Anything outside the two supported fits is ignored rather than written through. */
    public function test_background_fit_rejects_an_unknown_value(): void
    {
        Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->s1->id)
            ->call('setBackgroundFit', 'stretch');

        $this->assertArrayNotHasKey('background_fit', $this->s1->fresh()->config ?? []);
    }
}
