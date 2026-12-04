// The scan: a pulse that answers. It reaches out from the ship, and the nearest undiscovered
// site on the nearest world inside its range is revealed — logged, paid in resource, and
// marked on the chart. Scanning costs time (its cooldown) and a moment of stillness, so it
// is a choice made at a place, not a button held down.
import { SCAN } from './config.js';
import { worldPosition } from './system.js';

/** Fresh scanner: ready to ping. */
export function freshScan(ship) {
  return { cooldown: 0, pulse: 0, range: SCAN.range * (ship.scan ?? 1) };
}

/** Fire a scan. Returns the discovered site, or null when nothing answers. */
export function fireScan(scanner, ship, system, log) {
  if (scanner.cooldown > 0) return null;
  scanner.cooldown = SCAN.cooldown;
  scanner.pulse = SCAN.pulse;
  let best = null;
  let bestDist = Infinity;
  for (const world of system.worlds) {
    const pos = worldPosition(world);
    const dist = Math.hypot(ship.x - pos.x, ship.y - pos.y);
    if (dist > scanner.range + world.radius) continue;
    const site = world.sites.find((s) => !s.found);
    if (!site) continue;
    if (dist < bestDist) {
      bestDist = dist;
      best = { site, world };
    }
  }
  if (!best) return null;
  const { site, world } = best;
  site.found = true;
  const amount = Math.round(site.amount * (ship.yield ?? 1));
  log.push({
    time: null,
    text: `Found ${site.name} — +${amount} ${resourceName(site.resource)}`,
  });
  return { site, world, amount };
}

/** Step the scanner's cooldown and pulse fade. */
export function stepScan(scanner, dt) {
  scanner.cooldown = Math.max(0, scanner.cooldown - dt);
  scanner.pulse = Math.max(0, scanner.pulse - dt);
}

export function resourceName(key) {
  return { helium: 'Helium-3', ferrite: 'Ferrite', xenocrystal: 'Xenocrystal' }[key] ?? key;
}
