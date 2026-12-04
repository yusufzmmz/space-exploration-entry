// Every tuning number and colour in one place. The chart is one fixed 1280x720 screen: the
// whole star system is the map, so a screenshot always shows the ship, the worlds, the
// resources and the log together. The renderer scales the chart to the window, so no rule
// below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The star sits at the chart's centre; worlds orbit it on fixed rings. */
export const STAR = { x: 640, y: 360, radius: 46 };

export const SHIP = {
  radius: 11,
  /** Thrust acceleration, pixels per second squared, before the ship's engine multiplier. */
  thrust: 260,
  /** How much of the velocity survives each second: drift you can see, but not endless. */
  damping: 0.55,
  maxSpeed: 340,
  /** Fuel burned per second of full thrust. */
  burnRate: 2.4,
  /** Hull points; a flare hit in open space costs flareHit, a rock hit costs rockHit. */
  hull: 100,
  flareHit: 18,
  rockHit: 8,
};

/** Gravity: a world's pull inside its reach, and the free slingshot boost near its edge. */
export const GRAVITY = {
  // Reach and slingshot band sit outside the collision zone (planet radius + ship
  // radius), so skimming a world's edge throws the ship onward, free, without bouncing.
  reach: 3.2,
  pull: 150,
  slingRadius: 3.0,
  slingBoost: 150,
  slingCooldown: 4,
};

export const SCAN = {
  /** Seconds between scans; a scan costs time, so it is a decision, not a habit. */
  cooldown: 3,
  /** How far a scan reaches from the ship, in pixels. */
  range: 230,
  /** Seconds a scan pulse stays visible. */
  pulse: 1.2,
};

export const FLARE = {
  /** Seconds from the start of a campaign run until the first flare warning. */
  firstWarning: 150,
  /** Seconds of warning before the wave leaves the star. */
  warning: 30,
  /** Pixels per second the flare wave expands. */
  waveSpeed: 95,
  /** How many flares a campaign run must survive to finish the chart. */
  campaignFlares: 3,
};

export const ECONOMY = {
  startCredits: 120,
  startFuel: 100,
  maxFuel: 100,
  /** Credits per unit sold at a station. */
  prices: { helium: 6, ferrite: 4, xenocrystal: 22 },
  /** Credits per unit of fuel bought at a station. */
  fuelPrice: 2,
  /** Emergency beacon refuel: expensive, and it costs a chunk of the log's pride. */
  beaconFuel: 40,
  beaconPrice: 90,
  /** Credits earned per discovery, on top of the resource itself. */
  discoveryBonus: 15,
};

export const ASTEROIDS = {
  /** Two belts; rocks drift slowly and hurt on impact. */
  belts: [
    { orbit: 205, count: 26 },
    { orbit: 305, count: 34 },
  ],
  minRadius: 4,
  maxRadius: 11,
  maxSpeed: 14,
};

/** Docking: how close to a world or station counts as docked, and what a dock heals. */
export const DOCK = { radius: 34, hullRepair: 25, fuelPerSecond: 30 };

/** Campaign scoring: stars per mission by time and fuel left at completion. */
export const STARS = { goldTime: 75, silverTime: 150, goldFuel: 45 };

export const BEST_KEY = 'starward-best-v1';

export const PALETTE = {
  backdrop: '#05070f',
  star: '#ffb347',
  starCore: '#fff3c4',
  ship: '#7fe3ff',
  shipFlame: '#ff9a3c',
  trail: 'rgba(127,227,255,0.35)',
  hud: '#d7e6ff',
  hudDim: '#8fa3c8',
  panel: 'rgba(10,16,32,0.88)',
  panelEdge: '#2c3f66',
  accent: '#ffd166',
  good: '#7dff9e',
  warn: '#ff5d5d',
  log: '#b8c7e8',
  scanRing: 'rgba(125,255,158,0.8)',
  flare: 'rgba(255,92,61,0.55)',
  flareCore: '#ff6a3d',
  shelter: 'rgba(125,255,158,0.20)',
};
