// The world: one state, one step. It owns the system, the ship, the hold, the scanner, the
// flare, the contracts, the log and the callouts, and advances them all in fixed steps.
// Nothing here touches the screen or the speakers — it returns events, and main.js turns
// those into sound and screen changes.
import { DOCK, ECONOMY, FLARE, STEP } from './config.js';
import { buildSystem, siteCounts, worldPosition } from './system.js';
import { createRandom } from './random.js';
import { freshShip, stepShip } from './physics.js';
import { freshFlare, stepFlare } from './flare.js';
import { fireScan, freshScan, stepScan } from './scan.js';
import { buyFuel, freshHold, sellCargo } from './economy.js';
import { freshMissions, starsFor } from './missions.js';
import { shipById } from './ships.js';

export function createWorld(random, shipId = 'kestrel', mode = 'campaign') {
  const state = {
    random,
    seed: random,
    mode,
    time: 0,
    screen: 'title',
    system: null,
    ship: null,
    hold: null,
    scanner: null,
    flare: null,
    missions: null,
    log: [],
    callouts: [],
    trail: [],
    slung: new Set(),
    navTarget: null,
    best: 0,
    over: null,
    calloutSlot: 0,
  };

  function callout(text, color = '#ffd166') {
    state.callouts.push({ text, color, at: state.time, slot: state.calloutSlot });
    state.calloutSlot = (state.calloutSlot + 1) % 3;
    // Prune spent callouts so the stack never grows stale.
    state.callouts = state.callouts.filter((c) => state.time - c.at <= 3.5);
  }

  function checkMissions() {
    for (const m of state.missions) {
      if (m.done) continue;
      const world = state.system.worlds.find((w) => w.name === m.world);
      if (!world) continue;
      const found = world.sites.filter((s) => s.found);
      if (m.startedAt === null && found.length > 0) m.startedAt = state.time;
      let done = false;
      if (m.need.type === 'sites') done = found.length >= m.need.count;
      if (m.need.type === 'site') done = world.sites.some((s) => s.short === m.need.site && s.found);
      if (m.need.type === 'sling-sites') {
        done = state.slung.has(m.world) && found.length >= m.need.count;
      }
      if (done) {
        m.done = true;
        m.stars = starsFor(state.time - (m.startedAt ?? state.time), state.ship.fuel);
        state.hold.credits += m.reward;
        callout(`CONTRACT DONE — ${m.name} ★${m.stars}  +◈${m.reward}`, '#7dff9e');
        state.log.push({ text: `Contract done: ${m.name} — ${m.stars} stars, +${m.reward} credits` });
      }
    }
  }

  state.reset = function reset(shipIdNext, modeNext) {
    const shipDef = shipById(shipIdNext ?? state.ship?.def.id ?? shipId);
    state.mode = modeNext ?? state.mode;
    state.system = buildSystem(state.random);
    state.ship = freshShip(shipDef, state.system);
    state.hold = freshHold(shipDef);
    state.scanner = freshScan(shipDef);
    state.flare = freshFlare();
    if (state.mode === 'roam') state.flare.timer = 3600;
    if (state.mode === 'rush') state.flare.timer = 60;
    state.missions = freshMissions();
    state.log = [{ text: `Launched from ${state.system.worlds[0].station}. Chart the Aurel system.` }];
    state.callouts = [];
    state.trail = [];
    state.slung = new Set();
    state.navTarget = null;
    state.time = 0;
    state.over = null;
    state.screen = 'title';
  };

  state.step = function step(thrust, scanPressed, dockPressed, dt) {
    if (state.screen === 'title' || state.over) return [];
    const events = [];
    state.time += dt;
    // Worlds and rocks drift along their orbits.
    for (const world of state.system.worlds) world.angle += world.speed * dt;
    for (const rock of state.system.asteroids) rock.angle += rock.speed * dt;
    // The ship flies.
    const shipEvents = stepShip(state.ship, state.system, thrust, dt);
    for (const ev of shipEvents) {
      events.push(ev);
      if (ev.type === 'sling') {
        state.slung.add(ev.world);
        callout(`SLINGSHOT! +${ev.boost} speed around ${ev.world}`, '#7fe3ff');
        state.log.push({ text: `Slingshot around ${ev.world} — free speed` });
      }
      if (ev.type === 'rock') callout('ROCK HIT! −8 hull', '#ff5d5d');
      if (ev.type === 'bump') callout(`Hull scrape on ${ev.world}`, '#ff5d5d');
    }
    // Docked: the hull is patched slowly. Fuel is bought, never free.
    if (state.ship.docked && state.ship.hull < 100) {
      state.ship.hull = Math.min(100, state.ship.hull + DOCK.hullRepair * 0.2 * dt);
    }
    // The flare clock.
    if (state.mode !== 'roam') {
      const flareEvents = stepFlare(state.flare, state.ship, state.system, dt);
      for (const ev of flareEvents) {
        events.push(ev);
        if (ev.type === 'flare-warning') callout(`FLARE IN 00:${FLARE.warning} — SEEK SHELTER`, '#ff5d5d');
        if (ev.type === 'flare-wave') callout('FLARE WAVE — HIDE IN A SHADOW', '#ff5d5d');
        if (ev.type === 'flare-hit') callout(`FLARE HIT! −${ev.damage} hull`, '#ff5d5d');
        if (ev.type === 'flare-passed') {
          callout(`Flare ${ev.count} weathered`, '#7dff9e');
          if (state.mode === 'rush') {
            state.over = 'flare';
            state.screen = 'results';
          }
        }
      }
    }
    // The scanner.
    stepScan(state.scanner, dt);
    if (scanPressed) {
      const found = fireScan(state.scanner, state.ship, state.system, state.log);
      if (found) {
        const { site, amount } = found;
        state.hold.cargo[site.resource] = Math.min(999, (state.hold.cargo[site.resource] ?? 0) + amount);
        state.hold.credits += ECONOMY.discoveryBonus;
        callout(`DISCOVERY! +${amount} ${site.resource}`, '#7dff9e');
        events.push({ type: 'discovery', site, amount });
        checkMissions();
      } else {
        events.push({ type: 'scan-empty' });
      }
    }
    // Out of fuel: drifting, with a warning that lands.
    if (state.ship.fuel <= 0 && !state.ship.warnedFuel) {
      state.ship.warnedFuel = true;
      callout('OUT OF FUEL — drift to a station, or press E for a beacon', '#ff5d5d');
    }
    if (state.ship.fuel > 5) state.ship.warnedFuel = false;
    // The trail the renderer draws.
    state.trail.push({ x: state.ship.x, y: state.ship.y });
    if (state.trail.length > 26) state.trail.shift();
    // Campaign won: every world has at least one site charted.
    const charted = state.system.worlds.filter((w) => w.sites.some((s) => s.found)).length;
    if (state.mode === 'campaign' && charted === state.system.worlds.length) {
      state.over = 'complete';
      state.screen = 'results';
      state.best = Math.max(state.best, siteCounts(state.system).found);
    }
    // Ship lost.
    if (state.ship.hull <= 0 && !state.over) {
      state.over = 'lost';
      state.screen = 'results';
      state.log.push({ text: 'Ship lost. The chart keeps what was found.' });
    }
    // Third flare survived ends a campaign run with a report.
    if (state.mode === 'campaign' && state.flare.count >= FLARE.campaignFlares && !state.over) {
      state.over = 'flares';
      state.screen = 'results';
    }
    return events;
  };

  state.buyFuelAtStation = function buyFuelAtStation() {
    return buyFuel(state.hold, 999);
  };
  state.sellAtStation = function sellAtStation() {
    return sellCargo(state.hold);
  };
  state.beacon = function beacon() {
    if (state.hold.credits < ECONOMY.beaconPrice || state.ship.fuel > 0) return false;
    state.hold.credits -= ECONOMY.beaconPrice;
    state.ship.fuel = Math.min(state.hold.maxFuel, ECONOMY.beaconFuel);
    callout(`BEACON — +${ECONOMY.beaconFuel} fuel for ◈${ECONOMY.beaconPrice}`, '#ffd166');
    return true;
  };

  state.reset(shipId, mode);
  return state;
}

export { STEP };
