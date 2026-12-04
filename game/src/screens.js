// The overlays: title, shop, contracts and results. Each one is a panel over the chart, so
// the game is never hidden behind a menu — the map stays visible, and the numbers stay
// readable at a glance.
import { PALETTE } from './config.js';
import { UPGRADES, cargoValue } from './economy.js';
import { SHIPS } from './ships.js';
import { siteCounts } from './system.js';

/** Title: name, hook, scale, ships, modes — everything a first screenshot must carry. */
export function drawTitle(renderer, state) {
  const { ctx } = renderer;
  ctx.fillStyle = 'rgba(5,7,15,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  renderer.panel(290, 84, 700, 470);
  renderer.text('STARWARD', 640, 150, 54, PALETTE.hud, 'center', '800');
  renderer.text('12 worlds · 9 ships · 120 sites · 12 contracts · 3 modes', 640, 184, 17, PALETTE.accent, 'center', '700');
  renderer.text('Burn fuel to go fast, or ride gravity for free —', 640, 222, 16, PALETTE.hud, 'center');
  renderer.text('the flare clock decides what you can reach.', 640, 246, 16, PALETTE.hud, 'center');
  renderer.text('YOUR SHIP', 330, 292, 13, PALETTE.hudDim, 'left', '700');
  const ship = state.ship.def;
  renderer.text(`${ship.name} — ${ship.role}`, 330, 318, 18, PALETTE.ship, 'left', '700');
  renderer.text(ship.blurb, 330, 342, 14, PALETTE.log, 'left');
  renderer.text('← → choose ship · ENTER start · 1 Campaign · 2 Free Roam · 3 Flare Rush', 640, 386, 14, PALETTE.hudDim, 'center');
  renderer.text('WASD thrust · SPACE brake · Q scan · E dock · M contracts · P pause', 640, 412, 14, PALETTE.hudDim, 'center');
  renderer.text('Chart all 12 worlds before the third flare. Dock at a station to sell,', 640, 452, 14, PALETTE.hud, 'center');
  renderer.text('refuel and upgrade. Hide in a world’s shadow when the flare wave comes.', 640, 474, 14, PALETTE.hud, 'center');
  renderer.text('ENTER — START CHARTING', 640, 524, 18, PALETTE.good, 'center', '800');
  renderer.text(`Best chart: ${state.best} sites`, 640, 548, 12, PALETTE.hudDim, 'center');
  void SHIPS;
}

/** Shop at a docked station: sell cargo, buy fuel, buy upgrades. */
export function drawShop(renderer, state) {
  const { ctx } = renderer;
  const { hold, ship } = state;
  ctx.fillStyle = 'rgba(5,7,15,0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  renderer.panel(390, 90, 500, 480);
  const station = ship.docked ? ship.docked.station : 'Station';
  renderer.text(station.toUpperCase(), 640, 140, 26, PALETTE.hud, 'center', '800');
  renderer.text('Sell cargo · refuel · upgrade — then fly on.', 640, 168, 14, PALETTE.hudDim, 'center');
  renderer.mono(`Credits ◈ ${hold.credits}`, 430, 210, 16, PALETTE.accent);
  renderer.mono(`Cargo value ◈ ${cargoValue(hold.cargo)}  (1 sell all)`, 430, 238, 15, PALETTE.hud);
  renderer.mono(`Fuel ${Math.round(ship.fuel)}/${hold.maxFuel}  (2 buy fuel, 2 cr each)`, 430, 266, 15, PALETTE.hud);
  renderer.text('UPGRADES', 430, 310, 13, PALETTE.hudDim, 'left', '700');
  UPGRADES.forEach((up, i) => {
    const owned = hold.upgrades.includes(up.id);
    const y = 340 + i * 32;
    renderer.mono(`[${3 + i}] ${up.name} — ${up.text}`, 430, y, 15, owned ? PALETTE.good : PALETTE.hud);
    renderer.mono(owned ? 'OWNED' : `◈ ${up.cost}`, 850, y, 15, owned ? PALETTE.good : PALETTE.accent, 'right');
  });
  renderer.text('E or ESC — leave the station', 640, 530, 14, PALETTE.hudDim, 'center');
}

