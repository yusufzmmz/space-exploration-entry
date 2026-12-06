// LUMENFALL — the chart: 12 named worlds, 120 named sites, 12 named anomalies,
// 2 asteroid belts.
// One job: build the whole system from a fixed seed so every run matches.
import { mulberry32, range, clamp } from './random.js';
import { STAR } from './config.js';

const WORLD_DEFS = [
  { name: 'Virelle', orbit: 96, angle: -0.6, radius: 20, color: '#4ecb8f', kind: 'garden world' },
  { name: 'Ostran', orbit: 118, angle: 1.1, radius: 16, color: '#d97b4f', kind: 'rust desert' },
  { name: 'Kethra', orbit: 142, angle: 2.4, radius: 14, color: '#bfe8ff', kind: 'ice world' },
  { name: 'Solmire', orbit: 164, angle: -2.2, radius: 17, color: '#7fae5a', kind: 'swamp world' },
  { name: 'Brindal', orbit: 186, angle: 0.4, radius: 19, color: '#5da85a', kind: 'forest world' },
  { name: 'Nyxara', orbit: 208, angle: 2.9, radius: 15, color: '#6b6f8f', kind: 'basalt world' },
  { name: 'Pellion', orbit: 230, angle: -1.4, radius: 16, color: '#c9a7ff', kind: 'crystal world' },
  { name: 'Zorath', orbit: 252, angle: 1.8, radius: 18, color: '#ff7a3c', kind: 'volcanic world' },
  { name: 'Iverna', orbit: 274, angle: -2.8, radius: 15, color: '#e8f4ff', kind: 'tundra world' },
  { name: 'Tarnok', orbit: 296, angle: 0.9, radius: 24, color: '#e0b25a', kind: 'ringed giant' },
  { name: 'Luthra', orbit: 318, angle: 2.1, radius: 18, color: '#3fa8d8', kind: 'ocean world' },
  { name: 'Ondine', orbit: 340, angle: -0.2, radius: 14, color: '#a8c8e8', kind: 'mist world' },
];

// Ten named sites per world, each with its resource. Names are written out, not generated.
const SITE_NAMES = {
  Virelle: ['Verdant Shelf', 'Lumen Grove', 'Spore Hollow', 'Fern Canyon', 'Dew Basin', 'Pollen Drift', 'Moss Terrace', 'Bloom Cavern', 'Vine Arch', 'Seed Vault'],
  Ostran: ['Rust Flats', 'Ember Dune', 'Copper Gulch', 'Iron Mesa', 'Dust Bowl', 'Cinder Ridge', 'Ochre Basin', 'Scorched Shelf', 'Kiln Hollow', 'Red Wastes'],
  Kethra: ['Frost Shelf', 'Glaze Cavern', 'Snowfield', 'Ice Spire', 'White Hollow', 'Frozen Lake', 'Crystal Drift', 'Pale Ridge', 'Hoarfrost Field', 'Winter Gate'],
  Solmire: ['Bog Light', 'Mire Pool', 'Reed Bank', 'Silt Hollow', 'Frog Chorus', 'Peat Shelf', 'Mist Fen', 'Algae Bloom', 'Root Maze', 'Murk Hollow'],
  Brindal: ['Canopy Gap', 'Bark Hollow', 'Leaf Fall', 'Acorn Vault', 'Timberline', 'Grove Heart', 'Sapling Row', 'Thorn Thicket', 'Wood Hollow', 'Fern Hollow'],
  Nyxara: ['Basalt Plain', 'Obsidian Field', 'Black Glass', 'Ashen Shelf', 'Cinder Court', 'Umbral Hollow', 'Dark Ridge', 'Coal Seam', 'Shadow Basin', 'Night Quarry'],
  Pellion: ['Quartz Field', 'Prism Shelf', 'Gem Hollow', 'Shard Spire', 'Crystal Garden', 'Facet Ridge', 'Opal Basin', 'Lattice Cave', 'Sparkle Drift', 'Geode Hollow'],
  Zorath: ['Magma Vent', 'Lava Flow', 'Ash Cloud', 'Cinder Peak', 'Ember Pool', 'Sulfur Shelf', 'Basalt Flow', 'Fire Hollow', 'Smoke Vent', 'Molten Shelf'],
  Iverna: ['Tundra Plain', 'Snow Drift', 'Ice Field', 'Frozen Shelf', 'Whiteout', 'Glacier Toe', 'Permafrost', 'Cold Hollow', 'Snow Shelf', 'Winter Field'],
  Tarnok: ['Ring Gap', 'Storm Eye', 'Cloud Deck', 'Gas Well', 'Band Shelf', 'Vortex', 'Ammonia Sea', 'Ringlet', 'Shepherd Moon', 'Storm Shelf'],
  Luthra: ['Coral Shelf', 'Tide Pool', 'Wave Hollow', 'Deep Trench', 'Kelp Forest', 'Foam Line', 'Salt Flat', 'Lagoon', 'Reef Crest', 'Blue Hollow'],
  Ondine: ['Mist Bank', 'Fog Hollow', 'Vapor Shelf', 'Cloud Pool', 'Dew Field', 'Haze Ridge', 'Vapor Vent', 'Misty Shelf', 'Fog Bank', 'Cloud Hollow'],
};

