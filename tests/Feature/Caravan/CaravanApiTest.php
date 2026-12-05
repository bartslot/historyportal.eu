<?php

declare(strict_types=1);

namespace Tests\Feature\Caravan;

use App\Enums\LessonStatus;
use App\Models\CaravanRun;
use App\Models\Lesson;
use App\Models\Scene;
use App\Models\User;
use App\Services\Caravan\CaravanBoard;
use App\Services\Caravan\CaravanGame;
use App\Services\Caravan\CaravanRefused;
use App\Services\Caravan\CaravanRules;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Routing\Route;
use Illuminate\Support\Arr;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Exceptions;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

/**
 * The caravan game over HTTP: the teacher opens and runs it, team devices take a flag (fixed once
 * taken), act with their token and poll; the server answers refusals with a readable message.
 */
class CaravanApiTest extends TestCase
{
    use RefreshDatabase;

    /** Sixteen families: one more than a game holds. */
    private const FLAGS = ['contarini', 'pisani', 'doria', 'grimaldi', 'spinola', 'zeno', 'cornaro', 'morosini',
        'dandolo', 'loredan', 'mocenigo', 'gradenigo', 'polo', 'tiepolo', 'foscari', 'barbarigo'];

    private User $teacher;

    private Lesson $lesson;

    private Scene $scene;

    private string $flagsPath;

    protected function setUp(): void
    {
        parent::setUp();
        // The miss counter lives in the cache, which outlives a single test.
        RateLimiter::clear('caravan-miss:127.0.0.1');
        $this->flagsPath = tempnam(sys_get_temp_dir(), 'caravan-flags');
        file_put_contents($this->flagsPath, json_encode(array_map(fn (string $id): array => ['id' => $id, 'family' => ucfirst($id)], self::FLAGS)));
        config(['caravan.flags_path' => $this->flagsPath]);

        $this->teacher = User::factory()->create();
        $this->lesson = Lesson::factory()->create(['teacher_id' => $this->teacher->id, 'status' => LessonStatus::Published->value, 'language' => 'nl']);
        $this->scene = Scene::create(['lesson_id' => $this->lesson->id, 'order' => 1, 'kind' => 'game', 'game_type' => 'caravan', 'status' => 'ready', 'config' => ['caravan' => []]]);
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        @unlink($this->flagsPath);
        parent::tearDown();
    }

    private function open(int $status = 201): array
    {
        return $this->actingAs($this->teacher)
            ->postJson(route('caravan.store', $this->lesson->lesson_code), ['scene_id' => $this->scene->id])
            ->assertStatus($status)->json();
    }

    /** A Next without `from` names the phase the game is in now (as the board shows it). */
    private function teacher(string $code, string $action, array $more = []): TestResponse
    {
        if ($action === 'next' && ! array_key_exists('from', $more)) {
            $now = $this->getJson(route('caravan.state', $code))->json('state');
            $more['from'] = "{$now['round']}:{$now['phase']}";
        }

        return $this->actingAs($this->teacher)->patchJson(route('caravan.update', $code), ['action' => $action] + $more);
    }

    /** @return string the token the device keeps */
    private function join(string $code, string $flag): string
    {
        return $this->postJson(route('caravan.join', $code), ['flag' => $flag])->assertOk()->json('token');
    }

    private function act(string $code, string $flag, ?string $token, string $action, array $more = []): TestResponse
    {
        return $this->withHeader('X-Caravan-Token', (string) $token)
            ->postJson(route('caravan.act', $code), ['flag' => $flag, 'action' => $action] + $more);
    }

    /** Every card a horse card: a hand of five horses. */
    private function horses(): void
    {
        $this->app->bind(CaravanRules::class, fn (): CaravanRules => new CaravanRules(fn (int $sides): int => 2));
    }

