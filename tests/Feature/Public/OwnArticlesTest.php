<?php

declare(strict_types=1);

namespace Tests\Feature\Public;

use App\Support\OwnArticles;
use App\Support\Seo;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

/**
 * Articles written in resources/articles stay online whatever WordPress holds (2026-12-18: its
 * posts were gone and the blog was empty).
 */
class OwnArticlesTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Cache::flush();
        config()->set('services.wordpress.url', 'https://example.test');
        Http::fake(['example.test/*' => Http::response([])]);
    }

    public function test_a_written_article_has_its_own_page_in_its_language(): void
    {
        $article = OwnArticles::find('marco-polo-in-de-klas');
        $this->assertNotNull($article);
        $this->assertSame('nl', $article['language']);

        $this->get(Seo::url('article', ['slug' => 'marco-polo-in-de-klas'], 'nl'))
            ->assertOk()
            ->assertSee($article['title'])
            ->assertSee('/images/blog/marco-polo-in-de-klas/marco-polo-klas-digibord.webp', false)
            ->assertSee('"@type":"BlogPosting"', false);
    }

    public function test_the_articles_page_and_the_sitemap_list_it_with_wordpress_empty(): void
    {
        $this->get(Seo::url('articles', [], 'nl'))->assertOk()->assertSee('Twee keer Marco Polo in de klas', false);

        $xml = $this->get(route('sitemap'))->assertOk()->getContent();
        $this->assertStringContainsString('<loc>'.Seo::url('article', ['slug' => 'marco-polo-in-de-klas'], 'nl').'</loc>', $xml);
        $this->assertStringContainsString('<loc>'.Seo::url('articles', [], 'nl').'</loc>', $xml);
    }

    public function test_every_picture_an_article_names_exists(): void
    {
        // A public/blog folder would shadow the /blog route on Apache (its rewrite skips real directories).
        $this->assertDirectoryDoesNotExist(public_path('blog'));

        foreach (OwnArticles::written() as $article) {
            preg_match_all('#src="(/images/blog/[^"]+)"#', $article['html'], $m);
            foreach ([...$m[1], parse_url((string) $article['image'], PHP_URL_PATH)] as $path) {
                $this->assertFileExists(public_path(ltrim((string) $path, '/')), $article['slug']);
            }
        }
    }
}
