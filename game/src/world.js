// LUMENFALL — game state and the per-frame step. One job: state + rules.
import { FLARE, RUSH_TIME } from './config.js';
import { buildSystem, chartedCount, worldsCharted } from './system.js';
import { SHIPS, shipById, STARTER_SHIP_ID } from './ships.js';
import { MISSIONS, missionProgress, starsFor } from './missions.js';
import { stepShip, tryDock } from './physics.js';
import { updateFlare } from './flare.js';
import { doScan, updatePulse } from './scan.js';
import { wasPressed, consumeClick } from './input.js';
import { buyFuel, buyUpgrade } from './economy.js';
import { sellAtPort, initMarket } from './trade.js';
import { sfx } from './audio.js';
import { updateStaged } from './shots.js';

export const MODE_LABELS = { campaign: 'CAMPAIGN', roam: 'FREE ROAM', rush: 'FLARE RUSH' };

export function createState(opts) {
  const seed = (opts && opts.seed) || 5;
  const shipDef = shipById((opts && opts.shipId) || STARTER_SHIP_ID);
  const system = buildSystem(seed);
  const start = system.worlds[0];
  return {
    seed,
    mode: 'campaign',
    modeLabel: MODE_LABELS.campaign,
    screen: 'title',
    time: 0,
    system,
    ship: {
      ...shipDef,
      x: start.x,
      y: start.y - 46,
      vx: 0, vy: 0,
      angle: -Math.PI / 2,
      fuel: shipDef.tank,
      hull: 100,
      burning: false,
      trail: [],
      slinging: 0,
    },
    cargo: { he3: 0, ferrite: 0, xeno: 0 },
    credits: 120,
    upgrades: [],
    slingCooldown: {},
    rockGrace: 0,
    bumpGrace: 0,
    scanCooldown: 0,
    pulse: null,
    flare: { nextIn: FLARE.firstIn, wave: null, count: 0 },
    log: ['Welcome to the Solenne chart. Plot a route, burn fuel, find sites.'],
    callouts: [],
    autopilot: null,
    docked: null,
    shopOpen: false,
    contractsOpen: false,
    marketOpen: false,
    market: initMarket(),
    tradeSold: {},
    tradeLog: [],
    paused: false,
    missionState: MISSIONS.map((m) => ({ id: m.id, done: false, stars: 0 })),
    shelterStreak: 0,
    overcharge: 0,
    stats: { fuelUsed: 0, sitesCharted: 0, anomalies: 0, bestStreak: 0, tradeProfit: 0, bestDeal: 0, cargoLost: 0 },
    results: null,
    selectedMode: 'campaign',
    selectedShip: 0,
    shot: 0,
    shotTime: 0,
    shotTries: 0,
  };
}

export function startGame(state) {
  const shipDef = SHIPS[state.selectedShip];
  const fresh = createState({ seed: state.seed, shipId: shipDef.id });
  fresh.mode = state.selectedMode;
  fresh.modeLabel = MODE_LABELS[state.selectedMode];
  fresh.shot = state.shot;
  Object.keys(fresh).forEach((k) => { state[k] = fresh[k]; });
  state.screen = 'play';
  state.log = [`${shipDef.name} away. ${state.modeLabel} — chart the Solenne system.`];
  sfx.dock();
}

function stepTitle(state, input) {
  if (wasPressed(input, 'Digit1')) state.selectedMode = 'campaign';
  if (wasPressed(input, 'Digit2')) state.selectedMode = 'roam';
  if (wasPressed(input, 'Digit3')) state.selectedMode = 'rush';
  if (wasPressed(input, 'ArrowLeft')) {
    state.selectedShip = (state.selectedShip + SHIPS.length - 1) % SHIPS.length;
    sfx.click();
  }
  if (wasPressed(input, 'ArrowRight')) {
    state.selectedShip = (state.selectedShip + 1) % SHIPS.length;
    sfx.click();
  }
  const click = consumeClick(input);
  if (click) {
    // Mode rows: y 234..418 (three 48px boxes at 58px pitch from y=262);
    // ship strip: y ~470..500.
    if (click.y > 234 && click.y < 282) state.selectedMode = 'campaign';
    else if (click.y > 292 && click.y < 340) state.selectedMode = 'roam';
    else if (click.y > 350 && click.y < 398) state.selectedMode = 'rush';
    else if (click.y > 460 && click.y < 500) {
      state.selectedShip = (state.selectedShip + (click.x > 640 ? 1 : SHIPS.length - 1)) % SHIPS.length;
      sfx.click();
    }
  }
  if (wasPressed(input, 'Enter')) startGame(state);
}

function stepResults(state, input) {
  if (wasPressed(input, 'Enter')) {
    const fresh = createState({ seed: state.seed });
    fresh.shot = state.shot;
    Object.keys(fresh).forEach((k) => { state[k] = fresh[k]; });
  }
}