    public function test_the_teacher_opens_a_game_in_the_lobby_with_the_board_and_the_device_link(): void
    {
        $game = $this->open();

        $this->assertMatchesRegularExpression('/^[A-HJ-NP-Z2-9]{4}$/', $game['state']['code']);
        $this->assertSame(['lobby', 0, 0, null, [], []], [$game['state']['phase'], $game['state']['version'], $game['state']['round'], $game['state']['ends_at'], $game['state']['roads'], $game['state']['teams']]);
        $this->assertSame(['cities', 'roads', 'animals', 'rounds', 'start'], array_keys($game['board']));
        $this->assertSame([10, 12, ['camels', 'horses', 'donkeys'], 3], [count($game['board']['cities']), count($game['board']['roads']), $game['board']['animals'], $game['board']['rounds']]);
        $this->assertSame(['id' => 'tana', 'name' => 'Tana', 'lng' => 39.42, 'lat' => 47.11, 'label' => 'below'], $game['board']['cities'][0]);
        $this->assertSame(['tana-astrakhan', 'tana', 'astrakhan'], [$game['board']['roads'][0]['id'], $game['board']['roads'][0]['a'], $game['board']['roads'][0]['b']]);
        $this->assertSame(route('caravan.device', $game['state']['code']), $game['device_url']);
    }

    public function test_opening_the_scene_again_comes_back_to_its_live_game_and_only_an_ended_one_is_replaced(): void
    {
        $code = $this->open()['state']['code'];
        $this->join($code, 'contarini');

        $back = $this->open(200);                                                       // a reload of the class board
        $this->assertSame([$code, 1], [$back['state']['code'], count($back['state']['teams'])]);

        $this->teacher($code, 'end')->assertOk();
        $fresh = $this->open()['state']['code'];
        $this->assertNotSame($code, $fresh);
        $this->assertSame(1, CaravanRun::count());

        Carbon::setTestNow(Carbon::now()->addHours(25));
        $this->assertNotSame($fresh, $this->open()['state']['code']);                   // an expired game is replaced too
        $this->assertSame(1, CaravanRun::count());
    }

    public function test_a_running_game_of_the_old_rules_is_replaced_on_open(): void
    {
        $code = $this->open()['state']['code'];
        $run = CaravanRun::firstOrFail();
        $run->update(['state' => ['phase' => 'playing', 'teams' => [], 'events' => [], 'event_seq' => 0, 'market' => []]]);

        $this->assertNotSame($code, $this->open()['state']['code']);
        $this->assertSame(1, CaravanRun::count());
    }

    public function test_only_who_manages_the_lesson_runs_its_game_and_only_from_a_caravan_scene(): void
    {
        $code = $this->open()['state']['code'];
        $other = User::factory()->create();

        $this->actingAs($other)->postJson(route('caravan.store', $this->lesson->lesson_code), ['scene_id' => $this->scene->id])->assertForbidden();
        $this->actingAs($other)->patchJson(route('caravan.update', $code), ['action' => 'start'])->assertForbidden();
        $this->actingAs($other)->deleteJson(route('caravan.destroy', $code))->assertForbidden();

        $story = Scene::create(['lesson_id' => $this->lesson->id, 'order' => 2, 'kind' => 'narration', 'status' => 'ready']);
        $this->actingAs($this->teacher)->postJson(route('caravan.store', $this->lesson->lesson_code), ['scene_id' => $story->id])->assertStatus(422);
        $this->teacher($code, 'raid')->assertStatus(422)->assertJsonValidationErrors('action');   // no raids in v2

        $this->actingAs($this->teacher)->deleteJson(route('caravan.destroy', $code))->assertNoContent();
        $this->assertSame(0, CaravanRun::count());
        $this->app['auth']->forgetGuards();
        $this->postJson(route('caravan.store', $this->lesson->lesson_code), ['scene_id' => $this->scene->id])->assertUnauthorized();
    }

    public function test_an_unknown_code_is_not_found_and_an_expired_game_is_gone(): void
    {
        $code = $this->open()['state']['code'];

        $this->getJson(route('caravan.state', 'ZZZZ'))->assertNotFound();
        $this->postJson(route('caravan.join', 'ZZZZ'), ['flag' => 'contarini'])->assertNotFound();
        Carbon::setTestNow(Carbon::now()->addHours(25));
        $this->getJson(route('caravan.state', $code))->assertStatus(410);
    }

    public function test_two_devices_racing_for_one_flag_one_wins_and_the_flag_stays_taken(): void
    {
        $code = $this->open()['state']['code'];

        $first = $this->postJson(route('caravan.join', $code), ['flag' => 'contarini'])->assertOk();
        $this->postJson(route('caravan.join', $code), ['flag' => 'contarini'])->assertStatus(409)
            ->assertExactJson(['error' => 'flag_taken', 'message' => 'That flag is already taken.']);
        $this->postJson(route('caravan.join', $code), ['flag' => 'medici'])->assertStatus(422);   // not a family of this game

        $this->assertSame('contarini', $first->json('flag'));
        $this->assertSame(['contarini'], $this->getJson(route('caravan.state', $code))->json('state.flags_taken'));
    }

