<?php

declare(strict_types=1);

namespace App\Http\Requests\Caravan;

use Illuminate\Foundation\Http\FormRequest;

/** The class screen opens a caravan game for one of its lesson's scenes. */
class OpenCaravanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return ['scene_id' => ['required', 'integer', 'min:1']];
    }
}
