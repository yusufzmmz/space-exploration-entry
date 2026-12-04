// Nine ships, each with a job and a trade-off. The roster is the choice before the chart:
// a fast ship burns fuel to cross the system, a heavy one carries more home, a rider lives
// off gravity. Every ship is named, and its numbers are on the chart.
export const SHIPS = [
  {
    id: 'kestrel', name: 'Kestrel', role: 'Balanced scout',
    thrust: 1.0, tank: 100, cargo: 60, scan: 1.0, shield: 1.0,
    blurb: 'Does everything well, nothing best.',
  },
  {
    id: 'mule', name: 'Mule', role: 'Heavy hauler',
    thrust: 0.8, tank: 120, cargo: 140, scan: 0.9, shield: 1.2,
    blurb: 'Carries twice the cargo home.',
  },
  {
    id: 'needle', name: 'Needle', role: 'Fast courier',
    thrust: 1.45, tank: 70, cargo: 35, scan: 1.0, shield: 0.8,
    blurb: 'Burns fuel like it hates it.',
  },
  {
    id: 'lantern', name: 'Lantern', role: 'Long-range scanner',
    thrust: 0.9, tank: 100, cargo: 50, scan: 1.6, shield: 1.0,
    blurb: 'Sees sites from twice as far.',
  },
  {
    id: 'bulwark', name: 'Bulwark', role: 'Armoured tug',
    thrust: 0.85, tank: 110, cargo: 80, scan: 0.9, shield: 1.8,
    blurb: 'Shrugs off rocks and flares.',
  },
  {
    id: 'wisp', name: 'Wisp', role: 'Gravity rider',
    thrust: 0.95, tank: 85, cargo: 45, scan: 1.1, shield: 0.9, sling: 1.8,
    blurb: 'Slingshots throw it twice as far.',
  },
  {
    id: 'harvester', name: 'Harvester', role: 'Mining rig',
    thrust: 0.85, tank: 105, cargo: 100, scan: 1.0, shield: 1.1, yield: 1.5,
    blurb: 'Pulls half again from every site.',
  },
  {
    id: 'pilgrim', name: 'Pilgrim', role: 'Deep-range tanker',
    thrust: 0.8, tank: 180, cargo: 60, scan: 1.0, shield: 1.0,
    blurb: 'A tank big enough for Halcyon and back.',
  },
  {
    id: 'comet', name: 'Comet', role: 'Flare-shielded runner',
    thrust: 1.1, tank: 95, cargo: 50, scan: 1.0, shield: 2.2,
    blurb: 'Built to outrun the flare itself.',
  },
];

/** A ship by id; Kestrel when nothing is chosen yet. */
export function shipById(id) {
  return SHIPS.find((s) => s.id === id) ?? SHIPS[0];
}
