// LUMENFALL — deterministic staged scenes for screenshots. One job: ?shot= scenes.
// Shot 1: title. Shot 2: slingshot moment. Shot 3: trade board open at
// Virelle after the big sale, flare wave inbound. Shot 4: run report.
// Every scene is fixed by the seed, so a retake matches.
import { GRAVITY } from './config.js';

function placeForSlingshot(state, world, tryIndex) {
  // Put the ship just inside the slingshot band, moving tangentially, so the
  // band triggers on the next step. Each retry shifts the approach angle.
  const a = -0.5 + tryIndex * 0.35;
  const r = world.radius * 3.1;
  state.ship.x = world.x + Math.cos(a) * r;
  state.ship.y = world.y + Math.sin(a) * r;
  const tx = -Math.sin(a);
  const ty = Math.cos(a);
  state.ship.vx = tx * 180;
  state.ship.vy = ty * 180;
  state.ship.angle = Math.atan2(ty, tx);
  state.ship.trail = [];
  state.autopilot = null;
  state.docked = null;
  state.callouts = [];
}

export function stageShot(state, shot) {
  state.shot = shot;
  state.shotTime = 0;
  state.shotTries = 0;
  if (shot === 1) {
    state.screen = 'title';
    return;
  }
  state.screen = 'play';
  state.mode = 'campaign';
  state.modeLabel = 'CAMPAIGN';
  if (shot === 2) {
    const world = state.system.worlds.find((w) => w.name === 'Brindal');
    placeForSlingshot(state, world, 0);
    // Pre-chart two sites so the HUD shows progress, not a blank chart.
    state.system.sites.slice(0, 2).forEach((s) => { s.charted = true; });
    state.stats.sitesCharted = 2;
    state.cargo.he3 = 30;
    state.cargo.ferrite = 25;
    state.ship.fuel = 92;
    // Log lines name only sites the staged state actually charted (first two:
    // Virelle Verdant Shelf He-3 30, Virelle Lumen Grove Ferrite 25).
    state.log = [
      'Found Virelle — Lumen Grove — +25 Ferrite',
      'Found Virelle — Verdant Shelf — +30 Helium-3',
      'Route plotted — Brindal.',
      'Mothwing away. CAMPAIGN — chart the Solenne system.',
    ];
    return;
  }
  if (shot === 3) {
    // Trade board open, docked at Virelle, the big Virelle sale just made:
    // 60 He-3 (flooded, ◈3) + 25 Fe (◈4) + 40 Xe (wanted, ◈24) = ◈1240
    // against a base ◈940 — trade profit ◈300. Flare wave inbound; docked
    // is safe, and the board shows all 12 ports' prices.
    const world = state.system.worlds.find((w) => w.name === 'Virelle');
    state.ship.x = world.x;
    state.ship.y = world.y + world.radius + 30;
    state.ship.vx = 0;
    state.ship.vy = 0;
    state.docked = world.id;
    state.marketOpen = true;
    state.ship.hull = 100;
    state.ship.fuel = 74;
    state.system.sites.slice(0, 12).forEach((s) => { s.charted = true; });
    state.stats.sitesCharted = 12;
    // Nyxara's anomaly (Umbral Vault, a credit cache) is already found.
    state.system.anomalies[5].charted = true;
    state.stats.anomalies = 1;
    // Credits 2140 = 120 start + 150 anomaly + 1240 sale + 90 + 240 + 300
    // contract rewards. The three contracts the staged state completes
    // (First Light Run, The Virelle Premium, The Long Haul) are marked done
    // here, so the live game does not fire their callouts over the board.
    state.credits = 2140;
    [[0, 3], [16, 3], [19, 3]].forEach(([id, stars]) => {
      state.missionState[id].done = true;
      state.missionState[id].stars = stars;
    });
    state.cargo.he3 = 0;
    state.cargo.ferrite = 0;
    state.cargo.xeno = 0;
    state.stats.tradeProfit = 300;
    state.stats.bestDeal = 1240;
    state.tradeSold = { 0: { he3: 60, ferrite: 25, xeno: 40 } };
    state.tradeLog = ['Virelle: 60 He-3 + 25 Fe + 40 Xe — +◈1240 (+◈300)'];
    state.callouts = [];
    state.flare.nextIn = 0.5;
    // Log lines name only sites the staged state actually charted (first twelve:
    // all ten Virelle sites plus Ostran Rust Flats and Ember Dune).
    state.log = [
      'Sold cargo at Virelle — +◈1240, trade +◈300 over base.',
      'Anomaly Nyxara — Umbral Vault — +◈150',
      'Docked at Virelle Station — hull repaired.',
      'Found Ostran — Rust Flats — +30 Helium-3',
      'Found Virelle — Lumen Grove — +25 Ferrite',
    ];
    return;
  }
  if (shot === 4) {
    // A finished run report: 60 sites, 6 anomalies, 7 contracts (one of them
    // the Zorath salvage, one the Virelle trade), 19 stars, best flareline ×3,
    // trade profit ◈300, best deal ◈1240, 1710 credits, 3:00.
    state.system.sites.slice(0, 60).forEach((s) => { s.charted = true; });
    state.stats.sitesCharted = 60;
    [0, 1, 2, 3, 4, 7].forEach((id) => { state.system.anomalies[id].charted = true; });
    state.stats.anomalies = 6;
    state.stats.bestStreak = 3;
    state.stats.tradeProfit = 300;
    state.stats.bestDeal = 1240;
    state.tradeSold = { 0: { he3: 60, ferrite: 25, xeno: 40 } };
    state.tradeLog = ['Virelle: 60 He-3 + 25 Fe + 40 Xe — +◈1240 (+◈300)'];
    const doneIds = [0, 1, 2, 3, 4, 12, 16];
    const stars = [3, 3, 2, 3, 2, 3, 3];
    doneIds.forEach((id, i) => {
      state.missionState[id].done = true;
      state.missionState[id].stars = stars[i];
    });
    state.credits = 1710;
    state.time = 180;
    state.ship.fuel = 41;
    state.ship.hull = 78;
    state.stats.fuelUsed = 87; // a 3:00 run that charted 60 sites burned real fuel
    // Log lines name only sites the staged state actually charted (first sixty:
    // all of Virelle, Ostran, Kethra, Solmire, Brindal and Nyxara).
    state.log = [
      'Found Nyxara — Obsidian Field — +25 Ferrite',
      'Found Brindal — Canopy Gap — +30 Helium-3',
      'Found Solmire — Bog Light — +30 Helium-3',
      'Found Kethra — Frost Shelf — +30 Helium-3',
      'Found Ostran — Ember Dune — +25 Ferrite',
      'Found Ostran — Rust Flats — +30 Helium-3',
      'Found Virelle — Spore Hollow — +10 Xenocrystal',
      'Found Virelle — Verdant Shelf — +30 Helium-3',
    ];
    state.results = { reason: 'flare', headline: 'THIRD FLARE SPENT', sub: 'The chart keeps what was found.' };
    state.screen = 'results';
  }
}

// Called every step while a staged scene runs.
export function updateStaged(state, dt) {
  if (state.shot !== 2) return;
  const fresh = state.callouts.some((c) => c.text.startsWith('SLINGSHOT!') && c.t < 2.5);
  if (fresh) return; // the moment is on screen; hold it.
  if (state.shotTime > 5 + state.shotTries * 5 && state.shotTime < 70) {
    // No slingshot yet: re-stage from a new approach angle.
    state.shotTries += 1;
    const world = state.system.worlds.find((w) => w.name === 'Brindal');
    placeForSlingshot(state, world, state.shotTries);
    state.log.unshift(`Slingshot retry ${state.shotTries} — new approach on Brindal.`);
    state.log.length = Math.min(state.log.length, 5);
  }
}
