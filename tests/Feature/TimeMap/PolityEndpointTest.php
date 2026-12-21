<?php

declare(strict_types=1);

namespace Tests\Feature\TimeMap;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Tests\Feature\Concerns\SeedsCorpusFixtures;
use Tests\TestCase;

class PolityEndpointTest extends TestCase
{
    use RefreshDatabase;
    use SeedsCorpusFixtures;

    protected function setUp(): void
    {
        parent::setUp();
        $this->setUpCorpusFixtures();
    }

    public function test_returns_enriched_polity_payload(): void
    {
        $this->seedPolity(['polity_id' => '-12345', 'osm_id' => '-12345', 'label' => 'Kingdom of Belgium',
            'summary' => 'Belgium is a country in Western Europe.', 'flag_path' => '/flags/-12345.png',
            'wikipedia_url' => 'https://en.wikipedia.org/wiki/Belgium', 'inception' => 1831, 'dissolution' => null,
            'predecessor' => 'United Kingdom of the Netherlands', 'successor' => null]);

        $teacher = User::factory()->create(['role' => 'teacher']);

        $this->actingAs($teacher)
            ->getJson('/teacher/timemap/polity/-12345')
            ->assertOk()
            ->assertJsonPath('label', 'Kingdom of Belgium')
            ->assertJsonPath('summary', 'Belgium is a country in Western Europe.')
            ->assertJsonPath('flag_path', '/flags/-12345.png')
            ->assertJsonPath('inception', 1831);
    }

    public function test_unknown_polity_without_name_returns_minimal_payload(): void
    {
        $teacher = User::factory()->create(['role' => 'teacher']);

        $this->actingAs($teacher)
            ->getJson('/teacher/timemap/polity/-999')
            ->assertOk()
            ->assertJsonPath('summary', null);
    }

    public function test_unknown_osm_id_lazy_enriches_and_caches(): void
    {
        Http::fake([
            'www.wikidata.org/w/api.php*' => Http::response(['search' => [['id' => 'Q142', 'label' => 'France']]]),
            'www.wikidata.org/wiki/Special:EntityData/Q142.json' => Http::response(['entities' => ['Q142' => ['claims' => [], 'labels' => ['en' => ['value' => 'France']], 'sitelinks' => ['enwiki' => ['title' => 'France']]]]]),
            'en.wikipedia.org/*' => Http::response(['extract' => 'France is in Western Europe.', 'content_urls' => ['desktop' => ['page' => 'https://en.wikipedia.org/wiki/France']]]),
        ]);

        $teacher = User::factory()->create(['role' => 'teacher']);

        $this->actingAs($teacher)
            ->getJson('/teacher/timemap/polity/-71?name='.urlencode('France'))
            ->assertOk()
            ->assertJsonPath('summary', 'France is in Western Europe.');

        $this->assertNotNull(DB::connection('pgsql_corpus')->table('public.polities')->where('osm_id', '-71')->first());
    }

    public function test_lazy_enrichment_applies_qid_overrides(): void
    {
        // Cliopatria keys its Kingdom-of-France lineage to Q207162 (the Bourbon Restoration
        // period item) — lazy enrichment must resolve the override target instead, while the
        // row stays keyed (and dated) by the tile QID.
        Http::preventStrayRequests();
        Http::fake([
            'www.wikidata.org/wiki/Special:EntityData/Q70972.json' => Http::response(['entities' => ['Q70972' => ['claims' => [], 'labels' => ['en' => ['value' => 'Kingdom of France']], 'sitelinks' => ['enwiki' => ['title' => 'Kingdom of France']]]]]),
            'en.wikipedia.org/*' => Http::response(['extract' => 'The Kingdom of France was a medieval and early modern monarchy.', 'content_urls' => ['desktop' => ['page' => 'https://en.wikipedia.org/wiki/Kingdom_of_France']]]),
            'www.wikidata.org/w/api.php*' => Http::response(['entities' => []]),
        ]);

        $teacher = User::factory()->create(['role' => 'teacher']);

        $this->actingAs($teacher)
            ->getJson('/teacher/timemap/polity/Q207162?name='.urlencode('Kingdom of France').'&qid=Q207162')
            ->assertOk()
            ->assertJsonPath('label', 'Kingdom of France')
            ->assertJsonPath('summary', 'The Kingdom of France was a medieval and early modern monarchy.')
            ->assertJsonPath('inception', 990); // Cliopatria span for the tile QID, not Wikidata's 1815

        $row = DB::connection('pgsql_corpus')->table('public.polities')->where('osm_id', 'Q207162')->first();
        $this->assertSame('Q70972', $row->wikidata_id);
    }

    public function test_supplemental_marker_lazy_enriches_by_qid(): void
    {
        // A marker passes an explicit QID; enrichment must go through resolveByQid (no name search).
        Http::fake([
            'www.wikidata.org/wiki/Special:EntityData/Q38060.json' => Http::response(['entities' => ['Q38060' => ['claims' => [], 'labels' => ['en' => ['value' => 'Gaul']], 'sitelinks' => ['enwiki' => ['title' => 'Gaul']]]]]),
            'en.wikipedia.org/*' => Http::response(['extract' => 'Gaul was a region of Western Europe.', 'content_urls' => ['desktop' => ['page' => 'https://en.wikipedia.org/wiki/Gaul']]]),
            'www.wikidata.org/w/api.php*' => Http::response(['entities' => []]),
        ]);

        $teacher = User::factory()->create(['role' => 'teacher']);

        $this->actingAs($teacher)
            ->getJson('/teacher/timemap/polity/gaul?name=Gaul&qid=Q38060')
            ->assertOk()
            ->assertJsonPath('label', 'Gaul')
            ->assertJsonPath('summary', 'Gaul was a region of Western Europe.');

        $this->assertNotNull(DB::connection('pgsql_corpus')->table('public.polities')->where('osm_id', 'gaul')->first());
    }

