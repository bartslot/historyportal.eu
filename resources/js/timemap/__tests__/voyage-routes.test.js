import { describe, it, expect } from 'vitest';
import { voyageRoutes } from '../voyages.js';

// A lesson can carry a journey of its own (game_config.voyage_def) that the catalogue does not have:
// the caravan road from Tana to Almaliq. The renderer only drew catalogue journeys, so the traveller
// of a lesson's own journey was never placed and the player crashed reading its position.
const caravan = {
  id: 'caravan-test',
  name: 'Tana to Almaliq',
  show_from: 1300,
  show_to: 1400,
  waypoints: [[39.42, 47.11], [48.03, 46.35], [59.16, 42.33]],
  legs: [{ depart: '1341-04-01', arrive: '1341-05-01', wp: [0, 2], transport: 'horse' }],
  fleet: [{ name: 'Red team', masts: 2, flagship: true }],
};

describe('voyageRoutes', () => {
  it('adds a lesson journey the catalogue does not have', () => {
    const route = voyageRoutes(caravan).find((v) => v.id === 'caravan-test');

    expect(route).toBeTruthy();
    expect(route.waypoints).toEqual(caravan.waypoints);
    expect(route.legs).toEqual(caravan.legs);
    expect(route.fleet).toEqual(caravan.fleet);
    expect(route.coords.length).toBeGreaterThan(caravan.waypoints.length);
  });

  it('does not add a second copy of a catalogue journey', () => {
    const edited = { id: 'tasman-1642', waypoints: [[106.9, -5.9], [105, -6.9]] };

    expect(voyageRoutes(edited).filter((v) => v.id === 'tasman-1642')).toHaveLength(1);
  });

  it('is the catalogue alone without a usable journey', () => {
    const n = voyageRoutes().length;

    expect(voyageRoutes(null)).toHaveLength(n);
    expect(voyageRoutes({ id: 'one-point', waypoints: [[0, 0]] })).toHaveLength(n);
  });
});
