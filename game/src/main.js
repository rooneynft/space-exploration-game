// Starlight Prospectors — main: the game loop and the rules.
// One clear job: run the game. A fixed 60-steps-per-second simulation
// (title, play, pause, complete, failed), scanning, docking, harvesting,
// selling at Haven Station, the discovery log and the win/lose calls.
// Screenshot staging: ?shot=title|survey|discovery|complete freezes one
// fixed state for the camera (see shots.js).

import { VIEW_W, VIEW_H, GOAL_CREDITS, SCAN_RANGE, DOCK_RANGE, SCAN_COOLDOWN, CANISTER_FUEL, FUEL_MAX, SCORE_PER_DISCOVERY } from './config.js';
import { buildWorld, nearestBody, bodiesInScanRange, discoveredCount } from './world.js';
import { createShip, updateShip, distanceTo } from './physics.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number(params.get('seed') || 0);

const input = createInput(canvas);
const renderer = createRenderer(canvas);
const audio = createAudio();

let state;

function freshState() {
  const world = buildWorld();
  return {
    mode: 'title',
    world,
    ship: createShip(2100, 1500),
    cargo: { ore: 0, ice: 0, gas: 0, artifacts: 0, credits: 0 },
    elapsed: 0,
    log: [],
    banner: null,
    bannerAge: 0,
    scanPulse: 0,
    scanCooldown: 0,
    dockTarget: null,
    endLines: [],
    statusText: 'Press ENTER or CLICK to launch the Kestrel.',
    strandedTime: 0,
    score: 0,
  };
}

function addLog(text, good) {
  state.log.push({ text, good: !!good });
  if (state.log.length > 40) state.log.shift();
}

function showBanner(title, sub) {
  state.banner = { title, sub };
  state.bannerAge = 0;
}

