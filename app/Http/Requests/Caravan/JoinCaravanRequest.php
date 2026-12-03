<?php

declare(strict_types=1);

namespace App\Http\Requests\Caravan;

use App\Services\Caravan\CaravanGame;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * A team device picks its merchant family's flag (with the token it kept, to rejoin) and may bring the
 * name its players typed. Public: pupils have no account. The name is only bounded here; the rules clean
 * it (CaravanActivity::cleanName, at most 16 characters) and refuse one another team has.
 */
class JoinCaravanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'flag' => ['required', 'string', Rule::in(app(CaravanGame::class)->flagIds())],
            'token' => ['nullable', 'string', 'max:128'],
            'name' => ['nullable', 'string', 'max:64'],
        ];
    }
}
