<?php

declare(strict_types=1);

namespace Tests\Feature\Caravan;

use App\Enums\LessonStatus;
use App\Models\CaravanRun;
use App\Models\Lesson;
use App\Models\Scene;
use App\Models\User;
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

    private function teacher(string $code, string $action, array $more = []): TestResponse
    {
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

    public function test_the_teacher_opens_a_game_in_the_lobby_with_the_board_and_the_device_link(): void
    {
        $game = $this->open();

        $this->assertMatchesRegularExpression('/^[A-HJ-NP-Z2-9]{4}$/', $game['state']['code']);
        $this->assertSame(['lobby', 0, []], [$game['state']['phase'], $game['state']['version'], $game['state']['teams']]);
        $this->assertArrayNotHasKey('turn', $game['state']);                           // own pace: no turns
        $this->assertCount(21, $game['board']['stops']);
        $this->assertSame(['interpreter' => 4, 'spare_axle' => 2], $game['board']['inn']);
        $this->assertCount(12, $game['board']['orders']);
        $this->assertSame(['id' => 'tana_linen', 'from' => 0, 'to' => 12, 'item' => 'linen', 'qty' => 3, 'reward' => 30, 'deposit' => 5], $game['board']['orders'][0]);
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

    public function test_only_who_manages_the_lesson_runs_its_game_and_only_from_a_caravan_scene(): void
    {
        $code = $this->open()['state']['code'];
        $other = User::factory()->create();

        $this->actingAs($other)->postJson(route('caravan.store', $this->lesson->lesson_code), ['scene_id' => $this->scene->id])->assertForbidden();
        $this->actingAs($other)->patchJson(route('caravan.update', $code), ['action' => 'start'])->assertForbidden();
        $this->actingAs($other)->deleteJson(route('caravan.destroy', $code))->assertForbidden();

        $story = Scene::create(['lesson_id' => $this->lesson->id, 'order' => 2, 'kind' => 'narration', 'status' => 'ready']);
        $this->actingAs($this->teacher)->postJson(route('caravan.store', $this->lesson->lesson_code), ['scene_id' => $story->id])->assertStatus(422);
        $this->teacher($code, 'raid')->assertStatus(422)->assertJsonValidationErrors('land');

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

        $this->act($code, 'contarini', null, 'buy', ['item' => 'provisions'])->assertForbidden();
        $this->act($code, 'contarini', $pisani, 'buy', ['item' => 'provisions'])->assertForbidden();
        $this->act($code, 'doria', app(CaravanGame::class)->token(CaravanRun::firstOrFail(), 'doria'), 'buy', ['item' => 'provisions'])
            ->assertForbidden()->assertJsonPath('error', 'not_joined');                // signed, but never joined
    }

    public function test_the_rules_refuse_with_a_readable_message_and_change_nothing(): void
    {
        $code = $this->open()['state']['code'];
        $token = $this->join($code, 'contarini');

        $this->act($code, 'contarini', $token, 'buy', ['item' => 'provisions'])->assertStatus(422)
            ->assertExactJson(['error' => 'not_playing', 'message' => 'The game has not started yet.']);
        $this->teacher($code, 'start')->assertOk()->assertJsonPath('state.phase', 'playing');
        $version = $this->getJson(route('caravan.state', $code))->json('state.version');

        $this->act($code, 'contarini', $token, 'leave')->assertStatus(422)
            ->assertExactJson(['error' => 'no_transport', 'message' => 'Buy animals at the stable first.']);
        $this->act($code, 'contarini', $token, 'buy')->assertStatus(422)->assertJsonValidationErrors('item');
        $this->act($code, 'contarini', $token, 'fly')->assertStatus(422)->assertJsonValidationErrors('action');
        $this->assertSame($version, $this->getJson(route('caravan.state', $code))->json('state.version'));
    }

    public function test_a_poll_at_the_current_version_is_answered_unchanged(): void
    {
        $this->app->bind(CaravanRules::class, fn (): CaravanRules => new CaravanRules(fn (int $sides): int => 1));   // Tana's news: a drought, not a horse fair
        $code = $this->open()['state']['code'];
        $token = $this->join($code, 'contarini');
        $this->teacher($code, 'start');
        $version = $this->getJson(route('caravan.state', $code))->json('state.version');

        $this->getJson(route('caravan.state', $code).'?since='.$version)->assertExactJson(['unchanged' => true]);
        $acted = $this->act($code, 'contarini', $token, 'buy_transport', ['kind' => 'horses'])->assertOk();
        $this->assertSame([$version + 1, 54, 4], [$acted->json('state.version'), $acted->json('state.teams.0.silver'), $acted->json('state.teams.0.capacity')]);
        $this->getJson(route('caravan.state', $code).'?since='.$version)->assertJsonPath('state.version', $version + 1);

        $this->act($code, 'contarini', $token, 'buy_transport', ['kind' => 'horses'])->assertOk();   // a double tap
        $this->getJson(route('caravan.state', $code).'?since='.($version + 1))->assertExactJson(['unchanged' => true]);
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

    public function test_a_class_shops_travels_at_its_own_pace_and_the_teacher_runs_a_raid_and_the_end(): void
    {
        // Every die shows 1: Tana's news is a drought; the steppe deals a Broken axle, which Contarini's spare axle cancels.
        $this->app->bind(CaravanRules::class, fn (): CaravanRules => new CaravanRules(fn (int $sides): int => 1));
        $code = $this->open()['state']['code'];
        $tokens = ['contarini' => $this->join($code, 'contarini'), 'pisani' => $this->join($code, 'pisani')];
        $this->teacher($code, 'start')->assertOk()->assertJsonPath('state.teams.0.news', ['id' => 'drought', 'city' => 0]);

        foreach ($tokens as $flag => $token) {
            $this->act($code, $flag, $token, 'buy_transport', ['kind' => 'horses'])->assertOk();
            foreach (range(1, 6) as $i) {
                $this->act($code, $flag, $token, 'buy', ['item' => 'provisions'])->assertOk();
            }
            $this->act($code, $flag, $token, 'buy', ['item' => 'cloth'])->assertOk();
            $this->act($code, $flag, $token, 'hire', ['item' => 'spare_axle'])->assertOk();
            $this->act($code, $flag, $token, 'set_dials', ['pace' => 'normal', 'rations' => 'full'])->assertOk();
            $this->act($code, $flag, $token, 'leave')->assertOk()->assertJsonPath('state.teams.'.($flag === 'pisani' ? 1 : 0).'.status', 'road');
        }

        $this->act($code, 'contarini', $tokens['contarini'], 'travel', ['from' => 0])->assertOk()
            ->assertJsonPath('result.moved_to', 1)->assertJsonPath('result.paid', 2)->assertJsonPath('result.card_result.cancelled_by', 'spare_axle');

        $raid = $this->teacher($code, 'raid', ['land' => 'steppe'])->assertOk()->json('state');
        $this->assertSame(['raid', true], [end($raid['events'])['type'], is_int(end($raid['events'])['id'])]);
        $this->assertSame([['contarini', 'robbed'], ['pisani', 'safe']], array_map(fn (array $r): array => [$r['flag'], $r['outcome']], end($raid['events'])['results']));
        // Half of 40 silver; one bolt of cloth halves to none.
        $this->assertSame(['silver' => 20, 'goods' => ['linen' => 0, 'cloth' => 0, 'furs' => 0]], end($raid['events'])['results'][0]['lost']);

        // Nobody waits: Contarini goes on while Pisani still stands at Tana's gate.
        $this->act($code, 'contarini', $tokens['contarini'], 'travel', ['from' => 1])->assertOk()->assertJsonPath('result.moved_to', 2);
        $this->assertSame([2, 0], array_column(CaravanRun::firstOrFail()->state['teams'], 'stop'));

        $end = $this->teacher($code, 'end')->assertOk()->json('state');
        $this->assertSame('finished', $end['phase']);
        $this->assertCount(2, $end['ranking']);
        $this->postJson(route('caravan.join', $code), ['flag' => 'doria'])->assertStatus(410);
        $this->act($code, 'pisani', $tokens['pisani'], 'travel')->assertStatus(422)
            ->assertExactJson(['error' => 'finished', 'message' => 'This game has ended.']);
    }

    public function test_a_double_tap_on_travel_sends_the_stop_and_moves_once_and_there_is_no_next_turn(): void
    {
        $this->app->bind(CaravanRules::class, fn (): CaravanRules => new CaravanRules(fn (int $sides): int => 1));
        $code = $this->open()['state']['code'];
        $token = $this->join($code, 'contarini');
        $this->teacher($code, 'start');
        $this->act($code, 'contarini', $token, 'buy_transport', ['kind' => 'horses'])->assertOk();
        foreach (range(1, 3) as $i) {
            $this->act($code, 'contarini', $token, 'buy', ['item' => 'provisions'])->assertOk();
        }
        $this->act($code, 'contarini', $token, 'leave')->assertOk();

        $this->act($code, 'contarini', $token, 'travel', ['from' => 0])->assertOk()->assertJsonPath('state.teams.0.stop', 1);
        $version = CaravanRun::firstOrFail()->version;
        $this->act($code, 'contarini', $token, 'travel', ['from' => 0])->assertStatus(422)
            ->assertExactJson(['error' => 'stale_move', 'message' => 'That move already happened.']);
        $this->act($code, 'contarini', $token, 'travel', ['from' => 'two'])->assertStatus(422)->assertJsonValidationErrors('from');
        $this->teacher($code, 'next_turn')->assertStatus(422)->assertJsonValidationErrors('action');
        $this->assertSame([1, $version], [CaravanRun::firstOrFail()->state['teams'][0]['stop'], CaravanRun::firstOrFail()->version]);
    }

    public function test_the_state_gives_each_team_its_news_the_leg_ahead_and_prices_that_follow_the_class(): void
    {
        $this->app->bind(CaravanRules::class, fn (): CaravanRules => new CaravanRules(fn (int $sides): int => 1));
        $code = $this->open()['state']['code'];
        $contarini = $this->join($code, 'contarini');
        $this->join($code, 'pisani');
        $team = $this->teacher($code, 'start')->assertOk()->json('state.teams.1');

        $this->assertSame(['id' => 'drought', 'city' => 0], $team['news']);
        $this->assertSame(['to' => 4, 'stops' => [1, 2, 3, 4], 'toll' => 0, 'need' => ['oxcart' => 16, 'horses' => 8, 'camels' => 12, 'donkeys' => 12]], $team['leg']);
        $this->assertSame([['buy' => 3, 'sell' => 2], ['buy' => 6, 'sell' => 3], ['buy' => null, 'sell' => null]], [$team['prices']['here']['linen'], $team['prices']['here']['horses'], $team['prices']['here']['camels']]);
        $this->assertSame(['city' => 4, 'sell' => ['linen' => 4, 'cloth' => 3, 'furs' => 6]], $team['prices']['next']);
        $this->assertSame(['here', 'next'], array_keys($team['prices']));                // round 5: no `best`
        $this->assertSame([null, []], [$team['bonus'], $team['orders']]);

        $this->act($code, 'contarini', $contarini, 'buy_transport', ['kind' => 'horses'])->assertOk();
        foreach (range(1, 3) as $i) {
            $this->act($code, 'contarini', $contarini, 'buy', ['item' => 'linen'])->assertOk();
        }
        $this->getJson(route('caravan.state', $code))->assertJsonPath('state.teams.1.prices.here.linen', ['buy' => 4, 'sell' => 2]);   // another tablet sees the price move

        $fast = $this->act($code, 'contarini', $contarini, 'set_dials', ['pace' => 'fast', 'rations' => 'full'])->assertOk();
        $this->assertSame(12, $fast->json('state.teams.0.leg.need.oxcart'));          // the gate follows the dials
        $this->assertSame(['0 buy_transport horses', '0 buy linen'], array_slice($fast->json('state.teams.0.log'), 0, 2));   // the stop, not a turn
    }

    public function test_a_refusal_is_an_answer_not_an_incident_and_writes_nothing_to_the_log(): void
    {
        $code = $this->open()['state']['code'];
        $token = $this->join($code, 'contarini');
        $this->teacher($code, 'start');
        Log::spy();

        $this->act($code, 'contarini', $token, 'buy', ['item' => 'cloth'])->assertStatus(422)->assertJsonPath('error', 'no_transport');

        Log::shouldNotHaveReceived('error');
        Exceptions::fake();
        $this->act($code, 'contarini', $token, 'leave')->assertStatus(422)->assertJsonPath('error', 'no_transport');
        Exceptions::assertNotReported(CaravanRefused::class);
    }

    public function test_a_team_takes_an_order_at_tana_and_drops_it(): void
    {
        $code = $this->open()['state']['code'];
        $token = $this->join($code, 'contarini');
        $this->teacher($code, 'start');

        $taken = $this->act($code, 'contarini', $token, 'take_order', ['order' => 'tana_linen'])->assertOk()->json('state');
        $this->assertSame([55, ['tana_linen']], [$taken['teams'][0]['silver'], array_column($taken['teams'][0]['orders'], 'id')]);
        $this->act($code, 'contarini', $token, 'take_order', ['order' => 'tana_linen'])->assertOk()->assertJsonPath('state.version', $taken['version']);   // a double tap
        $this->act($code, 'contarini', $token, 'take_order', ['order' => 'astrakhan_cloth'])->assertStatus(422)
            ->assertExactJson(['error' => 'not_here', 'message' => 'That is not sold here.']);
        $this->act($code, 'contarini', $token, 'take_order')->assertStatus(422)->assertJsonValidationErrors('order');
        $this->act($code, 'contarini', $token, 'deliver', ['order' => 'medici_gold'])->assertStatus(422)->assertJsonValidationErrors('order');

        $this->act($code, 'contarini', $token, 'drop_order', ['order' => 'tana_linen'])->assertOk()
            ->assertJsonPath('state.teams.0.orders', [])->assertJsonPath('state.teams.0.silver', 55);   // the deposit is lost
    }

    public function test_the_teacher_releases_a_flag_so_the_team_goes_on_from_another_tablet(): void
    {
        $code = $this->open()['state']['code'];
        $old = $this->join($code, 'contarini');
        $this->join($code, 'pisani');
        $this->teacher($code, 'start');
        $this->act($code, 'contarini', $old, 'buy_transport', ['kind' => 'horses'])->assertOk();

        $released = $this->teacher($code, 'release', ['flag' => 'contarini'])->assertOk()->json('state');
        $this->assertSame([1, true, 'horses'], [$released['teams'][0]['epoch'], $released['teams'][0]['released'], $released['teams'][0]['transport']]);
        $this->assertSame(['pisani'], $released['flags_taken']);
        $this->act($code, 'contarini', $old, 'buy', ['item' => 'provisions'])->assertForbidden();   // the lost tablet is out

        $new = $this->join($code, 'contarini');
        $this->assertNotSame($old, $new);
        $state = $this->act($code, 'contarini', $new, 'buy', ['item' => 'provisions'])->assertOk()->json('state');
        $this->assertSame([false, 'horses', ['contarini', 'pisani']], [$state['teams'][0]['released'], $state['teams'][0]['transport'], $state['flags_taken']]);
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

    public function test_a_tablet_says_which_city_place_it_shows_and_the_board_sees_it(): void
    {
        $code = $this->open()['state']['code'];
        $token = $this->join($code, 'contarini');
        $this->act($code, 'contarini', $token, 'look', ['screen' => 'market'])->assertOk()->assertJsonPath('state.teams.0.screen', null);   // the lobby: cosmetic, nothing
        $this->teacher($code, 'start');
        $version = $this->getJson(route('caravan.state', $code))->json('state.version');

        $this->act($code, 'contarini', $token, 'look', ['screen' => 'market'])->assertOk()
            ->assertJsonPath('state.teams.0.screen', 'market')->assertJsonPath('state.version', $version + 1);
        $this->act($code, 'contarini', $token, 'look', ['screen' => 'market'])->assertOk()->assertJsonPath('state.version', $version + 1);
        $this->act($code, 'contarini', $token, 'look', ['screen' => 'palace'])->assertStatus(422)->assertJsonValidationErrors('screen');
        $this->act($code, 'contarini', $token, 'look')->assertStatus(422)->assertJsonValidationErrors('screen');
        $this->act($code, 'contarini', null, 'look', ['screen' => 'gate'])->assertForbidden();
    }

    public function test_the_state_says_what_each_team_just_did(): void
    {
        $code = $this->open()['state']['code'];
        $token = $this->join($code, 'contarini');
        $this->teacher($code, 'start');
        Carbon::setTestNow(Carbon::createFromTimestamp(1_733_200_000));

        $this->act($code, 'contarini', $token, 'buy', ['item' => 'provisions'])->assertOk();
        $this->act($code, 'contarini', $token, 'buy', ['item' => 'provisions'])->assertOk()
            ->assertJsonPath('state.teams.0.last', ['action' => 'buy', 'item' => 'provisions', 'count' => 2, 'at' => 1_733_200_000, 'stop' => 0]);
    }

    public function test_the_teacher_resets_a_rude_name_until_the_end(): void
    {
        $code = $this->open()['state']['code'];
        $this->postJson(route('caravan.join', $code), ['flag' => 'contarini', 'name' => 'Rude'])->assertOk();

        $this->teacher($code, 'reset_name', ['flag' => 'contarini'])->assertOk()->assertJsonPath('state.teams.0.name', null);
        $this->teacher($code, 'reset_name')->assertStatus(422)->assertJsonValidationErrors('flag');
        $this->teacher($code, 'end')->assertOk();
        $this->teacher($code, 'reset_name', ['flag' => 'contarini'])->assertStatus(422)->assertJsonPath('error', 'finished');
        $this->actingAs(User::factory()->create())->patchJson(route('caravan.update', $code), ['action' => 'reset_name', 'flag' => 'contarini'])->assertForbidden();
    }

    public function test_a_game_started_before_names_and_screens_still_answers_and_plays(): void
    {
        $code = $this->open()['state']['code'];
        $token = $this->join($code, 'contarini');
        $this->teacher($code, 'start');
        $run = CaravanRun::firstOrFail();
        $state = $run->state;
        unset($state['teams'][0]['name'], $state['teams'][0]['screen'], $state['teams'][0]['last']);
        $run->update(['state' => $state]);

        $team = $this->getJson(route('caravan.state', $code))->assertOk()->json('state.teams.0');
        $this->assertSame([null, null, null], [$team['name'], $team['screen'], $team['last']]);
        $this->act($code, 'contarini', $token, 'look', ['screen' => 'stable'])->assertOk()->assertJsonPath('state.teams.0.screen', 'stable');
        $this->act($code, 'contarini', $token, 'buy', ['item' => 'provisions'])->assertOk()->assertJsonPath('state.teams.0.last.action', 'buy');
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
            && count($config['board']['stops']) === 21);
    }
}
