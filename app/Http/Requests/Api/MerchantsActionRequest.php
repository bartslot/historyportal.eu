<?php

declare(strict_types=1);

namespace App\Http\Requests\Api;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;

/**
 * A move in Merchants & Bandits. The engine checks the rules; this only guards the door: a small
 * JSON object, nothing else reaches Python.
 */
class MerchantsActionRequest extends FormRequest
{
    public const MAX_BYTES = 8192;

    /** Guests play with a seat token the engine checks. */
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if (strlen($this->getContent()) > self::MAX_BYTES) {
            throw new HttpResponseException(response()->json(['error' => 'That request is too large.'], 413));
        }
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $v): void {
            if ($this->payload() === null) {
                $v->errors()->add('body', 'The body must be a JSON object.');
            }
        });
    }

    /** The body as the engine gets it: a JSON object, or null when it is not one. */
    public function payload(): ?string
    {
        $raw = trim($this->getContent());
        $data = json_decode($raw === '' ? '{}' : $raw);

        return $data instanceof \stdClass ? json_encode($data, JSON_UNESCAPED_UNICODE) : null;
    }

    protected function failedValidation(Validator $validator): never
    {
        throw new HttpResponseException(response()->json([
            'message' => 'The given data was invalid.',
            'errors' => $validator->errors()->toArray(),
        ], 422));
    }
}
