// Starlight Prospectors — tuning and the Veyra star system.
// One clear job: every number and name the game is built from, so the
// world, physics and renderer all read the same truth.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const WORLD_W = 4200;
export const WORLD_H = 3000;

export const SHIP_THRUST = 340;      // px/s^2 while thrusting
export const SHIP_TURN = 4.6;        // rad/s toward the pointer
export const SHIP_DRAG = 0.22;       // velocity lost per second, keeps drift gentle
export const SHIP_RADIUS = 14;
export const FUEL_BURN = 2.6;        // fuel per second of thrust
export const FUEL_MAX = 100;
export const SCAN_RANGE = 520;       // px: scan answers bodies inside this ring
export const DOCK_RANGE = 96;        // px from a body's edge: close enough to dock
export const GOAL_CREDITS = 500;     // expedition complete at this many credits

// A body is a place worth reaching: name, position, size, look and what
// docking there yields. kind decides the harvest: ore, ice, gas, fuel or
// artifact. value is what one harvest is worth in credits when sold.
export const BODIES = [
  { id: 'home',   name: 'Haven Station', kind: 'station',  x: 2100, y: 1500, r: 52, color: '#8fe3ff', ring: false, resource: 'fuel',   amount: 60, value: 0,   blurb: 'Home base — refuel and sell cargo' },
  { id: 'veskara', name: 'Veskara',      kind: 'planet',   x: 700,  y: 620,  r: 74, color: '#e07a4f', ring: true,  resource: 'ore',    amount: 45, value: 90,  blurb: 'Rust-red deserts, rich ore veins' },
  { id: 'talos',   name: 'Talos Minor',  kind: 'moon',     x: 1150, y: 1750, r: 40, color: '#b9c4d6', ring: false, resource: 'ore',    amount: 30, value: 60,  blurb: 'Cratered moon, exposed ore seams' },
  { id: 'nyx',     name: 'Nyx',          kind: 'planet',   x: 3300, y: 700,  r: 88, color: '#7a5fd0', ring: true,  resource: 'gas',    amount: 50, value: 100, blurb: 'Violet gas giant — scoopable clouds' },
  { id: 'glace',   name: 'Glacé',        kind: 'planet',   x: 3500, y: 2250, r: 66, color: '#aee6f5', ring: false, resource: 'ice',    amount: 40, value: 80,  blurb: 'Frozen oceans under a pale sun' },
  { id: 'ember',   name: 'Ember',        kind: 'planet',   x: 900,  y: 2600, r: 58, color: '#ff9a3d', ring: false, resource: 'gas',    amount: 35, value: 70,  blurb: 'Volcanic world, venting gas' },
  { id: 'relic',   name: 'The Relic',    kind: 'artifact', x: 2650, y: 420,  r: 46, color: '#ffd76a', ring: false, resource: 'artifact', amount: 1, value: 150, blurb: 'Ancient structure — one artifact' },
  { id: 'hollow',  name: 'Hollow Rock',  kind: 'asteroid', x: 1750, y: 2350, r: 44, color: '#9a8a6a', ring: false, resource: 'artifact', amount: 1, value: 150, blurb: 'Hollow asteroid — something inside' },
  { id: 'mira',    name: 'Mira',         kind: 'planet',   x: 2650, y: 1950, r: 62, color: '#5fc98a', ring: false, resource: 'ice',    amount: 35, value: 70,  blurb: 'Green shallows, fresh water ice' },
];

// Free-floating fuel canisters: small pickups that keep a long route alive.
export const CANISTERS = [
  { x: 1450, y: 1050 }, { x: 2900, y: 1150 }, { x: 2050, y: 600 },
  { x: 3100, y: 1650 }, { x: 1300, y: 2350 }, { x: 3800, y: 1500 },
];
export const CANISTER_FUEL = 25;

// Scan costs nothing but has a cooldown, so scanning is a decision, not spam.
export const SCAN_COOLDOWN = 2.5;

// Points for the score line: credits are the goal, discoveries the story.
export const SCORE_PER_DISCOVERY = 25;
