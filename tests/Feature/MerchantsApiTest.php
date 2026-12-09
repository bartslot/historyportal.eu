<?php

declare(strict_types=1);

namespace Tests\Feature;

use Illuminate\Support\Facades\File;
use Tests\TestCase;

class MerchantsApiTest extends TestCase
{
    private string $data;

    protected function setUp(): void
    {
        parent::setUp();
        $this->data = sys_get_temp_dir().'/merchants-test-'.bin2hex(random_bytes(4));
        config([
            'services.merchants.python' => 'python3',
            'services.merchants.engine' => base_path('tests/Fixtures/merchants/fake_engine.py'),
            'services.merchants.data' => $this->data,
        ]);
    }

    protected function tearDown(): void
    {
        File::deleteDirectory($this->data);
        parent::tearDown();
    }

    private function seat(array $page, int $ver = 3): string
    {
        $token = 'abcdefghijklmnop1234';
        File::ensureDirectoryExists($this->data.'/K7QP');
        file_put_contents($this->data.'/K7QP/ver', (string) $ver);
        file_put_contents($this->data."/K7QP/$token.json", json_encode($page));

        return $token;
    }

    public function test_a_move_goes_to_the_engine_and_its_answer_comes_back(): void
    {
        $this->postJson('/api/merchants/join', ['code' => 'K7QP', 'name' => 'Anna'])
            ->assertOk()
            ->assertJson(['op' => 'join', 'got' => ['code' => 'K7QP', 'name' => 'Anna'], 'data' => $this->data]);
        $this->assertDirectoryExists($this->data);
    }

    public function test_the_engines_status_is_passed_on(): void
    {
        $this->postJson('/api/merchants/act', ['bad' => true])->assertStatus(400)->assertJson(['op' => 'act']);
    }

    public function test_tick_is_a_move(): void
    {
        $this->postJson('/api/merchants/tick', ['code' => 'K7QP'])->assertOk()->assertJson(['op' => 'tick']);
    }

    public function test_picking_a_merchant_is_a_move(): void
    {
        $this->postJson('/api/merchants/ava', ['code' => 'K7QP', 'ava' => 3])
            ->assertOk()->assertJson(['op' => 'ava', 'got' => ['ava' => 3]]);
    }

    public function test_removing_a_player_and_playing_again_are_moves(): void
    {
        $this->postJson('/api/merchants/kick', ['code' => 'K7QP', 'seat' => 2])
            ->assertOk()->assertJson(['op' => 'kick', 'got' => ['seat' => 2]]);
        $this->postJson('/api/merchants/again', ['code' => 'K7QP'])->assertOk()->assertJson(['op' => 'again']);
    }

    public function test_an_unknown_move_is_404(): void
    {
        $this->postJson('/api/merchants/hack', [])->assertNotFound();
    }

    public function test_a_body_that_is_not_an_object_is_422(): void
    {
        $this->call('POST', '/api/merchants/act', [], [], [], ['CONTENT_TYPE' => 'application/json'], '[1, 2]')
            ->assertStatus(422);
    }

    public function test_a_large_body_is_413(): void
    {
        $this->postJson('/api/merchants/act', ['name' => str_repeat('x', 9000)])->assertStatus(413);
    }

    public function test_engine_garbage_is_500(): void
    {
        $this->postJson('/api/merchants/act', ['garbage' => true])
            ->assertStatus(500)
            ->assertJson(['error' => 'The game server had a problem. Try again.']);
    }

    public function test_state_of_a_missing_seat_is_404(): void
    {
        $this->getJson('/api/merchants/state?code=K7QP&token=abcdefghijklmnop9999')->assertNotFound();
    }

    public function test_state_says_same_when_the_version_has_not_moved(): void
    {
        $token = $this->seat(['v' => 3, 'steps' => []]);
        $this->getJson("/api/merchants/state?code=k7qp&token=$token&v=3")
            ->assertOk()
            ->assertJson(['same' => true, 'v' => 3])
            ->assertJsonStructure(['now'])
            ->assertHeader('Cache-Control', 'no-store, private');
    }

    public function test_state_sends_only_the_steps_after_the_last_one_seen(): void
    {
        $token = $this->seat(['v' => 3, 'phase' => 'act', 'steps' => [['id' => 4], ['id' => 5], ['id' => 6]]]);
        $res = $this->getJson("/api/merchants/state?code=K7QP&token=$token&v=2&after=4")->assertOk();
        $this->assertSame([['id' => 5], ['id' => 6]], $res->json('steps'));
        $this->assertSame('act', $res->json('phase'));
        $this->assertIsFloat($res->json('now'));
    }

    public function test_state_rejects_a_bad_code_or_token(): void
    {
        $this->getJson('/api/merchants/state?code=K7Q/&token=abcdefghijklmnop1234')->assertStatus(422);
        $this->getJson('/api/merchants/state?code=K7QP&token=../../etc/passwd')->assertStatus(422);
    }

    public function test_games_lists_open_lobbies_newest_first_and_skips_stale_ones(): void
    {
        @mkdir($this->data.'/open', 0775, true);
        $card = fn (string $code, string $host, int $age) => tap($this->data."/open/$code.json", function ($f) use ($code, $host, $age) {
            file_put_contents($f, json_encode(['code' => $code, 'host' => $host, 'players' => 2, 'max' => 5]));
            touch($f, time() - $age);
        });
        $card('AAAA', 'Juf Anna', 60);
        $card('BBBB', 'Meester Bas', 10);
        $card('CCCC', 'Old', 3 * 3600);
        file_put_contents($this->data.'/open/DDDD.json', 'not json');

        $this->getJson('/api/merchants/games')
            ->assertOk()
            ->assertHeader('Cache-Control', 'no-store, private')
            ->assertExactJsonStructure(['games', 'now'])
            ->assertJsonPath('games', [
                ['code' => 'BBBB', 'host' => 'Meester Bas', 'players' => 2, 'max' => 5],
                ['code' => 'AAAA', 'host' => 'Juf Anna', 'players' => 2, 'max' => 5],
            ]);
    }

    public function test_games_is_empty_without_any_lobby(): void
    {
        $this->getJson('/api/merchants/games')->assertOk()->assertJson(['games' => []]);
    }

    /** The page posts from historyportal.eu itself, so the stateful API would demand CSRF (tests skip that check). */
    public function test_moves_need_no_csrf_token(): void
    {
        $paths = app(\Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class)->getExcludedPaths();

        $this->assertContains('api/merchants/*', $paths);
    }
}
