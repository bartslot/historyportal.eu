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
 * lesson's own script, the choices post follows the editor's own labels (SceneLinks, TwineImporter).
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
                'Your class leaves Venice in 1271 with a seventeen-year-old and follows him over the Pamir to the court of Kublai Khan. The lesson plays in the browser, on the board or on a phone.',
                asset('images/blog/marco-polo-market.webp'), ['Marco Polo', 'Silk Road'], self::marcoPolo()),
            self::written('a-story-where-your-class-decides', 'A story where your class decides', '2026-12-15 09:00',
                'Stop the story at the moment it could go two ways and let the class pick. Two buttons, two scenes, and you are done in the time it takes to write the question.',
                asset('images/blog/branching-story-step.webp'), ['Choices', 'Lesson editor'], self::choices()),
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
    private static function written(string $slug, string $title, string $date, string $excerpt, ?string $image, array $tags, string $html): array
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

        return <<<HTML
<p>On a dock in Venice stands a seventeen-year-old who is about to leave for twenty-four years. That is where the lesson starts, and from there your class travels with him: across Persia to the port of Hormuz, over the Pamir, along the edge of the Taklamakan Desert, and into the capital of Kublai Khan.</p>
<p>The lesson is online now. <a href="{$play}">Play Marco Polo</a> on the board and see for yourself. It takes about twenty minutes without the questions.</p>
<h2>What your class sees</h2>
<p>Every scene is a drawn picture with a narrator, and the map moves when the Polos do. The class sees why the journey was possible at all: the Mongols held the whole road, so for the first time a Venetian could ride from the Mediterranean to China.</p>
<ul>
<li><strong>Venice, 1271.</strong> Glass worth a fortune, a harbour full of ships, and silk that only arrives through middlemen.</li>
<li><strong>Hormuz.</strong> Ships sewn together with coconut rope and no iron nails. The Polos take one look and go overland.</li>
<li><strong>The Pamir.</strong> Twelve days over a plain so high that Marco writes fire burns less brightly there. The wild sheep he describes still carry his name.</li>
<li><strong>Khotan.</strong> Rivers that carry jade out of the mountains.</li>
<li><strong>Khanbaliq.</strong> Paper money, and black stones that burn.</li>
</ul>
<h2>What your class does</h2>
<p>The story stops five times and asks. Your pupils answer on their own screens, and you see where the room stands before you carry on. The first stop comes early, on purpose: "Let's see if you have taken notes. What year did the Polos leave Venice?"</p>
<p>Nobody needs an account. Pupils join with the class code and type a first name.</p>
<h2>How it ends</h2>
<p>Marco comes home, Venice goes to war with Genoa, and he ends up a prisoner. That is where he tells the whole journey to a fellow prisoner, Rustichello of Pisa, who writes it down. The last scene hands the question to your class: what did you find hard to believe?</p>
<h2>Make it yours</h2>
<p>The lesson is written for pupils of about twelve, in English. If you want it different, take a copy: rewrite a line, swap a picture, add a question of your own. Nothing reaches your class until you publish it.</p>
<p><a href="{$play}">Play Marco Polo</a></p>
HTML;
    }

    private static function choices(): string
    {
        return <<<'HTML'
<p>Most history lessons tell a class what someone decided. A lesson with choices stops one moment earlier and asks the room what they would do. Stay in Hormuz and sail, or turn back and cross the mountains? Half the class will argue before anyone has clicked.</p>
<p>Setting that up takes a few minutes, and there are two ways in.</p>
<h2>The quick way: ask for it</h2>
<p>When you make a new lesson, the Story step asks which shape the story should have. Pick Branching story. The draft then arrives with one choice point in the middle of the lesson, both paths written. Read them, change what you like in Configure, and you have a lesson where the class decides.</p>
<h2>By hand, in a lesson you already have</h2>
<p>This is the whole job, in five steps.</p>
<h3>1. Pick the moment</h3>
<p>Open your lesson and select the scene where the story could go two ways. Choices belong to a story scene, so if the moment has no scene yet, add one first and write what the narrator says up to the decision.</p>
<h3>2. Add the choices</h3>
<p>In the scene's panel, find Choices and press Add choice. You get two to start with. Give each one the words that go on the button: "Sail from Hormuz" and "Go overland" is enough. A scene can show up to six, but two or three is what a class can weigh in one look.</p>
<h3>3. Say where each one goes</h3>
<p>For every choice, pick the scene it leads to. That scene can be anywhere in the lesson, also one you have not written yet: add it, come back, and point the choice at it. The story map shows the result as lines between your scenes, so you can see at a glance which paths meet again and which one ends.</p>
<h3>4. Let a choice cost something</h3>
<p>This step is optional. Add class meters, such as supplies or trust, and let each choice push a few of them up or down. Now the class sees what its decision cost, and the next choice is made with less water in the barrels.</p>
<h3>5. Play it</h3>
<p>Press play. When the story reaches your scene the narrator hands over and the buttons appear on the board. The class picks, the story carries on down that path, and afterwards you can start again from the same choice to see what the other road held.</p>
<h2>Already wrote one in Twine?</h2>
<p>Publish your Twine 2 story to a file and import the .html. Every passage becomes a scene and every link becomes a choice, so you start from your own story instead of an empty lesson.</p>
<h2>Questions</h2>
<h3>How many choices can one scene have?</h3>
<p>Up to six. More would not fit one class screen.</p>
<h3>Do the paths have to come back together?</h3>
<p>No. A choice can lead to a scene that ends the story, or to one that joins the main road again.</p>
<h3>Can pupils play it on their own?</h3>
<p>Yes. It plays in the browser on a phone or laptop, with nothing to install.</p>
HTML;
    }
}
