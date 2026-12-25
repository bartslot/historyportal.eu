<?php

declare(strict_types=1);

namespace Tests\Feature\Admin;

use App\Models\User;
use App\Support\Locales;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * The recording booth is a try-out for admins: the page opens for them and for nobody else, and it
 * hands the booth's script (resources/js/booth) what it needs to start.
 */
class RecordingBoothTest extends TestCase
{
    use RefreshDatabase;

    public function test_an_admin_opens_the_booth(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->get(route('admin.booth'))
            ->assertOk()
            ->assertSee('data-narration-booth', false)
            ->assertSee('window.loadNarrationBooth()', false)
            ->assertSee('narrationBooth(', false)
            ->assertSee(__('Recording booth'));
    }

    public function test_every_language_the_site_speaks_can_be_read_in_the_booth(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $page = $this->actingAs($admin)->get(route('admin.booth'))->assertOk();

        foreach (Locales::SUPPORTED as $code => $language) {
            $page->assertSee('<option value="'.$code.'">'.$language['name'].'</option>', false);
        }
    }

    public function test_the_dashboard_links_to_the_booth(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->get(route('admin.dashboard'))
            ->assertOk()
            ->assertSee(route('admin.booth'), false);
    }

    public function test_a_teacher_cannot_open_the_booth(): void
    {
        $this->actingAs(User::factory()->teacher()->create())
            ->get(route('admin.booth'))
            ->assertForbidden();
    }

    public function test_a_guest_is_sent_to_sign_in(): void
    {
        $this->get(route('admin.booth'))->assertRedirect(route('login'));
    }
}
