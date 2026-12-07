// LUMENFALL — title, results, contracts, shop, pause. One job: screens + panels.
import { VIEW, UPGRADES } from './config.js';
import { SHIPS } from './ships.js';
import { MISSIONS, missionProgress } from './missions.js';
import { RESOURCE_NAMES, cargoUnits, refuelCost } from './economy.js';
import { priceAt, portValue, bestPortFor, marketOf } from './trade.js';
import { chartedCount, worldsCharted, anomaliesCharted } from './system.js';

export function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(4,7,18,0.88)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 64px monospace';
  ctx.fillText('LUMENFALL', 640, 130);
  ctx.fillStyle = '#e8ecff';
  ctx.font = '20px monospace';
  ctx.fillText('12 worlds · 9 ships · 120 sites · 12 anomalies · 20 contracts · 12 trade ports · 3 modes', 640, 168);
  ctx.fillStyle = '#7fe0ff';
  ctx.font = 'italic 17px monospace';
  ctx.fillText('Burn fuel to go fast, or ride gravity for free —', 640, 202);
  ctx.fillText('every port pays a different price, and the flare moves the market.', 640, 226);

  // Mode select: boxes tall enough to hold label + description inside.
  const modes = [
    { id: 'campaign', label: '1 — CAMPAIGN', desc: 'Chart all 12 worlds before the 3rd flare' },
    { id: 'roam', label: '2 — FREE ROAM', desc: 'No flares. Just the chart and your fuel' },
    { id: 'rush', label: '3 — FLARE RUSH', desc: '3:00 time trial — chart as many sites as you can' },
  ];
  modes.forEach((m, i) => {
    const y = 262 + i * 58;
    const sel = state.selectedMode === m.id;
    ctx.fillStyle = sel ? 'rgba(255,209,102,0.16)' : 'rgba(20,28,56,0.7)';
    ctx.fillRect(340, y - 28, 600, 48);
    ctx.strokeStyle = sel ? '#ffd166' : '#3a4a7a';
    ctx.strokeRect(340, y - 28, 600, 48);
    ctx.fillStyle = sel ? '#ffd166' : '#e8ecff';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(m.label, 360, y - 2);
    ctx.fillStyle = '#9fb2e8';
    ctx.font = '13px monospace';
    ctx.fillText(m.desc, 360, y + 16);
  });

  // Ship select strip.
  ctx.fillStyle = '#e8ecff';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('SHIP — click to choose, ← → to browse', 640, 452);
  const ship = SHIPS[state.selectedShip];
  ctx.fillStyle = ship.color;
  ctx.font = 'bold 22px monospace';
  ctx.fillText(`◄ ${ship.name} ►`, 640, 486);
  ctx.fillStyle = '#9fb2e8';
  ctx.font = '13px monospace';
  ctx.fillText(`${ship.desc}  Thrust ${ship.thrust} · Tank ${ship.tank} · Scan ${ship.scan} · Cargo ${ship.cargo}`, 640, 510);

  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('ENTER — START CHARTING', 640, 566);
  ctx.fillStyle = '#9fb2e8';
  ctx.font = '13px monospace';
  ctx.fillText('WASD / arrows thrust · SPACE brake · Q scan · E dock · click a world to plot a route', 640, 596);
  ctx.fillText('Shelter behind a world when the flare wave comes — open-space shelter pays a flareline bonus. T opens the trade board: sell where the price is double.', 640, 618);
  ctx.fillStyle = '#5a6a9a';
  ctx.font = '11px monospace';
  ctx.fillText('A game of fuel, gravity and timing. All art, sound and names are original.', 640, 660);
}

