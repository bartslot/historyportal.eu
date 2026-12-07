<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="h-full" data-theme="learningportal">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="robots" content="noindex">
    <title>{{ __('Caravan') }} · History Portal</title>
    @vite(['resources/css/app.css'])
</head>
{{-- The caravan code page (CaravanDeviceController::enter): a tablet that cannot scan the QR types the
     class screen's code. A plain GET form, so it works without script; the server sends a well-formed
     code on to /caravan/{CODE}. --}}
<body class="h-full bg-base-100 text-base-content">
    <main class="mx-auto flex min-h-full max-w-md flex-col justify-center gap-6 p-4">
        <img src="{{ asset('assets/logo.svg') }}" alt="History Portal" class="h-12 w-auto self-start">
        <form method="GET" action="{{ route('caravan.enter') }}" class="flex flex-col gap-4">
            <label for="caravan-code" class="text-xl font-semibold">{{ __('Type the code from the class screen') }}</label>
            <div class="flex gap-3">
                <input id="caravan-code" name="code" type="text" value="{{ $code }}" required autofocus
                       inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false"
                       maxlength="4" pattern="[A-HJ-NP-Za-hj-np-z2-9]{4}"
                       class="input input-bordered h-11 min-h-11 w-40 font-mono text-2xl uppercase tracking-widest"
                       aria-describedby="caravan-code-hint">
                <button type="submit" class="btn btn-primary h-11 min-h-11 px-6 text-base">{{ __('Go') }}</button>
            </div>
            @if ($code !== '')
                <p id="caravan-code-hint" class="text-sm text-error" role="alert">{{ __('Check the code on the class screen.') }}</p>
            @endif
        </form>
    </main>
</body>
</html>
