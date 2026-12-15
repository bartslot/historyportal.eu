<?php

declare(strict_types=1);

namespace App\Support;

use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

/**
 * Articles that live in this app, listed on the blog next to what WordPress publishes. Same fields
 * as WordPressContent::normalise. One with a `url` is a page of its own (the tijdvakken page); one
 * with `html` is read on /blog/{slug} like a WordPress post.
 *
 * Every claim in a post is something the product does today: the Marco Polo post follows the
 * lesson's own script, the making-of post follows the wizard's own steps.
 */
final class OwnArticles
{
    public const TIJDVAKKEN_EXCERPT = 'De basisschool gaat waarschijnlijk van tien naar zes tijdvakken. Welke tijdvakken samengaan, welke 16 ontwikkelingen erbij horen en wat er al vaststaat.';

    private const WORDS_PER_MINUTE = 200;

    /** @return Collection<int,array<string,mixed>> */
    public static function all(): Collection
    {
        return collect([
            self::written('marco-polo-is-online', 'Marco Polo is online', '2026-12-15 10:00',
                'Your class leaves Venice in 1271 with a seventeen-year-old and follows him to the court of Kublai Khan. It plays in the browser, on the board or on a phone.',
                asset('videos/blog/marco-polo.webp'), ['Marco Polo', 'Silk Road'], self::marcoPolo(), asset('videos/blog/marco-polo.mp4')),
            self::written('from-a-topic-to-a-lesson-that-moves', 'From a topic to a lesson that moves', '2026-12-15 09:00',
                'You name the subject. The script, the drawings and the voice are made with AI from a source you can check, and you decide what your class sees.',
                asset('videos/blog/making-a-lesson.webp'), ['Lesson editor', 'AI'], self::making(), asset('videos/blog/making-a-lesson.mp4')),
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
        ]);
    }

    /** The post to read on /blog/{slug}, or null when the slug is not one of ours. */
    public static function find(string $slug): ?array
    {
        return self::all()->first(fn (array $article) => $article['slug'] === $slug && isset($article['html']));
    }

    /** @return array<string,mixed> */
    private static function written(string $slug, string $title, string $date, string $excerpt, ?string $image, array $tags, string $html, ?string $video = null): array
    {
        $html = ArticleHtml::anchorHeadings($html);

        return [
            'id' => 0,
            'slug' => $slug,
            'title' => $title,
            'excerpt' => $excerpt,
            'html' => $html,
            'contents' => ArticleHtml::contents($html),
            'faq' => ArticleHtml::faq($html),
            'tags' => $tags,
            'reading_minutes' => max(1, (int) ceil(str_word_count(ArticleHtml::plain($html)) / self::WORDS_PER_MINUTE)),
            'published_at' => Carbon::parse($date),
            'updated_at' => Carbon::parse($date),
            'source_url' => '',
            'language' => 'en',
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

    private static function marcoPolo(): string
    {
        $play = e(self::playUrl());
        $market = e(asset('images/blog/marco-polo-market.webp'));
        $venice = e(asset('images/blog/marco-polo-venice.webp'));

        return <<<HTML
<p>A seventeen-year-old stands on a dock in Venice. He will be gone for twenty-four years. <a href="{$play}">Play Marco Polo</a> on the board: about twenty minutes without the questions.</p>
<h2>What your class sees</h2>
<img src="{$venice}" alt="Venice in 1271, drawn for the lesson" loading="lazy" decoding="async">
<p>Drawn pictures, a narrator, and a map that moves when the Polos do.</p>
<ul>
<li><strong>Hormuz.</strong> Ships sewn together with coconut rope. The Polos take one look and go overland.</li>
<li><strong>The Pamir.</strong> So high that Marco writes fire burns less brightly there.</li>
<li><strong>Khanbaliq.</strong> Paper money, and black stones that burn.</li>
</ul>
<h2>What your class does</h2>
<img src="{$market}" alt="A market on the road east, from the lesson" loading="lazy" decoding="async">
<p>The story stops five times and asks. Pupils answer on their own screens with the class code and a first name. No accounts.</p>
<h2>Make it yours</h2>
<p>Take a copy. Rewrite a line, swap a picture, add a question. Nothing reaches your class until you publish it.</p>
<p><a href="{$play}">Play Marco Polo</a></p>
HTML;
    }

    private static function making(): string
    {
        $create = e(asset('images/blog/making-create.webp'));
        $story = e(asset('images/blog/branching-story-step.webp'));
        $generate = e(asset('images/blog/making-generate.webp'));
        $editor = e(asset('images/blog/making-editor.webp'));

        return <<<HTML
<p>Marco Polo is the first lesson made this way. This is how we want to make the next ones, on many more subjects, with AI doing the heavy work and a teacher holding the pen.</p>
<h2>Start from a source</h2>
<img src="{$create}" alt="The first step of a new lesson: the topic" loading="lazy" decoding="async">
<p>Type a topic. The lesson starts from its Wikipedia article or from your own text, and the writer may only use what is in there. What it cannot find, it leaves out.</p>
<h2>A story, not a summary</h2>
<img src="{$story}" alt="The Story step, where you pick the shape of the story" loading="lazy" decoding="async">
<p>The draft arrives as scenes: a person, a place, a problem. Pick a straight story, or one where your class chooses the road.</p>
<h2>Drawn, voiced, moving</h2>
<img src="{$generate}" alt="A lesson being drawn and narrated" loading="lazy" decoding="async">
<p>Every scene gets its pictures and a narrator. The shot changes every few seconds, the camera moves in, the map travels along.</p>
<h2>You have the last word</h2>
<img src="{$editor}" alt="The lesson editor with the scenes of a lesson" loading="lazy" decoding="async">
<p>Rewrite a line, swap a picture, add a question. Nothing reaches your class until you publish.</p>
<h2>Many subjects</h2>
<p>History is first. Science, literature and civics are meant to follow, made the same way.</p>
HTML;
    }
}
