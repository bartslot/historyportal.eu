<?php

declare(strict_types=1);

namespace Tests\Feature\Public;

use App\Services\WordPressContent;
use App\Support\Seo;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

/**
 * The WordPress bridge, exercised against faked responses — the real marketing site is not a test
 * dependency, and these tests must pass with no network.
 */
class WordPressArticlesTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Cache::flush();
        config()->set('services.wordpress.url', 'https://example.test');
    }

    /** @param array<int,array<string,mixed>> $posts */
    private function fakeWordPress(array $posts): void
    {
        Http::fake([
            'example.test/wp-json/wp/v2/posts*' => Http::response($posts),
        ]);
    }

    /** A post shaped the way the WordPress REST API shapes them. */
    private function wpPost(array $overrides = []): array
    {
        return array_replace([
            'id' => 12,
            'slug' => 'why-stories-beat-timelines',
            'date' => '2026-07-20T09:00:00',
            'modified' => '2026-07-21T09:00:00',
            'link' => 'https://example.test/why-stories-beat-timelines',
            'title' => ['rendered' => 'Why stories beat timelines'],
            'excerpt' => ['rendered' => '<p>A class remembers a person before it remembers a date.</p>'],
            'content' => ['rendered' => '<p>'.str_repeat('A class remembers a person before it remembers a date. ', 12).'</p>'],
        ], $overrides);
    }

    public function test_a_published_article_appears_on_the_subdomain(): void
    {
        $this->fakeWordPress([$this->wpPost()]);

        $this->get(route('public.articles'))
            ->assertOk()
            ->assertSee('Why stories beat timelines')
            // only the newest post shows its first lines; the rest are a picture, a date and a title
            ->assertDontSee('A class remembers a person');

        $this->get(route('public.article', ['slug' => 'why-stories-beat-timelines']))
            ->assertOk()
            ->assertSee('Why stories beat timelines')
            ->assertSee('<link rel="canonical"', escape: false);
    }

    public function test_elementor_placeholder_posts_are_never_surfaced(): void
    {
        // A template site seeds these; they have no body and all share one title.
        $this->fakeWordPress([
            $this->wpPost(['title' => ['rendered' => 'Project Title'], 'slug' => 'project-title']),
            $this->wpPost(['content' => ['rendered' => '<p>Too short.</p>'], 'slug' => 'stub']),
        ]);

        $response = $this->get(route('public.articles'))->assertOk();

        $response->assertDontSee('Project Title');
    }

    public function test_an_empty_feed_still_lists_our_own_article_and_is_indexable(): void
    {
        $this->fakeWordPress([]);

        $this->get(route('public.articles'))
            ->assertOk()
            ->assertSee('Van tien naar zes tijdvakken')
            ->assertSee('href="'.route('public.new-tijdvakken').'"', escape: false)
            ->assertSee('name="robots" content="index, follow', escape: false);
    }

    public function test_a_populated_feed_is_indexable(): void
    {
        $this->fakeWordPress([$this->wpPost()]);

        $this->get(route('public.articles'))
            ->assertOk()
            ->assertSee('name="robots" content="index, follow', escape: false);
    }

    public function test_wordpress_being_down_does_not_take_this_site_with_it(): void
    {
        Http::fake(['example.test/*' => Http::response('gateway timeout', 504)]);

        $this->get(route('public.articles'))
            ->assertOk()
            ->assertSee('Van tien naar zes tijdvakken');
    }

    public function test_a_wordpress_error_page_never_becomes_an_article(): void
    {
        Http::fake(['example.test/*' => fn () => throw new \RuntimeException('connection refused')]);

        $this->get(route('public.articles'))->assertOk();
        $this->get(route('public.article', ['slug' => 'anything']))->assertNotFound();
    }

    public function test_an_unconfigured_feed_simply_shows_nothing(): void
    {
        config()->set('services.wordpress.url', null);
        Http::fake();

        $this->assertFalse(app(WordPressContent::class)->configured());
        $this->get(route('public.articles'))->assertOk();
        Http::assertNothingSent();
    }

    /** WordPress embeds a post's categories and tags as groups of terms under _embedded.wp:term. */
    private function inLanguage(string $slug, array $overrides = []): array
    {
        return $this->wpPost($overrides + [
            '_embedded' => [
                'wp:term' => [
                    [['taxonomy' => 'category', 'slug' => $slug]],
                    [],
                ],
            ],
        ]);
    }

    public function test_an_article_lives_once_in_the_sitemap_under_its_own_language(): void
    {
        $this->fakeWordPress([
            $this->wpPost(),
            $this->inLanguage('nl', ['id' => 13, 'slug' => 'van-tien-naar-zes-tijdvakken']),
        ]);

        $xml = $this->get(route('sitemap'))->assertOk()->getContent();

        $this->assertStringContainsString('<loc>'.Seo::url('article', ['slug' => 'why-stories-beat-timelines'], 'en').'</loc>', $xml);
        $this->assertStringContainsString('<loc>'.Seo::url('article', ['slug' => 'van-tien-naar-zes-tijdvakken'], 'nl').'</loc>', $xml);

        foreach (['nl', 'de', 'fr', 'it'] as $locale) {
            $this->assertStringNotContainsString(Seo::url('article', ['slug' => 'why-stories-beat-timelines'], $locale), $xml);
        }
        foreach (['en', 'de', 'fr', 'it'] as $locale) {
            $this->assertStringNotContainsString(Seo::url('article', ['slug' => 'van-tien-naar-zes-tijdvakken'], $locale), $xml);
        }
    }

    public function test_a_dutch_article_names_its_dutch_url_as_canonical_on_every_prefix(): void
    {
        $this->fakeWordPress([$this->inLanguage('nl', ['slug' => 'van-tien-naar-zes-tijdvakken'])]);
        $dutch = Seo::url('article', ['slug' => 'van-tien-naar-zes-tijdvakken'], 'nl');

        foreach (['/blog/', '/de/blog/', '/nl/blog/'] as $prefix) {
            $this->get($prefix.'van-tien-naar-zes-tijdvakken')
                ->assertOk()
                ->assertSee('<link rel="canonical" href="'.$dutch.'">', escape: false)
                ->assertDontSee('hreflang=', escape: false);
        }
    }

    public function test_an_article_without_a_language_category_is_english(): void
    {
        $this->fakeWordPress([$this->inLanguage('filter-1')]);

        $this->get('/nl/blog/why-stories-beat-timelines')
            ->assertOk()
            ->assertSee('<link rel="canonical" href="'.Seo::url('article', ['slug' => 'why-stories-beat-timelines'], 'en').'">', escape: false);
    }

    public function test_the_index_links_each_article_in_its_own_language(): void
    {
        $this->fakeWordPress([$this->inLanguage('nl', ['slug' => 'van-tien-naar-zes-tijdvakken'])]);

        $this->get(route('public.articles'))
            ->assertOk()
            ->assertSee('href="'.Seo::url('article', ['slug' => 'van-tien-naar-zes-tijdvakken'], 'nl').'"', escape: false);
    }

    public function test_an_article_carries_blog_posting_structured_data(): void
    {
        $this->fakeWordPress([$this->inLanguage('nl', [
            'slug' => 'van-tien-naar-zes-tijdvakken',
            'title' => ['rendered' => 'Van tien naar zes tijdvakken'],
            '_embedded' => [
                'wp:term' => [[['taxonomy' => 'category', 'slug' => 'nl']]],
                'wp:featuredmedia' => [['source_url' => 'https://example.test/napoleon.jpg']],
            ],
        ])]);

        $html = $this->get('/nl/blog/van-tien-naar-zes-tijdvakken')->assertOk()->getContent();

        $graph = $this->graphNode($html, 'BlogPosting');

        $this->assertNotNull($graph);
        $this->assertSame('Van tien naar zes tijdvakken', $graph['headline']);
        $this->assertSame('nl-NL', $graph['inLanguage']);
        $this->assertSame('2026-07-20', substr($graph['datePublished'], 0, 10));
        $this->assertSame('https://example.test/napoleon.jpg', $graph['image']);
        $this->assertSame(Seo::url('article', ['slug' => 'van-tien-naar-zes-tijdvakken'], 'nl'), $graph['mainEntityOfPage']);
        $this->assertStringContainsString('<meta property="og:image" content="https://example.test/napoleon.jpg">', $html);
    }

    public function test_wordpress_is_asked_to_embed_terms_and_the_featured_image(): void
    {
        $this->fakeWordPress([$this->wpPost()]);

        app(WordPressContent::class)->posts(5);

        Http::assertSent(fn ($request) => str_contains(urldecode($request->url()), '_embed=wp:term,wp:featuredmedia')
            && str_contains(urldecode($request->url()), '_embedded'));
    }

    public function test_an_empty_feed_still_puts_our_own_posts_in_the_sitemap(): void
    {
        $this->fakeWordPress([]);

        $this->assertStringContainsString('/blog/marco-polo-is-online', $this->get(route('sitemap'))->getContent());
    }

    public function test_a_post_written_in_this_app_is_read_on_the_blog(): void
    {
        $this->fakeWordPress([]);

        $this->get('/blog/marco-polo-is-online')->assertOk()->assertSee('Play Marco Polo');
        $this->get('/blog/from-a-topic-to-a-lesson-that-moves')->assertOk()->assertSee('Watch before you edit')->assertSee('data-article-video', false);
        // The tijdvakken page is a page of its own, not a post under /blog.
        $this->get('/blog/nieuwe-tijdvakken')->assertNotFound();
    }

    public function test_our_own_posts_answer_at_length_and_lead_on_to_the_next_one(): void
    {
        $this->fakeWordPress([]);

        // The house rules hold for the Blade posts; a markdown article (a class report) is its own kind.
        $markdown = \App\Support\OwnArticles::written()->pluck('slug')->all();

        foreach (\App\Support\OwnArticles::all()->filter(fn (array $post) => isset($post['html']) && ! in_array($post['slug'], $markdown, true)) as $post) {
            $this->assertGreaterThan(700, str_word_count(\App\Support\ArticleHtml::plain($post['html'])), $post['slug']);
            $this->assertGreaterThanOrEqual(4, count($post['faq']), $post['slug'].' closes on its questions');
            $this->assertGreaterThanOrEqual(2, substr_count($post['html'], '/blog/'), $post['slug'].' links to other posts');
            $this->assertStringNotContainsString('—', $post['html']);
        }

        $html = $this->get('/blog/marco-polo-is-online')->assertOk()
            ->assertSee('<title>Marco Polo and the Silk Road: a lesson for your class', false)
            ->assertSee('"@type":"FAQPage"', false)
            ->assertSee('data-article-more', false)
            ->assertSee('Draw a journey on the map')
            ->getContent();

        // Keep reading never offers the post you are on, and the video is a picture: no player controls.
        $more = substr($html, strpos($html, 'data-article-more'));
        $this->assertStringNotContainsString('>Marco Polo is online<', $more);
        $this->assertDoesNotMatchRegularExpression('/<video[^>]*\scontrols\b/', $html);
    }

    public function test_the_old_articles_address_moves_to_the_blog_for_good(): void
    {
        $this->get('/articles')->assertRedirect('/blog')->assertStatus(301);
        $this->get('/articles/some-post')->assertStatus(301)->assertRedirect(route('public.article', ['slug' => 'some-post']));
        $this->get('/nl/articles/some-post')->assertStatus(301)->assertRedirect(route('public.article.localized', ['locale' => 'nl', 'slug' => 'some-post']));
    }

    public function test_reading_time_rounds_up_at_two_hundred_words_a_minute(): void
    {
        $words = fn (int $count) => '<p>'.str_repeat('woord ', $count).'</p>';

        $this->fakeWordPress([
            $this->wpPost(['slug' => 'exactly-two', 'content' => ['rendered' => $words(400)]]),
            $this->wpPost(['slug' => 'just-over-two', 'content' => ['rendered' => $words(401)]]),
            $this->wpPost(['slug' => 'short', 'content' => ['rendered' => $words(60)]]),
        ]);

        $minutes = app(WordPressContent::class)->posts(3)->pluck('reading_minutes', 'slug');

        $this->assertSame(2, $minutes['exactly-two']);
        $this->assertSame(3, $minutes['just-over-two']);
        $this->assertSame(1, $minutes['short']);
    }

    public function test_reading_time_counts_what_a_reader_reads_and_not_the_markup(): void
    {
        // Elementor drops styles and scripts into the body; accented words count as one word.
        $body = '<style>.a { color: red; }</style><script>var a = 1;</script>'
            .'<p class="x" data-y="z">'.str_repeat('één geschiedenisles ', 100).'</p>';
        $this->fakeWordPress([$this->wpPost(['content' => ['rendered' => $body.$body.$body]])]);

        $this->assertSame(3, app(WordPressContent::class)->posts(1)->first()['reading_minutes']);
    }

    public function test_every_article_shows_its_own_reading_time(): void
    {
        $posts = collect([1, 2, 3, 4, 5])->map(fn (int $minutes) => $this->wpPost([
            'slug' => "post-{$minutes}",
            'title' => ['rendered' => "Post {$minutes}"],
            'content' => ['rendered' => '<p>'.str_repeat('woord ', $minutes * 200).'</p>'],
        ]))->all();
        $this->fakeWordPress($posts);

        $index = $this->get(route('public.articles'))->assertOk();

        foreach ([1, 2, 3, 4, 5] as $minutes) {
            $index->assertSee("{$minutes} min read");
        }

        // The article itself opens on the date and the title, nothing else (brand-guidelines, Reading pages).
        $this->get(route('public.article', ['slug' => 'post-1']))->assertOk()->assertDontSee('min read');
    }

    public function test_the_newest_leads_three_follow_and_the_rest_are_a_list(): void
    {
        $this->fakeWordPress(collect(range(1, 5))->map(fn (int $n) => $this->wpPost([
            'slug' => "post-{$n}",
            'title' => ['rendered' => "Post {$n}"],
        ]))->all());

        $html = $this->get(route('public.articles'))->assertOk()->getContent();

        $this->assertSame(4, substr_count($html, 'data-article-featured'));   // the lead and the row of three
        // the other post and all of our own
        $this->assertSame(1 + \App\Support\OwnArticles::all()->count(), substr_count($html, 'data-article-row'));
    }

    public function test_wordpress_is_asked_only_for_published_posts(): void
    {
        $this->fakeWordPress([$this->wpPost()]);

        app(WordPressContent::class)->posts(5);

        Http::assertSent(function ($request) {
            return str_contains($request->url(), 'status=publish')
                && str_contains($request->url(), 'per_page=5');
        });
    }

    /** One node of the page's JSON-LD @graph, by type, or null. */
    private function graphNode(string $html, string $type): ?array
    {
        preg_match('#<script type="application/ld\+json">(.*?)</script>#s', $html, $match);
        $nodes = json_decode($match[1] ?? '{}', true)['@graph'] ?? [];

        return collect($nodes)->firstWhere('@type', $type);
    }

    private function body(): string
    {
        $paragraph = '<p>'.str_repeat('Een klas onthoudt een persoon eerder dan een jaartal. ', 8).'</p>';

        return '<h2>Wat je klas ziet</h2>'.$paragraph
            .'<h2 id="eigen-id">Zo geef je het</h2>'.$paragraph
            .'<h2>Waarom dit werkt</h2>'.$paragraph
            .'<h2>Veelgestelde vragen</h2>'
            .'<h3>Hoe lang duurt de werkvorm?</h3><p>Twintig minuten.</p>'
            .'<h3>Werkt het in groep 5?</h3><p>Ja, met <strong>één</strong> schilderij.</p>'
            .'<h2>Bronnen</h2><p>SLO.</p>';
    }

    public function test_every_section_heading_gets_an_anchor_and_a_contents_list(): void
    {
        $this->fakeWordPress([$this->wpPost(['content' => ['rendered' => $this->body()]])]);

        $html = $this->get('/blog/why-stories-beat-timelines')->assertOk()->getContent();

        $html = preg_replace('#<script\b.*?</script>#s', '', $html);
        $this->assertStringContainsString('<h2 id="wat-je-klas-ziet">Wat je klas ziet</h2>', $html);
        $this->assertStringContainsString('<h2 id="eigen-id">Zo geef je het</h2>', $html);
        $this->assertStringContainsString('<h3 id="hoe-lang-duurt-de-werkvorm">', $html);
        $this->assertStringContainsString('href="#wat-je-klas-ziet"', $html);
        $this->assertStringContainsString('href="#eigen-id"', $html);
        $this->assertSame(1, substr_count($html, 'data-article-contents'));
    }

    public function test_a_generated_anchor_never_repeats_an_id_already_in_the_body(): void
    {
        $body = '<h2 data-id="abc">Intro</h2><p>x</p><h2>Article contents</h2><h2 id="slot">Slot</h2><h2>Slot</h2>';

        $html = \App\Support\ArticleHtml::anchorHeadings($body);

        $this->assertStringContainsString('<h2 id="intro" data-id="abc">', $html);
        $this->assertStringContainsString('<h2 id="article-contents-2">', $html);
        $this->assertStringContainsString('<h2 id="slot-2">Slot</h2>', $html);
        $this->assertSame(['intro', 'article-contents-2', 'slot', 'slot-2'], array_column(\App\Support\ArticleHtml::contents($html), 'id'));
    }

    public function test_a_short_article_has_no_contents_list(): void
    {
        $this->fakeWordPress([$this->wpPost()]);

        $this->get('/blog/why-stories-beat-timelines')->assertOk()->assertDontSee('data-article-contents', false);
    }

    public function test_tags_become_schema_keywords_and_stay_off_the_page(): void
    {
        $this->fakeWordPress([$this->wpPost(['_embedded' => ['wp:term' => [
            [['taxonomy' => 'category', 'slug' => 'nl', 'name' => 'Nederlands'], ['taxonomy' => 'category', 'slug' => 'geschiedenis-in-de-klas', 'name' => 'Geschiedenis in de klas']],
            [['taxonomy' => 'post_tag', 'slug' => 'tijdvakken', 'name' => 'tijdvakken'], ['taxonomy' => 'post_tag', 'slug' => 'bronnenkritiek', 'name' => 'bronnenkritiek']],
        ]]])]);

        $html = $this->get('/nl/blog/why-stories-beat-timelines')->assertOk()->getContent();

        $this->assertSame(0, substr_count($html, 'data-article-tag'));   // tags are for search engines, not for the page
        $this->assertStringNotContainsString('Geschiedenis in de klas</', $html);
        $this->assertSame('tijdvakken, bronnenkritiek', $this->graphNode($html, 'BlogPosting')['keywords']);
    }

    public function test_an_article_carries_breadcrumbs_home_articles_article(): void
    {
        $this->fakeWordPress([$this->wpPost()]);

        $html = $this->get('/blog/why-stories-beat-timelines')->assertOk()->getContent();
        $items = $this->graphNode($html, 'BreadcrumbList')['itemListElement'] ?? [];

        $this->assertSame([Seo::url('home', [], 'en'), Seo::url('articles', [], 'en'), Seo::url('article', ['slug' => 'why-stories-beat-timelines'], 'en')], array_column($items, 'item'));
        $this->assertSame([1, 2, 3], array_column($items, 'position'));
        $this->assertSame('Why stories beat timelines', $items[2]['name']);
    }

    public function test_the_articles_own_faq_becomes_faq_page_data_word_for_word(): void
    {
        $this->fakeWordPress([$this->wpPost(['content' => ['rendered' => $this->body()]])]);

        $faq = $this->graphNode($this->get('/blog/why-stories-beat-timelines')->getContent(), 'FAQPage');

        $this->assertSame(['Hoe lang duurt de werkvorm?', 'Werkt het in groep 5?'], array_column($faq['mainEntity'], 'name'));
        $this->assertSame('Ja, met één schilderij.', $faq['mainEntity'][1]['acceptedAnswer']['text']);
    }

    public function test_an_article_without_a_faq_section_claims_no_faq_page(): void
    {
        $this->fakeWordPress([$this->wpPost()]);

        $this->assertNull($this->graphNode($this->get('/blog/why-stories-beat-timelines')->getContent(), 'FAQPage'));
    }
}
