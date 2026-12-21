<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Services\WikidataFiguresService;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class WikidataFiguresServiceTest extends TestCase
{
    public function test_polity_figures_parses_region_and_reign_dated_rulers(): void
    {
        Http::fake([
            'www.wikidata.org/wiki/Special:EntityData/Q12544.json' => Http::response([
                'entities' => [
                    'Q12544' => [
                        'claims' => [
                            // coordinate location (region)
                            'P625' => [[
                                'mainsnak' => ['datavalue' => ['value' => [
                                    'latitude' => 41.9, 'longitude' => 12.5,
                                ]]],
                            ]],
                            // country (region label QID)
                            'P17' => [[
                                'mainsnak' => ['datavalue' => ['value' => ['id' => 'Q38']]],
                            ]],
                            // head of state (ruler) with reign qualifiers
                            'P35' => [[
                                'mainsnak' => ['datavalue' => ['value' => ['id' => 'Q1405']]],
                                'qualifiers' => [
                                    'P580' => [['datavalue' => ['value' => ['time' => '-0027-01-16T00:00:00Z']]]],
                                    'P582' => [['datavalue' => ['value' => ['time' => '+0014-08-19T00:00:00Z']]]],
                                ],
                            ]],
                        ],
                    ],
                ],
            ]),
        ]);

        $svc = new WikidataFiguresService;
        $data = $svc->polityFigures('Q12544');

        $this->assertSame(41.9, $data['region']['lat']);
        $this->assertSame(12.5, $data['region']['lng']);
        $this->assertSame('Q38', $data['region']['label']);

        $this->assertCount(1, $data['rulers']);
        $ruler = $data['rulers'][0];
        $this->assertSame('Q1405', $ruler['qid']);
        $this->assertSame('ruler', $ruler['kind']);
        $this->assertSame(-27, $ruler['era_start']);   // 27 BCE
        $this->assertSame(14, $ruler['era_end']);       // 14 CE
    }

    public function test_people_query_parses_sitelinks_and_births_with_bce(): void
    {
        Http::fake([
            'query.wikidata.org/sparql*' => Http::response([
                'results' => ['bindings' => [
                    [
                        'person' => ['value' => 'http://www.wikidata.org/entity/Q1048'],
                        'personLabel' => ['value' => 'Julius Caesar'],
                        'birth' => ['value' => '-0099-07-12T00:00:00Z'],   // WDQS: astronomical, = 100 BCE
                        'death' => ['value' => '-0043-03-15T00:00:00Z'],   // = 44 BCE
                        'article' => ['value' => 'https://en.wikipedia.org/wiki/Julius_Caesar'],
                        'sitelinks' => ['value' => '250'],
                    ],
                ]],
            ]),
        ]);

        $svc = new WikidataFiguresService;
        $people = $svc->peopleFor('Q12544', 8);

        $this->assertCount(1, $people);
        $p = $people[0];
        $this->assertSame('Q1048', $p['qid']);
        $this->assertSame('Julius Caesar', $p['name']);
        $this->assertSame('person', $p['kind']);
        $this->assertSame(-100, $p['era_start']);   // 100 BCE
        $this->assertSame(-44, $p['era_end']);       // 44 BCE
        $this->assertSame(250, $p['sitelinks']);
        $this->assertSame('https://en.wikipedia.org/wiki/Julius_Caesar', $p['wikipedia_url']);
    }

    public function test_office_holders_carry_term_years_and_fall_back_to_birth_and_death(): void
    {
        Http::fake([
            'query.wikidata.org/sparql*' => Http::response([
                'results' => ['bindings' => [
                    [
                        'person' => ['value' => 'http://www.wikidata.org/entity/Q17191'],
                        'personLabel' => ['value' => 'William I of the Netherlands'],
                        'from' => ['value' => '1815-03-16T00:00:00Z'],
                        'to' => ['value' => '1840-10-07T00:00:00Z'],
                        'born' => ['value' => '1772-08-24T00:00:00Z'],
                        'wiki' => ['value' => 'https://en.wikipedia.org/wiki/William_I_of_the_Netherlands'],
                        'sitelinks' => ['value' => '70'],
                        'image' => ['value' => 'http://commons.wikimedia.org/wiki/Special:FilePath/W1.jpg'],
                    ],
                    [
                        'person' => ['value' => 'http://www.wikidata.org/entity/Q1'],
                        'personLabel' => ['value' => 'Sabinus'],
                        'born' => ['value' => '0200-01-01T00:00:00Z'],
                        'died' => ['value' => '0240-01-01T00:00:00Z'],
                        'sitelinks' => ['value' => '30'],
                    ],
                    [
                        // A minor office with no term dates, and nobody knows her: dropped.
                        'person' => ['value' => 'http://www.wikidata.org/entity/Q52556885'],
                        'personLabel' => ['value' => 'Andrea Klambauer'],
                        'born' => ['value' => '1977-01-01T00:00:00Z'],
                        'sitelinks' => ['value' => '3'],
                    ],
                ]],
            ]),
        ]);

        $rulers = (new WikidataFiguresService)->rulersByOffice('Q55');

        $this->assertSame(['Q17191', 'Q1'], array_column($rulers, 'qid'));
        $this->assertSame('ruler', $rulers[0]['kind']);
        $this->assertSame(1815, $rulers[0]['era_start']);   // the term, not the birth
        $this->assertSame(1840, $rulers[0]['era_end']);
        $this->assertSame('https://commons.wikimedia.org/wiki/Special:FilePath/W1.jpg', $rulers[0]['image_url']);
        $this->assertSame(200, $rulers[1]['era_start']);    // no term dates: birth and death
        $this->assertSame(240, $rulers[1]['era_end']);
        $this->assertNull($rulers[1]['wikipedia_url']);
    }

    public function test_people_keep_the_most_famous_plus_the_most_famous_of_each_century(): void
    {
        $people = [];
        foreach (range(1, 10) as $i) {
            $people[] = ['qid' => "M{$i}", 'era_start' => 1950, 'sitelinks' => 100];   // ten famous moderns
        }
        foreach (range(1, 4) as $i) {
            $people[] = ['qid' => "G{$i}", 'era_start' => 1620, 'sitelinks' => 40];   // golden age, less famous
        }
        $people[] = ['qid' => 'O1', 'era_start' => 1450, 'sitelinks' => 5];      // obscure: dropped
        $people[] = ['qid' => 'R1', 'era_start' => -60, 'sitelinks' => 30];      // 1st century BCE
        $people[] = ['qid' => 'X1', 'era_start' => null, 'era_end' => null];

        $kept = array_column(WikidataFiguresService::spreadOverCenturies($people, 3, 2), 'qid');

        $this->assertSame(['M1', 'M2', 'M3', 'G1', 'G2', 'R1'], $kept);
    }

    public function test_people_who_died_before_they_were_born_are_skipped(): void
    {
        Http::fake([
            'query.wikidata.org/sparql*' => Http::response([
                'results' => ['bindings' => [
                    [
                        'person' => ['value' => 'http://www.wikidata.org/entity/Q9'],
                        'personLabel' => ['value' => 'Americus Backers'],
                        'birth' => ['value' => '1800-01-01T00:00:00Z'],
                        'death' => ['value' => '1778-01-01T00:00:00Z'],
                        'sitelinks' => ['value' => '4'],
                    ],
                ]],
            ]),
        ]);

        $this->assertSame([], (new WikidataFiguresService)->peopleFor('Q55', 8));
    }

    public function test_an_obscure_name_never_takes_a_top_slot(): void
    {
        $people = [
            ['qid' => 'O1', 'era_start' => 1800, 'sitelinks' => 12],   // an unsorted answer's "best"
            ['qid' => 'F1', 'era_start' => 1853, 'sitelinks' => 268],
        ];

        $this->assertSame(['F1'], array_column(WikidataFiguresService::spreadOverCenturies($people, 30, 5), 'qid'));
    }

    public function test_a_failed_people_query_throws_instead_of_answering_nobody(): void
    {
        Http::fake(['query.wikidata.org/sparql*' => Http::response('timeout', 400)]);

        $this->expectException(\Throwable::class);
        (new WikidataFiguresService)->peopleFor('Q55', 8);
    }

    public function test_an_office_holder_whose_years_run_backwards_is_dropped(): void
    {
        Http::fake([
            'query.wikidata.org/sparql*' => Http::response([
                'results' => ['bindings' => [
                    [
                        'person' => ['value' => 'http://www.wikidata.org/entity/Q2'],
                        'personLabel' => ['value' => 'Sabinus Iulianus'],
                        'from' => ['value' => '0300-01-01T00:00:00Z'],
                        'to' => ['value' => '0285-01-01T00:00:00Z'],
                        'sitelinks' => ['value' => '9'],
                    ],
                ]],
            ]),
        ]);

        $this->assertSame([], (new WikidataFiguresService)->rulersByOffice('Q2277'));
    }

    public function test_hydrate_reads_names_sitelinks_and_years_from_one_small_query(): void
    {
        Http::fake([
            'query.wikidata.org/sparql*' => Http::response([
                'results' => ['bindings' => [
                    [
                        'person' => ['value' => 'http://www.wikidata.org/entity/Q91'],
                        'personLabel' => ['value' => 'Abraham Lincoln'],
                        'wiki' => ['value' => 'https://en.wikipedia.org/wiki/Abraham_Lincoln'],
                        'sitelinks' => ['value' => '297'],
                        'born' => ['value' => '1809-02-12T00:00:00Z'],
                        'died' => ['value' => '1865-04-15T00:00:00Z'],
                    ],
                ]],
            ]),
        ]);

        $h = (new WikidataFiguresService)->hydrate(['Q91', 'not-a-qid']);

        $this->assertSame(['Q91'], array_keys($h));
        $this->assertSame('Abraham Lincoln', $h['Q91']['name']);
        $this->assertSame(297, $h['Q91']['sitelinks']);
        $this->assertSame(1809, $h['Q91']['birth']);
        $this->assertSame(1865, $h['Q91']['death']);
        Http::assertNotSent(fn ($request) => str_contains($request->url(), 'wbgetentities'));
    }

    public function test_a_living_holder_with_a_running_term_stays_open_ended(): void
    {
        Http::fake([
            'query.wikidata.org/sparql*' => Http::response([
                'results' => ['bindings' => [
                    [
                        'person' => ['value' => 'http://www.wikidata.org/entity/Q22686'],
                        'personLabel' => ['value' => 'Donald Trump'],
                        'from' => ['value' => '2017-01-20T00:00:00Z'],
                        'to' => ['value' => '2021-01-20T00:00:00Z'],
                        'open' => ['value' => '1'],
                        'born' => ['value' => '1946-06-14T00:00:00Z'],
                        'sitelinks' => ['value' => '340'],
                    ],
                ]],
            ]),
        ]);

        $r = (new WikidataFiguresService)->rulersByOffice('Q30')[0];

        $this->assertSame(2017, $r['era_start']);
        $this->assertNull($r['era_end']);
    }
}
