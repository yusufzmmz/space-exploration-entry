// The Aurel system: one star, twelve named worlds on fixed rings, two asteroid belts, and
// 120 named sites — ten on each world. A site is a place worth reaching: scanning near its
// world reveals it, logs it, and pays its resource. Outer worlds pay better, so the map
// rewards going further. Every name here is original to this game.
import { ASTEROIDS, STAR } from './config.js';

// [name, kind, resource, amount] — kinds: wreck, ruin, outpost, vent, crater, cave, ridge,
// field, spring, cache. Resources: helium, ferrite, xenocrystal.
const WORLDS = [
  {
    name: 'Cindral', kind: 'Scorched rock', color: '#d86a3c', orbit: 82, radius: 13,
    blurb: 'Glass deserts under a white sun.',
    sites: [
      ['Ash Flats', 'field', 'ferrite', 30], ['Glass Dunes', 'ridge', 'ferrite', 25],
      ['Ember Vent', 'vent', 'helium', 35], ['Sunken Forge', 'ruin', 'ferrite', 40],
      ['Cinder Ridge', 'ridge', 'ferrite', 20], ['Mirror Lake', 'spring', 'helium', 30],
      ['Scorched Abbey', 'ruin', 'xenocrystal', 12], ['Furnace Pit', 'vent', 'helium', 45],
      ['Obsidian Field', 'field', 'ferrite', 35], ['First Landing Wreck', 'wreck', 'xenocrystal', 15],
    ],
  },
  {
    name: 'Vessa', kind: 'Dust desert', color: '#e0a458', orbit: 106, radius: 15,
    blurb: 'A sea of dunes that never settles.',
    sites: [
      ['Dune Sea', 'field', 'ferrite', 30], ['Salt Pan', 'field', 'helium', 25],
      ['Buried Convoy', 'wreck', 'ferrite', 40], ['Oasis Well', 'spring', 'helium', 35],
      ['Wind Carved Arch', 'ridge', 'ferrite', 20], ['Old Caravan Post', 'outpost', 'ferrite', 30],
      ['Sandfall Canyon', 'crater', 'helium', 30], ['Mirage Relay', 'outpost', 'xenocrystal', 12],
      ['Dust Observatory', 'outpost', 'helium', 25], ['Rust Hulk', 'wreck', 'ferrite', 45],
    ],
  },
  {
    name: 'Thale', kind: 'Ocean world', color: '#3f8fd2', orbit: 130, radius: 17,
    blurb: 'One ocean, no shore in sight.',
    sites: [
      ['Coral Shelf', 'field', 'helium', 30], ['Deep Trench', 'crater', 'xenocrystal', 14],
      ['Kelp Forest', 'field', 'ferrite', 25], ['Tide Lock Station', 'outpost', 'helium', 35],
      ['Sunken City', 'ruin', 'ferrite', 40], ['Storm Eye', 'vent', 'helium', 30],
      ['Pearl Beds', 'field', 'ferrite', 30], ['Whale Song Buoy', 'outpost', 'helium', 25],
      ['Salt Spire', 'ridge', 'xenocrystal', 12], ['Harbor Wreck', 'wreck', 'ferrite', 45],
    ],
  },
  {
    name: 'Brume', kind: 'Cloud giant', color: '#c9a7d8', orbit: 154, radius: 22,
    blurb: 'Storms the size of continents.',
    sites: [
      ['Cloud Deck', 'field', 'helium', 40], ['Storm Cell', 'vent', 'helium', 45],
      ['Floating Refinery', 'outpost', 'helium', 35], ['Gas Siphon', 'vent', 'helium', 50],
      ['Lightning Farm', 'outpost', 'helium', 30], ['Sky Anchor', 'outpost', 'ferrite', 30],
      ['Nimbus Farm', 'field', 'helium', 35], ['Pressure Lab', 'outpost', 'xenocrystal', 14],
      ['Wind Shepherd', 'outpost', 'helium', 25], ['Lost Balloon', 'wreck', 'ferrite', 40],
    ],
  },
  {
    name: 'Ivo', kind: 'Ice world', color: '#bfe3f2', orbit: 178, radius: 15,
    blurb: 'Glaciers that sing when the wind moves.',
    sites: [
      ['Glacier Maw', 'crater', 'helium', 35], ['Frozen Falls', 'ridge', 'helium', 30],
      ['Ice Cathedral', 'cave', 'xenocrystal', 14], ['Whiteout Pass', 'ridge', 'ferrite', 25],
      ['Cryo Vault', 'cache', 'xenocrystal', 16], ['Snow Blind Ridge', 'ridge', 'ferrite', 30],
      ['Blue Crevasse', 'cave', 'helium', 40], ['Frost Garden', 'field', 'helium', 30],
      ['Old Icebreaker', 'wreck', 'ferrite', 45], ['Aurora Spire', 'ridge', 'helium', 35],
    ],
  },
  {
    name: 'Karg', kind: 'Volcanic', color: '#e2483d', orbit: 202, radius: 14,
    blurb: 'The ground is still being made.',
    sites: [
      ['Magma River', 'vent', 'helium', 40], ['Ember Vent', 'vent', 'helium', 45],
      ['Obsidian Flow', 'field', 'ferrite', 35], ['Caldera Rim', 'crater', 'ferrite', 30],
      ['Sulfur Pools', 'spring', 'helium', 35], ['Lava Tube', 'cave', 'xenocrystal', 15],
      ['Ashen Chapel', 'ruin', 'xenocrystal', 13], ['Forge Spire', 'ridge', 'ferrite', 40],
      ['Cinder Quarry', 'field', 'ferrite', 35], ['Smoke Stack', 'vent', 'helium', 30],
    ],
  },
  {
    name: 'Nym', kind: 'Jungle world', color: '#4fae62', orbit: 226, radius: 16,
    blurb: 'A canopy with no floor.',
    sites: [
      ['Canopy Walk', 'outpost', 'ferrite', 30], ['Root Maze', 'cave', 'helium', 30],
      ['Spore Glade', 'field', 'xenocrystal', 14], ['Vine Bridge', 'ridge', 'ferrite', 25],
      ['Emerald Pool', 'spring', 'helium', 35], ['Howler Roost', 'field', 'ferrite', 30],
      ['Thorn Thicket', 'field', 'ferrite', 35], ['Moss Temple', 'ruin', 'xenocrystal', 15],
      ['Firefly Field', 'field', 'helium', 30], ['Ancient Grove', 'field', 'ferrite', 40],
    ],
  },
  {
    name: 'Ostral', kind: 'Ringed giant', color: '#e8c97a', orbit: 250, radius: 24,
    blurb: 'A crown of ice a thousand kilometres wide.',
    sites: [
      ['Ring Shepherd', 'outpost', 'helium', 40], ['Ice Shard Field', 'field', 'helium', 45],
      ['Shepherd Moonlet', 'crater', 'ferrite', 30], ['Ring Gap Station', 'outpost', 'helium', 35],
      ['Dust Arc', 'field', 'ferrite', 35], ['Halo Observatory', 'outpost', 'xenocrystal', 16],
      ['Pebble Storm', 'field', 'helium', 30], ['Crown Debris', 'wreck', 'ferrite', 45],
      ['Banded Clouds', 'field', 'helium', 40], ['Ring Diver Wreck', 'wreck', 'xenocrystal', 14],
    ],
  },
  {
    name: 'Pyrr', kind: 'Ash world', color: '#8a8f98', orbit: 270, radius: 14,
    blurb: 'Grey, quiet, and full of old things.',
    sites: [
      ['Grey Wastes', 'field', 'ferrite', 35], ['Fallen Spire', 'ruin', 'ferrite', 40],
      ['Ashen Field', 'field', 'helium', 30], ['Silent City', 'ruin', 'xenocrystal', 16],
      ['Bone Yard', 'field', 'ferrite', 30], ['Cinder Veil', 'ridge', 'helium', 35],
      ['Hollow Hill', 'crater', 'ferrite', 25], ['Dust Archive', 'cache', 'xenocrystal', 18],
      ['Pale Monument', 'ruin', 'ferrite', 35], ['Last Beacon', 'outpost', 'helium', 40],
    ],
  },
  {
    name: 'Selka', kind: 'Frozen moon', color: '#dfe8f5', orbit: 288, radius: 12,
    blurb: 'Winter that never ends.',
    sites: [
      ['Frostbite Ridge', 'ridge', 'helium', 40], ['Mirror Plain', 'field', 'helium', 35],
      ['Ice Cave', 'cave', 'xenocrystal', 16], ['Frozen Lake', 'spring', 'helium', 45],
      ['Pale Aurora', 'field', 'helium', 35], ['Snowfield Cache', 'cache', 'xenocrystal', 18],
      ['Old Relay', 'outpost', 'ferrite', 30], ['Crystal Grotto', 'cave', 'xenocrystal', 20],
      ['Winter Chapel', 'ruin', 'ferrite', 35], ['Far Watch', 'outpost', 'helium', 40],
    ],
  },
  {
    name: 'Umbra', kind: 'Dark world', color: '#6a5f8a', orbit: 306, radius: 15,
    blurb: 'The far side never sees the sun.',
    sites: [
      ['Night Side', 'field', 'ferrite', 35], ['Shadow Vale', 'crater', 'helium', 40],
      ['Eclipse Point', 'ridge', 'xenocrystal', 18], ['Dark Observatory', 'outpost', 'helium', 35],
      ['Void Well', 'crater', 'xenocrystal', 20], ['Black Glass Plain', 'field', 'ferrite', 40],
      ['Umbral Gate', 'ruin', 'xenocrystal', 16], ['Silent Array', 'outpost', 'helium', 45],
      ['Night Bloom', 'field', 'helium', 35], ['Far Lantern', 'outpost', 'ferrite', 30],
    ],
  },
  {
    name: 'Halcyon', kind: 'Garden world', color: '#6fd68a', orbit: 324, radius: 18,
    blurb: 'The prize at the edge of the chart.',
    sites: [
      ['Green Terraces', 'field', 'helium', 45], ['Silver River', 'spring', 'helium', 40],
      ['Dawn Meadow', 'field', 'xenocrystal', 20], ['Sky Garden', 'field', 'helium', 45],
      ['Harbor Lights', 'outpost', 'ferrite', 35], ['Old Orchard', 'field', 'ferrite', 40],
      ['Beacon Hill', 'ridge', 'xenocrystal', 18], ['Quiet Shore', 'field', 'helium', 40],
      ['Star Orchard', 'field', 'xenocrystal', 22], ['First Colony', 'outpost', 'helium', 50],
    ],
  },
];