    public function test_a_device_that_kept_its_token_rejoins_its_own_team(): void
    {
        $code = $this->open()['state']['code'];
        $token = $this->join($code, 'contarini');
        $pisani = $this->join($code, 'pisani');

        $again = $this->postJson(route('caravan.join', $code), ['flag' => 'contarini', 'token' => $token])->assertOk();
        $this->assertSame([$token, 2, 2], [$again->json('token'), count($again->json('state.teams')), $again->json('state.version')]);
        $this->postJson(route('caravan.join', $code), ['flag' => 'contarini', 'token' => $pisani])->assertStatus(409);
    }

    public function test_acting_needs_the_token_of_that_flag(): void
    {
        $code = $this->open()['state']['code'];
        $this->join($code, 'contarini');
        $pisani = $this->join($code, 'pisani');

        $lay = ['road' => 'tana-saray', 'animal' => 'horses'];
        $this->act($code, 'contarini', null, 'lay', $lay)->assertForbidden();
        $this->act($code, 'contarini', $pisani, 'lay', $lay)->assertForbidden();
        $this->act($code, 'doria', app(CaravanGame::class)->token(CaravanRun::firstOrFail(), 'doria'), 'lay', $lay)
            ->assertForbidden()->assertJsonPath('error', 'not_joined');                // signed, but never joined
    }

    public function test_the_rules_refuse_with_a_readable_message_and_change_nothing(): void
    {
        $code = $this->open()['state']['code'];
        $token = $this->join($code, 'contarini');
        $lay = ['road' => 'tana-saray', 'animal' => 'horses'];

        $this->act($code, 'contarini', $token, 'lay', $lay)->assertStatus(409)
            ->assertExactJson(['error' => 'wrong_phase', 'message' => 'You cannot do that now.']);
        $this->teacher($code, 'start')->assertOk()->assertJsonPath('state.phase', 'lay');
        $version = $this->getJson(route('caravan.state', $code))->json('state.version');

        $this->act($code, 'contarini', $token, 'lay', ['road' => 'tana-kashgar', 'animal' => 'horses'])->assertStatus(409)
            ->assertExactJson(['error' => 'no_road', 'message' => 'There is no road there.']);
        $this->act($code, 'contarini', $token, 'lay', ['road' => 'tana-saray', 'animal' => 'elephants'])->assertStatus(409)->assertJsonPath('error', 'bad_animal');
        $this->act($code, 'contarini', $token, 'move', ['city' => 'saray'])->assertStatus(409)->assertJsonPath('error', 'wrong_phase');
        $this->act($code, 'contarini', $token, 'lay')->assertStatus(422)->assertJsonValidationErrors(['road', 'animal']);
        $this->act($code, 'contarini', $token, 'move')->assertStatus(422)->assertJsonValidationErrors('city');
        $this->act($code, 'contarini', $token, 'buy')->assertStatus(422)->assertJsonValidationErrors('action');
        $this->assertSame($version, $this->getJson(route('caravan.state', $code))->json('state.version'));
    }

    public function test_a_poll_at_the_current_version_is_answered_unchanged(): void
    {
        $code = $this->open()['state']['code'];
        $token = $this->join($code, 'contarini');
        $this->teacher($code, 'start');
        $version = $this->getJson(route('caravan.state', $code))->json('state.version');

        $this->getJson(route('caravan.state', $code).'?since='.$version)->assertExactJson(['unchanged' => true]);
        $acted = $this->act($code, 'contarini', $token, 'lay', ['road' => 'tana-saray', 'animal' => 'horses'])->assertOk();
        $this->assertSame([$version + 1, true], [$acted->json('state.version'), $acted->json('state.teams.0.laid')]);
        $this->getJson(route('caravan.state', $code).'?since='.$version)->assertJsonPath('state.version', $version + 1);
    }

    public function test_a_sixteenth_team_is_refused(): void
    {
        $code = $this->open()['state']['code'];
        foreach (array_slice(self::FLAGS, 0, 15) as $flag) {
            $this->join($code, $flag);
        }

        $this->postJson(route('caravan.join', $code), ['flag' => 'barbarigo'])->assertStatus(409)->assertJsonPath('error', 'game_full');
        $this->assertCount(15, $this->getJson(route('caravan.state', $code))->json('state.teams'));
    }

