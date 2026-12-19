{{-- One WordPress article, rendered in this app's design.
     The body is author-written HTML from our own WordPress, so it is printed unescaped; it never
     contains visitor input. --}}
@php
    use App\Support\Seo;
@endphp

<x-layouts.landing :title="$article['meta_title'] ?? $article['title']" theme="light">
    <x-slot:head>
        <x-seo
            page="article"
            :params="['slug' => $article['slug']]"
            :title="$article['meta_title'] ?? $article['title']"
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
         read. Nothing else: no tags, no reading time, no closing line (brand-guidelines, "Reading pages"). --}}
    <main class="mx-auto max-w-6xl px-4 pb-24 pt-32 sm:px-6">
        <header class="mx-auto max-w-3xl text-center">
            @if ($article['published_at'])
                <time datetime="{{ $article['published_at']->toDateString() }}" class="text-sm text-base-content/70">{{ $article['published_at']->isoFormat('LL') }}</time>
            @endif
            <h1 class="mt-4 font-history text-4xl font-light leading-tight tracking-tight break-words hyphens-auto text-white sm:text-6xl">{{ $article['title'] }}</h1>
        </header>

        @if (! empty($article['video']))
            {{-- A moving picture, not a player: no controls, nothing appears on hover. The clips carry no sound track. --}}
            <video data-article-video src="{{ $article['video'] }}" poster="{{ $article['image'] }}"
                   autoplay muted loop playsinline disablepictureinpicture disableremoteplayback preload="metadata" aria-hidden="true" tabindex="-1"
                   class="pointer-events-none mt-12 aspect-video w-full rounded-2xl bg-base-200 object-cover"></video>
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
            </article>
        </div>

        {{-- Keep reading: the same picture-and-title row as the blog index, nothing boxed. --}}
        @if (($more ?? collect())->isNotEmpty())
            <nav data-article-more aria-labelledby="article-more" class="mt-24 border-t border-white/10 pt-10">
                <h2 id="article-more" class="font-history text-3xl font-light text-white">{{ __('Keep reading') }}</h2>
                <div class="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                    @foreach ($more as $other)
                        @php($href = $other['url'] ?? Seo::url('article', ['slug' => $other['slug']], $other['language']))
                        <a href="{{ $href }}" class="group block">
                            @if ($other['image'])
                                <span class="mb-5 block overflow-hidden rounded-xl">
                                    <img src="{{ $other['image'] }}" alt="" loading="lazy" decoding="async"
                                         class="aspect-[3/2] w-full object-cover transition duration-500 group-hover:scale-[1.03] motion-reduce:transition-none">
                                </span>
                            @endif
                            <span class="block font-history text-2xl leading-snug text-white group-hover:underline">{{ $other['title'] }}</span>
                            <span class="mt-2 block text-sm leading-relaxed text-base-content/70">{{ $other['excerpt'] }}</span>
                        </a>
                    @endforeach
                </div>
            </nav>
        @endif
    </main>

    <x-landing.footer />
</x-layouts.landing>
