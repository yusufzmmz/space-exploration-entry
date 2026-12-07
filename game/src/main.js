// LUMENFALL — boot and frame loop. One job: run the game.
import { createState, stepGame } from './world.js';
import { draw } from './render.js';
import { drawTitle, drawResults, drawContracts, drawShop, drawMarket, drawPaused } from './screens.js';
import { createInput, attachInput } from './input.js';
import { stageShot } from './shots.js';
import { unlockAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 5);
const shot = Number(params.get('shot') || 0);

const state = createState({ seed });
const input = createInput();
attachInput(input, canvas);
if (shot > 0) stageShot(state, shot);

// Test hook: the play-test driver reads state through this.
window.__LUMENFALL__ = { state, input, errors: [] };
window.addEventListener('error', (e) => {
  window.__LUMENFALL__.errors.push(String(e.message || e.error || 'unknown error'));
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  unlockAudio();
  stepGame(state, dt, input);
  draw(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.screen === 'results') drawResults(ctx, state);
  if (state.contractsOpen) drawContracts(ctx, state);
  if (state.shopOpen) drawShop(ctx, state);
  if (state.marketOpen) drawMarket(ctx, state);
  if (state.paused) drawPaused(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
