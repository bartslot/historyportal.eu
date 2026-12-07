<?php

declare(strict_types=1);

namespace App\Http\Requests\Api;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;

/**
 * A laptop asking for its seat's page. The code and token become a file path, so both are held to
 * a strict alphabet: nothing can climb out of the game folder.
 */
class MerchantsStateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge(['code' => strtoupper(trim((string) $this->query('code', '')))]);
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'code' => ['required', 'string', 'regex:/^[A-Z2-9]{4}$/'],
            'token' => ['required', 'string', 'regex:/^[A-Za-z0-9_-]{16,40}$/'],
            'v' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'after' => ['sometimes', 'nullable', 'integer', 'min:0'],
        ];
    }

    protected function failedValidation(Validator $validator): never
    {
        throw new HttpResponseException(response()->json([
            'message' => 'The given data was invalid.',
            'errors' => $validator->errors()->toArray(),
        ], 422));
    }
}
