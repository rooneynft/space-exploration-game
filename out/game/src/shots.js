// Starlight Prospectors — shots: deterministic screenshot staging.
// One clear job: given ?shot=<name>, put the game into one fixed,
// readable state so each screenshot shows the game at its best —
// title, mid-flight survey, a discovery landing, mission complete.
// The states are fixed numbers, never random, so a shot is reproducible.

export const SHOT_NAMES = ['title', 'survey', 'discovery', 'complete'];

function logEntry(text, good) {
  return { text, good: !!good };
}

// Apply one staging preset to the live game state. Called once at load
// when the page carries ?shot=<name>; the game then renders that state.
export function applyShot(state, name) {
  const { world, ship, cargo } = state;
  const byId = (id) => world.bodies.find((b) => b.id === id);
  if (name === 'title') {
    state.mode = 'title';
    // Empty stretch of space: no planet behind the title text.
    ship.x = 2100; ship.y = 900; ship.vx = 0; ship.vy = 0; ship.angle = -Math.PI / 2;
    return;
  }
  if (name === 'survey') {
    state.mode = 'play';
    state.elapsed = 187;
    // Veskara sits up-centre, clear of the log (left) and the top bar.
    ship.x = 900; ship.y = 850; ship.vx = 60; ship.vy = -30; ship.angle = -0.9;
    ship.fuel = 62; ship.thrusting = true;
    cargo.ore = 45; cargo.ice = 40; cargo.gas = 0; cargo.artifacts = 0; cargo.credits = 170;
    byId('veskara').scanned = true; byId('veskara').harvested = true;
    byId('talos').scanned = true; byId('talos').harvested = true;
    byId('glace').scanned = true;
    byId('nyx').scanned = true;
    state.log = [
      logEntry('03:07 — Docked Veskara: +45 ore', true),
      logEntry('02:41 — Scanned Nyx: gas clouds, 50 units'),
      logEntry('02:12 — Docked Talos Minor: +30 ore', true),
      logEntry('01:38 — Scanned Glacé: frozen oceans, 40 ice'),
      logEntry('00:52 — Left Haven Station, fuel full'),
    ];
    state.statusText = 'Surveying the Veyra system: 4 of 9 bodies scanned.';
    return;
  }
  if (name === 'discovery') {
    state.mode = 'play';
    state.elapsed = 312;
    // Hollow Rock sits below-centre, clear of the banner up top.
    ship.x = 1750; ship.y = 2150; ship.vx = 20; ship.vy = 10; ship.angle = 1.5;
    ship.fuel = 41; ship.thrusting = false;
    cargo.ore = 75; cargo.ice = 40; cargo.gas = 50; cargo.artifacts = 1; cargo.credits = 320;
    byId('veskara').scanned = true; byId('veskara').harvested = true;
    byId('talos').scanned = true; byId('talos').harvested = true;
    byId('nyx').scanned = true; byId('nyx').harvested = true;
    byId('glace').scanned = true; byId('glace').harvested = true;
    byId('hollow').scanned = true; byId('hollow').harvested = true;
    state.scanPulse = 0.55;
    state.banner = { title: 'ARTIFACT RECOVERED', sub: 'Hollow Rock — hollow asteroid, +150 credits' };
    state.log = [
      logEntry('05:12 — ARTIFACT RECOVERED at Hollow Rock: +150 credits', true),
      logEntry('04:47 — Scanned Hollow Rock: something inside'),
      logEntry('04:02 — Docked Nyx: +50 gas', true),
      logEntry('03:07 — Docked Veskara: +45 ore', true),
      logEntry('02:12 — Docked Talos Minor: +30 ore', true),
    ];
    state.statusText = 'Artifact recovered at Hollow Rock. 6 of 9 bodies scanned.';
    return;
  }
  if (name === 'complete') {
    state.mode = 'complete';
    state.elapsed = 486;
    // Empty stretch of space behind the end screen, as on the title.
    ship.x = 2100; ship.y = 900; ship.vx = 0; ship.vy = 0; ship.angle = -Math.PI / 2;
    ship.fuel = 88;
    cargo.ore = 75; cargo.ice = 75; cargo.gas = 85; cargo.artifacts = 2; cargo.credits = 510;
    for (const b of world.bodies) { b.scanned = true; b.harvested = true; }
    state.log = [
      logEntry('08:06 — EXPEDITION COMPLETE: 510 credits', true),
      logEntry('07:41 — Artifact from Hollow Rock: +150 credits', true),
      logEntry('05:12 — Artifact from The Relic: +150 credits', true),
      logEntry('04:02 — Docked Nyx: +50 gas', true),
      logEntry('03:07 — Docked Veskara: +45 ore', true),
    ];
    state.endLines = [
      '510 credits banked — 2 artifacts, 9 of 9 bodies surveyed',
      'Time 8:06  •  Fuel left 88  •  Kestrel is home safe',
    ];
    state.statusText = 'Expedition complete: 510 credits.';
    return;
  }
}