const SITE_RESOURCES = ['he3', 'ferrite', 'xeno', 'he3', 'ferrite', 'xeno', 'he3', 'ferrite', 'xeno', 'he3'];

export function buildSystem(seed) {
  const rng = mulberry32(seed);
  const worlds = WORLD_DEFS.map((def, wi) => {
    const x = STAR.x + Math.cos(def.angle) * def.orbit;
    const y = STAR.y + Math.sin(def.angle) * def.orbit * 0.92;
    return { id: wi, ...def, x, y, station: true, visited: false };
  });

  const sites = [];
  worlds.forEach((world) => {
    const names = SITE_NAMES[world.name];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + range(rng, -0.2, 0.2);
      const d = world.radius + range(rng, 16, 42);
      sites.push({
        id: sites.length,
        worldId: world.id,
        world: world.name,
        name: names[i],
        resource: SITE_RESOURCES[i],
        x: clamp(world.x + Math.cos(a) * d, 8, 1272),
        y: clamp(world.y + Math.sin(a) * d, 42, 712),
        charted: false,
      });
    }
  });

  // Two asteroid belts: one between Kethra and Solmire, one beyond Pellion.
  const belts = [
    { orbit: 153, count: 42, rocks: [] },
    { orbit: 241, count: 48, rocks: [] },
  ];
  belts.forEach((belt) => {
    for (let i = 0; i < belt.count; i++) {
      const a = rng() * Math.PI * 2;
      const d = belt.orbit + range(rng, -9, 9);
      belt.rocks.push({
        x: STAR.x + Math.cos(a) * d,
        y: STAR.y + Math.sin(a) * d * 0.92,
        r: range(rng, 4, 9),
        spin: range(rng, -1, 1),
      });
    }
  });

  const starfield = [];
  for (let i = 0; i < 220; i++) {
    starfield.push({ x: rng() * 1280, y: rng() * 720, r: range(rng, 0.5, 1.8), tw: range(rng, 0, Math.PI * 2) });
  }

  // One named anomaly per world, placed further out than its sites: the chart
  // rewards going further, and every anomaly changes the next move when found.
  const anomalies = worlds.map((world, wi) => {
    const def = ANOMALY_DEFS[wi];
    const a = range(rng, 0, Math.PI * 2);
    const d = world.radius + range(rng, 52, 80);
    return {
      id: wi,
      worldId: world.id,
      world: world.name,
      name: def.name,
      kind: def.kind,
      amount: def.amount,
      x: clamp(world.x + Math.cos(a) * d, 10, 1270),
      y: clamp(world.y + Math.sin(a) * d, 44, 710),
      charted: false,
    };
  });

  return { worlds, sites, belts, starfield, anomalies };
}

// The twelve anomalies: name + what finding one does. Effects live in scan.js.
const ANOMALY_DEFS = [
  { name: 'Amber Cache', kind: 'fuel', amount: 40 },
  { name: 'Rust Reliquary', kind: 'credits', amount: 150 },
  { name: 'Hoarfrost Heart', kind: 'hull', amount: 30 },
  { name: 'Bog Lantern', kind: 'overcharge', amount: 90 },
  { name: 'Groveheart Relic', kind: 'flarechart', amount: 60 },
  { name: 'Umbral Vault', kind: 'credits', amount: 150 },
  { name: 'Prismheart', kind: 'overcharge', amount: 90 },
  { name: 'Ember Reliquary', kind: 'fuel', amount: 40 },
  { name: 'Whiteout Beacon', kind: 'hull', amount: 30 },
  { name: "Shepherd's Hoard", kind: 'credits', amount: 250 },
  { name: 'Tide Reliquary', kind: 'flarechart', amount: 60 },
  { name: 'Mist Lantern', kind: 'fuel', amount: 40 },
];

export function worldById(system, id) {
  return system.worlds[id];
}

export function sitesOfWorld(system, worldId) {
  return system.sites.filter((s) => s.worldId === worldId);
}

export function chartedCount(system) {
  return system.sites.filter((s) => s.charted).length;
}

export function anomaliesCharted(system) {
  return system.anomalies.filter((a) => a.charted).length;
}

export function worldsCharted(system) {
  return system.worlds.filter((w) => sitesOfWorld(system, w.id).some((s) => s.charted)).length;
}
