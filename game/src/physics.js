// LUMENFALL — thrust, drift, gravity, slingshot, collisions, docking.
// One job: move the ship and resolve what it hits.
import { GRAVITY, HULL, STAR, FUEL, WRAP } from './config.js';
import { damageScale } from './economy.js';

export function dist(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

function applyGravity(ship, x, y, mass, dt) {
  const dx = x - ship.x;
  const dy = y - ship.y;
  const d2 = dx * dx + dy * dy;
  const d = Math.sqrt(d2) || 1;
  const pull = Math.min(mass / Math.max(d2, 400), 260);
  ship.vx += (dx / d) * pull * dt;
  ship.vy += (dy / d) * pull * dt;
}

export function stepShip(state, dt, input) {
  const ship = state.ship;
  if (state.docked) {
    ship.vx = 0;
    ship.vy = 0;
    return;
  }
  let ax = 0;
  let ay = 0;
  if (input.left) ax -= 1;
  if (input.right) ax += 1;
  if (input.up) ay -= 1;
  if (input.down) ay += 1;
  const manual = ax !== 0 || ay !== 0;
  if (manual) {
    state.autopilot = null;
    const len = Math.hypot(ax, ay);
    ax /= len;
    ay /= len;
    if (ship.fuel > 0) {
      ship.vx += ax * ship.thrust * dt;
      ship.vy += ay * ship.thrust * dt;
      ship.fuel = Math.max(0, ship.fuel - FUEL.burn * dt);
      state.stats.fuelUsed += FUEL.burn * dt;
      ship.burning = true;
      ship.angle = Math.atan2(ay, ax);
    } else {
      ship.burning = false;
    }
  } else if (state.autopilot) {
    steerAutopilot(state, dt);
  } else {
    ship.burning = false;
  }
  if (input.brake) {
    ship.vx *= Math.pow(0.12, dt);
    ship.vy *= Math.pow(0.12, dt);
  }

  applyGravity(ship, STAR.x, STAR.y, GRAVITY.star, dt);
  for (const world of state.system.worlds) {
    applyGravity(ship, world.x, world.y, GRAVITY.world, dt);
  }

  // Soft speed cap for plain thrust; slingshot may push past it.
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > GRAVITY.maxSpeed && !ship.slinging) {
    ship.vx *= GRAVITY.maxSpeed / speed;
    ship.vy *= GRAVITY.maxSpeed / speed;
  }
  if (ship.slinging) ship.slinging -= dt;

  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // The chart wraps at the edges: space goes on.
  if (ship.x < -WRAP) ship.x = 1280 + WRAP;
  if (ship.x > 1280 + WRAP) ship.x = -WRAP;
  if (ship.y < -WRAP) ship.y = 720 + WRAP;
  if (ship.y > 720 + WRAP) ship.y = -WRAP;

  checkWorlds(state, dt);
  checkRocks(state, dt);
  checkSlingshot(state, dt);

  ship.trail.push({ x: ship.x, y: ship.y });
  if (ship.trail.length > 26) ship.trail.shift();
}

function steerAutopilot(state, dt) {
  const ship = state.ship;
  const ap = state.autopilot;
  const dx = ap.x - ship.x;
  const dy = ap.y - ship.y;
  const d = Math.hypot(dx, dy);
  if (d < 14) {
    ship.vx *= Math.pow(0.05, dt);
    ship.vy *= Math.pow(0.05, dt);
    if (d < 6) state.autopilot = null;
    return;
  }
  const want = Math.min(150, d * 0.9);
  const tx = (dx / d) * want;
  const ty = (dy / d) * want;
  const steer = 2.2;
  ship.vx += (tx - ship.vx) * steer * dt;
  ship.vy += (ty - ship.vy) * steer * dt;
  if (ship.fuel > 0) {
    ship.fuel = Math.max(0, ship.fuel - 1.1 * dt);
    state.stats.fuelUsed += 1.1 * dt;
    ship.burning = true;
    ship.angle = Math.atan2(ship.vy, ship.vx);
  } else {
    ship.burning = false;
  }
}

