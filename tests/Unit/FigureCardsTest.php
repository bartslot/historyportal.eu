<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Services\Corpus\FigureCards;
use Illuminate\Support\Facades\Http;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class FigureCardsTest extends TestCase
{
    public function test_offices_are_keyed_by_person_and_polity_own_office_first(): void
    {
        $row = fn (string $office) => [
            'woman' => ['value' => 'http://www.wikidata.org/entity/Q6581072'],
            'person' => ['value' => 'http://www.wikidata.org/entity/Q2079957'],
            'polity' => ['value' => 'http://www.wikidata.org/entity/Q55'],
            'officeLabel' => ['value' => $office],
        ];
        Http::fake(['query.wikidata.org/*' => Http::response(['results' => ['bindings' => [
            $row('King of the Netherlands'), $row('Q123'), $row('head of state'), $row('third office'),
        ]]])]);

        $this->assertSame(
            ['Q2079957|Q55' => 'Queen of the Netherlands, Head of state'],
            (new FigureCards)->offices([['Q2079957', 'Q55']]),
        );
    }

    public function test_descriptions_skip_people_without_one(): void
    {
        Http::fake(['www.wikidata.org/*' => Http::response(['entities' => [
            'Q5582' => ['descriptions' => ['en' => ['value' => 'Dutch painter (1853-1890)']]],
            'Q1' => ['descriptions' => []],
        ]])]);

        $this->assertSame(['Q5582' => 'Dutch painter'], (new FigureCards)->descriptions(['Q5582', 'Q1']));
    }

    public function test_summaries_follow_moved_articles_back_to_the_stored_link(): void
    {
        Http::fake(['en.wikipedia.org/*' => Http::response(['query' => [
            'redirects' => [['from' => 'Old Name', 'to' => 'New Name']],
            'pages' => [['title' => 'New Name', 'extract' => 'New Name was a painter. He was Dutch.'], ['title' => 'Gone', 'missing' => true]],
        ]])]);

        $this->assertSame(
            ['https://en.wikipedia.org/wiki/Old_Name' => 'New Name was a painter. He was Dutch.'],
            (new FigureCards)->summaries(['https://en.wikipedia.org/wiki/Old_Name', 'https://en.wikipedia.org/wiki/Gone']),
        );
    }

    public function test_an_answer_without_data_throws(): void
    {
        Http::fake(['*' => Http::response(['error' => 'x'])]);
        $this->expectException(\RuntimeException::class);
        (new FigureCards)->descriptions(['Q1']);
    }

    #[DataProvider('intros')]
    public function test_first_sentences(string $intro, string $expected): void
    {
        $this->assertSame($expected, FigureCards::firstSentences($intro));
    }

    public static function intros(): array
    {
        $long = 'He '.str_repeat('ruled ', 80).'well.';

        return [
            'two of three' => ['Ann was a queen. She ruled long. She died.', 'Ann was a queen. She ruled long.'],
            'initials do not end a sentence' => ['J. R. Thorbecke was a statesman. He wrote.', 'J. R. Thorbecke was a statesman. He wrote.'],
            'bracket after the name' => ['Mark Rutte (Dutch: [ˈmɑr(ə)k ˈrʏtə] ; born 14 February 1967) is a politician.', 'Mark Rutte is a politician.'],
            'bracket after initials' => ['Jan P. Balk Jr. (born 1956), known as Jan, is a jurist.', 'Jan P. Balk Jr., known as Jan, is a jurist.'],
            'a bracket that says something stays' => ['Ann (the Elder) was a queen.', 'Ann (the Elder) was a queen.'],
            'a later bracket stays' => ['Ann was the queen of a very small kingdom somewhere in the far east of what is now England (then Kent, 600).', 'Ann was the queen of a very small kingdom somewhere in the far east of what is now England (then Kent, 600).'],
            'quote ends a sentence' => ['He won "for his work on gases." He taught.', 'He won "for his work on gases." He taught.'],
            'second does not fit' => ['Ann was a queen. '.$long, 'Ann was a queen.'],
            'one long sentence is cut at a word' => [$long, 'He '.trim(str_repeat('ruled ', 52)).'…'],
            'a full first sentence stands alone' => ['Ann was a queen who '.str_repeat('ruled ', 16).'well. She died.', 'Ann was a queen who '.str_repeat('ruled ', 16).'well.'],
            'nothing' => ['', ''],
        ];
    }

    public function test_a_commons_portrait_becomes_its_thumbnail_without_redirects(): void
    {
        $this->assertSame(
            'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/King_Willem_II.jpg/120px-King_Willem_II.jpg',
            FigureCards::thumbnail('https://commons.wikimedia.org/wiki/Special:FilePath/King%20Willem%20II.jpg', 120),
        );
        $this->assertSame(
            'https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Jacobus_Matthe%C3%BCs_de_Kempenaer.jpg/120px-Jacobus_Matthe%C3%BCs_de_Kempenaer.jpg',
            FigureCards::thumbnail('https://commons.wikimedia.org/wiki/Special:FilePath/Jacobus%20Matthe%C3%BCs%20de%20Kempenaer.jpg', 120),
        );
        $this->assertStringEndsWith('/120px-Flag.svg.png', (string) FigureCards::thumbnail('https://commons.wikimedia.org/wiki/Special:FilePath/Flag.svg', 120));
        $this->assertSame('https://commons.wikimedia.org/wiki/Special:FilePath/Map.tif', FigureCards::thumbnail('https://commons.wikimedia.org/wiki/Special:FilePath/Map.tif', 120));
        $this->assertNull(FigureCards::thumbnail(null, 120));
        $this->assertSame('/storage/x.jpg', FigureCards::thumbnail('/storage/x.jpg', 120));
    }
}
