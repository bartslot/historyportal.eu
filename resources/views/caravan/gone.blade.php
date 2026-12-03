<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="h-full" data-theme="learningportal">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="robots" content="noindex">
    <title>{{ __('Caravan') }} · History Portal</title>
    @vite(['resources/css/app.css'])
</head>
{{-- /caravan/{code} for a code that is wrong, or a game that was closed or has expired (404 / 410). --}}
<body class="h-full bg-base-100 text-base-content">
    <main class="mx-auto flex min-h-full max-w-md flex-col justify-center gap-6 p-4">
        <img src="{{ asset('assets/logo.svg') }}" alt="History Portal" class="h-12 w-auto self-start">
        <p class="text-xl font-semibold">{{ __('This game has ended, or the code is wrong.') }}</p>
        <a href="{{ route('caravan.enter') }}" class="btn btn-primary h-11 min-h-11 self-start px-6 text-base">{{ __('Type a code') }}</a>
    </main>
</body>
</html>