export function drawResults(ctx, state) {
  ctx.fillStyle = 'rgba(4,7,18,0.9)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  const r = state.results || { reason: 'done', headline: 'RUN REPORT', sub: '' };
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 40px monospace';
  ctx.fillText('RUN REPORT', 640, 110);
  ctx.fillStyle = '#e8ecff';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(r.headline, 640, 148);
  ctx.fillStyle = '#9fb2e8';
  ctx.font = '15px monospace';
  ctx.fillText(r.sub, 640, 176);

  const stars = state.missionState.reduce((n, m) => n + (m.stars || 0), 0);
  const mm = String(Math.floor(state.time / 60)).padStart(2, '0');
  const ss = String(Math.floor(state.time % 60)).padStart(2, '0');
  const rows = [
    ['Sites charted', `${chartedCount(state.system)}/120`],
    ['Anomalies found', `${anomaliesCharted(state.system)}/12`],
    ['Worlds reached', `${worldsCharted(state.system)}/12`],
    ['Contracts done', `${state.missionState.filter((m) => m.done).length}/20`],
    ['Stars earned', `★ ${stars}/60`],
    ['Best flareline', `×${state.stats.bestStreak}`],
    ['Trade profit', `◈ ${state.stats.tradeProfit}`],
    ['Best deal', `◈ ${state.stats.bestDeal}`],
    ['Credits', `◈ ${state.credits}`],
    ['Fuel burned', `${Math.round(state.stats.fuelUsed)}`],
    ['Time', `${mm}:${ss}`],
  ];
  ctx.font = '17px monospace';
  rows.forEach(([label, value], i) => {
    const y = 212 + i * 24;
    ctx.fillStyle = '#9fb2e8';
    ctx.textAlign = 'right';
    ctx.fillText(label, 560, y);
    ctx.fillStyle = '#e8ecff';
    ctx.textAlign = 'left';
    ctx.fillText(value, 600, y);
  });

  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('WHAT WAS FOUND', 640, 496);
  ctx.fillStyle = '#dfe6ff';
  ctx.font = '13px monospace';
  const found = state.log.filter((l) => l.startsWith('Found ')).slice(0, 6);
  if (found.length === 0) found.push('Nothing charted yet — the chart stays blank.');
  found.forEach((line, i) => ctx.fillText(line.slice(0, 78), 640, 522 + i * 20));
  ctx.fillStyle = '#9fb2e8';
  ctx.font = '14px monospace';
  ctx.fillText('ENTER — chart again', 640, 668);
}

export function drawContracts(ctx, state) {
  ctx.fillStyle = 'rgba(4,7,18,1)';
  ctx.fillRect(300, 60, 680, 600);
  ctx.strokeStyle = '#ffd166';
  ctx.strokeRect(300, 60, 680, 600);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('CONTRACTS — 20', 330, 96);
  ctx.fillStyle = '#9fb2e8';
  ctx.font = '12px monospace';
  ctx.fillText('M — close · chart, deliver, salvage an anomaly, dock, or trade at the named port', 330, 116);
  MISSIONS.forEach((m, i) => {
    const y = 140 + i * 26;
    const ms = state.missionState[m.id];
    const prog = missionProgress(state, m);
    ctx.fillStyle = ms.done ? '#7fe0a8' : '#e8ecff';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(`${ms.done ? '✓' : '○'} ${m.name}`, 330, y);
    ctx.fillStyle = '#9fb2e8';
    ctx.font = '11px monospace';
    let need;
    if (m.kind === 'chart') need = `chart ${prog.have}/${prog.need} sites · ${m.world}`;
    else if (m.kind === 'deliver') need = `${prog.have}/${prog.need} ${RESOURCE_NAMES[m.resource]} → ${m.world}`;
    else if (m.kind === 'salvage') need = `chart the anomaly · ${m.world}`;
    else if (m.kind === 'trade' && m.trade.mode === 'profit') need = `trade profit ◈${prog.have}/◈${prog.need} · any port`;
    else if (m.kind === 'trade') need = `sell ${prog.have}/${prog.need} ${RESOURCE_NAMES[m.trade.resource]} at ${m.world}`;
    else need = `dock at ${m.world} Station`;
    ctx.fillText(need, 600, y);
    ctx.fillStyle = '#ffd166';
    ctx.textAlign = 'right';
    ctx.fillText(ms.done ? `★${ms.stars} · ◈${m.reward}` : `◈${m.reward} · ${m.limit}s`, 950, y);
    ctx.textAlign = 'left';
  });
}

