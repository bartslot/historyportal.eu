<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Services\Support\LayerCrop;
use PHPUnit\Framework\TestCase;

final class LayerCropTest extends TestCase
{
    public function test_an_empty_or_junk_crop_is_no_crop(): void
    {
        $this->assertNull(LayerCrop::normalize(null));
        $this->assertNull(LayerCrop::normalize('l=0.2'));
        $this->assertNull(LayerCrop::normalize(['l' => 0, 't' => 0, 'r' => 0, 'b' => 0]));
    }

    public function test_sides_are_clamped_and_a_tenth_always_stays(): void
    {
        $this->assertSame(['l' => 0.0, 't' => 0.0, 'r' => 0.2, 'b' => 0.9], LayerCrop::normalize(['l' => -1, 't' => 'x', 'r' => 0.2, 'b' => 3]));
        $c = LayerCrop::normalize(['l' => 0.8, 'r' => 0.8]);
        $this->assertEqualsWithDelta(0.9, $c['l'] + $c['r'], 0.0002);
    }

    public function test_payload_only_knows_the_circle(): void
    {
        $this->assertSame(['crop' => null, 'mask_shape' => 'circle'], LayerCrop::payload(['mask_shape' => 'circle']));
        $this->assertSame(['crop' => null, 'mask_shape' => null], LayerCrop::payload(['mask_shape' => 'star']));
        $this->assertSame(['l' => 0.25, 't' => 0.0, 'r' => 0.0, 'b' => 0.0], LayerCrop::payload(['crop' => ['l' => 0.25]])['crop']);
    }
}
