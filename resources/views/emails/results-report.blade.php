{{-- A class session's results. Names of children who need help, never their answers: the page
     behind the button has the rest, behind the teacher's login. --}}
@component('emails.layout')
    <p style="margin: 0 0 6px 0; font-size: 18px; font-weight: bold; color: #0f172a;">{{ $lessonTitle }}</p>
    <p style="margin: 0 0 18px 0; color: #475569; font-size: 14px;">{{ $sessionAt->format('d M H:i') }} · {{ trans_choice(':count child|:count children', $children) }}</p>

    <p style="margin: 0 0 12px 0;">{{ __('Your class got :pct% of the questions right.', ['pct' => $avgCorrectPct]) }}</p>

    @if ($needsHelp)
        <p style="margin: 0 0 12px 0;">{{ __('Could use some help: :names', ['names' => implode(', ', $needsHelp)]) }}</p>
    @endif

    @if ($hardestQuestion !== null)
        <p style="margin: 0 0 12px 0;">{{ __('Hardest question: “:question” (:pct% right)', ['question' => $hardestQuestion, 'pct' => $hardestPct]) }}</p>
    @endif

    @if ($url !== null)
        @include('emails.partials.button', ['url' => $url, 'label' => __('See every answer')])
    @endif

    <p style="margin: 0; color: #94a3b8; font-size: 13px;">{{ __('You get this after each class session. You can turn it off on the results page.') }}</p>
@endcomponent
