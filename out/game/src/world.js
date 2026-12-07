// Starlight Prospectors — the world: the Veyra star system and its state.
// One clear job: build the map (planets, stations, canisters, stars) and
// keep track of what the player has found, scanned and harvested.

import { BODIES, CANISTERS, WORLD_W, WORLD_H } from './config.js';
import { makeRandom, range } from './random.js';

export const WORLD_SEED = 20261204;

export function buildWorld() {
  const rng = makeRandom(WORLD_SEED);
  const bodies = BODIES.map((b) => ({
    ...b,
    scanned: false,
    harvested: false,
    // Surface detail, fixed by the seed: crater dots and shade patches.
    craters: Array.from({ length: 9 }, () => ({
      dx: range(rng, -0.6, 0.6), dy: range(rng, -0.6, 0.6), r: range(rng, 0.06, 0.16),
    })),
  }));
  const canisters = CANISTERS.map((c) => ({ ...c, taken: false }));
  // Three parallax star layers, spread over a field larger than the world
  // so the camera never runs out of stars.
  const stars = [0, 1, 2].map((layer) => {
    const count = [420, 280, 150][layer];
    return Array.from({ length: count }, () => ({
      x: range(rng, -400, WORLD_W + 400),
      y: range(rng, -400, WORLD_H + 400),
      r: range(rng, 0.5, 1.4 + layer * 0.5),
      twinkle: range(rng, 0, Math.PI * 2),
    }));
  });
  // Soft nebula blobs, fixed by the seed, for depth behind the planets.
  const nebulae = Array.from({ length: 7 }, () => ({
    x: range(rng, 200, WORLD_W - 200),
    y: range(rng, 200, WORLD_H - 200),
    r: range(rng, 260, 520),
    hue: [265, 210, 340, 190][Math.floor(rng() * 4)],
  }));
  return { bodies, canisters, stars, nebulae };
}

export function nearestBody(world, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const b of world.bodies) {
    const d = Math.hypot(b.x - x, b.y - y) - b.r;
    if (d < bestD) { bestD = d; best = b; }
  }
  return { body: best, gap: bestD };
}

export function bodiesInScanRange(world, x, y, rangePx) {
  return world.bodies.filter((b) => Math.hypot(b.x - x, b.y - y) - b.r <= rangePx);
}

export function discoveredCount(world) {
  return world.bodies.filter((b) => b.scanned).length;
}

export function harvestedCount(world) {
  return world.bodies.filter((b) => b.harvested).length;
}
