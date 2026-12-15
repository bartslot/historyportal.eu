<x-layouts.landing :title="__('About')" theme="light">
    <x-slot:head>
        <x-seo
            page="about"
            :title="__('From idea to classroom')"
            :description="__('Plan a history lesson, check it, then teach it with your class.')"
            :graph="\App\Support\Seo::withFaq()"
        />
    </x-slot:head>

    <x-landing.header />

    @php
        // Bart 2026-12-15: "too many elements". Reading pages are type and pictures only: no kickers,
        // badges, icon tiles, cards, connector arrows or coloured bands (docs/brand-guidelines.md,
        // "Reading pages"). The six stages keep what a teacher reads: the step and how long it takes.
        $stages = [
            ['Describe the lesson', '1–3 min'],
            ['Review the story plan', '10–15 min'],
            ['Watch the first draft', '3–5 min'],
            ['Direct and edit', '5–10 min'],
            ['Preview and review', '3–5 min'],
            ['Start class', '10 min'],
        ];
        $routes = [
            ['Phones allowed', ['Scan the class QR code and join the session', 'Watch the board, respond, watch the board']],
            ['No phones', ['Print the ready-made PDF handouts', 'Watch the board, discuss, answer on paper']],
        ];
    @endphp

    {{-- relative: the layout's fixed atmosphere layers would otherwise paint over (and dim) the page --}}
    <main class="relative text-base-content">
        <div class="mx-auto w-full max-w-5xl px-5 pb-24 pt-32 md:px-10 lg:pt-40">

            <section aria-labelledby="about-title" class="mx-auto max-w-3xl text-center" data-reveal-section>
                <h1 id="about-title" data-reveal="heading" class="font-history text-4xl font-light leading-tight tracking-tight sm:text-6xl">
                    {{ __('From idea to classroom') }}
                </h1>
                <p data-reveal="text" class="mt-5 text-lg leading-relaxed text-base-content/80">
                    {{ __('Plan a history lesson, check it, then teach it with your class.') }}
                </p>
            </section>

            {{-- The product tour, playing in the page. --}}
            <section id="how-it-works" class="mt-12 scroll-mt-28" aria-label="{{ __('How it works') }}" data-reveal-section>
                <div data-reveal="text">
                    <x-landing.product-tour inline />
                </div>
            </section>

            <div class="mx-auto max-w-2xl">
                <section class="mt-20" aria-labelledby="about-workflow" data-reveal-section>
                    <h2 id="about-workflow" data-reveal="heading" class="font-history text-3xl md:text-4xl">{{ __('In less than 1 hour') }}</h2>
                    <ol data-reveal="text" class="mt-6 border-b border-base-300">
                        @foreach ($stages as [$title, $time])
                            <li class="flex items-baseline gap-4 border-t border-base-300 py-4">
                                <span class="w-6 shrink-0 text-sm tabular-nums text-base-content/70">{{ $loop->iteration }}</span>
                                <span class="flex-1 text-lg">{{ __($title) }}</span>
                                <span class="shrink-0 text-sm text-base-content/70">{{ __($time) }}</span>
                            </li>
                        @endforeach
                    </ol>
                </section>

                <section class="mt-20" aria-labelledby="about-participation" data-reveal-section>
                    <h2 id="about-participation" data-reveal="heading" class="font-history text-3xl md:text-4xl">{{ __('Choose the route that fits the room') }}</h2>
                    <div data-reveal="text" class="mt-6 grid gap-10 sm:grid-cols-2">
                        @foreach ($routes as [$title, $steps])
                            <div>
                                <h3 class="text-lg font-semibold">{{ __($title) }}</h3>
                                @foreach ($steps as $step)
                                    <p class="mt-2 leading-relaxed text-base-content/80">{{ __($step) }}</p>
                                @endforeach
                            </div>
                        @endforeach
                    </div>
                </section>
            </div>
        </div>
    </main>

    <x-landing.faq />

    <x-landing.footer />

</x-layouts.landing>
