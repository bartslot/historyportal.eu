<?php

declare(strict_types=1);

namespace App\Support;

use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

/**
 * Articles that live in this app, listed on the blog next to what WordPress publishes. Same fields
 * as WordPressContent::normalise. One with a `url` is a page of its own (the tijdvakken page); one
 * with `html` is read on /blog/{slug} like a WordPress post.
 *
 * Posts come from two places: a Blade view in resources/views/marketing/articles/posts (the English
 * posts, with links and a video), and a markdown file in resources/articles/<slug>.php (the Marco Polo
 * class post in Dutch). Either kind keeps a post online whatever happens to WordPress (2026-12-18: its
 * posts were gone and the blog was empty).
 *
 * Every claim in a post is something the product does today: the Marco Polo post follows the
 * lesson's own script, the map post follows the editor's help text, the making-of post the wizard's own steps.
 * How a post is built (answer first, FAQ, links to the others): docs/brand-guidelines.md, "Blog posts".
 */
final class OwnArticles
{
    public const TIJDVAKKEN_EXCERPT = 'De basisschool gaat waarschijnlijk van tien naar zes tijdvakken. Welke tijdvakken samengaan, welke 16 ontwikkelingen erbij horen en wat er al vaststaat.';

    private const WORDS_PER_MINUTE = 200;

    /** @return Collection<int,array<string,mixed>> */
    public static function all(): Collection
    {
        return collect([
            self::post('draw-a-journey-on-the-map', 'Draw a journey on the map', '2026-12-15 12:00',
                'Drag where the crossing ends, bend the line around the coast, and the road draws itself on the board while the narrator tells what happened on the way.',
                asset('videos/blog/map-journey.webp'), ['Map', 'Voyage'], asset('videos/blog/map-journey.mp4'), 'How to draw a journey on a map for a history lesson'),
            self::post('a-lesson-is-a-story-first', 'A lesson is a story first', '2026-12-15 11:00',
                'A class forgets a list of dates by Friday. It remembers the boy on the dock. So every lesson starts with one person and one problem.',
                asset('images/blog/marco-on-the-dock.webp'), ['Storytelling'], null, 'Storytelling in history teaching: a lesson is a story first'),
            self::post('marco-polo-is-online', 'Marco Polo is online', '2026-12-15 10:00',
                'Your class leaves Venice in 1271 with a seventeen-year-old and follows him to the court of Kublai Khan. It plays in the browser, on the board or on a phone.',
                asset('videos/blog/marco-polo.webp'), ['Marco Polo', 'Silk Road'], asset('videos/blog/marco-polo.mp4'), 'Marco Polo and the Silk Road: a lesson for your class'),
            self::post('from-a-topic-to-a-lesson-that-moves', 'You start with a draft, not an empty page', '2026-12-15 09:00',
                'Preparing a lesson usually starts with a blank slide. Here it starts with a first version you can play, and everything in it can be changed.',
                asset('videos/blog/making-a-lesson.webp'), ['Lesson editor', 'AI'], asset('videos/blog/making-a-lesson.mp4'), 'Planning a history lesson with AI: start from a draft'),
            [
                'slug' => 'nieuwe-tijdvakken',
                'title' => 'Van tien naar zes tijdvakken',
                'excerpt' => self::TIJDVAKKEN_EXCERPT,
                'language' => 'nl',
                // A real frame from the Marco Polo lesson: Venice, 1271 (tijdvak 4, steden en staten).
                'image' => asset('images/blog/marco-polo-venice.webp'),
                // ponytail: counted by hand (662 words), recount if the page grows much
                'reading_minutes' => 4,
                'published_at' => Carbon::parse('2026-11-04'),
                'url' => route('public.new-tijdvakken'),
            ],
        ])->concat(self::written())->sortByDesc('published_at')->values();
    }

    /**
     * The articles written as markdown in resources/articles.
     *
     * @return Collection<int,array<string,mixed>>
     */
    public static function written(): Collection
    {
        return collect(glob(resource_path('articles/*.php')) ?: [])
            ->map(fn (string $file) => self::markdown(basename($file, '.php'), require $file));
    }

    /**
     * @param  array<string,mixed>  $spec
     * @return array<string,mixed>
     */
    private static function markdown(string $slug, array $spec): array
    {
        return self::fields($slug, $spec['title'], $spec['published_at'], $spec['excerpt'], url($spec['image']),
            $spec['tags'], Str::markdown($spec['markdown']), $spec['language']);
    }

    /** The post to read on /blog/{slug}, or null when the slug is not one of ours. */
    public static function find(string $slug): ?array
    {
        return self::all()->first(fn (array $article) => $article['slug'] === $slug && isset($article['html']));
    }

    /** @return array<string,mixed> */
    private static function post(string $slug, string $title, string $date, string $excerpt, ?string $image, array $tags, ?string $video = null, ?string $metaTitle = null): array
    {
        return self::fields($slug, $title, $date, $excerpt, $image, $tags, self::body($slug), 'en', $video, $metaTitle);
    }

    /** @return array<string,mixed> */
    private static function fields(string $slug, string $title, string $date, string $excerpt, ?string $image, array $tags, string $body, string $language, ?string $video = null, ?string $metaTitle = null): array
    {
        $html = ArticleHtml::anchorHeadings($body);

        return [
            'id' => 0,
            'slug' => $slug,
            'title' => $title,
            // What the browser tab and the search result say: the question a teacher types.
            'meta_title' => $metaTitle ?? $title,
            'excerpt' => $excerpt,
            'html' => $html,
            'contents' => ArticleHtml::contents($html),
            'faq' => ArticleHtml::faq($html),
            'tags' => $tags,
            'reading_minutes' => max(1, (int) ceil(str_word_count(ArticleHtml::plain($html)) / self::WORDS_PER_MINUTE)),
            'published_at' => Carbon::parse($date),
            'updated_at' => Carbon::parse($date),
            'source_url' => '',
            'language' => $language,
            'image' => $image,
            'video' => $video,
        ];
    }

    /** Where "play it" goes: the Marco Polo lesson while it is the demo, the library otherwise. */
    private static function playUrl(): string
    {
        $lesson = DemoLesson::resolve();

        return $lesson?->lesson_code
            ? route('lesson.play', ['lessonCode' => $lesson->lesson_code])
            : Seo::url('lessons');
    }

    /** The body of a post: resources/views/marketing/articles/posts/{slug}.blade.php. */
    private static function body(string $slug): string
    {
        return view('marketing.articles.posts.'.$slug, [
            'play' => self::playUrl(),
            'post' => fn (string $other) => Seo::url('article', ['slug' => $other]),
        ])->render();
    }
}
