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
 * lesson's own script, the map post follows the editor's help text, the making-of post the wizard's own steps.
 */
final class OwnArticles
{
    public const TIJDVAKKEN_EXCERPT = 'De basisschool gaat waarschijnlijk van tien naar zes tijdvakken. Welke tijdvakken samengaan, welke 16 ontwikkelingen erbij horen en wat er al vaststaat.';

    private const WORDS_PER_MINUTE = 200;

    /** @return Collection<int,array<string,mixed>> */
    public static function all(): Collection
    {
        return collect([
            self::written('draw-a-journey-on-the-map', 'Draw a journey on the map', '2026-12-15 12:00',
                'Drag where the crossing ends, bend the line around the coast, and the road draws itself on the board while the narrator tells what happened on the way.',
                asset('videos/blog/map-journey.webp'), ['Map', 'Voyage'], self::mapJourney(), asset('videos/blog/map-journey.mp4')),
            self::written('a-lesson-is-a-story-first', 'A lesson is a story first', '2026-12-15 11:00',
                'A class forgets a list of dates by Friday. It remembers the boy on the dock. So every lesson starts with one person and one problem.',
                asset('images/blog/marco-on-the-dock.webp'), ['Storytelling'], self::story()),
            self::written('marco-polo-is-online', 'Marco Polo is online', '2026-12-15 10:00',
                'Your class leaves Venice in 1271 with a seventeen-year-old and follows him to the court of Kublai Khan. It plays in the browser, on the board or on a phone.',
                asset('videos/blog/marco-polo.webp'), ['Marco Polo', 'Silk Road'], self::marcoPolo(), asset('videos/blog/marco-polo.mp4')),
            self::written('from-a-topic-to-a-lesson-that-moves', 'You start with a draft, not an empty page', '2026-12-15 09:00',
                'Preparing a lesson usually starts with a blank slide. Here it starts with a first version you can play, and everything in it can be changed.',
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

        return <<<HTML
<p>A seventeen-year-old stands on a dock in Venice. He will be gone for twenty-four years. <a href="{$play}">Play Marco Polo</a> on the board: about twenty minutes without the questions.</p>
<h2>What your class sees</h2>
<p>Drawn pictures, a narrator, and a map that moves when the Polos do. Ships sewn together with rope at Hormuz. A plain so high that fire burns less brightly. Paper money in Khanbaliq.</p>
<img src="{$market}" alt="A market on the road east, from the lesson" loading="lazy" decoding="async">
<h2>What your class does</h2>
<p>The story stops five times and asks. Pupils answer on their own screens with the class code and a first name. No accounts.</p>
<h2>Make it yours</h2>
<p>Take a copy. Rewrite a line, swap a picture, add a question. Nothing reaches your class until you publish it.</p>
HTML;
    }

    /** Follows the editor's own help text for a voyage scene (HelpGuide, "Drawing a voyage route"). */
    private static function mapJourney(): string
    {
        $stop = e(asset('images/blog/map-stop.webp'));

        return <<<HTML
<p>Marco Polo did not travel in a straight line, and your class should not see one. A voyage scene shows the road as it was travelled: around the coast, over the pass, stop by stop.</p>
<h2>One scene, one crossing</h2>
<p>Add a scene and pick Voyage. It runs from the stop before it to this one. Drag the amber Destination X to where the crossing ends.</p>
<h2>Bend it around the coast</h2>
<p>Hover the blue line and drag. Each drag adds a bend. Double-click a bend to take it out again.</p>
<h2>Who is travelling</h2>
<p>Travelled by picks the marker for this crossing, and it changes when the traveller reaches the coast. Nothing fits the journey? Use a picture of your own.</p>
<h2>What waits at the stop</h2>
<img src="{$stop}" alt="A stop on the map opened: Over the roof of the world, with four drawings of the Pamir" loading="lazy" decoding="async">
<p>When the class arrives, the stop opens with its story and its pictures. Then the road goes on.</p>
HTML;
    }

    private static function story(): string
    {
        return <<<'HTML'
<p>Every lesson here is built the same way, whatever the subject. Marco Polo shows how.</p>
<h2>One person</h2>
<p>History lands through someone it happens to. Marco is seventeen and has never left Venice.</p>
<h2>A problem the world caused</h2>
<p>Silk reaches Europe through middlemen, and at every border someone takes a share. That is why anyone would cross a desert.</p>
<h2>Cause, then effect</h2>
<p>Each scene is the reason for the next. The ships at Hormuz are sewn together with rope, so the Polos go overland. Overland means the Pamir.</p>
<h2>Only what the source says</h2>
<p>It is told like a story, and the facts in it come from the source. What the source does not say is left out.</p>
<h2>Your class takes part</h2>
<p>Every few minutes the story stops and asks: a question, a choice, a game.</p>
HTML;
    }

    private static function making(): string
    {
        return <<<'HTML'
<p>The idea behind the whole flow is one sentence: judging a lesson is easier than inventing one.</p>
<h2>One question to begin</h2>
<p>What is the lesson about? A topic and the age of your class is enough.</p>
<h2>Watch before you edit</h2>
<p>You get a first version to play: scenes, pictures, a narrator. Now you can see what to keep.</p>
<h2>Change anything</h2>
<p>Rewrite a line and the narrator reads it again. Swap a picture. Move a scene. Every change saves itself.</p>
<h2>Nothing goes out by accident</h2>
<p>Your class sees nothing until you publish, and you choose who can find it.</p>
<h2>Many subjects</h2>
<p>History is first. Science, literature and civics are meant to follow, made the same way.</p>
HTML;
    }
}
