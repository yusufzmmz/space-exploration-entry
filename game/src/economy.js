// Credits, cargo and the shop: what a discovery is worth, what fuel costs, and what an
// upgrade buys. Selling happens at a station; buying happens there too. The numbers are the
// economy the HUD shows, so they stay small and readable.
import { ECONOMY } from './config.js';

export const RESOURCES = {
  helium: { name: 'Helium-3', short: 'He-3', color: '#7fe3ff' },
  ferrite: { name: 'Ferrite', short: 'Fe', color: '#e0a458' },
  xenocrystal: { name: 'Xenocrystal', short: 'Xe', color: '#c9a7ff' },
};

/** The shop's four upgrades: each one changes how the ship flies, scans or survives. */
export const UPGRADES = [
  { id: 'engine', name: 'Ion Engine Mk II', cost: 220, text: '+35% thrust' },
  { id: 'tank', name: 'Aux Tank', cost: 180, text: '+60 max fuel' },
  { id: 'scanner', name: 'Deep Scanner', cost: 200, text: '+60% scan range' },
  { id: 'shield', name: 'Flare Shielding', cost: 260, text: 'Half flare damage' },
];

/** Fresh hold: empty cargo, starting credits and a full tank. */
export function freshHold(ship) {
  return {
    credits: ECONOMY.startCredits,
    fuel: ship.tank,
    maxFuel: ship.tank,
    cargo: { helium: 0, ferrite: 0, xenocrystal: 0 },
    upgrades: [],
  };
}

/** Credits a full cargo is worth at station prices. */
export function cargoValue(cargo) {
  return Object.entries(cargo).reduce(
    (sum, [key, amount]) => sum + amount * (ECONOMY.prices[key] ?? 0),
    0,
  );
}

/** Sell everything in the hold; returns the credits earned. */
export function sellCargo(hold) {
  const value = cargoValue(hold.cargo);
  hold.cargo = { helium: 0, ferrite: 0, xenocrystal: 0 };
  hold.credits += value;
  return value;
}

/** Buy fuel at a station: as much as the credits cover, up to a full tank. */
export function buyFuel(hold, wanted) {
  const room = hold.maxFuel - hold.fuel;
  const affordable = Math.floor(hold.credits / ECONOMY.fuelPrice);
  const amount = Math.max(0, Math.min(room, wanted, affordable));
  hold.fuel += amount;
  hold.credits -= amount * ECONOMY.fuelPrice;
  return amount;
}

/** Buy one upgrade by id; false when it is owned or unaffordable. */
export function buyUpgrade(hold, id) {
  const item = UPGRADES.find((u) => u.id === id);
  if (!item || hold.upgrades.includes(id) || hold.credits < item.cost) return false;
  hold.credits -= item.cost;
  hold.upgrades.push(id);
  if (id === 'tank') hold.maxFuel += 60;
  return true;
}
