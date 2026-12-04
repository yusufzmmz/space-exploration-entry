// LUMENFALL — tuning constants. One job: every number the game balances on.
export const VIEW = { w: 1280, h: 720 };
export const STAR = { x: 640, y: 340, r: 34, name: 'Solenne' };

export const GRAVITY = {
  star: 52000, // pull of Solenne, px^3/s^2 scale
  world: 9000, // pull of a world
  slingRadius: 3.0, // slingshot band starts at world radius * this (outside collision)
  slingReach: 3.2, // band ends at world radius * this
  maxSpeed: 260, // soft cap for plain thrust
  slingBoost: 150, // speed added by a slingshot
  slingCooldown: 6, // seconds before the same world can sling again
};

export const FUEL = { burn: 2.5, start: 100, refillPrice: 1 };
export const HULL = {
  max: 100,
  rockHit: 8, // damage of one asteroid strike (matches the callout text)
  flareHit: 25, // damage of one flare wave in open space
  bumpGrace: 1.0, // seconds of no-repeat after bouncing off a world
  rockGrace: 1.5, // seconds of no-repeat after a rock strike
};

export const SCAN = { range: 230, cooldown: 3, speed: 420 };
export const FLARE = {
  firstIn: 150, // seconds to the first flare
  gap: 150, // seconds between flares
  waveSpeed: 120, // px/s the wave front expands
  maxFlares: 3, // campaign ends after the third flare
};

export const PRICES = { he3: 6, ferrite: 4, xeno: 12 };
export const SITE_YIELD = { he3: 30, ferrite: 25, xeno: 10 };

export const UPGRADES = [
  { id: 'engine', name: 'Engine Mk II', cost: 120, desc: 'Thrust +40%, sharper burns' },
  { id: 'tank', name: 'Tank +50', cost: 90, desc: 'Fuel capacity 100 → 150' },
  { id: 'scanner', name: 'Scanner +80', cost: 80, desc: 'Scan range 230 → 310' },
  { id: 'shield', name: 'Shield Plating', cost: 150, desc: 'Flare and rock damage halved' },
];

export const CALLOUT = { ttl: 3.0, slot: 38, font: 24, prune: 3.5 };
export const SHIP_SCALE = 1.4; // ship silhouette drawn larger so it reads at chart scale
export const WRAP = 40; // px beyond the edge before the chart wraps
export const LOG_MAX = 5;
export const RUSH_TIME = 180; // Flare Rush time trial, seconds
export const CAMPAIGN_FLARES = 3;
