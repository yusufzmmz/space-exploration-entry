// LUMENFALL — the nine named ships. One job: the fleet catalogue.
export const SHIPS = [
  { id: 'mothwing', name: 'Mothwing', thrust: 140, tank: 100, scan: 230, cargo: 200, color: '#ffd166', desc: 'Balanced survey cutter. The chart standard.' },
  { id: 'longspur', name: 'Longspur', thrust: 190, tank: 80, scan: 230, cargo: 140, color: '#7fe0ff', desc: 'Fast courier. Burns fuel like it hates it.' },
  { id: 'emberlark', name: 'Emberlark', thrust: 115, tank: 130, scan: 200, cargo: 320, color: '#ff9a5a', desc: 'Heavy hauler. Slow, but carries a whole claim.' },
  { id: 'tidecaller', name: 'Tidecaller', thrust: 130, tank: 110, scan: 310, cargo: 180, color: '#6fe3c1', desc: 'Long-range scanner. Sees sites from far off.' },
  { id: 'quillhawk', name: 'Quillhawk', thrust: 175, tank: 90, scan: 250, cargo: 160, color: '#e8e8ff', desc: 'Agile courier. Turns on a coin.' },
  { id: 'dustrunner', name: 'Dustrunner', thrust: 125, tank: 120, scan: 220, cargo: 240, color: '#c9a06a', desc: 'Rugged miner. Built to kiss asteroids.' },
  { id: 'glimmerwing', name: 'Glimmerwing', thrust: 150, tank: 100, scan: 280, cargo: 170, color: '#ffb3e6', desc: 'Luxury surveyor. Quiet engines, wide eyes.' },
  { id: 'ironpetrel', name: 'Ironpetrel', thrust: 105, tank: 140, scan: 210, cargo: 300, color: '#9fb2c8', desc: 'Armored freighter. Shrugs off rock strikes.' },
  { id: 'wisp', name: 'Wisp', thrust: 200, tank: 70, scan: 240, cargo: 110, color: '#f4ff8a', desc: 'Tiny scout. A spark with an engine.' },
];

export function shipById(id) {
  return SHIPS.find((s) => s.id === id) || SHIPS[0];
}

// The ship every new run starts in.
export const STARTER_SHIP_ID = 'mothwing';
