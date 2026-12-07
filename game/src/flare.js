// LUMENFALL — the flare clock: countdown, wave, shelter. One job: solar weather.
import { FLARE, HULL, STAR } from './config.js';
import { damageScale } from './economy.js';
import { marketShift } from './trade.js';

export function updateFlare(state, dt) {
  if (state.mode === 'roam') return; // Free Roam has no flares.
  const flare = state.flare;
  if (flare.wave) {
    flare.wave.r += FLARE.waveSpeed * dt;
    const shipD = Math.hypot(state.ship.x - STAR.x, state.ship.y - STAR.y);
    if (!flare.wave.hitTaken && flare.wave.r >= shipD - 4) {
      flare.wave.hitTaken = true;
      if (!isSheltered(state) && state.docked === null) {
        const dmg = Math.round(HULL.flareHit * damageScale(state));
        state.ship.hull = Math.max(0, state.ship.hull - dmg);
        state.shelterStreak = 0;
        state.callouts.push({ text: `FLARE HIT! −${dmg} hull`, t: 0, color: '#ff5a5a' });
        state.log.unshift(`Flare wave hit the ship — hull ${state.ship.hull}%.`);
        // A wave that catches a laden ship shakes cargo loose: hauling a
        // full hold through a flare is a gamble, not a free ride.
        let lost = 0;
        for (const res of ['he3', 'ferrite', 'xeno']) {
          const spill = Math.floor((state.cargo[res] || 0) * 0.1);
          if (spill > 0) {
            state.cargo[res] -= spill;
            lost += spill;
          }
        }
        if (lost > 0) {
          state.stats.cargoLost += lost;
          state.callouts.push({ text: `CARGO LOST −${lost} units in the flare`, t: 0, color: '#ff8a5a' });
          state.log.unshift(`Flare shook ${lost} units of cargo loose.`);
        }
      } else if (state.docked === null) {
        // Riding the flareline: sheltering in open space pays, and pays
        // more the longer the streak runs. Docking is safe but earns none.
        state.shelterStreak += 1;
        state.stats.bestStreak = Math.max(state.stats.bestStreak, state.shelterStreak);
        const bonus = 20 * state.shelterStreak;
        state.credits += bonus;
        state.callouts.push({ text: `SHELTERED ×${state.shelterStreak} — FLARELINE +◈${bonus}`, t: 0, color: '#7fe0a8' });
        state.log.unshift(`Sheltered through the flare wave — flareline ×${state.shelterStreak}, +◈${bonus}.`);
      } else {
        state.callouts.push({ text: 'SHELTERED — the wave passes over', t: 0, color: '#7fe0a8' });
        state.log.unshift('Sheltered through the flare wave.');
      }
      state.log.length = Math.min(state.log.length, 5);
    }
    if (flare.wave.r > 780) {
      flare.wave = null;
      flare.count += 1;
      if (state.mode === 'campaign' && flare.count >= FLARE.maxFlares) {
        state.results = { reason: 'flare', headline: 'THIRD FLARE SPENT', sub: 'The chart keeps what was found.' };
        state.screen = 'results';
      } else {
        flare.nextIn = FLARE.gap;
        marketShift(state);
      }
    }
    return;
  }
  flare.nextIn -= dt;
  if (flare.nextIn <= 0) {
    flare.wave = { r: STAR.r + 6, hitTaken: false };
    state.callouts.push({ text: 'FLARE WAVE!', t: 0, color: '#ff5a5a' });
    state.log.unshift('Flare wave leaving Solenne — find shelter!');
    state.log.length = Math.min(state.log.length, 5);
  }
}

// Sheltered when a world stands between the ship and the star.
export function isSheltered(state) {
  const sx = state.ship.x - STAR.x;
  const sy = state.ship.y - STAR.y;
  const shipD = Math.hypot(sx, sy);
  for (const world of state.system.worlds) {
    const wx = world.x - STAR.x;
    const wy = world.y - STAR.y;
    const worldD = Math.hypot(wx, wy);
    if (shipD <= worldD) continue; // must be beyond the world, away from the star
    const dot = (sx * wx + sy * wy) / (shipD * worldD);
    const angle = Math.acos(Math.max(-1, Math.min(1, dot)));
    const shadow = Math.asin(Math.min(1, (world.radius + 6) / worldD));
    if (angle < shadow) return true;
  }
  return false;
}

export function flareClock(state) {
  if (state.mode === 'roam') return 'NO FLARES';
  if (state.flare.wave) return 'WAVE INBOUND';
  const s = Math.max(0, Math.ceil(state.flare.nextIn));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `FLARE IN ${mm}:${ss}`;
}