    public function test_a_class_lays_animals_travels_on_them_collects_seals_and_the_teacher_ends_the_game(): void
    {
        $this->horses();
        Carbon::setTestNow('2026-12-03 10:00:00');
        $code = $this->open()['state']['code'];
        $tokens = ['contarini' => $this->join($code, 'contarini'), 'pisani' => $this->join($code, 'pisani')];

        $start = $this->teacher($code, 'start')->assertOk()->json('state');
        $this->assertSame(['lay', 1, Carbon::now()->getTimestamp() + CaravanBoard::PHASE_SECONDS['lay'], Carbon::now()->getTimestamp()], [$start['phase'], $start['round'], $start['ends_at'], $start['now']]);
        $this->assertSame(['camels' => 0, 'horses' => 5, 'donkeys' => 0], $start['teams'][0]['hand']);

        $this->act($code, 'contarini', $tokens['contarini'], 'lay', ['road' => 'tana-saray', 'animal' => 'horses'])->assertOk()
            ->assertJsonPath('state.roads', ['tana-saray' => ['animal' => 'horses', 'flag' => 'contarini']]);
        $this->act($code, 'pisani', $tokens['pisani'], 'lay', ['road' => 'tana-saray', 'animal' => 'camels'])->assertStatus(409)
            ->assertExactJson(['error' => 'road_taken', 'message' => 'Another team already laid an animal on that road.']);
        $this->act($code, 'contarini', $tokens['contarini'], 'lay', ['road' => 'tana-astrakhan', 'animal' => 'camels'])->assertStatus(409)->assertJsonPath('error', 'already_laid');
        $this->act($code, 'pisani', $tokens['pisani'], 'lay', ['road' => 'saray-saraichuk', 'animal' => 'horses'])->assertOk();

        $travel = $this->teacher($code, 'next')->assertOk()->json('state');               // the teacher ends the lay now
        $this->assertSame(['travel', Carbon::now()->getTimestamp() + CaravanBoard::PHASE_SECONDS['travel']], [$travel['phase'], $travel['ends_at']]);

        // Pisani rides on Contarini's horses, then on its own: two seals.
        $this->act($code, 'pisani', $tokens['pisani'], 'move', ['city' => 'saray'])->assertOk()->assertJsonPath('result.seal', 'saray');
        $moved = $this->act($code, 'pisani', $tokens['pisani'], 'move', ['city' => 'saraichuk'])->assertOk()->json('state');
        $this->assertSame(['saraichuk', ['saray', 'saraichuk'], 3], [$moved['teams'][1]['city'], $moved['teams'][1]['seals'], $moved['teams'][1]['hand']['horses']]);
        $this->act($code, 'contarini', $tokens['contarini'], 'move', ['city' => 'astrakhan'])->assertStatus(409)
            ->assertExactJson(['error' => 'no_animal', 'message' => 'No animal on this road.']);
        $this->assertSame([['flag' => 'pisani', 'seals' => 2, 'rank' => 1], ['flag' => 'contarini', 'seals' => 0, 'rank' => 2]], $moved['ranking']);
        $this->assertSame(['seal', 'pisani', 'saraichuk'], [end($moved['events'])['type'], end($moved['events'])['flag'], end($moved['events'])['city']]);

        $end = $this->teacher($code, 'end')->assertOk()->json('state');
        $this->assertSame(['finished', null], [$end['phase'], $end['ends_at']]);
        $this->postJson(route('caravan.join', $code), ['flag' => 'doria'])->assertStatus(410);
        $this->act($code, 'pisani', $tokens['pisani'], 'move', ['city' => 'saray'])->assertStatus(409)
            ->assertExactJson(['error' => 'finished', 'message' => 'This game has ended.']);
    }

