{{-- One WordPress article, rendered in this app's design.
     The body is author-written HTML from our own WordPress, so it is printed unescaped; it never
     contains visitor input. --}}
@php
    use App\Support\Seo;
@endphp

<x-layouts.landing :title="$article['title']" theme="light">
    <x-slot:head>
        <x-seo
            page="article"
            :params="['slug' => $article['slug']]"
            :title="$article['title']"
            :description="$article['excerpt']"
            :image="$article['image']"
            :locale="$article['language']"
            :graph="Seo::articleGraph($article)"
            type="article"
        />
        {{-- The fixed header would cover a heading reached through its anchor. --}}
        <style>
            .article-body :where(h2, h3) { scroll-margin-top: 6rem; }
            .article-body > :first-child { margin-top: 0; }
            .article-body img { width: 100%; border-radius: 0.75rem; }
        </style>
    </x-slot:head>

    <x-landing.header />

    {{-- Date, title, one big video or picture; then the index on the left and a narrow column to
         read. The picture does the telling, the text stays short. --}}
    <main class="mx-auto max-w-6xl px-4 pb-24 pt-32 sm:px-6">
        <header class="mx-auto max-w-3xl text-center">
            <x-articles.meta :article="$article" />
            <h1 class="mt-4 font-history text-4xl font-light leading-tight tracking-tight break-words hyphens-auto text-white sm:text-6xl">{{ $article['title'] }}</h1>
            <p class="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-base-content/80">{{ $article['excerpt'] }}</p>
        </header>

        @if (! empty($article['video']))
            {{-- Silent by itself: the clips carry no sound track. --}}
            <video data-article-video src="{{ $article['video'] }}" poster="{{ $article['image'] }}"
                   autoplay muted loop playsinline controls preload="metadata"
                   class="mt-12 aspect-video w-full rounded-2xl bg-base-200 object-cover"></video>
        @elseif ($article['image'])
            <img src="{{ $article['image'] }}" alt="" decoding="async" class="mt-12 aspect-video w-full rounded-2xl object-cover">
        @endif

        <div class="mt-14 grid gap-10 lg:grid-cols-[13rem_minmax(0,40rem)_13rem] lg:justify-center">
            <div>
                @if (count($article['contents'] ?? []) >= 3)
                    <nav data-article-contents aria-labelledby="article-contents" class="lg:sticky lg:top-28">
                        <p id="article-contents" class="text-sm text-base-content/70">{{ __('In this article') }}</p>
                        <ol class="mt-3 space-y-2">
                            @foreach ($article['contents'] as $section)
                                <li><a href="#{{ $section['id'] }}" class="link link-hover text-sm text-base-content">{{ $section['text'] }}</a></li>
                            @endforeach
                        </ol>
                    </nav>
                @endif
            </div>

            <article class="min-w-0">
                <div class="article-body">
                    {!! $article['html'] !!}
                </div>

                @if (! empty($article['tags']))
                    <ul class="mt-10 flex flex-wrap gap-2" aria-label="{{ __('Tags') }}">
                        @foreach ($article['tags'] as $tag)
                            <li data-article-tag class="badge badge-outline badge-sm">{{ $tag }}</li>
                        @endforeach
                    </ul>
                @endif

                <p class="mt-10 border-t border-white/10 pt-6 leading-relaxed text-base-content/70">
                    {{ __('Every lesson in the library is narrated and free to play in the browser.') }}
                    <a href="{{ Seo::url('lessons') }}" class="link text-base-content">{{ __('Browse the lesson library') }}</a>
                </p>
            </article>
        </div>
    </main>

    <x-landing.footer />
</x-layouts.landing>
