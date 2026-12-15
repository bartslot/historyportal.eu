{{-- The blog: articles from WordPress and this app's own article pages. The newest leads with its
     picture beside it, the next ones sit in a row of three, and the archive is one line each.
     No boxes, hairlines between. --}}
@php
    use App\Support\Seo;

    $title = __('Notes on teaching history');
    $description = __('Writing from The Learning Portal about teaching history: what works in a classroom, where the sources come from, and what we are building next.');
    $lead = $articles->first();
    $next = $articles->slice(1, 3);
    $older = $articles->skip(4);
    $href = fn (array $article) => $article['url'] ?? Seo::url('article', ['slug' => $article['slug']], $article['language']);
@endphp

<x-layouts.landing :title="$title" theme="light">
    <x-slot:head>
        <x-seo page="articles" :title="$title" :description="$description" />
    </x-slot:head>

    <x-landing.header />

    <main class="mx-auto max-w-6xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <h1 class="max-w-3xl font-history text-4xl font-light leading-tight tracking-tight break-words hyphens-auto text-white sm:text-5xl">{{ $title }}</h1>
        <p class="mt-4 max-w-2xl text-lg leading-relaxed text-base-content/70">{{ $description }}</p>

        @if ($lead)
            <article data-article-featured class="mt-12 grid items-center gap-8 border-t border-white/10 pt-10 lg:grid-cols-12 lg:gap-12">
                @if ($lead['image'])
                    <a href="{{ $href($lead) }}" tabindex="-1" aria-hidden="true" class="block overflow-hidden rounded-xl lg:col-span-7">
                        <img src="{{ $lead['image'] }}" alt="" fetchpriority="high" decoding="async" width="1600" height="900"
                             class="aspect-[16/9] w-full object-cover transition duration-500 hover:scale-[1.02] motion-reduce:transition-none">
                    </a>
                @endif
                <div class="{{ $lead['image'] ? 'lg:col-span-5' : 'max-w-3xl lg:col-span-12' }}">
                    <x-articles.meta :article="$lead" />
                    <h2 class="mt-3 font-history text-3xl leading-tight text-white sm:text-4xl">
                        <a href="{{ $href($lead) }}" class="hover:underline">{{ $lead['title'] }}</a>
                    </h2>
                    <p class="mt-4 text-lg leading-relaxed text-base-content/70">{{ $lead['excerpt'] }}</p>
                    <a href="{{ $href($lead) }}" class="btn btn-primary mt-6" aria-label="{{ __('Read more') }}: {{ $lead['title'] }}">{{ __('Read more') }}</a>
                </div>
            </article>
        @endif

        @if ($next->isNotEmpty())
            <div class="mt-16 grid gap-x-8 gap-y-12 border-t border-white/10 pt-10 sm:grid-cols-2 lg:grid-cols-3">
                @foreach ($next as $article)
                    <article data-article-featured>
                        @if ($article['image'])
                            <a href="{{ $href($article) }}" tabindex="-1" aria-hidden="true" class="mb-5 block overflow-hidden rounded-xl">
                                <img src="{{ $article['image'] }}" alt="" loading="lazy" decoding="async" class="aspect-[3/2] w-full object-cover">
                            </a>
                        @endif
                        <x-articles.meta :article="$article" />
                        <h2 class="mt-2 font-history text-2xl leading-snug text-white">
                            <a href="{{ $href($article) }}" class="hover:underline">{{ $article['title'] }}</a>
                        </h2>
                        <p class="mt-3 line-clamp-3 leading-relaxed text-base-content/70">{{ $article['excerpt'] }}</p>
                    </article>
                @endforeach
            </div>
        @endif

        @if ($older->isNotEmpty())
            <ul class="mt-16 border-b border-white/10">
                @foreach ($older as $article)
                    <li data-article-row class="border-t border-white/10 py-4 md:flex md:items-baseline md:justify-between md:gap-8">
                        <a href="{{ $href($article) }}" class="font-semibold text-white hover:underline">{{ $article['title'] }}</a>
                        <x-articles.meta :article="$article" class="mt-1 shrink-0 md:mt-0" />
                    </li>
                @endforeach
            </ul>
        @endif
    </main>

    <x-landing.footer />
</x-layouts.landing>
