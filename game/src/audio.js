// Sound, made in code: no audio files, nothing to load. A tiny WebAudio synth — a thrust
// hum that follows the flame, a scan ping that answers, a discovery chime, a flare alarm,
// a dock clunk. Silent until the first input, as browsers require.
export function createAudio() {
  let ctx = null;
  let hum = null;
  let humGain = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext ?? window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      hum = ctx.createOscillator();
      hum.type = 'sawtooth';
      hum.frequency.value = 55;
      humGain = ctx.createGain();
      humGain.gain.value = 0;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 220;
      hum.connect(filter);
      filter.connect(humGain);
      humGain.connect(ctx.destination);
      hum.start();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function blip(freq, seconds, type, volume, slideTo) {
    const c = ensure();
    if (!c) return;
    try {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, c.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + seconds);
      gain.gain.setValueAtTime(volume, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + seconds);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start();
      osc.stop(c.currentTime + seconds);
    } catch {
      // Sound is garnish: a failure here never stops the game.
    }
  }

  return {
    unlock() {
      ensure();
    },
    /** Thrust hum follows the flame, 0..1. */
    thrust(level) {
      const c = ensure();
      if (!c || !humGain) return;
      try {
        if (c.state === 'suspended') void c.resume();
        humGain.gain.setTargetAtTime(level * 0.05, c.currentTime, 0.05);
        hum.frequency.setTargetAtTime(55 + level * 40, c.currentTime, 0.05);
      } catch {
        // Ignore.
      }
    },
    scan() {
      blip(880, 0.5, 'sine', 0.12, 1760);
    },
    discovery() {
      blip(523, 0.18, 'triangle', 0.14);
      setTimeout(() => blip(784, 0.3, 'triangle', 0.14), 110);
    },
    sling() {
      blip(220, 0.4, 'sine', 0.12, 660);
    },
    alarm() {
      blip(440, 0.25, 'square', 0.07, 330);
      setTimeout(() => blip(440, 0.25, 'square', 0.07, 330), 300);
    },
    dock() {
      blip(180, 0.2, 'triangle', 0.12, 120);
    },
    bump() {
      blip(90, 0.15, 'square', 0.1, 60);
    },
  };
}