function checkSlingshot(state, dt) {
  const ship = state.ship;
  for (const world of state.system.worlds) {
    const d = dist(ship.x, ship.y, world.x, world.y);
    const inner = world.radius * GRAVITY.slingRadius;
    const outer = world.radius * GRAVITY.slingReach;
    const cooled = (state.slingCooldown[world.id] || 0) <= 0;
    if (d > inner && d < outer && cooled) {
      const speed = Math.hypot(ship.vx, ship.vy) || 1;
      ship.vx += (ship.vx / speed) * GRAVITY.slingBoost;
      ship.vy += (ship.vy / speed) * GRAVITY.slingBoost;
      ship.slinging = 1.2;
      state.slingCooldown[world.id] = GRAVITY.slingCooldown;
      state.callouts.push({ text: `SLINGSHOT! +${GRAVITY.slingBoost} speed around ${world.name}`, t: 0, color: '#7fe0ff' });
      state.log.unshift(`Slingshot around ${world.name} — free speed.`);
      state.log.length = Math.min(state.log.length, 5);
    }
  }
  for (const id of Object.keys(state.slingCooldown)) {
    state.slingCooldown[id] -= dt;
  }
}

function checkRocks(state, dt) {
  const ship = state.ship;
  if (state.rockGrace > 0) {
    state.rockGrace -= dt;
    return;
  }
  for (const belt of state.system.belts) {
    for (const rock of belt.rocks) {
      if (dist(ship.x, ship.y, rock.x, rock.y) < rock.r + 9) {
        const dmg = Math.round(HULL.rockHit * damageScale(state));
        ship.hull = Math.max(0, ship.hull - dmg);
        ship.vx *= -0.45;
        ship.vy *= -0.45;
        state.rockGrace = HULL.rockGrace;
        state.callouts.push({ text: `ROCK HIT! −${dmg} hull`, t: 0, color: '#ff8a5a' });
        state.log.unshift(`Rock strike — hull ${ship.hull}%.`);
        state.log.length = Math.min(state.log.length, 5);
        return;
      }
    }
  }
}

function checkWorlds(state, dt) {
  const ship = state.ship;
  if (state.bumpGrace > 0) state.bumpGrace -= dt;
  for (const world of state.system.worlds) {
    const d = dist(ship.x, ship.y, world.x, world.y);
    if (d < world.radius + 9) {
      if (state.bumpGrace <= 0) {
        // Bounce off, no damage: a soft bump with a cooldown so it cannot repeat.
        const nx = (ship.x - world.x) / (d || 1);
        const ny = (ship.y - world.y) / (d || 1);
        const dot = ship.vx * nx + ship.vy * ny;
        if (dot < 0) {
          ship.vx -= 2 * dot * nx;
          ship.vy -= 2 * dot * ny;
        }
        ship.x = world.x + nx * (world.radius + 10);
        ship.y = world.y + ny * (world.radius + 10);
        state.bumpGrace = HULL.bumpGrace;
        state.callouts.push({ text: `BUMP! ${world.name} — no damage`, t: 0, color: '#e8e8ff' });
      }
    }
  }
}

export function tryDock(state) {
  const ship = state.ship;
  if (state.docked) {
    state.docked = null;
    state.shopOpen = false;
    state.log.unshift('Undocked. Engines warm.');
    state.log.length = Math.min(state.log.length, 5);
    return 'undocked';
  }
  for (const world of state.system.worlds) {
    if (dist(ship.x, ship.y, world.x, world.y) < world.radius + 60) {
      state.docked = world.id;
      ship.vx = 0;
      ship.vy = 0;
      ship.x = world.x;
      ship.y = world.y + world.radius + 30;
      ship.hull = HULL.max;
      world.visited = true;
      state.shopOpen = true;
      state.log.unshift(`Docked at ${world.name} Station — hull repaired.`);
      state.log.length = Math.min(state.log.length, 5);
      return 'docked';
    }
  }
  return 'too-far';
}