    public function test_a_read_past_the_phase_time_ends_the_phase_for_every_reader(): void
    {
        $this->horses();
        Carbon::setTestNow('2026-12-03 10:00:00');
        $code = $this->open()['state']['code'];
        $token = $this->join($code, 'contarini');
        $version = $this->teacher($code, 'start')->json('state.version');

        Carbon::setTestNow(Carbon::now()->addSeconds(CaravanBoard::PHASE_SECONDS['lay'] - 1));
        $this->getJson(route('caravan.state', $code).'?since='.$version)->assertExactJson(['unchanged' => true]);
        Carbon::setTestNow(Carbon::now()->addSeconds(2));
        $read = $this->getJson(route('caravan.state', $code).'?since='.$version)->assertOk()->json('state');   // a tablet asking since its version
        $this->assertSame(['travel', $version + 1, Carbon::now()->getTimestamp() + CaravanBoard::PHASE_SECONDS['travel']], [$read['phase'], $read['version'], $read['ends_at']]);
        $this->getJson(route('caravan.state', $code).'?since='.($version + 1))->assertExactJson(['unchanged' => true]);   // ended once

        // A lay sent a second late is judged in the travel phase.
        $this->act($code, 'contarini', $token, 'lay', ['road' => 'tana-saray', 'animal' => 'horses'])->assertStatus(409)->assertJsonPath('error', 'wrong_phase');

        // Travel over: round 2 with a fresh hand; after round 3 the game is over.
        Carbon::setTestNow(Carbon::now()->addSeconds(CaravanBoard::PHASE_SECONDS['travel'] + 1));
        $round2 = $this->getJson(route('caravan.state', $code))->json('state');
        $this->assertSame(['lay', 2, [], ['camels' => 0, 'horses' => 5, 'donkeys' => 0]], [$round2['phase'], $round2['round'], $round2['roads'], $round2['teams'][0]['hand']]);
        foreach (range(1, 3) as $i) {
            $this->teacher($code, 'next')->assertOk();
        }
        $this->assertSame(['travel', 3], [($s = $this->getJson(route('caravan.state', $code))->json('state'))['phase'], $s['round']]);
        $this->teacher($code, 'next')->assertOk()->assertJsonPath('state.phase', 'finished');
    }

    public function test_a_next_sent_as_the_clock_ended_the_phase_and_three_nexts_at_once_end_one_phase(): void
    {
        $this->horses();
        Carbon::setTestNow('2026-12-03 10:00:00');
        $code = $this->open()['state']['code'];
        $this->join($code, 'contarini');
        $this->teacher($code, 'start');

        // The board still shows round 1's lay when its time runs out: its Next must not also end the travel.
        Carbon::setTestNow(Carbon::now()->addSeconds(CaravanBoard::PHASE_SECONDS['lay']));
        $late = $this->teacher($code, 'next', ['from' => '1:lay'])->assertOk()->json('state');
        $this->assertSame(['travel', 1], [$late['phase'], $late['round']]);

        // Three boards (or three taps) send Next for round 1's travel at once: one phase ends.
        $versions = [];
        foreach (range(1, 3) as $i) {
            $versions[] = $this->teacher($code, 'next', ['from' => '1:travel'])->assertOk()->json('state.version');
        }
        $state = $this->getJson(route('caravan.state', $code))->json('state');
        $this->assertSame(['lay', 2], [$state['phase'], $state['round']]);
        $this->assertSame([$late['version'] + 1, $late['version'] + 1, $late['version'] + 1], $versions);
        $this->teacher($code, 'next', ['from' => null])->assertStatus(422)->assertJsonValidationErrors('from');
    }

    public function test_a_team_that_joins_late_gets_a_hand_and_may_lay(): void
    {
        $this->horses();
        $code = $this->open()['state']['code'];
        $this->join($code, 'contarini');
        $this->teacher($code, 'start');

        $late = $this->join($code, 'pisani');
        $state = $this->getJson(route('caravan.state', $code))->json('state');
        $this->assertSame(['tana', ['camels' => 0, 'horses' => 5, 'donkeys' => 0], false], [$state['teams'][1]['city'], $state['teams'][1]['hand'], $state['teams'][1]['laid']]);
        $this->act($code, 'pisani', $late, 'lay', ['road' => 'tana-astrakhan', 'animal' => 'donkeys'])->assertOk();
    }

    public function test_a_refusal_is_an_answer_not_an_incident_and_writes_nothing_to_the_log(): void
    {
        $code = $this->open()['state']['code'];
        $token = $this->join($code, 'contarini');
        $this->teacher($code, 'start');
        Log::spy();

        $this->act($code, 'contarini', $token, 'move', ['city' => 'saray'])->assertStatus(409)->assertJsonPath('error', 'wrong_phase');

        Log::shouldNotHaveReceived('error');
        Exceptions::fake();
        $this->act($code, 'contarini', $token, 'lay', ['road' => 'nowhere', 'animal' => 'horses'])->assertStatus(409)->assertJsonPath('error', 'no_road');
        Exceptions::assertNotReported(CaravanRefused::class);
    }

