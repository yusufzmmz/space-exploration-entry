// LUMENFALL — the twenty named contracts, five kinds: chart, deliver,
// salvage (chart a world's anomaly), reach (dock at a far world), trade
// (sell at a named port, or earn trade profit over base prices).
// One job: missions + star scoring.
export const MISSIONS = [
  { id: 0, name: 'First Light Run', kind: 'chart', world: 'Virelle', sites: 3, reward: 90, limit: 120, brief: 'Chart 3 sites on Virelle before the light fades.' },
  { id: 1, name: 'The Rust Ledger', kind: 'deliver', world: 'Ostran', resource: 'ferrite', amount: 50, reward: 140, limit: 180, brief: 'Deliver 50 Ferrite to Ostran Station.' },
  { id: 2, name: 'Cold Cargo', kind: 'deliver', world: 'Kethra', resource: 'xeno', amount: 20, reward: 160, limit: 200, brief: 'Deliver 20 Xenocrystal to Kethra Station.' },
  { id: 3, name: 'Mire Mail', kind: 'chart', world: 'Solmire', sites: 4, reward: 110, limit: 150, brief: 'Chart 4 sites on Solmire for the mail boats.' },
  { id: 4, name: 'Timber Tithe', kind: 'deliver', world: 'Brindal', resource: 'he3', amount: 60, reward: 170, limit: 210, brief: 'Deliver 60 Helium-3 to Brindal Station.' },
  { id: 5, name: 'Black Glass Run', kind: 'chart', world: 'Nyxara', sites: 4, reward: 120, limit: 160, brief: 'Chart 4 sites on Nyxara in the dark.' },
  { id: 6, name: 'Prism Courier', kind: 'deliver', world: 'Pellion', resource: 'xeno', amount: 30, reward: 200, limit: 220, brief: 'Deliver 30 Xenocrystal to Pellion Station.' },
  { id: 7, name: 'Ember Contract', kind: 'chart', world: 'Zorath', sites: 5, reward: 150, limit: 190, brief: 'Chart 5 sites on Zorath while it burns.' },
  { id: 8, name: 'Whiteout Relay', kind: 'deliver', world: 'Iverna', resource: 'ferrite', amount: 75, reward: 180, limit: 230, brief: 'Deliver 75 Ferrite to Iverna Station.' },
  { id: 9, name: 'Ring Harvest', kind: 'chart', world: 'Tarnok', sites: 5, reward: 160, limit: 200, brief: 'Chart 5 sites on Tarnok, rings and all.' },
  { id: 10, name: 'Tide Ledger', kind: 'deliver', world: 'Luthra', resource: 'he3', amount: 90, reward: 190, limit: 240, brief: 'Deliver 90 Helium-3 to Luthra Station.' },
  { id: 11, name: 'Mist Cartography', kind: 'chart', world: 'Ondine', sites: 6, reward: 200, limit: 260, brief: 'Chart 6 sites on Ondine through the mist.' },
  { id: 12, name: "The Gilded Derelict", kind: "salvage", world: "Zorath", reward: 220, limit: 240, brief: "Chart the anomaly burning in Zorath's ash fields." },
  { id: 13, name: "Shepherd's Hoard", kind: "salvage", world: "Tarnok", reward: 260, limit: 260, brief: "Chart the anomaly hidden in Tarnok's rings." },
  { id: 14, name: 'Flareline Post', kind: 'reach', world: 'Iverna', reward: 180, limit: 200, brief: 'Dock at Iverna Station — prove the far run can be made.' },
  { id: 15, name: 'Last Light Landing', kind: 'reach', world: 'Ondine', reward: 240, limit: 280, brief: 'Dock at Ondine Station, the far edge of the chart.' },
  { id: 16, name: 'The Virelle Premium', kind: 'trade', world: 'Virelle', trade: { mode: 'sell', resource: 'xeno', amount: 40 }, reward: 240, limit: 260, brief: 'Sell 40 Xenocrystal at Virelle Station, where it pays double.' },
  { id: 17, name: 'Rust for Fuel', kind: 'trade', world: 'Ostran', trade: { mode: 'sell', resource: 'he3', amount: 60 }, reward: 260, limit: 280, brief: 'Sell 60 Helium-3 at Ostran Station, where it pays double.' },
  { id: 18, name: 'Crystal Run', kind: 'trade', world: 'Pellion', trade: { mode: 'sell', resource: 'xeno', amount: 50 }, reward: 280, limit: 280, brief: 'Sell 50 Xenocrystal at Pellion Station.' },
  { id: 19, name: 'The Long Haul', kind: 'trade', trade: { mode: 'profit', amount: 300 }, reward: 300, limit: 300, brief: 'Earn ◈300 in trade profit over base prices, at any ports.' },
];

// Stars: 3 when fast and fuel-frugal, 2 inside the limit, else 1.
export function starsFor(elapsed, limit, fuelUsed) {
  if (elapsed <= limit * 0.5 && fuelUsed <= 40) return 3;
  if (elapsed <= limit) return 2;
  return 1;
}

export function missionProgress(state, mission) {
  // The Long Haul counts trade profit anywhere — it names no world.
  if (mission.kind === 'trade' && mission.trade.mode === 'profit') {
    const have = state.stats.tradeProfit || 0;
    return { done: have >= mission.trade.amount, have, need: mission.trade.amount };
  }
  const world = state.system.worlds.find((w) => w.name === mission.world);
  if (!world) return { done: false, have: 0, need: 0 };
  if (mission.kind === 'chart') {
    const have = state.system.sites.filter((s) => s.worldId === world.id && s.charted).length;
    return { done: have >= mission.sites, have, need: mission.sites };
  }
  if (mission.kind === 'salvage') {
    const anomaly = state.system.anomalies.find((a) => a.worldId === world.id);
    const have = anomaly && anomaly.charted ? 1 : 0;
    return { done: have >= 1, have, need: 1 };
  }
  if (mission.kind === 'reach') {
    const have = state.docked === world.id ? 1 : 0;
    return { done: have >= 1, have, need: 1 };
  }
  if (mission.kind === 'trade') {
    const sold = (state.tradeSold[world.id] || {})[mission.trade.resource] || 0;
    return { done: sold >= mission.trade.amount, have: sold, need: mission.trade.amount };
  }
  // Deliveries only count when docked at the contract's own station:
  // hauling the cargo is not the same as handing it over.
  const have = state.cargo[mission.resource] || 0;
  const dockedHere = state.docked === world.id;
  return { done: have >= mission.amount && dockedHere, have, need: mission.amount };
}
