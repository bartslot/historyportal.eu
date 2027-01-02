// Grows the street scene's plants off the main thread (plants.js): {list} in, one {key, plant} out per plant, its
// arrays handed over without a copy.
import { makePlant, plantData } from './plants.js';

self.onmessage = ({ data: { list } }) => {
  for (const [key, maker, args] of list) {
    try {
      const plant = plantData(makePlant(maker, args));
      self.postMessage({ key, plant }, [plant.position.buffer, plant.normal.buffer, plant.aCard.buffer, plant.aTone.buffer, plant.index.buffer]);
    } catch (e) {
      self.postMessage({ key, error: String(e?.message || e) });
    }
  }
};
