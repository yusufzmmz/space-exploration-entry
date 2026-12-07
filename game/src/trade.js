// LUMENFALL — the trade economy: every port pays a different price.
// One job: prices, port sales, market shifts, the trade ledger.
//
// The chart is also a market. Each of the 12 worlds wants one resource
// (pays double for it) and is flooded with another (pays half). Selling
// where the price is high is a route decision: the premium has to be worth
// the fuel burned to get there, and the flare moves the market — every
// flare wave that ends rotates what three worlds want, so the best route
// after a flare is never the best route before it.
import { PRICES } from './config.js';
import { RESOURCE_NAMES, RESOURCE_SHORT, cargoValue, cargoUnits } from './economy.js';

export const TRADE_CYCLE = ['he3', 'ferrite', 'xeno'];

// One demand profile per world, in world order. Wants and flooded never
// name the same resource; the third resource always sells at base price.
export const TRADE_DEFS = [
  { world: 'Virelle', wants: 'xeno', flooded: 'he3' },
  { world: 'Ostran', wants: 'he3', flooded: 'xeno' },
  { world: 'Kethra', wants: 'ferrite', flooded: 'he3' },
  { world: 'Solmire', wants: 'he3', flooded: 'ferrite' },
  { world: 'Brindal', wants: 'ferrite', flooded: 'xeno' },
  { world: 'Nyxara', wants: 'xeno', flooded: 'ferrite' },
  { world: 'Pellion', wants: 'he3', flooded: 'ferrite' },
  { world: 'Zorath', wants: 'ferrite', flooded: 'he3' },
  { world: 'Iverna', wants: 'xeno', flooded: 'he3' },
  { world: 'Tarnok', wants: 'he3', flooded: 'xeno' },
  { world: 'Luthra', wants: 'ferrite', flooded: 'xeno' },
  { world: 'Ondine', wants: 'xeno', flooded: 'ferrite' },
];

export function initMarket() {
  return TRADE_DEFS.map((def, id) => ({ id, ...def }));
}

export function marketOf(state, worldId) {
  return state.market[worldId];
}

// What one unit of a resource sells for at a port: double what the port
// wants, half what it is flooded with, base price for the rest.
export function priceAt(state, worldId, resource) {
  const m = marketOf(state, worldId);
  if (m.wants === resource) return PRICES[resource] * 2;
  if (m.flooded === resource) return Math.max(1, Math.floor(PRICES[resource] / 2));
  return PRICES[resource];
}

// Value of the whole hold at a port, against its base (flat-price) value.
export function portValue(state, worldId) {
  let value = 0;
  for (const res of TRADE_CYCLE) value += (state.cargo[res] || 0) * priceAt(state, worldId, res);
  const base = cargoValue(state.cargo);
  return { value, base, profit: value - base };
}

// Where a resource fetches its best price right now, and what that is.
export function bestPortFor(state, resource) {
  let best = null;
  let bestPrice = -1;
  for (const world of state.system.worlds) {
    const p = priceAt(state, world.id, resource);
    if (p > bestPrice) { best = world; bestPrice = p; }
  }
  return { world: best, price: bestPrice };
}

// Sell the whole hold at the docked port's prices. Records the deal in the
// trade ledger and in the per-port sold totals the trade contracts count.
export function sellAtPort(state) {
  if (state.docked === null) return { value: 0, base: 0, profit: 0 };
  const world = state.system.worlds[state.docked];
  const { value, base, profit } = portValue(state, state.docked);
  if (value <= 0) return { value: 0, base: 0, profit: 0 };
  const units = cargoUnits(state.cargo);
  const sold = {};
  for (const res of TRADE_CYCLE) {
    const n = state.cargo[res] || 0;
    if (n > 0) {
      sold[res] = n;
      if (!state.tradeSold[world.id]) state.tradeSold[world.id] = {};
      state.tradeSold[world.id][res] = (state.tradeSold[world.id][res] || 0) + n;
    }
  }
  state.credits += value;
  state.stats.tradeProfit += profit;
  state.stats.bestDeal = Math.max(state.stats.bestDeal, value);
  const parts = TRADE_CYCLE.filter((r) => sold[r]).map((r) => `${sold[r]} ${RESOURCE_SHORT[r]}`).join(' + ');
  state.tradeLog.unshift(`${world.name}: ${parts} — +◈${value} (+◈${profit})`);
  state.tradeLog.length = Math.min(state.tradeLog.length, 4);
  state.cargo = { he3: 0, ferrite: 0, xeno: 0 };
  return { value, base, profit, units };
}

// A flare wave ending moves the market: three worlds (counted off the flare
// number, so the shift is the same every run) rotate what they want — the
// old want becomes what they are flooded with. The route that paid best
// before the flare is not the route that pays best after it.
export function marketShift(state) {
  const count = state.flare.count;
  const shifted = [];
  for (let k = 0; k < 3; k++) {
    const m = state.market[(count * 3 + k) % 12];
    const oldWants = m.wants;
    m.wants = TRADE_CYCLE[(TRADE_CYCLE.indexOf(oldWants) + 1) % 3];
    m.flooded = oldWants;
    shifted.push(`${state.system.worlds[m.id].name} now wants ${RESOURCE_NAMES[m.wants]}`);
  }
  const line = `Market shift — ${shifted.join('; ')}.`;
  state.log.unshift(line);
  state.log.length = Math.min(state.log.length, 5);
  state.callouts.push({ text: `MARKET SHIFT — ${shifted[0].toUpperCase()}`, t: 0, color: '#ffd166' });
  return shifted;
}
