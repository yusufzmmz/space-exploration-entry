// The flare: the clock that makes every route a decision. A warning counts down, then a
// wave leaves the star and sweeps the chart. Open space hurts; a world's shadow — the far
// side of a world from the star — and a docked station shelter the ship. The wave is drawn
// as a ring, so the danger is always readable at a glance.
import { FLARE, SHIP, STAR } from './config.js';
import { worldPosition } from './system.js';

/** Fresh flare state for a run. */
export function freshFlare() {
  return {
    count: 0,
    phase: 'calm', // calm -> warning -> wave -> calm
    timer: FLARE.firstWarning,
    waveRadius: 0,
    hits: 0,
    // One hull hit per wave, however long the ship rides the front: the wave is a
    // moment of danger, not a drain that kills a ship standing still in it.
    hitTaken: false,
  };
}

/** Step the flare clock. Returns events (warning started, wave started, wave passed). */
export function stepFlare(flare, ship, system, dt) {
  const events = [];
  flare.timer -= dt;
  if (flare.phase === 'calm' && flare.timer <= 0) {
    flare.phase = 'warning';
    flare.timer = FLARE.warning;
    events.push({ type: 'flare-warning', seconds: FLARE.warning });
  } else if (flare.phase === 'warning' && flare.timer <= 0) {
    flare.phase = 'wave';
    flare.waveRadius = STAR.radius;
    flare.hitTaken = false;
    events.push({ type: 'flare-wave' });
  } else if (flare.phase === 'wave') {
    flare.waveRadius += FLARE.waveSpeed * dt;
    // The wave front passing the ship in open space burns the hull — once per wave.
    const dist = Math.hypot(ship.x - STAR.x, ship.y - STAR.y);
    if (!flare.hitTaken && Math.abs(dist - flare.waveRadius) < 14 && !isSheltered(ship, system)) {
      const damage = Math.round((SHIP.flareHit / (ship.shield ?? 1)) * (ship.flareShield ? 0.5 : 1));
      ship.hull = Math.max(0, ship.hull - damage);
      flare.hits += 1;
      flare.hitTaken = true;
      events.push({ type: 'flare-hit', damage });
    }
    if (flare.waveRadius > 560) {
      flare.phase = 'calm';
      flare.count += 1;
      flare.timer = FLARE.firstWarning;
      flare.waveRadius = 0;
      events.push({ type: 'flare-passed', count: flare.count });
    }
  }
  return events;
}

/** Sheltered when docked, or in a world's shadow from the star. */
export function isSheltered(ship, system) {
  if (ship.docked) return true;
  for (const world of system.worlds) {
    const pos = worldPosition(world);
    const toShip = Math.hypot(ship.x - STAR.x, ship.y - STAR.y);
    const toWorld = Math.hypot(pos.x - STAR.x, pos.y - STAR.y);
    if (toShip <= toWorld) continue;
    // The ship is beyond the world, near the star-world line: the world blocks the flare.
    const dx = ship.x - STAR.x;
    const dy = ship.y - STAR.y;
    const wx = pos.x - STAR.x;
    const wy = pos.y - STAR.y;
    const along = (dx * wx + dy * wy) / (toWorld || 1);
    const across = Math.abs(dx * wy - dy * wx) / (toWorld || 1);
    if (along > toWorld && across < world.radius * 1.4) return true;
  }
  return false;
}

/** Seconds until the next flare, for the HUD banner. */
export function flareCountdown(flare) {
  if (flare.phase === 'warning') return Math.max(0, Math.ceil(flare.timer));
  if (flare.phase === 'wave') return 0;
  return Math.max(0, Math.ceil(flare.timer));
}
