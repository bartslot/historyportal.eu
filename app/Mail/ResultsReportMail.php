<?php

declare(strict_types=1);

namespace App\Mail;

use Carbon\CarbonInterface;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

/** A class session's results, to the teacher(s), once the class has finished (results:email-due). */
class ResultsReportMail extends Mailable
{
    /**
     * @param  list<string>  $needsHelp
     */
    public function __construct(
        public readonly string $lessonTitle,
        public readonly CarbonInterface $sessionAt,
        public readonly int $children,
        public readonly int $avgCorrectPct,
        public readonly array $needsHelp,
        public readonly ?string $hardestQuestion,
        public readonly ?int $hardestPct,
        public readonly ?string $url,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: __('Results: :lesson, :when', [
                'lesson' => $this->lessonTitle,
                'when' => $this->sessionAt->format('d M H:i'),
            ]),
        );
    }

    public function content(): Content
    {
        return new Content(view: 'emails.results-report');
    }
}
