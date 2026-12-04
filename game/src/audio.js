// LUMENFALL — procedural WebAudio: bleeps, chimes, alarms. One job: sound.
// No audio files: every sound is synthesized, so the game loads nothing.
let ctx = null;

function audioCtx() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

export function unlockAudio() {
  const ac = audioCtx();
  if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = audioCtx();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    g.gain.setValueAtTime(gain || 0.08, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  } catch {
    // Sound is garnish: never let it break the game.
  }
}

export const sfx = {
  scan() { tone(880, 0.18, 'sine', 0.06, 1320); },
  discovery() { tone(523, 0.12, 'triangle', 0.09); setTimeout(() => tone(784, 0.2, 'triangle', 0.09), 90); },
  slingshot() { tone(220, 0.35, 'sawtooth', 0.05, 660); },
  rock() { tone(120, 0.2, 'square', 0.08, 60); },
  flare() { tone(440, 0.5, 'sawtooth', 0.06, 220); },
  dock() { tone(392, 0.15, 'triangle', 0.08); setTimeout(() => tone(523, 0.25, 'triangle', 0.08), 120); },
  coin() { tone(988, 0.1, 'sine', 0.07); },
  complete() { tone(523, 0.12, 'triangle', 0.09); setTimeout(() => tone(659, 0.12, 'triangle', 0.09), 100); setTimeout(() => tone(784, 0.25, 'triangle', 0.09), 200); },
  click() { tone(660, 0.06, 'sine', 0.05); },
};
