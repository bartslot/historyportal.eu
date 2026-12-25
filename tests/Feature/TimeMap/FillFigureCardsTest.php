<?php

declare(strict_types=1);

namespace Tests\Feature\TimeMap;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Tests\Feature\Concerns\SeedsCorpusFixtures;
use Tests\TestCase;

class FillFigureCardsTest extends TestCase
{
    use SeedsCorpusFixtures;

    protected function setUp(): void
    {
        parent::setUp();
        $this->setUpCorpusFixtures();
    }

    public function test_fills_only_what_is_empty_and_uses_the_corrected_polity(): void
    {
        // The tile says Q207162; its corrected Wikidata item is Q70972.
        $this->seedPolity(['polity_id' => 'Q207162', 'osm_id' => 'Q207162', 'label' => 'Kingdom of France', 'wikidata_id' => 'Q70972']);
        $base = ['parent_qid' => 'Q207162', 'role' => null, 'summary' => null, 'is_publishable' => true];
        $figures = fn () => DB::connection('pgsql_corpus')->table('public.figures');
        $figures()->insert([
            [...$base, 'qid' => 'Q1', 'name' => 'Louis', 'figure_kind' => 'ruler', 'wikipedia_url' => 'https://en.wikipedia.org/wiki/Louis'],
            [...$base, 'qid' => 'Q2', 'name' => 'Ann', 'figure_kind' => 'person', 'wikipedia_url' => 'https://en.wikipedia.org/wiki/Ann'],
            [...$base, 'qid' => 'Q3', 'name' => 'Kept', 'figure_kind' => 'ruler', 'wikipedia_url' => 'https://en.wikipedia.org/wiki/Kept',
                'role' => 'Kept role', 'summary' => 'Kept text.'],
            [...$base, 'qid' => 'Q4', 'name' => 'Hidden', 'figure_kind' => 'ruler', 'wikipedia_url' => 'https://en.wikipedia.org/wiki/Hidden', 'is_publishable' => false],
        ]);
        Http::preventStrayRequests();
        Http::fake([
            'query.wikidata.org/*' => Http::response(['results' => ['bindings' => [[
                'person' => ['value' => 'http://www.wikidata.org/entity/Q1'],
                'polity' => ['value' => 'http://www.wikidata.org/entity/Q70972'],
                'officeLabel' => ['value' => 'King of France'],
            ]]]]),
            'www.wikidata.org/*' => Http::response(['entities' => ['Q2' => ['descriptions' => ['en' => ['value' => 'French painter']]]]]),
            'en.wikipedia.org/*' => Http::response(['query' => ['pages' => [
                ['title' => 'Louis', 'extract' => 'Louis was king.'], ['title' => 'Ann', 'extract' => 'Ann painted.'],
            ]]]),
        ]);

        $this->artisan('timemap:fill-figure-cards --pause=0')->assertSuccessful();

        $rows = $figures()->orderBy('qid')->get()->keyBy('qid');
        $this->assertSame(['King of France', 'Louis was king.', 'en'], [$rows['Q1']->role, $rows['Q1']->summary, $rows['Q1']->text_lang]);
        $this->assertSame(['French painter', 'Ann painted.'], [$rows['Q2']->role, $rows['Q2']->summary]);
        $this->assertSame(['Kept role', 'Kept text.'], [$rows['Q3']->role, $rows['Q3']->summary]);
        $this->assertNull($rows['Q4']->role);
    }

    public function test_a_failed_call_is_reported_and_leaves_the_row_empty(): void
    {
        DB::connection('pgsql_corpus')->table('public.figures')->insert(['qid' => 'Q2', 'parent_qid' => 'Q55', 'name' => 'Ann', 'figure_kind' => 'person']);
        Http::fake(['*' => Http::response(['error' => 'nope'])]);

        $this->artisan('timemap:fill-figure-cards --pause=0')->assertFailed();

        $this->assertNull(DB::connection('pgsql_corpus')->table('public.figures')->value('role'));
    }

    public function test_a_ruler_whose_office_call_failed_does_not_get_a_description_instead(): void
    {
        DB::connection('pgsql_corpus')->table('public.figures')->insert(['qid' => 'Q9', 'parent_qid' => 'Q55', 'name' => 'Jan', 'figure_kind' => 'ruler']);
        Http::fake([
            'query.wikidata.org/*' => Http::response(['error' => 'nope']),
            'www.wikidata.org/*' => Http::response(['entities' => ['Q9' => ['descriptions' => ['en' => ['value' => 'Dutch politician']]]]]),
        ]);

        $this->artisan('timemap:fill-figure-cards --pause=0')->assertFailed();

        $this->assertNull(DB::connection('pgsql_corpus')->table('public.figures')->value('role'));
    }
}
