// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The game moves between title, play, paused, shop, contracts and results.
// ?seed=N fixes the chart. ?shot=start|sling|flare|results (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { ACTION_CONFIRM, ACTION_DOCK, ACTION_MISSIONS, ACTION_PAUSE, ACTION_SCAN, createInput } from './input.js';
import { createAudio } from './audio.js';
import {
  SCREEN_MISSIONS, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_RESULTS, SCREEN_SHOP, SCREEN_TITLE,
  createRenderer,
} from './render.js';
import { drawMissions, drawPaused, drawResults, drawShop, drawTitle } from './screens.js';
import { stageShot } from './shots.js';
import { buyUpgrade } from './economy.js';
import { SHIPS } from './ships.js';
import { worldPosition } from './system.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();
const input = createInput(canvas);

let shipIndex = 0;
let mode = 'campaign';

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}
function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best chart then lasts this visit only.
  }
}
state.best = readBest();

// Number and arrow keys the menus read directly; the input module owns the rest.
const menuKeys = new Set();
window.addEventListener('keydown', (event) => {
  if (!event.repeat) menuKeys.add(event.code);
});

function setStatus(text) {
  status.textContent = text;
}

function playEvents(events) {
  for (const ev of events) {
    if (ev.type === 'sling') audio.sling();
    if (ev.type === 'discovery') audio.discovery();
    if (ev.type === 'flare-warning' || ev.type === 'flare-wave') audio.alarm();
    if (ev.type === 'rock' || ev.type === 'bump') audio.bump();
  }
}