/** Build the live system from a seed: planet angles, site markers, asteroid belts. */
export function buildSystem(random) {
  const worlds = WORLDS.map((w, i) => {
    const angle = random.range(0, Math.PI * 2);
    const speed = (i % 2 === 0 ? 1 : -1) * random.range(0.02, 0.05) * (324 / w.orbit);
    return {
      ...w,
      angle,
      speed,
      station: `${w.name} Station`,
      sites: w.sites.map(([name, kind, resource, amount], j) => ({
        name: `${w.name} — ${name}`,
        short: name,
        kind,
        resource,
        amount,
        found: false,
        // Marker angle around the world, for the chart's site dots.
        marker: (j / w.sites.length) * Math.PI * 2,
      })),
    };
  });
  const asteroids = [];
  for (const belt of ASTEROIDS.belts) {
    for (let i = 0; i < belt.count; i += 1) {
      asteroids.push({
        orbit: belt.orbit + random.range(-8, 8),
        angle: random.range(0, Math.PI * 2),
        speed: random.range(0.03, 0.07) * (belt.orbit > 250 ? -1 : 1),
        radius: random.range(ASTEROIDS.minRadius, ASTEROIDS.maxRadius),
      });
    }
  }
  return { star: { ...STAR, name: 'Aurel' }, worlds, asteroids };
}

/** A world's current position on its ring. */
export function worldPosition(world) {
  return {
    x: STAR.x + Math.cos(world.angle) * world.orbit,
    y: STAR.y + Math.sin(world.angle) * world.orbit,
  };
}

/** Total sites across the system (120), and how many are found. */
export function siteCounts(system) {
  const total = system.worlds.reduce((n, w) => n + w.sites.length, 0);
  const found = system.worlds.reduce((n, w) => n + w.sites.filter((s) => s.found).length, 0);
  return { total, found };
}
