<?php

declare(strict_types=1);

namespace App\Http\Requests\Caravan;

use Illuminate\Foundation\Http\FormRequest;

/** The class screen runs the game: start, end the phase now (next), let a team back in, reset a team's name, end, reset. */
class UpdateCaravanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'action' => ['required', 'in:start,next,release,reset_name,end,reset'],
            'flag' => ['required_if:action,release,reset_name', 'nullable', 'string', 'max:40'],
            // Next names the phase it ends ("2:travel"): a Next sent as the clock ended that phase ends nothing.
            'from' => ['required_if:action,next', 'nullable', 'string', 'max:20'],
        ];
    }
}
