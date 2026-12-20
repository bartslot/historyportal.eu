@props(['platform'])
{{-- A platform's name as a lettered tile. Not the platforms' own logos: those have brand rules of their own,
     and a lettered tile in our theme reads fine next to the name. --}}
<span {{ $attributes->merge(['class' => 'grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-800 text-xs font-bold text-slate-100']) }} aria-hidden="true">
    {{ mb_substr($platform->label(), 0, 2) }}
</span>
