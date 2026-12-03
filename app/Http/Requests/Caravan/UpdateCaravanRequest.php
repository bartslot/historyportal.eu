<?php

declare(strict_types=1);

namespace App\Http\Requests\Caravan;

use App\Services\Caravan\CaravanBoard;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** The class screen runs the game: start, a raid in a land, let a team back in, reset a team's name, end, reset. No turns: teams go at their own pace. */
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
            'action' => ['required', 'in:start,raid,release,reset_name,end,reset'],
            'land' => ['required_if:action,raid', 'nullable', Rule::in(CaravanBoard::LANDS)],
            'flag' => ['required_if:action,release,reset_name', 'nullable', 'string', 'max:40'],
        ];
    }
}
