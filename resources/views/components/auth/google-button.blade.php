{{-- Sign in, or create an account, with Google. Google's sign-in rules ask for its G on a white button
     (DaisyUI's own "Login with Google" example). Hidden until the keys are in .env. --}}
@if (\App\Services\Auth\GoogleSignIn::isSetUp())
    <a href="{{ route('auth.google') }}" data-google-sign-in
       {{ $attributes->merge(['class' => 'btn w-full border-[#e5e5e5] bg-white text-black hover:bg-slate-100']) }}>
        <span class="h-4 w-4 [&>svg]:h-full [&>svg]:w-full">{!! file_get_contents(resource_path('brand-logos/google.svg')) !!}</span>
        {{ __('Continue with Google') }}
    </a>
@endif
