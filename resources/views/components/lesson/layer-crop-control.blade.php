@props(['layer'])

@php
    $aid = (int) ($layer['asset_id'] ?? 0);
    // A picture can be cropped and made round; a 3D model or video, an arrow or a sprite sheet cannot (layer-crop.js croppable).
    $croppable = preg_match('/\.(png|webp|jpe?g|gif|svg)(\?|$)/i', (string) ($layer['url'] ?? ''))
        && empty($layer['embed']) && ($layer['kind'] ?? null) !== \App\Services\SceneArrow::KIND && empty($layer['frames']);
    $crop = \App\Services\Support\LayerCrop::normalize($layer['crop'] ?? null);
    $shape = ($layer['mask_shape'] ?? null) === 'circle' ? 'circle' : 'rect';
@endphp

{{-- The Mask tab's crop and shape for a picture layer (Bart 2026-11-30). The crop itself is done on the stage with the
     picture's four middle handles (ArtworkOverlay CROP_HANDLES); Reset brings the whole picture back, in place.
     The circle is always round, the largest circle in the layer's box (LayerCrop, layer-crop.js). --}}
@if ($croppable)
    <div x-data="{ shape: @js($shape) }" class="mt-3 space-y-1" data-layer-shape-control>
        <span class="block text-2xs font-semibold uppercase tracking-wider text-panel-hint">{{ __('Shape') }}</span>
        <x-ui.segmented panel name="layer-shape-{{ $aid }}" model="shape"
                        :options="[['rect', __('Box')], ['circle', __('Circle')]]"
                        on-change="window.__setLayerProp?.({{ $aid }}, 'mask_shape', $event.target.value); $wire.updateArtworkLayer({{ $aid }}, 'mask_shape', $event.target.value)" />
    </div>

    <div class="mt-3 space-y-1" data-layer-crop-control>
        <span class="block text-2xs font-semibold uppercase tracking-wider text-panel-hint">{{ __('Crop') }}</span>
        <div class="flex items-center gap-2">
            <p class="flex-1 text-prose leading-tight text-panel-hint">
                {{ $crop ? __('Cropped. Drag a middle handle to change it.') : __('Drag a middle handle on the picture to crop it.') }}
            </p>
            @if ($crop)
                <button type="button" class="btn btn-ghost btn-sm h-8 min-h-8"
                        x-on:click="window.__layerOverlay?.({{ $aid }})?.resetCrop?.({{ $aid }})">{{ __('Reset') }}</button>
            @endif
        </div>
    </div>
@endif
