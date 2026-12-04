// The screenshot scenes behind ?shot=start|sling|flare|results. Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by a simple
// autopilot — thrust toward the nearest uncharted world, scan when in range — so the frame
// is what a short game really looks like, and the same seed always gives the same frame.
// Nothing is posed by hand; the results shot reports exactly what the run charted.
import { STEP } from './config.js';
import { SCREEN_PLAY, SCREEN_RESULTS, SCREEN_TITLE } from './render.js';
import { worldPosition } from './system.js';

const START_SECONDS = 4;
const FLARE_SECONDS = 34;
const RESULTS_SECONDS = 240;

/** Steer toward a target point, easing off near it so the ship does not overshoot. */
function steerTo(state, tx, ty) {
  const dx = tx - state.ship.x;
  const dy = ty - state.ship.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 30) return { x: 0, y: 0 };
  const want = Math.min(1, dist / 120);
  const txv = (dx / dist) * 200 * want;
  const tyv = (dy / dist) * 200 * want;
  return {
    x: Math.abs(txv - state.ship.vx) < 20 ? 0 : Math.sign(txv - state.ship.vx),
    y: Math.abs(tyv - state.ship.vy) < 20 ? 0 : Math.sign(tyv - state.ship.vy),
  };
}

/** The nearest world with an uncharted site, by distance from the ship. */
function nearestTarget(state) {
  let best = null;
  let bestDist = Infinity;
  for (const world of state.system.worlds) {
    if (!world.sites.some((s) => !s.found)) continue;
    const pos = worldPosition(world);
    const dist = Math.hypot(state.ship.x - pos.x, state.ship.y - pos.y);
    if (dist < bestDist) {
      bestDist = dist;
      best = world;
    }
  }
  return best;
}

/** Run the world forward with the autopilot for `seconds`, scanning when in range. */
function autoplay(state, seconds) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const target = nearestTarget(state);
    let thrust = { x: 0, y: 0 };
    if (target) {
      // Hold off at a standoff from the world — close enough to scan (range 230), far
      // enough not to grind against it. The route between worlds skims other worlds'
      // edges on the way, which is where the slingshots happen.
      const pos = worldPosition(target);
      const dx = state.ship.x - pos.x;
      const dy = state.ship.y - pos.y;
      const dist = Math.hypot(dx, dy) || 1;
      const standoff = target.radius + 55;
      const tx = pos.x + (dx / dist) * standoff;
      const ty = pos.y + (dy / dist) * standoff;
      thrust = steerTo(state, tx, ty);
    }
    state.step(thrust, state.scanner.cooldown <= 0, false, STEP);
    if (state.ship.hull <= 0) break;
  }
}

/**
 * Set `state` to the named scene and return the screen to draw over it.
 * start: the title over the fresh chart. sling: mid-flight after a slingshot, with
 * discoveries logged. flare: a flare wave mid-sweep. results: the run report for a long
 * run — whatever the autopilot really charted, counted honestly.
 */
export function stageShot(name, state) {
  state.reset();
  // The step function does not advance while the screen is the title, so the staged
  // scenes run with the play screen live, whatever they draw over it.
  state.screen = SCREEN_PLAY;
  if (name === 'sling') {
    // Play in short bursts until a slingshot callout is fresh on screen (or the run
    // ends): the shot must show the hook mechanic landing, not just a discovery.
    for (let played = 0; played < 70; played += 5) {
      autoplay(state, 5);
      const fresh = state.callouts.some(
        (c) => c.text.startsWith('SLINGSHOT!') && state.time - c.at < 2.5,
      );
      if (fresh) break;
      if (state.ship.hull <= 0) break;
    }
    return { screen: SCREEN_PLAY };
  }
  if (name === 'flare') {
    // Hurry the first flare along so the wave is mid-chart when the frame is taken.
    state.flare.timer = 0.5;
    autoplay(state, FLARE_SECONDS);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'results') {
    autoplay(state, RESULTS_SECONDS);
    state.screen = SCREEN_RESULTS;
    return { screen: SCREEN_RESULTS };
  }
  for (let i = 0; i < START_SECONDS / STEP; i += 1) state.step({ x: 0, y: 0 }, false, false, STEP);
  state.screen = SCREEN_TITLE;
  return { screen: SCREEN_TITLE };
}
