<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="h-full" data-theme="learningportal">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="robots" content="noindex">
    <title>{{ __('Caravan') }} · History Portal</title>
    @vite(['resources/css/app.css', 'resources/js/caravan-device.js'])
    <x-js-lang />
    <script>window.CARAVAN_DEVICE = @json($config, JSON_HEX_TAG | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);</script>
</head>
{{-- A team's tablet in the caravan game (CaravanDeviceController): pick a merchant family's flag, lay an
     animal on a road, travel on the roads' animals with matching cards. Everything inside is built by
     caravan-device.js with textContent; the server state is the only truth. --}}
<body class="h-full bg-base-100 text-base-content">
    <main class="flex min-h-full flex-col" data-caravan-device>
        <noscript><p class="p-4">{{ __('This game needs JavaScript.') }}</p></noscript>
    </main>
</body>
</html>
