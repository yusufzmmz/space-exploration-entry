// LUMENFALL — draw the chart, the ship and the HUD. One job: rendering.
import { VIEW, STAR, CALLOUT, SHIP_SCALE } from './config.js';
import { clamp } from './random.js';
import { chartedCount, worldsCharted, anomaliesCharted } from './system.js';
import { cargoValue } from './economy.js';
import { flareClock, isSheltered } from './flare.js';

const RESOURCE_COLORS = { he3: '#7fe0ff', ferrite: '#d97b4f', xeno: '#c9a7ff' };

export function draw(ctx, state) {
  drawSpace(ctx, state);
  drawBelts(ctx, state);
  drawOrbits(ctx, state);
  drawWorlds(ctx, state);
  drawSites(ctx, state);
  drawAnomalies(ctx, state);
  drawFlare(ctx, state);
  drawPulse(ctx, state);
  drawShip(ctx, state);
  drawHud(ctx, state);
  drawLog(ctx, state);
  drawCallouts(ctx, state);
}

function drawSpace(ctx, state) {
  ctx.fillStyle = '#060a18';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  for (const s of state.system.starfield) {
    const a = 0.35 + 0.4 * Math.abs(Math.sin(state.time * 0.7 + s.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#dfe8ff';
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
  // Solenne: amber glow + core.
  const glow = ctx.createRadialGradient(STAR.x, STAR.y, 4, STAR.x, STAR.y, 90);
  glow.addColorStop(0, 'rgba(255,196,90,0.85)');
  glow.addColorStop(0.4, 'rgba(255,140,60,0.28)');
  glow.addColorStop(1, 'rgba(255,140,60,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(STAR.x, STAR.y, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffc45a';
  ctx.beginPath();
  ctx.arc(STAR.x, STAR.y, STAR.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath();
  ctx.arc(STAR.x - 6, STAR.y - 6, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('SOLENNE', STAR.x, STAR.y + STAR.r + 18);
}

function drawBelts(ctx, state) {
  for (const belt of state.system.belts) {
    ctx.strokeStyle = 'rgba(160,170,200,0.18)';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.ellipse(STAR.x, STAR.y, belt.orbit, belt.orbit * 0.92, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#8a8fa8';
    for (const rock of belt.rocks) {
      ctx.beginPath();
      ctx.arc(rock.x, rock.y, rock.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawOrbits(ctx, state) {
  ctx.strokeStyle = 'rgba(140,160,220,0.16)';
  ctx.lineWidth = 1;
  for (const world of state.system.worlds) {
    ctx.beginPath();
    ctx.ellipse(STAR.x, STAR.y, world.orbit, world.orbit * 0.92, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// Deterministic 0..1 hash for surface detail — same marks every frame.
function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

// Each world's kind is drawn, not just named: caps, cracks, facets, halos.
function drawSurface(ctx, world) {
  const { x, y, radius: r, kind, id } = world;
  if (kind === 'ice world' || kind === 'tundra world') {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.ellipse(x, y - r * 0.62, r * 0.62, r * 0.3, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'volcanic world' || kind === 'basalt world') {
    ctx.strokeStyle = kind === 'volcanic world' ? 'rgba(255,190,60,0.8)' : 'rgba(10,10,18,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const a = hash(id * 7 + i) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85);
      ctx.stroke();
    }
  } else if (kind === 'crystal world') {
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      const a = hash(id * 13 + i) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(a) * r * 0.8, y - Math.sin(a) * r * 0.8);
      ctx.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8);
      ctx.stroke();
    }
  } else if (kind === 'mist world') {
    ctx.strokeStyle = 'rgba(200,220,255,0.35)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.45, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'ocean world') {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.66, Math.PI * 1.05, Math.PI * 1.55);
    ctx.stroke();
  } else {
    // garden / forest / swamp / rust desert: speckle terrain.
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let i = 0; i < 6; i++) {
      const a = hash(id * 31 + i) * Math.PI * 2;
      const d = hash(id * 57 + i) * r * 0.62;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 2 + hash(id * 91 + i) * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawWorlds(ctx, state) {
  ctx.textAlign = 'center';
  for (const world of state.system.worlds) {
    ctx.fillStyle = world.color;
    ctx.beginPath();
    ctx.arc(world.x, world.y, world.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(world.x - world.radius * 0.3, world.y - world.radius * 0.3, world.radius * 0.45, 0, Math.PI * 2);
    ctx.fill();
    drawSurface(ctx, world);
    if (world.name === 'Tarnok') {
      ctx.strokeStyle = 'rgba(224,178,90,0.7)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(world.x, world.y, world.radius + 12, 6, -0.4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#e8ecff';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(world.name.toUpperCase(), world.x, world.y + world.radius + 14);
    if (world.station) {
      ctx.fillStyle = '#ffd166';
      ctx.font = '10px monospace';
      ctx.fillText('◈ STATION', world.x, world.y + world.radius + 27);
    }
    if (state.docked === world.id) {
      ctx.strokeStyle = '#7fe0a8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(world.x, world.y, world.radius + 8, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function drawSites(ctx, state) {
  for (const site of state.system.sites) {
    if (!site.charted) {
      ctx.fillStyle = 'rgba(220,230,255,0.55)';
      ctx.beginPath();
      ctx.arc(site.x, site.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    ctx.fillStyle = RESOURCE_COLORS[site.resource];
    ctx.beginPath();
    ctx.moveTo(site.x, site.y - 5);
    ctx.lineTo(site.x + 5, site.y);
    ctx.lineTo(site.x, site.y + 5);
    ctx.lineTo(site.x - 5, site.y);
    ctx.closePath();
    ctx.fill();
  }
  // Label the nearest charted site to the ship.
  let best = null;
  let bestD = 130;
  for (const site of state.system.sites) {
    if (!site.charted) continue;
    const d = Math.hypot(site.x - state.ship.x, site.y - state.ship.y);
    if (d < bestD) { best = site; bestD = d; }
  }
  if (best) {
    ctx.fillStyle = '#e8ecff';
    ctx.font = '11px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${best.name} · ${best.world}`, best.x + 10, best.y - 8);
  }
}

// Anomalies: gold diamonds, pulsing while uncharted, filled once found.
function drawAnomalies(ctx, state) {
  for (const anomaly of state.system.anomalies) {
    if (!anomaly.charted) {
      const pulse = 0.55 + 0.45 * Math.sin(state.time * 3 + anomaly.id * 1.7);
      ctx.strokeStyle = `rgba(255,179,230,${0.5 + 0.5 * pulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(anomaly.x, anomaly.y - 8);
      ctx.lineTo(anomaly.x + 8, anomaly.y);
      ctx.lineTo(anomaly.x, anomaly.y + 8);
      ctx.lineTo(anomaly.x - 8, anomaly.y);
      ctx.closePath();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffb3e6';
      ctx.beginPath();
      ctx.moveTo(anomaly.x, anomaly.y - 5);
      ctx.lineTo(anomaly.x + 5, anomaly.y);
      ctx.lineTo(anomaly.x, anomaly.y + 5);
      ctx.lineTo(anomaly.x - 5, anomaly.y);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Label the nearest anomaly to the ship, found or not.
  let best = null;
  let bestD = 130;
  for (const anomaly of state.system.anomalies) {
    const d = Math.hypot(anomaly.x - state.ship.x, anomaly.y - state.ship.y);
    if (d < bestD) { best = anomaly; bestD = d; }
  }
  if (best) {
    ctx.font = '11px monospace';
    ctx.textAlign = 'left';
    const label = best.charted ? `${best.name} · ${best.world}` : `? ${best.name} · ${best.world}`;
    // Dark backing so the label stays readable over worlds and labels.
    ctx.fillStyle = 'rgba(6,10,24,0.78)';
    ctx.fillRect(best.x + 9, best.y - 21, ctx.measureText(label).width + 6, 15);
    ctx.fillStyle = '#ffb3e6';
    ctx.fillText(label, best.x + 12, best.y - 10);
  }
}

function drawFlare(ctx, state) {
  const wave = state.flare.wave;
  if (!wave) return;
  ctx.strokeStyle = 'rgba(255,80,60,0.85)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(STAR.x, STAR.y, wave.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,80,60,0.25)';
  ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.arc(STAR.x, STAR.y, wave.r, 0, Math.PI * 2);
  ctx.stroke();
}

function drawPulse(ctx, state) {
  if (!state.pulse) return;
  ctx.strokeStyle = 'rgba(127,224,255,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(state.pulse.x, state.pulse.y, state.pulse.r, 0, Math.PI * 2);
  ctx.stroke();
}

function drawShip(ctx, state) {
  const ship = state.ship;
  // Trail.
  ctx.strokeStyle = ship.color;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ship.trail.forEach((p, i) => {
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();
  ctx.globalAlpha = 1;
  // Slingshot band hint when close to a world.
  for (const world of state.system.worlds) {
    const d = Math.hypot(ship.x - world.x, ship.y - world.y);
    if (d < world.radius * 4.2) {
      ctx.strokeStyle = 'rgba(127,224,255,0.35)';
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(world.x, world.y, world.radius * 3.0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  ctx.scale(SHIP_SCALE, SHIP_SCALE);
  if (ship.burning) {
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.moveTo(-12, 4);
    ctx.lineTo(-22 - Math.random() * 6, 0);
    ctx.lineTo(-12, -4);
    ctx.closePath();
    ctx.fill();
  }
  // Ship silhouette: dart with swept wings.
  ctx.fillStyle = ship.color;
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(-10, -9);
  ctx.lineTo(-5, 0);
  ctx.lineTo(-10, 9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0a0f22';
  ctx.beginPath();
  ctx.arc(4, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (state.docked !== null) {
    ctx.fillStyle = '#7fe0a8';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    const world = state.system.worlds[state.docked];
    ctx.fillText(`DOCKED — ${world.name.toUpperCase()} STATION`, ship.x, ship.y + 34);
  }
  if (isSheltered(state) && state.flare.wave) {
    ctx.fillStyle = '#7fe0a8';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SHELTERED', ship.x, ship.y - 26);
  }
}

function bar(ctx, x, y, w, frac, color, label, text) {
  ctx.fillStyle = 'rgba(10,15,34,0.85)';
  ctx.fillRect(x, y, w, 18);
  ctx.fillStyle = color;
  ctx.fillRect(x + 2, y + 2, (w - 4) * clamp(frac, 0, 1), 14);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`${label} ${text}`, x + 6, y + 13);
}

function drawHud(ctx, state) {
  const ship = state.ship;
  ctx.fillStyle = 'rgba(6,10,24,0.82)';
  ctx.fillRect(0, 0, VIEW.w, 34);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('LUMENFALL', 12, 22);
  ctx.fillStyle = '#9fb2e8';
  ctx.font = '12px monospace';
  ctx.fillText(`${state.modeLabel} · ${ship.name}`, 130, 22);
  bar(ctx, 330, 8, 150, ship.fuel / ship.tank, '#4ecb8f', 'FUEL', `${Math.round(ship.fuel)}/${ship.tank}`);
  bar(ctx, 492, 8, 150, ship.hull / 100, ship.hull > 50 ? '#7fe0ff' : '#ff8a5a', 'HULL', `${Math.round(ship.hull)}%`);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 13px monospace';
  ctx.fillText(`◈ ${state.credits}`, 656, 22);
  ctx.fillStyle = '#e8ecff';
  ctx.fillText(`CHART ${chartedCount(state.system)}/120`, 730, 22);
  ctx.fillText(`WORLDS ${worldsCharted(state.system)}/12`, 838, 22);
  ctx.fillStyle = '#ffb3e6';
  ctx.fillText(`ANOM ${anomaliesCharted(state.system)}/12`, 946, 22);
  ctx.fillStyle = state.flare.wave ? '#ff5a5a' : '#ff9a5a';
  ctx.fillText(flareClock(state), 1055, 22);
  if (state.shelterStreak > 0) {
    ctx.fillStyle = '#7fe0a8';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(`FLARELINE ×${state.shelterStreak}`, 1055, 52);
    ctx.font = 'bold 13px monospace';
  }
  const mm = String(Math.floor(state.time / 60)).padStart(2, '0');
  const ss = String(Math.floor(state.time % 60)).padStart(2, '0');
  ctx.fillStyle = '#9fb2e8';
  ctx.fillText(`${mm}:${ss}`, 1200, 22);

  // Resource strip, bottom right: hold, its base value, and trade profit.
  ctx.fillStyle = 'rgba(6,10,24,0.82)';
  ctx.fillRect(900, 686, 380, 34);
  ctx.fillStyle = '#e8ecff';
  ctx.font = '12px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`He-3 ${state.cargo.he3} · Fe ${state.cargo.ferrite} · Xe ${state.cargo.xeno} · Cargo ◈${cargoValue(state.cargo)} · Trade +◈${state.stats.tradeProfit}`, 912, 707);
  ctx.fillStyle = '#9fb2e8';
  ctx.fillText('Q scan · E dock · M contracts · T market · P pause', 12, 707);
}

function drawLog(ctx, state) {
  if (state.marketOpen) return; // the trade board covers the log's corner
  ctx.fillStyle = 'rgba(6,10,24,0.72)';
  ctx.fillRect(8, 520, 430, 158);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('— SHIP LOG —', 18, 540);
  ctx.fillStyle = '#dfe6ff';
  ctx.font = '12px monospace';
  state.log.slice(0, 5).forEach((line, i) => {
    ctx.globalAlpha = 1 - i * 0.16;
    ctx.fillText(line.slice(0, 62), 18, 560 + i * 20);
  });
  ctx.globalAlpha = 1;
}

function drawCallouts(ctx, state) {
  ctx.textAlign = 'center';
  state.callouts.forEach((c, i) => {
    const age = c.t;
    const alpha = age > 2.4 ? Math.max(0, 1 - (age - 2.4) / 0.6) : 1;
    ctx.globalAlpha = alpha;
    ctx.font = `bold ${CALLOUT.font}px monospace`;
    ctx.fillStyle = '#060a18';
    ctx.fillText(c.text, 642, 122 + i * CALLOUT.slot + 2);
    ctx.fillStyle = c.color;
    ctx.fillText(c.text, 640, 120 + i * CALLOUT.slot);
  });
  ctx.globalAlpha = 1;
}
