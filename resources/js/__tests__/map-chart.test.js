import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CHART, ISLET_KM2, LAKE_KM2, chartLayers, chartSources, chartImages, chartTunerControls, detailCoastLayers, COARSE_COAST_LAYERS, HIDDEN_BY_DETAIL, coarseHandover, detailFullZoom } from '../map-chart.js';

const PUBLIC = resolve(__dirname, '../../../public');
const ids = (layers) => layers.map((l) => l.id);

describe('map-chart: the watercolour sea chart', () => {
    it('stacks sea, depth glaze, land, foothills, then ink coast, ridges and waves', () => {
        const { under, over } = chartLayers();
        expect(ids(under)).toEqual(['bg', 'chart-wash-sea', 'chart-glaze', 'chart-sea-grain', 'chart-bleed', 'land', 'chart-wash-land', 'chart-lakes', 'chart-land-edge', 'chart-tufts']);
        expect(ids(over)).toEqual(['chart-coast-dash', 'coast-bold', 'chart-ridges']);   // no wave strokes by default (Bart 2026-11-21)
        expect(ids(chartLayers({ ...CHART, waveOpacity: 0.8 }).over)).toContain('chart-waves');
    });

    it('keeps every ridge in its place, sized to the ground, off the continent view', () => {
        const ridges = chartLayers().over.find((l) => l.id === 'chart-ridges');
        // Bart 2026-11-23: "mountains never move". Collision showed a different set at every zoom, so
        // every ridge shows, and its size doubles per zoom like the land under it (no stacking at any zoom).
        expect(ridges.layout['icon-allow-overlap']).toBe(true);
        const size = ridges.layout['icon-size'];
        expect(size[1]).toEqual(['exponential', 2]);
        const [z0, , z1, ] = size.slice(3);
        const factor = (stop) => stop[1][1];
        expect(factor(size[6]) / factor(size[4])).toBeCloseTo(2 ** (z1 - z0));
        // Bart 2026-10-20: "they never really work zoomed out".
        expect(z0).toBeLessThan(z1);
        expect(ridges.minzoom).toBeGreaterThanOrEqual(3);
        // the size is capped by each ridge's own distance to the coast
        expect(JSON.stringify(ridges.layout['icon-size'])).toContain('"fit"');
    });

    it('draws the dashed line on the sea side of the coast', () => {
        // The coast rings (scripts/build-chart-data.py) all run counter-clockwise, land on the left, so
        // the sea is on the right and MapLibre offsets a positive line-offset to the right. Natural Earth's
        // own coastline lines run either way, which put the dash inland on most of the world.
        expect(CHART.dashOffset).toBeGreaterThan(0);
        const { under, over } = chartLayers();
        expect(JSON.stringify(under.find((l) => l.id === 'chart-land-edge').paint['line-offset'])).toMatch(/,-\d/);
        expect(over.find((l) => l.id === 'chart-coast-dash').source).toBe('coastline');   // one download, shared with the ink
    });

    it('has no photographed ground, relief or globe source', () => {
        const sources = chartSources('');
        expect(Object.keys(sources).sort()).toEqual(['chart-bleed', 'chart-glaze', 'chart-lakes', 'chart-land', 'chart-peaks', 'chart-tufts', 'chart-wash-land', 'chart-wash-land-full', 'chart-wash-sea', 'chart-waves', 'chart-world']);
        expect(JSON.stringify(sources)).not.toMatch(/gibs|eox|terrarium|raster-dem/);
    });

    it('ships every image and tile set it asks for', () => {
        for (const img of chartImages()) expect(existsSync(`${PUBLIC}${img.url.split("?")[0]}`), img.url).toBe(true);
        for (const set of ['wash-sea/0/0/0.webp', 'wash-land/0/0/0.webp', 'bleed/0/0/0.webp', 'land.geojson', 'lakes.geojson', 'coast.geojson', 'glaze/0/0/0.webp', 'peaks/3', 'tufts/3', 'waves/0/0/0.pbf']) {
            expect(existsSync(`${PUBLIC}/map-chart/${set}`), set).toBe(true);
        }
    });

    it('tuner controls start at the shipped values and own the live config', () => {
        const cfg = { ...CHART };
        const map = { getLayer: () => null };
        const controls = chartTunerControls(map, cfg);
        for (const c of controls) expect(c.value, c.key).toBe(CHART[c.key]);
        controls.find((c) => c.key === 'waveScale').apply(2);
        expect(cfg.waveScale).toBe(2);
        expect(CHART.waveScale).toBe(1.5); // the defaults are never touched
    });

    it('draws lakes as water and leaves islets out by zoom, the same way for fill and ink', () => {
        // Bart 2026-10-26: "it is missing the IJsselmeer"; "small islands … look like bugs".
        const { under, over } = chartLayers();
        expect(under.find((l) => l.id === 'chart-lakes').paint['fill-pattern']).toBe('chart-sea');
        const land = JSON.stringify(under.find((l) => l.id === 'land').paint['fill-opacity']);
        const ink = JSON.stringify(over.find((l) => l.id === 'coast-bold').paint['line-opacity']);
        expect(ink).toContain('["has","lake"]');              // a lake's ring follows the lake rule, any other the islet rule
        for (const [, km2] of [...ISLET_KM2, ...LAKE_KM2]) expect(ink).toContain(String(km2));
        expect(land).toContain('"k"');                        // story islands are always kept
        expect(ISLET_KM2.at(-1)[1]).toBe(0);                    // close in, every island is drawn
        // Bart 12-01: Cyprus (9 200 km²) and Crete (8 300 km²) must never disappear; 5 000 km² and up show at every zoom.
        for (const [, km2] of ISLET_KM2) expect(km2).toBeLessThanOrEqual(5000);
        for (let i = 1; i < ISLET_KM2.length; i++) expect(ISLET_KM2[i][1]).toBeLessThan(ISLET_KM2[i - 1][1]);
        // Bart 2026-11-21: "all the lakes are not blue". Lakes keep their own, lower size per zoom: Balkhash on a map of Asia.
        expect(JSON.stringify(under.find((l) => l.id === 'chart-lakes').paint['fill-opacity'])).toContain(String(LAKE_KM2[0][1]));
        expect(LAKE_KM2[0][1]).toBeLessThan(20000);
        expect(LAKE_KM2.at(-1)[1]).toBe(0);
        const dash = JSON.stringify(over.find((l) => l.id === 'chart-coast-dash').filter);
        expect(dash).toContain('["!",["has","lake"]]');      // no dash on lake shores
        expect(dash).toContain('["get","a"]');               // nor round islets (dash ticks read as sparkles)
    });

    it('leaves out the same islands as the baked glaze, so no shallows halo floats on empty sea', () => {
        const py = readFileSync(resolve(__dirname, '../../../scripts/build-chart-data.py'), 'utf8');
        const baked = JSON.parse(py.match(/^ISLET_KM2 = (\[.*\])$/m)[1].replace(/\(/g, '[').replace(/\)/g, ']'));
        expect(baked).toEqual(ISLET_KM2);
    });

    it('hands the coast to the detailed source at close range, each layer next to the one it replaces', () => {
        // Bart 2026-12-19: the Golden Horn was not on the map, so the chain across it could not be shown.
        const all = ids([...chartLayers().under, ...chartLayers().over]);
        const detail = detailCoastLayers(CHART, { source: 'chart-detail', minzoom: 7 });
        for (const { layer, before } of detail) {
            expect(all).toContain(before);
            expect(layer.minzoom).toBeGreaterThanOrEqual(6.5);
            expect(['chart-detail', 'chart-world', 'chart-wash-land-full']).toContain(layer.source);
        }
        // the coarse land and washes keep the chart's colour; only its lines stop
        for (const id of COARSE_COAST_LAYERS) expect(all).toContain(id);
        expect(COARSE_COAST_LAYERS).not.toContain('chart-wash-land');
        // sea over the smoothed land sits ABOVE the land wash, the real land under it
        expect(all.indexOf(detail.find((d) => d.layer.id === 'detail-water').before)).toBeGreaterThan(all.indexOf('chart-wash-land'));
        expect(detail.find((d) => d.layer.id === 'detail-land').before).toBe('chart-wash-land');
    });

    it('stops only what the full close-up plate hides: all of it under the opaque sea, or faded to nothing', () => {
        const under = ids(chartLayers().under);
        const detail = detailCoastLayers(CHART, { source: 'chart-detail', minzoom: 7 });
        const sea = detail.find((d) => d.layer.id === 'detail-sea');
        expect(sea.layer.paint['fill-opacity'].slice(-2)).toEqual([detailFullZoom(7), 1]);
        for (const id of HIDDEN_BY_DETAIL) {
            const gone = coarseHandover(CHART, 7)[id]?.['raster-opacity'].slice(-2);
            if (gone) expect(gone).toEqual([detailFullZoom(7), 0]);
            else expect(under.indexOf(id)).toBeLessThan(under.indexOf(sea.before));
            expect(under).toContain(id);
        }
        expect(HIDDEN_BY_DETAIL).not.toContain('land');
    });
});