export function stepGame(state, dt, input) {
  if (state.screen === 'title') {
    stepTitle(state, input);
    return;
  }
  if (state.screen === 'results') {
    stepResults(state, input);
    return;
  }
  if (state.paused) {
    if (wasPressed(input, 'KeyP') || wasPressed(input, 'Escape')) state.paused = false;
    return;
  }
  state.time += dt;
  state.shotTime += dt;

  // Global keys.
  if (wasPressed(input, 'KeyP')) { state.paused = true; return; }
  if (wasPressed(input, 'KeyM')) {
    state.contractsOpen = !state.contractsOpen;
    state.shopOpen = false;
    state.marketOpen = false;
    sfx.click();
  }
  if (wasPressed(input, 'KeyT')) {
    state.marketOpen = !state.marketOpen;
    state.shopOpen = false;
    state.contractsOpen = false;
    sfx.click();
  }
  if (wasPressed(input, 'Escape')) {
    state.contractsOpen = false;
    state.shopOpen = false;
    state.marketOpen = false;
  }
  if (wasPressed(input, 'KeyQ') && !state.shopOpen && !state.contractsOpen && !state.marketOpen) {
    const found = doScan(state);
    if (found) sfx.discovery();
    else sfx.scan();
  }
  if (wasPressed(input, 'KeyE') && !state.contractsOpen) {
    const res = tryDock(state);
    if (res === 'docked') sfx.dock();
    else if (res === 'too-far') {
      state.callouts.push({ text: 'TOO FAR TO DOCK — fly to a station', t: 0, color: '#ff8a5a' });
    }
  }

  // Shop keys while docked: selling pays the docked port's prices.
  if (state.shopOpen && state.docked !== null) {
    if (wasPressed(input, 'Digit1')) {
      const sale = sellAtPort(state);
      if (sale.value > 0) {
        const world = state.system.worlds[state.docked];
        const trade = sale.profit > 0
          ? `TRADE! +◈${sale.value} — ${world.name.toUpperCase()} · +◈${sale.profit} OVER BASE`
          : `SOLD CARGO +◈${sale.value}`;
        state.callouts.push({ text: trade, t: 0, color: '#ffd166' });
        state.log.unshift(`Sold cargo at ${world.name} — +◈${sale.value}, trade +◈${sale.profit} over base.`);
        state.log.length = Math.min(state.log.length, 5);
        sfx.coin();
      }
    }
    if (wasPressed(input, 'Digit2')) {
      const res = buyFuel(state);
      if (res.ok) {
        state.callouts.push({ text: `FUEL FULL −◈${res.cost}`, t: 0, color: '#7fe0a8' });
        sfx.coin();
      } else {
        state.callouts.push({ text: res.why, t: 0, color: '#ff8a5a' });
      }
    }
    const upKeys = ['Digit3', 'Digit4', 'Digit5', 'Digit6'];
    upKeys.forEach((code, i) => {
      if (wasPressed(input, code)) {
        const up = ['engine', 'tank', 'scanner', 'shield'][i];
        const res = buyUpgrade(state, up);
        if (res.ok) {
          state.callouts.push({ text: `${up.toUpperCase()} INSTALLED −◈${res.cost}`, t: 0, color: '#7fe0a8' });
          sfx.coin();
        } else {
          state.callouts.push({ text: res.why, t: 0, color: '#ff8a5a' });
        }
      }
    });
  }

  // Click a world to plot a route (autopilot to its standoff point).
  const click = consumeClick(input);
  if (click && !state.shopOpen && !state.contractsOpen && !state.marketOpen) {
    let best = null;
    let bestD = 1e9;
    for (const world of state.system.worlds) {
      const d = Math.hypot(click.x - world.x, click.y - world.y);
      if (d < world.radius + 14 && d < bestD) { best = world; bestD = d; }
    }
    if (best) {
      const dx = state.ship.x - best.x;
      const dy = state.ship.y - best.y;
      const d = Math.hypot(dx, dy) || 1;
      // Standoff 50 sits inside the dock radius (60), so E always works on arrival.
      state.autopilot = {
        x: best.x + (dx / d) * (best.radius + 50),
        y: best.y + (dy / d) * (best.radius + 50),
        worldId: best.id,
      };
      state.callouts.push({ text: `ROUTE PLOTTED — ${best.name}`, t: 0, color: '#7fe0ff' });
      sfx.click();
    }
  }

  if (!state.shopOpen && !state.contractsOpen && !state.marketOpen) {
    stepShip(state, dt, input);
  }
  updatePulse(state, dt);
  if (state.scanCooldown > 0) state.scanCooldown -= dt;
  if (state.overcharge > 0) state.overcharge -= dt;
  updateFlare(state, dt);
  updateStaged(state, dt);

  // Callouts age and prune.
  for (const c of state.callouts) c.t += dt;
  state.callouts = state.callouts.filter((c) => c.t < 3.5);

  // Missions complete.
  for (const m of MISSIONS) {
    const ms = state.missionState[m.id];
    if (ms.done) continue;
    const prog = missionProgress(state, m);
    if (prog.done) {
      ms.done = true;
      ms.stars = starsFor(state.time, m.limit, state.stats.fuelUsed);
      state.credits += m.reward;
      state.callouts.push({ text: `CONTRACT COMPLETE! ${m.name} ★${ms.stars} +◈${m.reward}`, t: 0, color: '#7fe0a8' });
      state.log.unshift(`Contract complete: ${m.name} — ★${ms.stars}, +◈${m.reward}.`);
      state.log.length = Math.min(state.log.length, 5);
      sfx.complete();
    }
  }

  // End conditions.
  if (state.ship.hull <= 0) {
    state.results = { reason: 'lost', headline: 'SHIP LOST', sub: 'The chart keeps what was found.' };
    state.screen = 'results';
    return;
  }
  if (state.mode === 'campaign' && worldsCharted(state.system) >= 12) {
    state.results = { reason: 'win', headline: 'ALL 12 WORLDS CHARTED', sub: 'The Solenne chart is complete.' };
    state.screen = 'results';
    return;
  }
  if (state.mode === 'rush' && state.time >= RUSH_TIME) {
    state.results = { reason: 'time', headline: 'TIME UP — 3:00', sub: `${chartedCount(state.system)} sites charted in the rush.` };
    state.screen = 'results';
  }
}
