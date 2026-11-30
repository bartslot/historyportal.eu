<?php

declare(strict_types=1);

namespace App\Services\Support;

/**
 * A picture layer cropped from its sides, and its mask shape (Bart 2026-11-30: crop from the Mask tab, with the
 * middle handles on the stage; "also make sure we can add a circle mask ... always 1:1").
 *
 * `crop` is how much of the picture is hidden on each side, as a share of the picture: {l, t, r, b}, each 0..0.9,
 * with at least a tenth left across and down. The picture file is never touched. `mask_shape` is 'circle' (the
 * largest circle in the layer's box) or absent (the box itself). resources/js/scene/layer-crop.js draws both and
 * keeps the same rules; both serializers (wizard + player) read the shape from here.
 */
final class LayerCrop
{
    public const MAX = 0.9;

    public const SHAPES = ['rect', 'circle'];

    /**
     * A crop with every side clamped, or null when nothing is cropped (or the value is junk).
     *
     * @return array{l: float, t: float, r: float, b: float}|null
     */
    public static function normalize(mixed $raw): ?array
    {
        if (! is_array($raw)) {
            return null;
        }
        $v = [];
        foreach (['l', 't', 'r', 'b'] as $k) {
            $n = $raw[$k] ?? 0;
            $v[$k] = is_numeric($n) ? max(0.0, min(self::MAX, (float) $n)) : 0.0;
        }
        foreach ([['l', 'r'], ['t', 'b']] as [$a, $b]) {
            $sum = $v[$a] + $v[$b];
            if ($sum > self::MAX) {
                $v[$a] *= self::MAX / $sum;
                $v[$b] *= self::MAX / $sum;
            }
        }
        $v = array_map(fn (float $n): float => round($n, 4), $v);

        return max($v) > 0 ? $v : null;
    }

    /**
     * The layer's crop and shape as the renderers receive them.
     *
     * @param  array<string,mixed>  $layer
     * @return array{crop: array{l: float, t: float, r: float, b: float}|null, mask_shape: string|null}
     */
    public static function payload(array $layer): array
    {
        return [
            'crop' => self::normalize($layer['crop'] ?? null),
            'mask_shape' => ($layer['mask_shape'] ?? null) === 'circle' ? 'circle' : null,
        ];
    }
}