function drawNavTarget() {
  const target = state.navTarget;
  if (!target || state.screen !== SCREEN_PLAY) return;
  const pos = worldPosition(target);
  const { ctx } = renderer;
  ctx.save();
  ctx.strokeStyle = 'rgba(127,227,255,0.6)';
  ctx.setLineDash([6, 6]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(state.ship.x, state.ship.y);
  ctx.lineTo(pos.x, pos.y);
  ctx.stroke();
  ctx.setLineDash([]);
  const dist = Math.round(Math.hypot(pos.x - state.ship.x, pos.y - state.ship.y));
  renderer.text(`${target.name} — ${dist} km`, (state.ship.x + pos.x) / 2, (state.ship.y + pos.y) / 2 - 10, 12, '#7fe3ff', 'center', '700');
  ctx.restore();
}

function runShot(name) {
  const scene = stageShot(name, state);
  state.screen = scene.screen;
  let painted = 0;
  function paint() {
    renderer.draw(state, scene.screen, state.time);
    if (scene.screen === SCREEN_TITLE) drawTitle(renderer, state);
    if (scene.screen === SCREEN_RESULTS) drawResults(renderer, state);
    drawNavTarget();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  state.screen = screen;
  let accumulator = 0;
  let last = performance.now();

  function startRun() {
    state.reset(SHIPS[shipIndex].id, mode);
    state.screen = SCREEN_PLAY;
    screen = SCREEN_PLAY;
    audio.unlock();
    setStatus(`Charting the Aurel system in the ${SHIPS[shipIndex].name}.`);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    const actions = input.actions();
    const mouse = input.mouse();
    const keys = new Set(menuKeys);
    menuKeys.clear();

    if (screen === SCREEN_TITLE) {
      if (keys.has('ArrowLeft')) shipIndex = (shipIndex + SHIPS.length - 1) % SHIPS.length;
      if (keys.has('ArrowRight')) shipIndex = (shipIndex + 1) % SHIPS.length;
      if (keys.has('Digit1')) mode = 'campaign';
      if (keys.has('Digit2')) mode = 'roam';
      if (keys.has('Digit3')) mode = 'rush';
      if (keys.has('ArrowLeft') || keys.has('ArrowRight')) {
        state.reset(SHIPS[shipIndex].id, mode);
        state.screen = SCREEN_TITLE;
      }
      if (actions.includes(ACTION_CONFIRM)) startRun();
    } else if (screen === SCREEN_PLAY) {
      // Mouse: click a world to plot a route to it.
      if (mouse.clicked) {
        let hit = null;
        let hitDist = Infinity;
        for (const world of state.system.worlds) {
          const pos = worldPosition(world);
          const d = Math.hypot(mouse.x - pos.x, mouse.y - pos.y);
          if (d < world.radius + 14 && d < hitDist) {
            hitDist = d;
            hit = world;
          }
        }
        state.navTarget = hit;
      }
      const thrust = input.thrust();
      if (input.brake()) {
        state.ship.vx *= 0.92;
        state.ship.vy *= 0.92;
      }
      accumulator += dt;
      while (accumulator >= STEP) {
        accumulator -= STEP;
        const events = state.step(thrust, actions.includes(ACTION_SCAN), false, STEP);
        playEvents(events);
      }
      audio.thrust(state.ship.flame);
      if (actions.includes(ACTION_DOCK)) {
        if (state.ship.docked) {
          screen = SCREEN_SHOP;
          state.screen = screen;
          audio.dock();
        } else if (state.ship.fuel <= 0) {
          state.beacon();
        }
      }
      if (actions.includes(ACTION_MISSIONS)) {
        screen = SCREEN_MISSIONS;
        state.screen = screen;
      }
      if (actions.includes(ACTION_PAUSE)) {
        screen = SCREEN_PAUSED;
        state.screen = screen;
      }
      if (state.screen === SCREEN_RESULTS) {
        screen = SCREEN_RESULTS;
        const found = state.system.worlds.reduce((n, w) => n + w.sites.filter((s) => s.found).length, 0);
        if (found > state.best) {
          state.best = found;
          saveBest(found);
        }
        setStatus('Run over. The chart keeps what was found.');
      }
    } else if (screen === SCREEN_SHOP) {
      if (keys.has('Digit1')) {
        const earned = state.sellAtStation();
        if (earned > 0) state.log.push({ text: `Sold cargo for ◈${earned}` });
      }
      if (keys.has('Digit2')) state.buyFuelAtStation();
      const upgrades = ['engine', 'tank', 'scanner', 'shield'];
      upgrades.forEach((id, i) => {
        if (keys.has(`Digit${3 + i}`) && buyUpgrade(state.hold, id)) {
          if (id === 'tank') state.ship.fuel = state.hold.maxFuel;
        }
      });
      if (actions.includes(ACTION_DOCK) || actions.includes(ACTION_PAUSE)) {
        screen = SCREEN_PLAY;
        state.screen = screen;
      }
    } else if (screen === SCREEN_MISSIONS) {
      if (actions.includes(ACTION_MISSIONS) || actions.includes(ACTION_PAUSE)) {
        screen = SCREEN_PLAY;
        state.screen = screen;
      }
    } else if (screen === SCREEN_PAUSED) {
      if (actions.includes(ACTION_PAUSE)) {
        screen = SCREEN_PLAY;
        state.screen = screen;
      }
      if (actions.includes(ACTION_MISSIONS)) {
        screen = SCREEN_MISSIONS;
        state.screen = screen;
      }
    } else if (screen === SCREEN_RESULTS) {
      if (actions.includes(ACTION_CONFIRM)) {
        state.reset(SHIPS[shipIndex].id, mode);
        screen = SCREEN_TITLE;
        state.screen = screen;
      }
    }

    renderer.draw(state, screen, state.time);
    if (screen === SCREEN_TITLE) drawTitle(renderer, state);
    if (screen === SCREEN_SHOP) drawShop(renderer, state);
    if (screen === SCREEN_MISSIONS) drawMissions(renderer, state);
    if (screen === SCREEN_PAUSED) drawPaused(renderer);
    if (screen === SCREEN_RESULTS) drawResults(renderer, state);
    drawNavTarget();
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
