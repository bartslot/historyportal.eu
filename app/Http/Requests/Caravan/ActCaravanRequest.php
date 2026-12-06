<?php

declare(strict_types=1);

namespace App\Http\Requests\Caravan;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * A team's tap: `lay` {road, animal} or `move` {city}. Only the shape is checked here; the rules
 * (CaravanRules) judge the move and refuse an unknown road, animal or city in the game's own words.
 */
class ActCaravanRequest extends FormRequest
{
    public const ACTIONS = ['lay', 'move'];

    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'flag' => ['required', 'string', 'max:40'],
            'action' => ['required', Rule::in(self::ACTIONS)],
            'road' => ['required_if:action,lay', 'nullable', 'string', 'max:40'],
            'animal' => ['required_if:action,lay', 'nullable', 'string', 'max:20'],
            'city' => ['required_if:action,move', 'nullable', 'string', 'max:40'],
        ];
    }
}
