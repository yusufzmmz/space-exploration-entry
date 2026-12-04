// Motion: thrust with visible drift, a world's gravity bending the route, a free slingshot
// when the ship skims a world's edge, rock impacts, and docking at a station. Fuel only
// burns while thrusting — coasting and slingshots are free, which is the whole decision.
import { DOCK, GRAVITY, SHIP, STEP } from './config.js';
import { worldPosition } from './system.js';

/** Step the ship one fixed step. `thrust` is {x, y} in -1..1; returns events that happened. */
export function stepShip(ship, system, thrust, dt) {
  const events = [];
  const engine = ship.engine ?? 1;
  const thrusting = (thrust.x !== 0 || thrust.y !== 0) && ship.fuel > 0;
  if (thrusting) {
    const len = Math.hypot(thrust.x, thrust.y) || 1;
    ship.vx += (thrust.x / len) * SHIP.thrust * engine * dt;
    ship.vy += (thrust.y / len) * SHIP.thrust * engine * dt;
    ship.fuel = Math.max(0, ship.fuel - SHIP.burnRate * dt);
    ship.flame = 1;
  } else {
    ship.flame = Math.max(0, ship.flame - dt * 4);
  }
  // Gravity: every world pulls inside its reach, strongest close in.
  for (const world of system.worlds) {
    const pos = worldPosition(world);
    const dx = pos.x - ship.x;
    const dy = pos.y - ship.y;
    const dist = Math.hypot(dx, dy) || 1;
    const reach = world.radius * GRAVITY.reach;
    if (dist < reach && dist > world.radius + 4) {
      const pull = GRAVITY.pull * (world.radius / dist) * dt;
      ship.vx += (dx / dist) * pull;
      ship.vy += (dy / dist) * pull;
      // Slingshot: skimming the edge throws the ship onward, free.
      const slingBand = world.radius * GRAVITY.slingRadius;
      if (dist < slingBand && ship.slingReady <= 0) {
        const speed = Math.hypot(ship.vx, ship.vy) || 1;
        const boost = GRAVITY.slingBoost * (ship.sling ?? 1);
        ship.vx = (ship.vx / speed) * (speed + boost);
        ship.vy = (ship.vy / speed) * (speed + boost);
        ship.slingReady = GRAVITY.slingCooldown;
        events.push({ type: 'sling', world: world.name, boost: Math.round(boost) });
      }
    }
    // A world is solid: bouncing off it costs hull, with a grace period so one bad
    // approach cannot shred the ship in a second.
    ship.bumpCooldown = Math.max(0, (ship.bumpCooldown ?? 0) - dt);
    if (dist < world.radius + SHIP.radius) {
      const nx = (ship.x - pos.x) / dist;
      const ny = (ship.y - pos.y) / dist;
      ship.x = pos.x + nx * (world.radius + SHIP.radius);
      ship.y = pos.y + ny * (world.radius + SHIP.radius);
      const into = ship.vx * nx + ship.vy * ny;
      if (into < 0) {
        ship.vx -= 1.6 * into * nx;
        ship.vy -= 1.6 * into * ny;
        if (ship.bumpCooldown <= 0) {
          ship.hull = Math.max(0, ship.hull - 6);
          ship.bumpCooldown = 1.0;
          events.push({ type: 'bump', world: world.name });
        }
      }
    }
  }
  ship.slingReady = Math.max(0, (ship.slingReady ?? 0) - dt);
  // Drift: velocity decays slowly, so the ship keeps gliding after a burn.
  const damp = Math.pow(1 - SHIP.damping * 0.25, dt * 60);
  ship.vx *= damp;
  ship.vy *= damp;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // The chart's edge is a soft wall: the system ends where the chart ends.
  if (ship.x < 20 || ship.x > 1260 || ship.y < 20 || ship.y > 700) {
    ship.x = Math.min(1260, Math.max(20, ship.x));
    ship.y = Math.min(700, Math.max(20, ship.y));
    ship.vx *= -0.4;
    ship.vy *= -0.4;
    events.push({ type: 'edge' });
  }
  // Rocks: a hit costs hull and knocks the ship aside. A short grace period after a
  // hit keeps one belt crossing from shredding the ship outright.
  ship.rockCooldown = Math.max(0, (ship.rockCooldown ?? 0) - dt);
  for (const rock of system.asteroids) {
    const rx = 640 + Math.cos(rock.angle) * rock.orbit;
    const ry = 360 + Math.sin(rock.angle) * rock.orbit;
    const dx = ship.x - rx;
    const dy = ship.y - ry;
    const dist = Math.hypot(dx, dy);
    if (dist < rock.radius + SHIP.radius && ship.rockCooldown <= 0) {
      ship.hull = Math.max(0, ship.hull - SHIP.rockHit);
      ship.rockCooldown = 1.5;
      const push = 120 / (dist || 1);
      ship.vx += dx * push;
      ship.vy += dy * push;
      rock.angle += 0.6;
      events.push({ type: 'rock' });
    }
  }
  // Docking: close and slow near a world counts as docked at its station.
  ship.docked = null;
  for (const world of system.worlds) {
    const pos = worldPosition(world);
    const dist = Math.hypot(ship.x - pos.x, ship.y - pos.y);
    if (dist < world.radius + DOCK.radius && speed < 60) {
      ship.docked = world;
      ship.vx *= 0.9;
      ship.vy *= 0.9;
      break;
    }
  }
  return events;
}

/** Fresh ship state, parked at the first world's station. */
export function freshShip(shipDef, system) {
  const home = worldPosition(system.worlds[0]);
  return {
    def: shipDef,
    x: home.x + system.worlds[0].radius + 30,
    y: home.y,
    vx: 0,
    vy: 0,
    angle: 0,
    fuel: shipDef.tank,
    hull: SHIP.hull,
    flame: 0,
    slingReady: 0,
    docked: null,
    engine: shipDef.thrust,
    sling: shipDef.sling ?? 1,
    yield: shipDef.yield ?? 1,
    scan: shipDef.scan,
    shield: shipDef.shield,
  };
}

export { STEP };
