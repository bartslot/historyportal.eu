{{-- Handout final page(s) — teacher-only quiz answer key --}}
<div class="page-break"></div>
<h2 class="section-title">{{ __('Quiz answer key') }}</h2>
<div class="teacher-note">{{ __('Teacher copy. This contains the correct answers, so do not hand it out to students.') }}</div>

{{-- Numbers follow the paper answer sheet, which lists multiple-choice questions only: an open question gets no number here. --}}
@php $number = 0; @endphp
@foreach ($questions as $question)
    @php if (! $question->isOpen()) { $number++; } @endphp
    <div class="question">
        @if ($question->context)<div class="explanation">{{ $question->context }}</div>@endif
        <div class="question-text">@if ($question->isOpen())&#9998; @else{{ $number }}. @endif{{ $question->question }}</div>
        <table class="options-table">
            @foreach ($question->options as $index => $option)
                <tr class="{{ $index === $question->correct_index ? 'option-correct' : '' }}">
                    <td class="option-letter">{{ ['A', 'B', 'C', 'D', 'E', 'F'][$index] ?? '?' }}</td>
                    <td>
                        {{ $option }}
                        @if ($index === $question->correct_index)
                            <span class="correct-mark">&#10003; {{ __('correct') }}</span>
                        @endif
                    </td>
                </tr>
            @endforeach
        </table>
        @if ($question->isOpen())
            <div class="explanation">{{ __('Open question') }}@if ($question->explanation). {{ __('Model answer') }}: {{ $question->explanation }}@endif</div>
        @elseif ($question->explanation)
            <div class="explanation">{{ $question->explanation }}</div>
        @endif
    </div>
@endforeach
