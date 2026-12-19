@php
    use App\Support\Seo;
@endphp

<x-layouts.landing :title="__('About')" theme="light">
    <x-slot:head>
        <x-seo
            page="about"
            :title="__('Why we make History Portal')"
            :description="__('History Portal turns a history lesson into a story your class plays on the board. A narrator tells it, the drawn pictures keep changing, and every few minutes the story stops so the class can answer, choose or play.')"
            :graph="Seo::withFaq()"
        />
        {{-- The fixed header would cover a heading reached through its anchor. --}}
        <style>
            .article-body :where(h2, h3) { scroll-margin-top: 6rem; }
            .article-body > :first-child { margin-top: 0; }
            .article-body img { width: 100%; border-radius: 0.75rem; }
        </style>
    </x-slot:head>

    <x-landing.header />

    @php
        // Bart 2026-12-19: About reads like a blog post (marketing/articles/show): one title, one big
        // moving picture, then a column to read with the index on its left. Every H2 is a question a
        // teacher asks and its first sentence answers it (brand-guidelines, "Reading pages").
        // Facts here come from the FAQ, the Marco Polo lesson and the class report of 2026-11-30.
        $link = fn (string $href, string $text) => '<a href="'.e($href).'">'.e($text).'</a>';
        $sections = [
            'about-why' => __('What is wrong with the usual history lesson?'),
            'about-class' => __('What happened when we took it into a class?'),
            'about-make' => __('How does a lesson get made?'),
            'about-room' => __('What does your class need?'),
            'about-facts' => __('Where do the facts come from?'),
            'about-who' => __('Who makes it?'),
        ];
        $steps = [
            [__('Describe the lesson: the topic and the age of your class.'), __('1 to 3 minutes')],
            [__('Read the story plan before anything is drawn.'), __('10 to 15 minutes')],
            [__('Watch the first draft.'), __('3 to 5 minutes')],
            [__('Change what you want. Rewrite a line and the narrator reads it again, swap a picture, add a question.'), __('5 to 10 minutes')],
            [__('Play it through the way your class will see it.'), __('3 to 5 minutes')],
            [__('Start the lesson with your class.'), __('about 10 minutes')],
        ];
    @endphp

    {{-- Title and one big moving picture (the product tour, playing in the page); then the index on
         the left and a narrow column to read. No kicker, no subtitle, no cards. --}}
    <main class="relative mx-auto max-w-6xl px-4 pb-24 pt-32 text-base-content sm:px-6">
        <header class="mx-auto max-w-3xl text-center">
            <h1 class="font-history text-4xl font-light leading-tight tracking-tight sm:text-6xl">{{ __('Why we make History Portal') }}</h1>
        </header>

        <div id="how-it-works" class="mt-12 scroll-mt-28" aria-label="{{ __('How it works') }}">
            <x-landing.product-tour inline />
        </div>

        <div class="mt-14 grid gap-10 lg:grid-cols-[13rem_minmax(0,40rem)_13rem] lg:justify-center">
            <div>
                <nav aria-labelledby="about-contents" class="lg:sticky lg:top-28">
                    <p id="about-contents" class="text-sm text-base-content/70">{{ __('On this page') }}</p>
                    <ol class="mt-3 space-y-2">
                        @foreach ($sections as $id => $heading)
                            <li><a href="#{{ $id }}" class="link link-hover text-sm text-base-content">{{ $heading }}</a></li>
                        @endforeach
                    </ol>
                </nav>
            </div>

            <article class="article-body min-w-0">
                <p>{{ __('History Portal turns a history lesson into a story your class plays on the board. A narrator tells it, the drawn pictures keep changing, and every few minutes the story stops so the class can answer, choose or play. You build one in under an hour, or take one of ours and make it your own.') }}</p>

                <h2 id="about-why">{{ $sections['about-why'] }}</h2>
                <p>{{ __('It is a slideshow with a voice over it. The class copies the dates and has forgotten them by the bell.') }}</p>
                <p>{!! __('A story works the other way round. One person, one problem, and every scene the reason for the next. Your class wants to know how it ends, so it keeps listening. How we write those stories is in :link.', ['link' => $link(Seo::url('article', ['slug' => 'a-lesson-is-a-story-first']), __('a lesson is a story first'))]) !!}</p>

                <h2 id="about-class">{{ $sections['about-class'] }}</h2>
                <p>{{ __('On 30 November we played the Marco Polo lesson twice for a second-year class at the International School Hilversum. The first time, the story jumped from the Han dynasty straight to Venice in 1271, and the class lost the thread. Between the two runs we wrote a short opening that shows the Silk Road first.') }}</p>
                <img src="{{ asset('images/blog/marco-polo-in-de-klas/marco-polo-klas-overzicht.webp') }}" alt="{{ __('The class in Hilversum, halfway through the lesson') }}" loading="lazy" decoding="async">
                <p>{{ __('The second time we added open questions, like "what did you learn?". The answers showed exactly where the story held and where it was too much. So we now cut shorter, let a picture do more of the work, and give the class something to do every few minutes.') }}</p>
                <p>{!! __('The whole report, in Dutch: :link.', ['link' => $link(Seo::url('article', ['slug' => 'marco-polo-in-de-klas']), 'Twee keer Marco Polo in de klas')]) !!}</p>

                <h2 id="about-make">{{ $sections['about-make'] }}</h2>
                <p>{{ __('In less than an hour, in six steps:') }}</p>
                <ol>
                    @foreach ($steps as [$step, $time])
                        <li>{{ $step }} <span class="text-base-content/70">{{ $time }}</span></li>
                    @endforeach
                </ol>
                <p>{{ __('Nothing reaches your class until you publish it.') }}</p>

                <h2 id="about-room">{{ $sections['about-room'] }}</h2>
                <p>{{ __('A board and a browser. Pupils with a laptop or phone join with the lesson code and a first name: no accounts, nothing to install. They answer on their own screen while the story plays on the board.') }}</p>
                <img src="{{ asset('images/blog/marco-polo-in-de-klas/marco-polo-klas-digibord.webp') }}" class="aspect-[3/2] object-cover object-[50%_35%]" alt="{{ __('The opening picture of Marco Polo on the board, with the map on the pupils\' laptops') }}" loading="lazy" decoding="async">
                <p>{{ __('No devices in the room? Play it on the board and take the questions out loud, or print the handouts and let the class answer on paper.') }}</p>

                <h2 id="about-facts">{{ $sections['about-facts'] }}</h2>
                <p>{{ __('From source text, before a word of the story is written. The story is built from that text alone, and what the source does not say is left out. Places, ships, animals and clothes are checked against real sources before anything is drawn.') }}</p>

                <h2 id="about-who">{{ $sections['about-who'] }}</h2>
                <p>{{ __('The Learning Portal, a small company in Utrecht, the Netherlands. History is the first subject. Science, literature and civics may follow, each as a product of its own.') }}</p>
            </article>
        </div>
    </main>

    <x-landing.faq />

    <x-landing.footer />

</x-layouts.landing>
