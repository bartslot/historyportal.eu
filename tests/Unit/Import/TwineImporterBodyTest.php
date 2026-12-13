<?php

declare(strict_types=1);

namespace Tests\Unit\Import;

use App\Services\Import\TwineImporter;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class TwineImporterBodyTest extends TestCase
{
    /** @return array<string, array{string, string}> */
    public static function castLines(): array
    {
        return [
            'dutch woman drawn as girl and woman' => ['Beatrice de vrouw over wie Dante schrijft, altijd in het wit, als meisje en als vrouw', 'woman'],
            'dutch age range' => ['Dante Alighieri (9 tot 56 jaar) dichter uit Florence', 'man'],
            'dutch girl' => ['Meisje bij de maalsteen', 'girl'],
            'german mother' => ['Die Mutter des Kaufmanns', 'woman'],
            'italian girl by age' => ['una ragazza di 12 anni', 'girl'],
            'english boy by age' => ['Marco Polo (17 years old): curious', 'boy'],
            'english kind is not a child' => ['a kind old merchant', 'man'],
            'english father' => ["Niccolò, Marco's father", 'man'],
            'german young woman is not a girl' => ['Anna, eine junge Frau', 'woman'],
            'german young mother' => ['Die junge Mutter', 'woman'],
        ];
    }

    #[DataProvider('castLines')]
    public function test_body_reads_the_cast_line_in_its_language(string $line, string $body): void
    {
        $this->assertSame($body, TwineImporter::body($line));
    }
}
