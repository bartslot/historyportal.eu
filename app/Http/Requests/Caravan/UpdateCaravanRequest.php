<?php

declare(strict_types=1);

namespace App\Http\Requests\Caravan;

use App\Services\Caravan\CaravanBoard;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** The class screen runs the game: start, next turn, a raid in a land, end, reset. */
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
            'action' => ['required', 'in:start,next_turn,raid,end,reset'],
            'land' => ['required_if:action,raid', 'nullable', Rule::in(CaravanBoard::LANDS)],
        ];
    }
}
