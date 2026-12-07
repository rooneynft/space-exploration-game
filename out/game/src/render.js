// Starlight Prospectors — render: everything the player sees.
// One clear job: draw the starfield, planets, ship and overlays on the
// canvas, and keep the HUD numbers, log and banners in the DOM in sync.
// The view is always 1280x720 in game space, scaled to fit the window.

import { VIEW_W, VIEW_H, WORLD_W, WORLD_H, SCAN_RANGE, DOCK_RANGE } from './config.js';
import { cameraX, cameraY } from './physics.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const els = {
    fuel: document.getElementById('r-fuel'),
    ore: document.getElementById('r-ore'),
    ice: document.getElementById('r-ice'),
    gas: document.getElementById('r-gas'),
    art: document.getElementById('r-art'),
    credits: document.getElementById('r-credits'),
    time: document.getElementById('r-time'),
    logList: document.getElementById('log-list'),
    banner: document.getElementById('banner'),
    prompt: document.getElementById('prompt'),
    status: document.getElementById('status'),
  };
  let scale = 1, offsetX = 0, offsetY = 0;
  let bannerTimer = 0;

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    scale = Math.min(w / VIEW_W, h / VIEW_H);
    offsetX = (w - VIEW_W * scale) / 2;
    offsetY = (h - VIEW_H * scale) / 2;
  }
  window.addEventListener('resize', resize);
  resize();

  // Convert a canvas CSS-pixel pointer position into view coordinates.
  function toView(px, py) {
    return { x: (px - offsetX) / scale, y: (py - offsetY) / scale };
  }

  function drawStarfield(world, camX, camY, time) {
    ctx.fillStyle = '#04060f';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    for (const neb of world.nebulae) {
      const nx = neb.x - camX * 0.85, ny = neb.y - camY * 0.85;
      const g = ctx.createRadialGradient(nx, ny, 0, nx, ny, neb.r);
      g.addColorStop(0, `hsla(${neb.hue}, 70%, 45%, 0.24)`);
      g.addColorStop(1, 'hsla(0, 0%, 0%, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(nx - neb.r, ny - neb.r, neb.r * 2, neb.r * 2);
    }
    world.stars.forEach((layer, li) => {
      const par = 0.55 + li * 0.18;
      ctx.fillStyle = li === 2 ? '#cfe0ff' : '#8fa8d8';
      for (const s of layer) {
        const sx = s.x - camX * par, sy = s.y - camY * par;
        if (sx < -4 || sx > VIEW_W + 4 || sy < -4 || sy > VIEW_H + 4) continue;
        ctx.globalAlpha = 0.7 + 0.3 * Math.sin(time * 1.5 + s.twinkle);
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.globalAlpha = 1;
  }

  function drawBody(b, camX, camY, time) {
    const x = b.x - camX, y = b.y - camY;
    if (x < -b.r - 140 || x > VIEW_W + b.r + 140 || y < -b.r - 140 || y > VIEW_H + b.r + 140) return;
    if (b.ring) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.4);
      ctx.strokeStyle = b.color;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, 0, b.r * 1.7, b.r * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = 1;
    }
    const g = ctx.createRadialGradient(x - b.r * 0.35, y - b.r * 0.35, b.r * 0.1, x, y, b.r);
    g.addColorStop(0, lighten(b.color));
    g.addColorStop(1, shade(b.color));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, b.r, 0, Math.PI * 2);
    ctx.fill();
    // Craters and shade patches, fixed by the world's seed.
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (const c of b.craters) {
      ctx.beginPath();
      ctx.arc(x + c.dx * b.r, y + c.dy * b.r, c.r * b.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (b.kind === 'station') drawStationRing(x, y, b.r, time);
    if (b.kind === 'artifact') {
      ctx.fillStyle = '#fff3c4';
      ctx.font = `bold ${Math.round(b.r * 0.7)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', x, y);
    }
    // Name label under every body, so the map reads as places — only
    // when the label itself is on screen (a body at the edge keeps its
    // disc but never leaves a half-clipped label behind).
    const labelY = y + b.r + 8;
    if (x > 40 && x < VIEW_W - 40 && labelY > 48 && labelY < VIEW_H - 30) {
      ctx.fillStyle = '#dfe8ff';
      ctx.font = '600 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(b.name, x, labelY);
      if (b.scanned && !b.harvested) {
        ctx.fillStyle = '#ffd76a';
        ctx.font = '600 11px sans-serif';
        ctx.fillText(b.resource.toUpperCase() + ' • ' + b.amount, x, labelY + 17);
      }
      if (b.harvested) {
        ctx.fillStyle = '#7ddc8a';
        ctx.font = '600 11px sans-serif';
        ctx.fillText('HARVESTED', x, labelY + 17);
      }
    }
  }

  function drawStationRing(x, y, r, time) {
    ctx.strokeStyle = '#8fe3ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    const a = time * 0.8;
    ctx.fillStyle = '#ffd76a';
    for (let i = 0; i < 3; i++) {
      const ang = a + (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.arc(x + Math.cos(ang) * r * 0.72, y + Math.sin(ang) * r * 0.72, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCanister(c, camX, camY, time) {
    const x = c.x - camX, y = c.y - camY;
    if (x < -20 || x > VIEW_W + 20 || y < -20 || y > VIEW_H + 20) return;
    const bob = Math.sin(time * 2 + c.x) * 3;
    ctx.fillStyle = '#8fe3ff';
    ctx.fillRect(x - 7, y - 10 + bob, 14, 20);
    ctx.fillStyle = '#04060f';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('F', x, y + 1 + bob);
  }

  function drawShip(ship, camX, camY, time) {
    const x = ship.x - camX, y = ship.y - camY;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ship.angle + Math.PI / 2);
    if (ship.thrusting) {
      const flick = 14 + Math.sin(time * 40) * 5;
      const g = ctx.createLinearGradient(0, 12, 0, 12 + flick + 14);
      g.addColorStop(0, '#ffd76a');
      g.addColorStop(1, 'rgba(255, 90, 40, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-6, 12);
      ctx.lineTo(0, 12 + flick + 12);
      ctx.lineTo(6, 12);
      ctx.closePath();
      ctx.fill();
    }
    // Kestrel silhouette: a swept dart with twin wings.
    ctx.fillStyle = '#e8eefc';
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(10, 10);
    ctx.lineTo(4, 6);
    ctx.lineTo(0, 10);
    ctx.lineTo(-4, 6);
    ctx.lineTo(-10, 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4d7dff';
    ctx.beginPath();
    ctx.arc(0, -4, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawScanPulse(ship, camX, camY, pulse) {
    if (pulse <= 0) return;
    const x = ship.x - camX, y = ship.y - camY;
    ctx.strokeStyle = `rgba(143, 227, 255, ${Math.max(0, 1 - pulse)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, pulse * SCAN_RANGE, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawMinimap(world, ship) {
    const mw = 168, mh = 120, mx = VIEW_W - mw - 14, my = VIEW_H - mh - 34;
    ctx.fillStyle = 'rgba(6,12,30,0.78)';
    ctx.fillRect(mx - 6, my - 6, mw + 12, mh + 12);
    ctx.strokeStyle = '#4d7dff';
    ctx.lineWidth = 1;
    ctx.strokeRect(mx - 6, my - 6, mw + 12, mh + 12);
    for (const b of world.bodies) {
      ctx.fillStyle = b.harvested ? '#7ddc8a' : b.color;
      ctx.beginPath();
      ctx.arc(mx + (b.x / WORLD_W) * mw, my + (b.y / WORLD_H) * mh, b.scanned ? 4 : 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.save();
    ctx.translate(mx + (ship.x / WORLD_W) * mw, my + (ship.y / WORLD_H) * mh);
    ctx.rotate(ship.angle + Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4, 5);
    ctx.lineTo(-4, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawTitle(time) {
    ctx.fillStyle = 'rgba(4,6,15,0.8)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd76a';
    ctx.font = '800 54px sans-serif';
    ctx.fillText('STARLIGHT PROSPECTORS', VIEW_W / 2, 250);
    ctx.fillStyle = '#dfe8ff';
    ctx.font = '600 20px sans-serif';
    ctx.fillText('Pilot the survey ship Kestrel across the Veyra system.', VIEW_W / 2, 300);
    ctx.fillText('Scan planets, harvest ore, ice and gas, and bring home 500 credits.', VIEW_W / 2, 332);
    ctx.fillStyle = '#8fe3ff';
    ctx.font = '600 17px sans-serif';
    const blink = 0.6 + 0.4 * Math.sin(time * 3);
    ctx.globalAlpha = blink;
    ctx.fillText('Press ENTER or CLICK to launch  •  W thrust  •  Mouse steers  •  Q scan  •  E dock', VIEW_W / 2, 420);
    ctx.globalAlpha = 1;
  }

  function drawEnd(title, lines, accent) {
    ctx.fillStyle = 'rgba(4,6,15,0.82)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = '800 46px sans-serif';
    ctx.fillText(title, VIEW_W / 2, 260);
    ctx.fillStyle = '#dfe8ff';
    ctx.font = '600 19px sans-serif';
    lines.forEach((line, i) => ctx.fillText(line, VIEW_W / 2, 310 + i * 32));
    ctx.fillStyle = '#8fe3ff';
    ctx.font = '600 16px sans-serif';
    ctx.fillText('Press ENTER or CLICK to fly again', VIEW_W / 2, 310 + lines.length * 32 + 24);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(4,6,15,0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#dfe8ff';
    ctx.font = '800 40px sans-serif';
    ctx.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2);
  }

  function render(state, time) {
    const { world, ship } = state;
    const camX = cameraX(ship) - VIEW_W / 2;
    const camY = cameraY(ship) - VIEW_H / 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const dpr = canvas.width / window.innerWidth;
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, offsetX * dpr, offsetY * dpr);
    // Work in view space (1280x720): the transform maps it to device pixels.
    drawStarfield(world, camX, camY, time);
    for (const c of world.canisters) if (!c.taken) drawCanister(c, camX, camY, time);
    for (const b of world.bodies) drawBody(b, camX, camY, time);
    drawShip(ship, camX, camY, time);
    drawScanPulse(ship, camX, camY, state.scanPulse);
    drawMinimap(world, ship);
    if (state.mode === 'title') drawTitle(time);
    if (state.mode === 'complete') drawEnd('EXPEDITION COMPLETE', state.endLines, '#ffd76a');
    if (state.mode === 'failed') drawEnd('STRANDED IN THE VOID', state.endLines, '#ff6b5e');
    if (state.mode === 'paused') drawPaused();
    updateHud(state, time);
  }

  function updateHud(state, time) {
    const { ship, cargo, elapsed } = state;
    els.fuel.textContent = Math.round(ship.fuel);
    els.fuel.className = ship.fuel < 20 ? 'warn' : '';
    els.ore.textContent = cargo.ore;
    els.ice.textContent = cargo.ice;
    els.gas.textContent = cargo.gas;
    els.art.textContent = cargo.artifacts;
    els.credits.textContent = cargo.credits;
    const m = Math.floor(elapsed / 60), s = Math.floor(elapsed % 60);
    els.time.textContent = `${m}:${String(s).padStart(2, '0')}`;
    // Discovery log: newest first, at most 7 lines.
    const items = state.log.slice(-7).reverse();
    els.logList.innerHTML = items.map((e) => `<li class="${e.good ? 'good' : ''}">${e.text}</li>`).join('');
    // Discovery banner: fades after ~2.4 s.
    if (state.banner) {
      els.banner.innerHTML = `${state.banner.title}<small>${state.banner.sub}</small>`;
      els.banner.style.opacity = '1';
      bannerTimer = 2.4;
    } else if (bannerTimer > 0) {
      bannerTimer -= 1 / 60;
      if (bannerTimer <= 0) els.banner.style.opacity = '0';
    }
    // Context prompt: dock when in range of a body worth harvesting.
    if (state.dockTarget && state.mode === 'play') {
      els.prompt.style.display = 'block';
      els.prompt.textContent = state.dockTarget.harvested
        ? `${state.dockTarget.name} — already harvested`
        : `Press E to dock — ${state.dockTarget.name} (${state.dockTarget.resource.toUpperCase()} ${state.dockTarget.amount})`;
    } else {
      els.prompt.style.display = 'none';
    }
    els.status.textContent = state.statusText;
  }

  function lighten(hex) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, ((n >> 16) & 255) + 70);
    const g = Math.min(255, ((n >> 8) & 255) + 70);
    const b = Math.min(255, (n & 255) + 70);
    return `rgb(${r},${g},${b})`;
  }
  function shade(hex) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.max(0, ((n >> 16) & 255) - 60);
    const g = Math.max(0, ((n >> 8) & 255) - 60);
    const b = Math.max(0, (n & 255) - 60);
    return `rgb(${r},${g},${b})`;
  }

  return { render, resize, toView };
}