export function drawShop(ctx, state) {
  const world = state.system.worlds[state.docked];
  if (!world) return;
  const m = marketOf(state, world.id);
  const sale = portValue(state, world.id);
  ctx.fillStyle = 'rgba(4,7,18,1)';
  ctx.fillRect(330, 90, 620, 520);
  ctx.strokeStyle = '#7fe0a8';
  ctx.strokeRect(330, 90, 620, 520);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7fe0a8';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(`${world.name.toUpperCase()} STATION`, 360, 128);
  ctx.fillStyle = '#e8ecff';
  ctx.font = '14px monospace';
  ctx.fillText(`Credits ◈${state.credits} · Cargo ◈${sale.base} base (${cargoUnits(state.cargo)} units)`, 360, 154);
  ctx.fillText(`Fuel ${Math.round(state.ship.fuel)}/${state.ship.tank} · Hull ${Math.round(state.ship.hull)}% (repaired on dock)`, 360, 176);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('SELL CARGO — press 1', 360, 214);
  ctx.fillStyle = '#9fb2e8';
  ctx.font = '13px monospace';
  ctx.fillText(`He-3 ${state.cargo.he3} × ◈${priceAt(state, world.id, 'he3')} · Fe ${state.cargo.ferrite} × ◈${priceAt(state, world.id, 'ferrite')} · Xe ${state.cargo.xeno} × ◈${priceAt(state, world.id, 'xeno')}`, 360, 236);
  ctx.fillStyle = '#ffd166';
  ctx.fillText(`${world.name} pays double for ${RESOURCE_NAMES[m.wants]} · flooded with ${RESOURCE_NAMES[m.flooded]}`, 360, 258);
  ctx.fillStyle = '#e8ecff';
  ctx.fillText(`Sell all here ◈${sale.value} (base ◈${sale.base}) · trade +◈${sale.profit}`, 360, 280);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 14px monospace';
  ctx.fillText(`REFUEL — press 2  (◈${refuelCost(state)})`, 360, 314);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('UPGRADES', 360, 352);
  UPGRADES.forEach((up, i) => {
    const owned = state.upgrades.includes(up.id);
    const y = 380 + i * 34;
    ctx.fillStyle = owned ? '#7fe0a8' : '#e8ecff';
    ctx.font = '13px monospace';
    ctx.fillText(`${3 + i} — ${up.name} ${owned ? '(installed)' : `◈${up.cost}`}`, 360, y);
    ctx.fillStyle = '#9fb2e8';
    ctx.fillText(up.desc, 560, y);
  });
  ctx.fillStyle = '#9fb2e8';
  ctx.font = '13px monospace';
  ctx.fillText('E — undock · T — trade board · click a world to plot a route from here', 360, 560);
}

export function drawMarket(ctx, state) {
  ctx.fillStyle = 'rgba(4,7,18,1)';
  ctx.fillRect(140, 50, 1000, 620);
  ctx.strokeStyle = '#ffd166';
  ctx.strokeRect(140, 50, 1000, 620);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('TRADE BOARD — 12 PORTS', 170, 92);
  ctx.fillStyle = '#9fb2e8';
  ctx.font = '12px monospace';
  ctx.fillText('T — close · a port pays double for what it wants, half for what it floods · a flare shifts three ports', 170, 114);
  // Column headers: port, then one price column per resource, then the want.
  ctx.fillStyle = '#9fb2e8';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('PORT', 170, 146);
  ctx.textAlign = 'right';
  ctx.fillText('He-3', 400, 146);
  ctx.fillText('Fe', 500, 146);
  ctx.fillText('Xe', 600, 146);
  ctx.textAlign = 'left';
  ctx.fillText('WANTS', 640, 146);
  state.system.worlds.forEach((world, i) => {
    const y = 172 + i * 34;
    const m = marketOf(state, world.id);
    ctx.fillStyle = '#e8ecff';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(world.name.toUpperCase(), 170, y);
    ctx.textAlign = 'right';
    ctx.font = '13px monospace';
    for (const [res, x] of [['he3', 400], ['ferrite', 500], ['xeno', 600]]) {
      const p = priceAt(state, world.id, res);
      ctx.fillStyle = m.wants === res ? '#ffd166' : m.flooded === res ? '#ff8a5a' : '#e8ecff';
      ctx.fillText(`◈${p}`, x, y);
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd166';
    ctx.fillText(`wants ${RESOURCE_NAMES[m.wants]} ×2 · flooded ${RESOURCE_NAMES[m.flooded]} ×½`, 640, y);
  });
  const bestHe = bestPortFor(state, 'he3');
  const bestFe = bestPortFor(state, 'ferrite');
  const bestXe = bestPortFor(state, 'xeno');
  ctx.fillStyle = '#7fe0a8';
  ctx.font = 'bold 13px monospace';
  ctx.fillText(`BEST DEALS NOW — He-3 → ${bestHe.world.name} ◈${bestHe.price} · Fe → ${bestFe.world.name} ◈${bestFe.price} · Xe → ${bestXe.world.name} ◈${bestXe.price}`, 170, 580);
  ctx.fillStyle = '#9fb2e8';
  ctx.font = '13px monospace';
  const deals = state.tradeLog.slice(0, 2);
  if (deals.length === 0) {
    ctx.fillText('LEDGER — no deals yet. Sell cargo at a station to open the book.', 170, 606);
  } else {
    ctx.fillText(`LEDGER — ${deals[0]}`, 170, 606);
    if (deals[1]) ctx.fillText(`            ${deals[1]}`, 170, 630);
  }
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 13px monospace';
  ctx.fillText(`Trade profit so far ◈${state.stats.tradeProfit} · Best deal ◈${state.stats.bestDeal}`, 170, 656);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(4,7,18,0.7)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 44px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', 640, 360);
  ctx.fillStyle = '#e8ecff';
  ctx.font = '16px monospace';
  ctx.fillText('P — resume', 640, 396);
}
