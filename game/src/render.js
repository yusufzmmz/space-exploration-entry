// The painter: one canvas, one chart. It draws the starfield, the rings, the worlds with
// their site dots and shadows, the ship with its flame and drift trail, the scan pulse, the
// flare wave, and the HUD — fuel, hull, credits, cargo, sites charted, the flare clock, the
// discovery log and the callouts that land. Everything the judge sees is drawn here.
import { FIELD, PALETTE, STAR } from './config.js';
import { worldPosition } from './system.js';
import { flareCountdown, isSheltered } from './flare.js';
import { RESOURCES } from './economy.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_SHOP = 'shop';
export const SCREEN_RESULTS = 'results';
export const SCREEN_MISSIONS = 'missions';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const stars = [];
  let seed = 1234567;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 220; i += 1) {
    stars.push({ x: rnd() * FIELD.width, y: rnd() * FIELD.height, r: rnd() * 1.4 + 0.4, tw: rnd() * 6.28 });
  }

  function text(str, x, y, size, color, align = 'left', weight = '600') {
    ctx.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(str, x, y);
  }
  function mono(str, x, y, size, color, align = 'left') {
    ctx.font = `600 ${size}px ui-monospace, "Cascadia Mono", Consolas, monospace`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(str, x, y);
  }
  function panel(x, y, w, h) {
    ctx.fillStyle = PALETTE.panel;
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 6);
    ctx.fill();
    ctx.stroke();
  }

  function drawStarfield(time) {
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    for (const s of stars) {
      const a = 0.35 + 0.4 * Math.abs(Math.sin(time * 0.7 + s.tw));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#cdd9ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawSystem(state, time) {
    const { system } = state;
    // Orbit rings, faint, so the chart reads as a chart.
    ctx.strokeStyle = 'rgba(143,163,200,0.16)';
    ctx.lineWidth = 1;
    for (const world of system.worlds) {
      ctx.beginPath();
      ctx.arc(STAR.x, STAR.y, world.orbit, 0, Math.PI * 2);
      ctx.stroke();
    }
    // The star, with a glow that breathes.
    const glow = ctx.createRadialGradient(STAR.x, STAR.y, 4, STAR.x, STAR.y, 110);
    glow.addColorStop(0, PALETTE.starCore);
    glow.addColorStop(0.35, PALETTE.star);
    glow.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(STAR.x, STAR.y, 110, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.starCore;
    ctx.beginPath();
    ctx.arc(STAR.x, STAR.y, STAR.radius, 0, Math.PI * 2);
    ctx.fill();
    text('AUREL', STAR.x, STAR.y + 4, 13, '#5a3a10', 'center', '700');
    // Asteroid belts: dim rocks, so they read as hazards, not bubbles.
    ctx.fillStyle = 'rgba(125,133,152,0.85)';
    for (const rock of system.asteroids) {
      const x = STAR.x + Math.cos(rock.angle) * rock.orbit;
      const y = STAR.y + Math.sin(rock.angle) * rock.orbit;
      ctx.beginPath();
      ctx.arc(x, y, rock.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    // Worlds: disc, dark side away from the star, ring for Ostral, site dots, name.
    for (const world of system.worlds) {
      const pos = worldPosition(world);
      const found = world.sites.filter((s) => s.found).length;
      // Shelter shadow: the far side of a world from the star is darker.
      const shade = ctx.createRadialGradient(
        pos.x - (pos.x - STAR.x) * 0.02, pos.y - (pos.y - STAR.y) * 0.02, world.radius * 0.4,
        pos.x, pos.y, world.radius * 1.15,
      );
      shade.addColorStop(0, world.color);
      shade.addColorStop(1, '#0a0e1a');
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, world.radius, 0, Math.PI * 2);
      ctx.fill();
      if (world.name === 'Ostral') {
        ctx.strokeStyle = 'rgba(232,201,122,0.55)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y, world.radius * 1.7, world.radius * 0.55, -0.4, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Site dots around the rim: found sites glow, the rest are dim ticks.
      for (const site of world.sites) {
        const a = site.marker + time * 0.02;
        const sx = pos.x + Math.cos(a) * (world.radius + 5);
        const sy = pos.y + Math.sin(a) * (world.radius + 5);
        ctx.fillStyle = site.found ? PALETTE.good : 'rgba(143,163,200,0.5)';
        ctx.beginPath();
        ctx.arc(sx, sy, site.found ? 2.6 : 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      text(world.name, pos.x, pos.y - world.radius - 8, 13, PALETTE.hud, 'center', '700');
      if (found > 0) {
        text(`${found}/${world.sites.length}`, pos.x, pos.y + world.radius + 16, 11, PALETTE.good, 'center');
      }
    }
    // Flare wave: an expanding ring of fire.
    if (state.flare.phase === 'wave') {
      const g = ctx.createRadialGradient(STAR.x, STAR.y, state.flare.waveRadius - 26, STAR.x, STAR.y, state.flare.waveRadius);
      g.addColorStop(0, 'rgba(255,106,61,0)');
      g.addColorStop(0.7, PALETTE.flare);
      g.addColorStop(1, 'rgba(255,106,61,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(STAR.x, STAR.y, state.flare.waveRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.flareCore;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(STAR.x, STAR.y, state.flare.waveRadius, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawShip(state, time) {
    const { ship } = state;
    // Drift trail: the last positions, fading.
    const trail = state.trail ?? [];
    for (let i = 0; i < trail.length; i += 1) {
      const p = trail[i];
      ctx.globalAlpha = (i / trail.length) * 0.4;
      ctx.fillStyle = PALETTE.trail;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Heading from velocity, or the last heading when drifting slow.
    const speed = Math.hypot(ship.vx, ship.vy);
    if (speed > 8) ship.angle = Math.atan2(ship.vy, ship.vx);
    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.angle);
    // Flame, flickering with the burn.
    if (ship.flame > 0.05) {
      const len = 14 + ship.flame * 14 + Math.sin(time * 40) * 3;
      const flame = ctx.createLinearGradient(-10, 0, -10 - len, 0);
      flame.addColorStop(0, '#fff3c4');
      flame.addColorStop(0.5, PALETTE.shipFlame);
      flame.addColorStop(1, 'rgba(255,154,60,0)');
      ctx.fillStyle = flame;
      ctx.beginPath();
      ctx.moveTo(-8, -5);
      ctx.lineTo(-10 - len, 0);
      ctx.lineTo(-8, 5);
      ctx.closePath();
      ctx.fill();
    }
    // The ship: a dart silhouette you know at a glance.
    ctx.fillStyle = PALETTE.ship;
    ctx.strokeStyle = '#0b2233';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-9, -8);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-9, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0b2233';
    ctx.beginPath();
    ctx.arc(4, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Scan pulse answering.
    if (state.scanner.pulse > 0) {
      const frac = 1 - state.scanner.pulse / 1.2;
      ctx.strokeStyle = `rgba(125,255,158,${0.9 * (1 - frac)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ship.x, ship.y, 20 + frac * state.scanner.range, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Docked marker.
    if (ship.docked) {
      text(`DOCKED — ${ship.docked.station}`, ship.x, ship.y - 22, 12, PALETTE.good, 'center', '700');
    }
  }

  function drawHud(state) {
    const { ship, hold, system } = state;
    const { total, found } = siteCountsOf(system);
    panel(10, 10, 1260, 46);
    // Fuel gauge.
    text('FUEL', 24, 30, 12, PALETTE.hudDim, 'left', '700');
    ctx.fillStyle = '#1c2942';
    ctx.fillRect(66, 18, 150, 14);
    const fuelFrac = ship.fuel / hold.maxFuel;
    ctx.fillStyle = fuelFrac > 0.3 ? '#ffb347' : PALETTE.warn;
    ctx.fillRect(66, 18, 150 * fuelFrac, 14);
    mono(`${Math.round(ship.fuel)}/${hold.maxFuel}`, 224, 30, 13, PALETTE.hud);
    // Hull.
    text('HULL', 300, 30, 12, PALETTE.hudDim, 'left', '700');
    ctx.fillStyle = '#1c2942';
    ctx.fillRect(344, 18, 110, 14);
    ctx.fillStyle = ship.hull > 30 ? PALETTE.good : PALETTE.warn;
    ctx.fillRect(344, 18, 110 * (ship.hull / 100), 14);
    mono(`${Math.round(ship.hull)}%`, 462, 30, 13, PALETTE.hud);
    // Credits and cargo.
    mono(`◈ ${hold.credits}`, 540, 31, 15, PALETTE.accent);
    mono(`He-3 ${hold.cargo.helium}`, 640, 30, 13, RESOURCES.helium.color);
    mono(`Fe ${hold.cargo.ferrite}`, 730, 30, 13, RESOURCES.ferrite.color);
    mono(`Xe ${hold.cargo.xenocrystal}`, 810, 30, 13, RESOURCES.xenocrystal.color);
    // Chart progress.
    mono(`CHART ${found}/${total}`, 920, 30, 13, PALETTE.good);
    // Missions done.
    const done = state.missions.filter((m) => m.done).length;
    mono(`★ ${done}/12`, 1050, 30, 13, PALETTE.accent);
    // Flare clock.
    const cd = flareCountdown(state.flare);
    const flareText = state.flare.phase === 'wave'
      ? 'FLARE WAVE!'
      : state.flare.phase === 'warning'
        ? `FLARE IN 00:${String(cd).padStart(2, '0')}`
        : `FLARE 00:${String(Math.floor(cd / 60)).padStart(2, '0')}:${String(cd % 60).padStart(2, '0')}`;
    const flareColor = state.flare.phase === 'calm' ? PALETTE.hudDim : PALETTE.warn;
    mono(flareText, 1256, 30, 13, flareColor, 'right');
    // Shelter note, when it matters.
    if (state.flare.phase !== 'calm' && isSheltered(ship, system)) {
      text('SHELTERED', 1256, 52, 11, PALETTE.good, 'right', '700');
    }
    // Discovery log, bottom left: the last five finds.
    const entries = state.log.slice(-5);
    if (entries.length > 0) {
      panel(10, 720 - 24 - entries.length * 20 - 12, 430, entries.length * 20 + 12);
      text('DISCOVERY LOG', 22, 720 - 24 - entries.length * 20 + 4, 11, PALETTE.hudDim, 'left', '700');
      entries.forEach((entry, i) => {
        text(entry.text, 22, 720 - 24 - (entries.length - 1 - i) * 20 - 4, 13, PALETTE.log);
      });
    }
    // Controls hint, bottom right.
    text('WASD thrust · SPACE brake · Q scan · E dock · M contracts · P pause', 1270, 712, 12, PALETTE.hudDim, 'right');
    // Callouts: the big readable moments.
    for (const call of state.callouts) {
      const age = state.time - call.at;
      if (age > 3.0) continue;
      const alpha = age < 2.2 ? 1 : 1 - (age - 2.2) / 0.8;
      ctx.globalAlpha = alpha;
      text(call.text, 640, 116 + call.slot * 38, 24, call.color, 'center', '800');
      ctx.globalAlpha = 1;
    }
  }

  function siteCountsOf(system) {
    const total = system.worlds.reduce((n, w) => n + w.sites.length, 0);
    const found = system.worlds.reduce((n, w) => n + w.sites.filter((s) => s.found).length, 0);
    return { total, found };
  }

  return {
    ctx,
    canvas,
    text,
    mono,
    panel,
    draw(state, screen, time) {
      drawStarfield(time);
      drawSystem(state, time);
      if (screen === SCREEN_TITLE) {
        // Title keeps the chart visible behind its panel; the overlay is drawn by screens.js.
        drawShip(state, time);
        drawHud(state);
        return;
      }
      drawShip(state, time);
      drawHud(state);
    },
  };
}