function fmtTime(t) {
  const m = Math.floor(t / 60), s = Math.floor(t % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function startExpedition() {
  state.mode = 'play';
  state.elapsed = 0;
  audio.unlock();
  addLog('00:00 — Left Haven Station, fuel full');
  state.statusText = 'Survey the Veyra system: scan planets, dock, harvest.';
}

function doScan() {
  if (state.scanCooldown > 0) return;
  state.scanCooldown = SCAN_COOLDOWN;
  state.scanPulse = 0.01;
  audio.scan();
  const found = bodiesInScanRange(state.world, state.ship.x, state.ship.y, SCAN_RANGE)
    .filter((b) => !b.scanned);
  for (const b of found) {
    b.scanned = true;
    state.score += SCORE_PER_DISCOVERY;
    addLog(`${fmtTime(state.elapsed)} — Scanned ${b.name}: ${b.blurb.toLowerCase()}`);
  }
  if (found.length > 0) {
    showBanner(`SCANNED: ${found.map((b) => b.name).join(', ')}`, `${found.length} new ${found.length === 1 ? 'body' : 'bodies'} charted — ${discoveredCount(state.world)} of 9 found`);
    state.statusText = `${found.length} new ${found.length === 1 ? 'body' : 'bodies'} scanned. Fly close and press E to dock.`;
  } else {
    state.statusText = 'Scan complete — nothing new in range. Fly further out.';
  }
}

function doDock() {
  const target = state.dockTarget;
  if (!target) return;
  if (target.kind === 'station') {
    const sale = state.cargo.ore * 2 + state.cargo.ice * 2 + state.cargo.gas * 2;
    state.ship.fuel = FUEL_MAX;
    state.cargo.credits += sale;
    state.cargo.ore = 0; state.cargo.ice = 0; state.cargo.gas = 0;
    audio.dock();
    addLog(`${fmtTime(state.elapsed)} — Docked Haven Station: refuelled, sold cargo +${sale} credits`, sale > 0);
    showBanner('HAVEN STATION', sale > 0 ? `Refuelled to 100 — sold cargo for +${sale} credits` : 'Refuelled to 100');
    state.statusText = 'Refuelled at Haven Station. Head back out — the far planets pay best.';
    checkComplete();
    return;
  }
  if (target.harvested) {
    state.statusText = `${target.name} is already harvested.`;
    return;
  }
  target.harvested = true;
  audio.dock();
  if (target.resource === 'artifact') {
    state.cargo.artifacts += 1;
    state.cargo.credits += target.value;
    addLog(`${fmtTime(state.elapsed)} — ARTIFACT RECOVERED at ${target.name}: +${target.value} credits`, true);
    showBanner('ARTIFACT RECOVERED', `${target.name} — ancient structure, +${target.value} credits`);
    audio.discover();
  } else {
    state.cargo[target.resource] += target.amount;
    addLog(`${fmtTime(state.elapsed)} — Docked ${target.name}: +${target.amount} ${target.resource}`, true);
    showBanner(`HARVESTED ${target.name.toUpperCase()}`, `+${target.amount} ${target.resource} — sell it at Haven Station`);
    audio.pickup();
  }
  state.score += SCORE_PER_DISCOVERY;
  state.statusText = `${target.name} harvested. ${target.kind === 'station' ? '' : 'Sell the cargo at Haven Station.'}`;
  checkComplete();
}

function checkComplete() {
  if (state.mode === 'play' && state.cargo.credits >= GOAL_CREDITS) {
    state.mode = 'complete';
    state.endLines = [
      `${state.cargo.credits} credits banked — ${state.cargo.artifacts} artifacts, ${discoveredCount(state.world)} of 9 bodies surveyed`,
      `Time ${fmtTime(state.elapsed)}  •  Fuel left ${Math.round(state.ship.fuel)}  •  Kestrel is home safe`,
    ];
    state.statusText = `Expedition complete: ${state.cargo.credits} credits.`;
    audio.fanfare();
  }
}

function checkStranded(dt) {
  const speed = Math.hypot(state.ship.vx, state.ship.vy);
  if (state.ship.fuel <= 0 && speed < 15) {
    state.strandedTime += dt;
    if (state.strandedTime > 12) {
      state.mode = 'failed';
      state.endLines = [
        `Fuel ran out ${Math.round(state.ship.fuel)} — the Kestrel drifts dark`,
        `Credits banked ${state.cargo.credits} of ${GOAL_CREDITS}  •  Time ${fmtTime(state.elapsed)}`,
      ];
      state.statusText = 'Stranded: fuel ran out. Press ENTER to fly again.';
      audio.fail();
    }
  } else {
    state.strandedTime = 0;
  }
}

function step(dt) {
  input.poll();
  // Pointer position in view coordinates, for steering.
  const vm = renderer.toView(input.mouseX, input.mouseY);
  input.viewMouseX = vm.x;
  input.viewMouseY = vm.y;

  if (input.pausePressed && (state.mode === 'play' || state.mode === 'paused')) {
    state.mode = state.mode === 'play' ? 'paused' : 'play';
    state.statusText = state.mode === 'paused' ? 'Paused.' : 'Surveying the Veyra system.';
  }

  if (state.mode === 'title') {
    if (input.confirmPressed) startExpedition();
  } else if (state.mode === 'play') {
    state.elapsed += dt;
    state.scanCooldown = Math.max(0, state.scanCooldown - dt);
    if (state.scanPulse > 0) {
      state.scanPulse += dt / 0.8;
      if (state.scanPulse >= 1) state.scanPulse = 0;
    }
    if (state.banner) {
      state.bannerAge += dt;
      if (state.bannerAge > 2.6) state.banner = null;
    }
    updateShip(state.ship, input, dt);
    audio.thrust(state.ship.thrusting);
    if (input.scanPressed) doScan();
    // Docking: the nearest body whose edge is within reach.
    const near = nearestBody(state.world, state.ship.x, state.ship.y);
    state.dockTarget = near.gap <= DOCK_RANGE ? near.body : null;
    if (input.dockPressed) doDock();
    // Fuel canisters: fly through one to pick it up.
    for (const c of state.world.canisters) {
      if (!c.taken && Math.hypot(c.x - state.ship.x, c.y - state.ship.y) < 30) {
        c.taken = true;
        state.ship.fuel = Math.min(FUEL_MAX, state.ship.fuel + CANISTER_FUEL);
        audio.pickup();
        addLog(`${fmtTime(state.elapsed)} — Fuel canister: +${CANISTER_FUEL} fuel`, true);
        showBanner('FUEL CANISTER', `+${CANISTER_FUEL} fuel`);
      }
    }
    checkStranded(dt);
    // Low-fuel warning on the status line.
    if (state.ship.fuel < 20 && state.mode === 'play') {
      state.statusText = 'LOW FUEL — reach Haven Station or a canister (F) soon.';
    }
  } else if (state.mode === 'complete' || state.mode === 'failed') {
    if (input.confirmPressed) {
      state = freshState();
      startExpedition();
    }
  }
  input.clearPresses();
}

// Fixed-step loop: 60 simulation steps a second, render every frame.
// A staged shot (?shot=) freezes the simulation: the preset state is the
// picture, so no step runs and the flame, banner and scan ring stay put.
let last = performance.now();
let acc = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!shotName) {
    acc += dt;
    while (acc >= 1 / 60) {
      step(1 / 60);
      acc -= 1 / 60;
    }
  }
  renderer.render(state, now / 1000);
  requestAnimationFrame(frame);
}

state = freshState();
if (shotName) applyShot(state, shotName);
if (seedParam) state.statusText = `Staged shot: ${shotName} (seed ${seedParam}).`;
requestAnimationFrame(frame);
