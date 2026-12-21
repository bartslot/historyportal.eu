// Market mode on the lesson map (plan section 2, Flight): year 210, fly down past the Colosseum to the
// market, and put everything back on exit (year, camera, field of view). Imported only when asked for.
import { createMarket } from './index.js';
import layout from './market-layout.json';

const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * @param {{map: object, landmarks: object|null, setYear(y:number):void, getYear():number}} lm the renderLessonMap api
 * @returns {Promise<{exit():void, market:object}>}
 */
export async function openMarket(lm) {
  const { map } = lm;
  if (!lm.landmarks?.addStreetOverlay) throw new Error('the landmarks layer is not on the map yet');
  const before = { year: lm.getYear(), center: map.getCenter(), zoom: map.getZoom(), pitch: map.getPitch(), bearing: map.getBearing(), fov: map.getVerticalFieldOfView?.() };
  lm.setYear(layout.year);
  // MapLibre 6.14 loops for ever (getVisibleUnwrappedCoordinates) when the top of the picture looks exactly level:
  // pitch + fov/2 = 90 (seen on the Mac with fov 40 at pitch 70). The market keeps the default fov and lands
  // at pitch 74 (92.4 at the top edge), clear of it.
  map.setVerticalFieldOfView?.(36.87);
  // A market-only closer camera (plan 2.4): street mode stops at zoom 21, where Arissa was 70 px of 768.
  // The same scene transforms, only the map lets the camera come nearer; put back on exit.
  const maxZoomBefore = map.getMaxZoom();
  map.setMaxZoom(Math.max(maxZoomBefore, 22.6));
  // Arissa's FBX and clips, when they have been staged locally (scripts/rome-market/stage-arissa.mjs): never in git.
  const arissa = await fetch('/rome-market-local/arissa.json').then((r) => (r.ok ? r.json() : null)).catch(() => null);
  // ?neural: the NeDO awning trial (WebGPU only)
  const neural = typeof location !== 'undefined' && /[?&]neural\b/.test(location.search);
  const market = createMarket({ container: map.getContainer(), map, arissa, neural });
  let group = null, grounded = false;
  const remove = lm.landmarks.addStreetOverlay((pass) => {
    // the street group is rebuilt when better ground heights arrive: stand on the new one
    // (flat at the street's base until its heights are in, then again on the real ground)
    const heights = !!pass.group.userData.groundAt;
    if (pass.group !== group || heights !== grounded) { group = pass.group; grounded = heights; market.attach(group.userData); }
    if (group) market.frame(pass);
  });

  // Flight: district overview, then down over the western square, facing east with Arissa at the left third.
  const [lng, lat] = layout.origin;
  const quick = calm();
  const cancelled = { v: false };
  const cancel = () => { cancelled.v = true; };
  map.once('dragstart', cancel); map.once('wheel', cancel);
  const ease = (o) => new Promise((res) => { map.once('moveend', res); (quick ? map.jumpTo(o) : map.flyTo(o)); });
  await ease({ center: [12.4915, 41.8902], zoom: 17.2, pitch: 50, bearing: 70, duration: 4000 });
  // Facing east with Arissa (start [-4, 0]) at the left third: the centre sits 2 m east and 2.2 m south of her.
  const at = (x, z) => [lng + x / (111320 * Math.cos((lat * Math.PI) / 180)), lat - z / 110574];
  if (!cancelled.v) await ease({ center: at(-2, 2.2), zoom: 22.4, pitch: 74, bearing: 90, duration: 3000 });

  return {
    market,
    exit() {
      map.off('dragstart', cancel); map.off('wheel', cancel);
      remove();
      market.dispose();
      map.setMaxZoom(maxZoomBefore);
      lm.setYear(before.year);
      if (before.fov) map.setVerticalFieldOfView?.(before.fov);
      map.jumpTo({ center: before.center, zoom: before.zoom, pitch: before.pitch, bearing: before.bearing });
    },
  };
}
