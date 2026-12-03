<?php

declare(strict_types=1);

namespace App\Http\Requests\Caravan;

use App\Services\Caravan\CaravanBoard;
use App\Services\Caravan\CaravanCards;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** A team's tap. Only the shape is checked here; the rules (CaravanRules) judge the move. */
class ActCaravanRequest extends FormRequest
{
    public const ACTIONS = ['buy', 'sell', 'buy_transport', 'sell_transport', 'hire', 'set_dials', 'leave', 'travel', 'choose'];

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
            'item' => ['required_if:action,buy,sell,hire', 'nullable', Rule::in([...CaravanBoard::GOODS, 'provisions', ...array_keys(CaravanBoard::INN)])],
            'kind' => ['required_if:action,buy_transport', 'nullable', Rule::in(CaravanBoard::ANIMALS)],
            'pace' => ['nullable', 'in:normal,fast'],
            'rations' => ['nullable', 'in:full,half'],
            'option' => ['required_if:action,choose', 'nullable', Rule::in(CaravanCards::OPTIONS)],
            // travel: the turn the device showed, so a double tap moves the team one stop only.
            'turn' => ['nullable', 'integer', 'min:0'],
            // The device's last seen version; accepted, not used: the rules judge the current state.
            'version' => ['nullable', 'integer', 'min:0'],
        ];
    }
}
