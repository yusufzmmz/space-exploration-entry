// Twelve named contracts: the structured goals of a run. Each one names a place, a job and
// a pay-off, and scores one to three stars by how fast and how thrifty the run was. A
// contract's stars are the proof, on screen, that the chart was worked, not wandered.
export const MISSIONS = [
  {
    id: 'first-light', name: 'First Light', world: 'Cindral',
    text: 'Chart 3 sites on Cindral and return to its station.',
    need: { type: 'sites', world: 'Cindral', count: 3 }, reward: 60,
  },
  {
    id: 'dune-run', name: 'Dune Run', world: 'Vessa',
    text: 'Chart 4 sites on Vessa without docking twice.',
    need: { type: 'sites', world: 'Vessa', count: 4 }, reward: 80,
  },
  {
    id: 'tide-lock', name: 'Tide Lock', world: 'Thale',
    text: 'Find the Deep Trench on Thale and bring back 20 helium.',
    need: { type: 'site', world: 'Thale', site: 'Deep Trench' }, reward: 110,
  },
  {
    id: 'storm-rider', name: 'Storm Rider', world: 'Brume',
    text: 'Slingshot around Brume, then chart 3 of its sites.',
    need: { type: 'sling-sites', world: 'Brume', count: 3 }, reward: 130,
  },
  {
    id: 'whiteout', name: 'Whiteout', world: 'Ivo',
    text: 'Open the Cryo Vault on Ivo and carry its xenocrystal home.',
    need: { type: 'site', world: 'Ivo', site: 'Cryo Vault' }, reward: 150,
  },
  {
    id: 'fire-line', name: 'Fire Line', world: 'Karg',
    text: 'Chart 5 sites on Karg while a flare is on the chart.',
    need: { type: 'sites', world: 'Karg', count: 5 }, reward: 170,
  },
  {
    id: 'canopy', name: 'Canopy', world: 'Nym',
    text: 'Find the Moss Temple on Nym and log 6 Nym sites.',
    need: { type: 'sites', world: 'Nym', count: 6 }, reward: 160,
  },
  {
    id: 'ring-diver', name: 'Ring Diver', world: 'Ostral',
    text: 'Slingshot around Ostral and chart the Ring Diver Wreck.',
    need: { type: 'site', world: 'Ostral', site: 'Ring Diver Wreck' }, reward: 190,
  },
  {
    id: 'grey-road', name: 'Grey Road', world: 'Pyrr',
    text: 'Chart 6 sites on Pyrr, the far side of the belt.',
    need: { type: 'sites', world: 'Pyrr', count: 6 }, reward: 200,
  },
  {
    id: 'far-watch', name: 'Far Watch', world: 'Selka',
    text: 'Open the Crystal Grotto on Selka and survive a flare out there.',
    need: { type: 'site', world: 'Selka', site: 'Crystal Grotto' }, reward: 230,
  },
  {
    id: 'night-bloom', name: 'Night Bloom', world: 'Umbra',
    text: 'Chart 5 sites on Umbra without taking flare damage.',
    need: { type: 'sites', world: 'Umbra', count: 5 }, reward: 250,
  },
  {
    id: 'halcyon', name: 'Halcyon', world: 'Halcyon',
    text: 'Reach Halcyon, chart the First Colony, and come home.',
    need: { type: 'site', world: 'Halcyon', site: 'First Colony' }, reward: 300,
  },
];

/** Fresh mission progress: nothing done, nothing claimed. */
export function freshMissions() {
  return MISSIONS.map((m) => ({ ...m, done: false, stars: 0, startedAt: null }));
}

/** Stars for a finished contract: gold for fast and thrifty, silver for one of the two. */
export function starsFor(elapsedSeconds, fuelLeft) {
  if (elapsedSeconds <= 75 && fuelLeft >= 45) return 3;
  if (elapsedSeconds <= 150 || fuelLeft >= 45) return 2;
  return 1;
}
