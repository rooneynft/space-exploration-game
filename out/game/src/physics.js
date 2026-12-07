// Starlight Prospectors — physics: the survey ship Kestrel.
// One clear job: thrust, drift and fuel. The ship has inertia: thrust
// adds velocity in the nose direction, drag bleeds it slowly, and the
// world edges push the ship back in. No fuel, no thrust — drift only.
// Mouse coordinates arrive already converted to view space (main.js does
// the canvas-to-view conversion, so physics never touches the screen).

import {
  SHIP_THRUST, SHIP_TURN, SHIP_DRAG, SHIP_RADIUS,
  FUEL_BURN, FUEL_MAX, WORLD_W, WORLD_H, VIEW_W, VIEW_H,
} from './config.js';

export function createShip(x, y) {
  return {
    x, y, vx: 0, vy: 0, angle: -Math.PI / 2,
    fuel: FUEL_MAX, thrusting: false,
  };
}

// Steer toward the pointer when the mouse moved, else turn with A/D.
// Thrust burns fuel; without it the ship keeps drifting on its velocity.
export function updateShip(ship, input, dt) {
  if (input.mouseSteer) {
    const sx = ship.x - cameraX(ship) + VIEW_W / 2;
    const sy = ship.y - cameraY(ship) + VIEW_H / 2;
    const want = Math.atan2(input.viewMouseY - sy, input.viewMouseX - sx);
    ship.angle = turnToward(ship.angle, want, SHIP_TURN * dt);
  } else {
    if (input.left) ship.angle -= SHIP_TURN * dt;
    if (input.right) ship.angle += SHIP_TURN * dt;
  }
  ship.thrusting = false;
  if (input.thrust && ship.fuel > 0) {
    ship.vx += Math.cos(ship.angle) * SHIP_THRUST * dt;
    ship.vy += Math.sin(ship.angle) * SHIP_THRUST * dt;
    ship.fuel = Math.max(0, ship.fuel - FUEL_BURN * dt);
    ship.thrusting = true;
  }
  const drag = Math.max(0, 1 - SHIP_DRAG * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // Soft world edges: bounce back in instead of leaving the map.
  if (ship.x < SHIP_RADIUS) { ship.x = SHIP_RADIUS; ship.vx = Math.abs(ship.vx) * 0.6; }
  if (ship.x > WORLD_W - SHIP_RADIUS) { ship.x = WORLD_W - SHIP_RADIUS; ship.vx = -Math.abs(ship.vx) * 0.6; }
  if (ship.y < SHIP_RADIUS) { ship.y = SHIP_RADIUS; ship.vy = Math.abs(ship.vy) * 0.6; }
  if (ship.y > WORLD_H - SHIP_RADIUS) { ship.y = WORLD_H - SHIP_RADIUS; ship.vy = -Math.abs(ship.vy) * 0.6; }
}

export function turnToward(angle, target, maxStep) {
  let diff = target - angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  if (Math.abs(diff) <= maxStep) return target;
  return angle + Math.sign(diff) * maxStep;
}

// Camera helpers, kept here so physics and render agree on the view.
export function cameraX(ship) {
  return Math.max(VIEW_W / 2, Math.min(WORLD_W - VIEW_W / 2, ship.x));
}
export function cameraY(ship) {
  return Math.max(VIEW_H / 2, Math.min(WORLD_H - VIEW_H / 2, ship.y));
}

export function distanceTo(ship, body) {
  return Math.hypot(body.x - ship.x, body.y - ship.y) - body.r;
}