    public function test_the_teacher_releases_a_flag_so_the_team_goes_on_from_another_tablet(): void
    {
        $code = $this->open()['state']['code'];
        $old = $this->join($code, 'contarini');
        $this->join($code, 'pisani');
        $this->horses();
        $this->teacher($code, 'start');
        $this->act($code, 'contarini', $old, 'lay', ['road' => 'tana-saray', 'animal' => 'horses'])->assertOk();
        $this->teacher($code, 'next');

        $released = $this->teacher($code, 'release', ['flag' => 'contarini'])->assertOk()->json('state');
        $this->assertSame([1, true, true], [$released['teams'][0]['epoch'], $released['teams'][0]['released'], $released['teams'][0]['laid']]);
        $this->assertSame(['pisani'], $released['flags_taken']);
        $this->act($code, 'contarini', $old, 'move', ['city' => 'saray'])->assertForbidden();   // the lost tablet is out

        $new = $this->join($code, 'contarini');
        $this->assertNotSame($old, $new);
        $state = $this->act($code, 'contarini', $new, 'move', ['city' => 'saray'])->assertOk()->json('state');
        $this->assertSame([false, ['saray'], ['contarini', 'pisani']], [$state['teams'][0]['released'], $state['teams'][0]['seals'], $state['flags_taken']]);
        $this->postJson(route('caravan.join', $code), ['flag' => 'contarini'])->assertStatus(409);
        $this->teacher($code, 'release')->assertStatus(422)->assertJsonValidationErrors('flag');
    }

    public function test_a_team_joins_with_the_name_it_typed_and_a_name_in_use_is_refused(): void
    {
        $code = $this->open()['state']['code'];

        $joined = $this->postJson(route('caravan.join', $code), ['flag' => 'contarini', 'name' => "  The\u{200B} Wolves of the Steppe  "])->assertOk();
        $this->assertSame('The Wolves of th', $joined->json('state.teams.0.name'));   // cleaned, at most 16 characters
        $this->postJson(route('caravan.join', $code), ['flag' => 'pisani', 'name' => 'the wolves of th'])->assertStatus(409)
            ->assertExactJson(['error' => 'name_taken', 'message' => 'Another team already has that name.']);
        $this->postJson(route('caravan.join', $code), ['flag' => 'pisani', 'name' => str_repeat('a', 65)])->assertStatus(422)->assertJsonValidationErrors('name');
        $this->assertSame(['contarini'], $this->getJson(route('caravan.state', $code))->json('state.flags_taken'));   // the flag stayed free

        $this->postJson(route('caravan.join', $code), ['flag' => 'pisani', 'name' => ''])->assertOk()->assertJsonPath('state.teams.1.name', null);
        $token = $joined->json('token');
        $this->postJson(route('caravan.join', $code), ['flag' => 'contarini', 'token' => $token, 'name' => 'Sharks'])->assertOk()
            ->assertJsonPath('state.teams.0.name', 'The Wolves of th');               // let in again with its token: its own name
    }

    public function test_the_teacher_resets_a_rude_name_until_the_end(): void
    {
        $code = $this->open()['state']['code'];
        $this->postJson(route('caravan.join', $code), ['flag' => 'contarini', 'name' => 'Rude'])->assertOk();

        $this->teacher($code, 'reset_name', ['flag' => 'contarini'])->assertOk()->assertJsonPath('state.teams.0.name', null);
        $this->teacher($code, 'reset_name')->assertStatus(422)->assertJsonValidationErrors('flag');
        $this->teacher($code, 'end')->assertOk();
        $this->teacher($code, 'reset_name', ['flag' => 'contarini'])->assertStatus(409)->assertJsonPath('error', 'finished');
        $this->actingAs(User::factory()->create())->patchJson(route('caravan.update', $code), ['action' => 'reset_name', 'flag' => 'contarini'])->assertForbidden();
    }