    /**
     * The People tab orders by the explorer's year in the browser (people-by-year.js), so the
     * endpoint has to send every ruler with numeric years. It used to send the twelve most famous
     * people, and at 1813 the Netherlands opened on today's prime minister (bart, Dec 19).
     */
    public function test_sends_every_ruler_with_numeric_years_and_the_eighty_most_famous_others(): void
    {
        $this->seedPolity(['polity_id' => '-55', 'osm_id' => '-55', 'label' => 'Netherlands',
            'wikidata_id' => 'Q55', 'inception' => 1815, 'dissolution' => null]);
        $corpus = DB::connection('pgsql_corpus');
        for ($i = 0; $i < 20; $i++) {
            $corpus->table('public.figures')->insert(['qid' => "QR{$i}", 'parent_qid' => 'Q55', 'name' => "Ruler {$i}",
                'figure_kind' => 'ruler', 'era_start' => 1813 + $i * 10, 'era_end' => 1820 + $i * 10, 'sitelinks' => 100 - $i]);
        }
        for ($i = 0; $i < 90; $i++) {
            $corpus->table('public.figures')->insert(['qid' => "QP{$i}", 'parent_qid' => 'Q55', 'name' => "Person {$i}",
                'figure_kind' => 'person', 'era_start' => 1800, 'era_end' => null, 'sitelinks' => 500 - $i]);
        }

        $corpus->table('public.figures')->insert(['qid' => 'Q1405', 'parent_qid' => 'Q55', 'name' => 'Augustus',
            'figure_kind' => 'ruler', 'era_start' => -27, 'era_end' => 14, 'sitelinks' => 1]);
        // An honorary office made Bismarck a Dutch ruler; the build hides such rows.
        $corpus->table('public.figures')->insert(['qid' => 'Q8442', 'parent_qid' => 'Q55', 'name' => 'Otto von Bismarck',
            'figure_kind' => 'ruler', 'era_start' => 1815, 'era_end' => 1898, 'sitelinks' => 999, 'is_publishable' => false]);

        $teacher = User::factory()->create(['role' => 'teacher']);
        $figures = $this->actingAs($teacher)
            ->getJson('/teacher/timemap/polity/-55')
            ->assertOk()
            ->json('figures');

        $this->assertCount(21, array_filter($figures, fn ($f) => $f['kind'] === 'ruler'));
        $this->assertSame('27 BCE–14', collect($figures)->firstWhere('qid', 'Q1405')['era']);
        $this->assertCount(80, array_filter($figures, fn ($f) => $f['kind'] === 'person'));
        $first = collect($figures)->firstWhere('qid', 'QR0');
        $this->assertSame(1813, $first['from']);
        $this->assertSame(1820, $first['to']);
        $this->assertSame('1813–1820', $first['era']);
        $this->assertNull(collect($figures)->firstWhere('qid', 'QP0')['to']);
        $this->assertNull(collect($figures)->firstWhere('qid', 'Q8442'));
    }

    /** bart, Dec 21: their role, information from Wikipedia, a link to the article. */
    public function test_people_carry_their_role_wikipedia_text_and_link(): void
    {
        $this->seedPolity(['polity_id' => '-55', 'osm_id' => '-55', 'label' => 'Netherlands', 'wikidata_id' => 'Q55']);
        DB::connection('pgsql_corpus')->table('public.figures')->insert(['qid' => 'Q182509', 'parent_qid' => 'Q55',
            'name' => 'Johan Rudolph Thorbecke', 'figure_kind' => 'ruler', 'role' => 'Prime Minister of the Netherlands',
            'summary' => 'Thorbecke was a Dutch liberal statesman.', 'text_lang' => 'en',
            'wikipedia_url' => 'https://en.wikipedia.org/wiki/Johan_Rudolph_Thorbecke']);

        $this->actingAs(User::factory()->create(['role' => 'teacher']))
            ->getJson('/teacher/timemap/polity/-55')
            ->assertOk()
            ->assertJsonPath('figures.0.role', 'Prime Minister of the Netherlands')
            ->assertJsonPath('figures.0.lines', 'Thorbecke was a Dutch liberal statesman.')
            ->assertJsonPath('figures.0.wikipedia_url', 'https://en.wikipedia.org/wiki/Johan_Rudolph_Thorbecke');
    }

    /** The code can reach a site before timemap:fill-figure-cards has added the role column there. */
    public function test_a_corpus_without_the_role_column_still_answers(): void
    {
        $this->seedPolity(['polity_id' => '-55', 'osm_id' => '-55', 'label' => 'Netherlands', 'wikidata_id' => 'Q55']);
        $corpus = DB::connection('pgsql_corpus');
        $corpus->statement('ALTER TABLE public.figures DROP COLUMN role, DROP COLUMN text_lang');
        $corpus->table('public.figures')->insert(['qid' => 'Q1', 'parent_qid' => 'Q55', 'name' => 'Ann', 'figure_kind' => 'ruler']);

        $this->actingAs(User::factory()->create(['role' => 'teacher']))
            ->getJson('/teacher/timemap/polity/-55')
            ->assertOk()
            ->assertJsonPath('figures.0.role', null);
    }
}
