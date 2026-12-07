// Starlight Prospectors — audio: synthesised sound effects, no files.
// One clear job: make every sound the game needs with WebAudio alone —
// a thrust hum, a scan ping, a discovery chime, a pickup blip, a dock
// clunk and a mission fanfare. Silent until the first user gesture.

export function createAudio() {
  let ctx = null;
  let thrustNodes = null;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, when = 0, slideTo = null) {
    const ac = ensure();
    if (!ac) return;
    const t = ac.currentTime + when;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  return {
    unlock() { ensure(); },
    // Thrust: a low filtered sawtooth that follows the ship's burn.
    thrust(on) {
      const ac = ensure();
      if (!ac) return;
      if (on && !thrustNodes) {
        const osc = ac.createOscillator();
        const filter = ac.createBiquadFilter();
        const g = ac.createGain();
        osc.type = 'sawtooth';
        osc.frequency.value = 58;
        filter.type = 'lowpass';
        filter.frequency.value = 320;
        g.gain.value = 0.05;
        osc.connect(filter).connect(g).connect(ac.destination);
        osc.start();
        thrustNodes = { osc, g };
      } else if (!on && thrustNodes) {
        thrustNodes.g.gain.linearRampToValueAtTime(0.0001, ac.currentTime + 0.12);
        thrustNodes.osc.stop(ac.currentTime + 0.15);
        thrustNodes = null;
      }
    },
    scan() { tone(880, 0.5, 'sine', 0.12, 0, 1320); },
    pickup() { tone(660, 0.12, 'triangle', 0.14); tone(990, 0.16, 'triangle', 0.12, 0.07); },
    dock() { tone(180, 0.18, 'square', 0.1, 0, 120); },
    discover() {
      // A rising chime: the discovery landing.
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'sine', 0.12, i * 0.09));
    },
    fanfare() {
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.5, 'triangle', 0.13, i * 0.12));
    },
    fail() { tone(220, 0.7, 'sawtooth', 0.1, 0, 110); },
  };
}
