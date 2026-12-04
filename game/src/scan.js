// LUMENFALL — the scan pulse: reveal the nearest site, log the find.
// One job: scanning and discovery.
import { SCAN, SITE_YIELD } from './config.js';
import { RESOURCE_NAMES, cargoRoom } from './economy.js';

export function doScan(state) {
  if (state.scanCooldown > 0) return null;
  state.scanCooldown = SCAN.cooldown;
  const ship = state.ship;
  state.pulse = { x: ship.x, y: ship.y, r: 8 };
  let best = null;
  let bestD = Infinity;
  for (const site of state.system.sites) {
    if (site.charted) continue;
    const d = Math.hypot(site.x - ship.x, site.y - ship.y);
    if (d <= ship.scan && d < bestD) {
      best = site;
      bestD = d;
    }
  }
  if (!best) {
    state.log.unshift('Scan: nothing new in range.');
    state.log.length = Math.min(state.log.length, 5);
    return null;
  }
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

export function updatePulse(state, dt) {
  if (!state.pulse) return;
  state.pulse.r += SCAN.speed * dt;
  if (state.pulse.r > state.ship.scan + 30) state.pulse = null;
}