/** Contracts list: twelve named jobs, their stars, and what is left to do. */
export function drawMissions(renderer, state) {
  const { ctx } = renderer;
  ctx.fillStyle = 'rgba(5,7,15,0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  renderer.panel(340, 60, 600, 600);
  renderer.text('CONTRACTS', 640, 104, 26, PALETTE.hud, 'center', '800');
  renderer.text('Twelve jobs. Three stars each. Finish one, get paid, keep charting.', 640, 130, 14, PALETTE.hudDim, 'center');
  state.missions.forEach((m, i) => {
    const y = 164 + i * 38;
    const stars = '★'.repeat(m.stars) + '☆'.repeat(3 - m.stars);
    renderer.text(m.name, 370, y, 16, m.done ? PALETTE.good : PALETTE.hud, 'left', '700');
    renderer.text(m.text, 370, y + 16, 12, PALETTE.log, 'left');
    renderer.mono(`${stars}  ◈ ${m.reward}`, 910, y + 6, 14, PALETTE.accent, 'right');
  });
  renderer.text('M or ESC — back to the chart', 640, 634, 14, PALETTE.hudDim, 'center');
}

/** Results: the run report — the chart as it stands, the log of what was found, the stars earned. */
export function drawResults(renderer, state) {
  const { ctx } = renderer;
  const { total, found } = siteCounts(state.system);
  const done = state.missions.filter((m) => m.done).length;
  const stars = state.missions.reduce((n, m) => n + m.stars, 0);
  ctx.fillStyle = 'rgba(5,7,15,0.62)';
  ctx.fillRect(0, 0, 1280, 720);
  renderer.panel(330, 80, 620, 520);
  const complete = found === total;
  renderer.text(complete ? 'CHART COMPLETE' : 'RUN REPORT', 640, 140, 34, complete ? PALETTE.good : PALETTE.accent, 'center', '800');
  renderer.text(complete ? 'The Aurel system, charted.' : 'The run so far — the chart stays open.', 640, 172, 15, PALETTE.hudDim, 'center');
  renderer.mono(`Sites charted  ${found}/${total}`, 380, 220, 18, PALETTE.hud);
  renderer.mono(`Contracts done  ${done}/12`, 380, 250, 18, PALETTE.hud);
  renderer.mono(`Stars earned  ${stars}/36`, 380, 280, 18, PALETTE.accent);
  renderer.mono(`Credits banked  ◈ ${state.hold.credits}`, 380, 310, 18, PALETTE.hud);
  renderer.mono(`Time  ${Math.floor(state.time / 60)}:${String(Math.floor(state.time % 60)).padStart(2, '0')}   Flares weathered  ${state.flare.count}`, 380, 340, 18, PALETTE.hud);
  renderer.text('WHAT WAS FOUND', 380, 388, 13, PALETTE.hudDim, 'left', '700');
  const entries = state.log.slice(-8);
  entries.forEach((entry, i) => {
    renderer.text(entry.text, 380, 414 + i * 20, 13, PALETTE.log);
  });
  renderer.text('ENTER — chart it again', 640, 574, 16, PALETTE.good, 'center', '800');
}

/** Pause: a quiet panel over a frozen chart. */
export function drawPaused(renderer) {
  const { ctx } = renderer;
  ctx.fillStyle = 'rgba(5,7,15,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  renderer.panel(490, 280, 300, 140);
  renderer.text('PAUSED', 640, 330, 30, PALETTE.hud, 'center', '800');
  renderer.text('P — resume · M — contracts', 640, 366, 14, PALETTE.hudDim, 'center');
  renderer.text('The flare waits for no one.', 640, 392, 13, PALETTE.hudDim, 'center');
}
