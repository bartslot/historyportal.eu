<?php

declare(strict_types=1);

namespace App\Support;

use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

/**
 * Articles that live in this app, listed on the articles page next to what WordPress publishes, in
 * the same fields as WordPressContent::normalise. Two kinds: a page of its own (carries `url`), and
 * an article written in resources/articles/<slug>.php (markdown), shown by the article view like a
 * WordPress post. The second kind keeps a post online whatever happens to WordPress (2026-12-18:
 * its posts were gone and the blog was empty).
 */
final class OwnArticles
{
    public const TIJDVAKKEN_EXCERPT = 'De basisschool gaat waarschijnlijk van tien naar zes tijdvakken. Welke tijdvakken samengaan, welke 16 ontwikkelingen erbij horen en wat er al vaststaat.';

    /** @return Collection<int,array<string,mixed>> */
    public static function all(): Collection
    {
        return self::pages()->concat(self::written());
    }

    /** One written article by slug, or null. */
    public static function find(string $slug): ?array
    {
        return self::written()->firstWhere('slug', $slug);
    }

    /**
     * The articles in resources/articles; the articles page does the sorting.
     *
     * @return Collection<int,array<string,mixed>>
     */
    public static function written(): Collection
    {
        return collect(glob(resource_path('articles/*.php')) ?: [])
            ->map(fn (string $file) => self::normalise(basename($file, '.php'), require $file));
    }

    /**
     * @param  array<string,mixed>  $spec
     * @return array<string,mixed>
     */
    private static function normalise(string $slug, array $spec): array
    {
        $html = ArticleHtml::anchorHeadings(Str::markdown($spec['markdown']));
        $published = Carbon::parse($spec['published_at']);

        return [
            'slug' => $slug,
            'title' => $spec['title'],
            'excerpt' => $spec['excerpt'],
            'html' => $html,
            'contents' => ArticleHtml::contents($html),
            'faq' => ArticleHtml::faq($html),
            'tags' => $spec['tags'],
            'reading_minutes' => max(1, (int) ceil(str_word_count(strip_tags($html)) / 200)),
            'published_at' => $published,
            'updated_at' => $published,
            'language' => $spec['language'],
            'image' => url($spec['image']),
        ];
    }

    /** @return Collection<int,array<string,mixed>> */
    private static function pages(): Collection
    {
        return collect([[
            'slug' => 'nieuwe-tijdvakken',
            'title' => 'Van tien naar zes tijdvakken',
            'excerpt' => self::TIJDVAKKEN_EXCERPT,
            'language' => 'nl',
            'image' => null,
            // ponytail: counted by hand (662 words), recount if the page grows much
            'reading_minutes' => 4,
            'published_at' => Carbon::parse('2026-11-04'),
            'url' => route('public.new-tijdvakken'),
        ]]);
    }
}
