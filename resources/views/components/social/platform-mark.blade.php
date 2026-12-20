@props(['platform'])
{{-- A platform's own logo on its brand colour, as CapCut shows them (bart, 2026-12-20). Logos: Simple Icons (CC0),
     resources/brand-logos. Size comes from the caller's class (default 32 px). Spotify's mark is black on green. --}}
@php
    $classes = $attributes->get('class') ?: 'h-8 w-8';
    $ink = $platform === \App\Enums\SocialPlatform::Spotify ? '#000000' : '#ffffff';
@endphp
<span {{ $attributes->except('class')->merge(['class' => $classes.' relative grid shrink-0 place-items-center overflow-hidden rounded-full']) }}
      style="background: {{ $platform->brandBackground() }}; color: {{ $ink }}; container-type: size" aria-hidden="true">
    @if ($logo = $platform->logo())
        <span class="block h-[55%] w-[55%] [&>svg]:h-full [&>svg]:w-full">{!! $logo !!}</span>
    @else
        {{-- Skool: its wordmark, the letters in the logo's own colours. --}}
        <span class="font-black leading-none tracking-tight" style="font-size: 30cqw">
            <span style="color:#2e4bd8">s</span><span style="color:#e5483c">k</span><span style="color:#f2b31b">o</span><span style="color:#2e4bd8">o</span><span style="color:#33a853">l</span>
        </span>
    @endif
</span>