    public function test_a_game_started_before_names_still_answers_and_plays(): void
    {
        $code = $this->open()['state']['code'];
        $token = $this->join($code, 'contarini');
        $this->teacher($code, 'start');
        $run = CaravanRun::firstOrFail();
        $state = $run->state;
        unset($state['teams'][0]['name']);
        $run->update(['state' => $state]);

        $this->getJson(route('caravan.state', $code))->assertOk()->assertJsonPath('state.teams.0.name', null);
        $this->act($code, 'contarini', $token, 'lay', ['road' => 'tana-saray', 'animal' => 'horses'])->assertOk()->assertJsonPath('state.teams.0.laid', true);
    }

    public function test_a_tablet_without_a_camera_types_the_code_and_a_wrong_code_gets_a_friendly_page(): void
    {
        $this->withoutVite();                                                          // no front-end build in the tests
        $code = $this->open()['state']['code'];
        $this->app['auth']->forgetGuards();

        $this->get(route('caravan.enter'))->assertOk()->assertSee('Type the code from the class screen')->assertDontSee('Check the code on the class screen.');
        $this->get(route('caravan.enter', ['code' => strtolower($code)]))->assertRedirect(route('caravan.device', $code));
        $this->get(route('caravan.enter', ['code' => 'O0']))->assertOk()->assertSee('Check the code on the class screen.');

        $this->get(route('caravan.device', 'ZZZZ'))->assertNotFound()->assertSee('This game has ended, or the code is wrong.')->assertSee(route('caravan.enter'));
        Carbon::setTestNow(Carbon::now()->addHours(25));
        $this->get(route('caravan.device', $code))->assertStatus(410)->assertSee('This game has ended, or the code is wrong.');
    }

    public function test_guessing_codes_on_the_device_page_still_counts_as_misses(): void
    {
        $this->withoutVite();
        foreach (range(1, 20) as $i) {
            $this->get(route('caravan.device', 'ZZZZ'))->assertNotFound();
        }

        $this->get(route('caravan.device', 'ZZZZ'))->assertStatus(429);
        $this->getJson(route('caravan.state', 'ZZZY'))->assertStatus(429);              // one counter for page and API
    }

    public function test_a_class_of_fifteen_tablets_and_the_board_fit_inside_the_game_limits(): void
    {
        $request = Request::create('/caravan/abcd/state');
        $request->setRouteResolver(fn (): Route => (new Route('GET', 'caravan/{code}/state', []))->bind($request));
        $limits = fn (string $name): array => array_map(fn (Limit $l): array => [$l->maxAttempts, $l->key], Arr::wrap(RateLimiter::limiter($name)($request)));

        $this->assertSame([[2400, 'caravan-read-run:ABCD'], [3000, 'caravan-read-ip:127.0.0.1']], $limits('caravan-read'));
        $this->assertSame([[2400, 'caravan-act:ABCD']], $limits('caravan-act'));
    }

    public function test_a_device_reading_with_its_token_marks_its_team_present_without_a_new_version(): void
    {
        $code = $this->open()['state']['code'];
        $token = $this->join($code, 'contarini');
        $joined = $this->getJson(route('caravan.state', $code))->json('state');
        Carbon::setTestNow(Carbon::now()->addSeconds(30));

        $this->getJson(route('caravan.state', $code).'?flag=contarini')->assertOk();   // no token: nobody is marked
        $this->assertSame($joined['teams'][0]['seen_at'], CaravanRun::firstOrFail()->state['teams'][0]['seen_at']);
        $seen = $this->withHeader('X-Caravan-Token', $token)->getJson(route('caravan.state', $code).'?flag=contarini')->json('state');

        $this->assertSame(Carbon::now()->getTimestamp(), $seen['teams'][0]['seen_at']);
        $this->assertSame($joined['version'], $seen['version']);
    }

    public function test_the_device_page_speaks_the_lessons_language(): void
    {
        if (! view()->exists('caravan.device')) {
            $this->markTestSkipped('resources/views/caravan/device.blade.php is written by the device-page builder and does not exist yet.');
        }
        $this->withoutVite();                                                          // no front-end build in the tests
        $code = $this->open()['state']['code'];
        $this->app['auth']->forgetGuards();

        $this->get(route('caravan.device', $code))->assertOk()->assertViewHas('config', fn (array $config): bool => $config['code'] === $code
            && $config['locale'] === 'nl'
            && $config['urls']['act'] === route('caravan.act', $code)
            && count($config['flags']) === 16
            && count($config['board']['cities']) === 10
            && $config['board']['animals'] === ['camels', 'horses', 'donkeys']);
    }
}
