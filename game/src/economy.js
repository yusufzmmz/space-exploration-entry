// LUMENFALL — cargo, credits, prices and upgrades. One job: the economy.
import { PRICES, UPGRADES, FUEL } from './config.js';

export const RESOURCE_NAMES = { he3: 'Helium-3', ferrite: 'Ferrite', xeno: 'Xenocrystal' };
export const RESOURCE_SHORT = { he3: 'He-3', ferrite: 'Fe', xeno: 'Xe' };

export function cargoValue(cargo) {
  return (cargo.he3 || 0) * PRICES.he3 + (cargo.ferrite || 0) * PRICES.ferrite + (cargo.xeno || 0) * PRICES.xeno;
}

export function cargoUnits(cargo) {
  return (cargo.he3 || 0) + (cargo.ferrite || 0) + (cargo.xeno || 0);
}

// Free hold space on this ship: scanning cannot overfill the hold.
export function cargoRoom(state) {
  return Math.max(0, state.ship.cargo - cargoUnits(state.cargo));
}

export function sellAll(state) {
  const value = cargoValue(state.cargo);
  if (value <= 0) return 0;
  state.credits += value;
  state.cargo = { he3: 0, ferrite: 0, xeno: 0 };
  return value;
}

export function refuelCost(state) {
  const missing = state.ship.tank - state.ship.fuel;
  return Math.max(0, Math.ceil(missing)) * FUEL.refillPrice;
}

export function buyFuel(state) {
  const cost = refuelCost(state);
  if (cost <= 0) return { ok: false, why: 'Tank already full.' };
  if (state.credits < cost) return { ok: false, why: 'Not enough credits for fuel.' };
  state.credits -= cost;
  state.ship.fuel = state.ship.tank;
  return { ok: true, cost };
}

export function upgradeById(id) {
  return UPGRADES.find((u) => u.id === id);
}

export function buyUpgrade(state, id) {
  const up = upgradeById(id);
  if (!up) return { ok: false, why: 'No such upgrade.' };
  if (state.upgrades.includes(id)) return { ok: false, why: 'Already installed.' };
  if (state.credits < up.cost) return { ok: false, why: 'Not enough credits.' };
  state.credits -= up.cost;
  state.upgrades.push(id);
  if (id === 'engine') state.ship.thrust = Math.round(state.ship.thrust * 1.4);
  if (id === 'tank') {
    state.ship.tank += 50;
    state.ship.fuel += 50;
  }
  if (id === 'scanner') state.ship.scan += 80;
  return { ok: true, cost: up.cost };
}

export function damageScale(state) {
  return state.upgrades.includes('shield') ? 0.5 : 1;
}
