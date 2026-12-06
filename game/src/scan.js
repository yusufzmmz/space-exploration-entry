// LUMENFALL — the scan pulse: reveal the nearest site or anomaly, log the find.
// One job: scanning and discovery.
import { SCAN, SITE_YIELD } from './config.js';
import { RESOURCE_NAMES, cargoRoom } from './economy.js';

// Scanner overcharge (from an anomaly) widens the pulse for a while.
export function scanRange(state) {
  return state.ship.scan * (state.overcharge > 0 ? 1.5 : 1);
}

export function doScan(state) {
  if (state.scanCooldown > 0) return null;
  state.scanCooldown = SCAN.cooldown;
  const ship = state.ship;
  state.pulse = { x: ship.x, y: ship.y, r: 8 };
  const range = scanRange(state);
  let best = null;
  let bestD = Infinity;
  let bestIsAnomaly = false;
  for (const site of state.system.sites) {
    if (site.charted) continue;
    const d = Math.hypot(site.x - ship.x, site.y - ship.y);
    if (d <= range && d < bestD) {
      best = site;
      bestD = d;
      bestIsAnomaly = false;
    }
  }
  for (const anomaly of state.system.anomalies) {
    if (anomaly.charted) continue;
    const d = Math.hypot(anomaly.x - ship.x, anomaly.y - ship.y);
    if (d <= range && d < bestD) {
      best = anomaly;
      bestD = d;
      bestIsAnomaly = true;
    }
  }
  if (!best) {
    state.log.unshift('Scan: nothing new in range.');
    state.log.length = Math.min(state.log.length, 5);
    return null;
  }
  if (bestIsAnomaly) return chartAnomaly(state, best);
  return chartSite(state, best);
}

function chartSite(state, best) {
  best.charted = true;
  const amount = SITE_YIELD[best.resource];
  // The hold caps what is kept: a full hold charts the site but leaves the ore.
  const kept = Math.min(amount, cargoRoom(state));
  state.cargo[best.resource] = (state.cargo[best.resource] || 0) + kept;
  state.stats.sitesCharted += 1;
  const world = state.system.worlds[best.worldId];
  if (world) world.visited = true;
  const found = kept > 0
    ? `Found ${best.world} — ${best.name} — +${kept} ${RESOURCE_NAMES[best.resource]}`
    : `Found ${best.world} — ${best.name} — hold full, ${amount} ${RESOURCE_NAMES[best.resource]} left behind`;
  state.log.unshift(found);
  state.log.length = Math.min(state.log.length, 5);
  state.callouts.push({ text: kept > 0 ? `DISCOVERY! +${kept} ${RESOURCE_NAMES[best.resource]}` : 'DISCOVERY! Hold full — sell cargo', t: 0, color: '#ffd166' });
  return best;
}

// An anomaly is a one-off find whose effect changes the next move: fuel to
// burn now, a flare pushed back, a scanner running hot, a hull made whole.
function chartAnomaly(state, anomaly) {
  anomaly.charted = true;
  state.stats.anomalies += 1;
  const world = state.system.worlds[anomaly.worldId];
  if (world) world.visited = true;
  const ship = state.ship;
  let effect;
  if (anomaly.kind === 'fuel') {
    ship.fuel = Math.min(ship.tank, ship.fuel + anomaly.amount);
    effect = `+${anomaly.amount} FUEL`;
  } else if (anomaly.kind === 'credits') {
    state.credits += anomaly.amount;
    effect = `+◈${anomaly.amount}`;
  } else if (anomaly.kind === 'hull') {
    ship.hull = Math.min(100, ship.hull + anomaly.amount);
    effect = `HULL +${anomaly.amount}%`;
  } else if (anomaly.kind === 'flarechart') {
    state.flare.nextIn += anomaly.amount;
    effect = `NEXT FLARE +${anomaly.amount}s`;
  } else {
    // overcharge
    state.overcharge = anomaly.amount;
    effect = `SCAN ×1.5 FOR ${anomaly.amount}s`;
  }
  state.log.unshift(`Anomaly ${anomaly.world} — ${anomaly.name} — ${effect.toLowerCase()}`);
  state.log.length = Math.min(state.log.length, 5);
  state.callouts.push({ text: `ANOMALY! ${anomaly.name.toUpperCase()} — ${effect}`, t: 0, color: '#ffb3e6' });
  return anomaly;
}

export function updatePulse(state, dt) {
  if (!state.pulse) return;
  state.pulse.r += SCAN.speed * dt;
  if (state.pulse.r > scanRange(state) + 30) state.pulse = null;
}
