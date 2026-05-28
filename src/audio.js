// augur · audio
// optional. a low drone with two voices, breathing slowly.
// a small chime when a divination resolves. nothing more.

let ctx;
let master;
let drone;
let active = false;

function ensure() {
  if (ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.0001;
  master.connect(ctx.destination);
}

function note(freq) {
  const o = ctx.createOscillator();
  o.type = "sine";
  o.frequency.value = freq;
  return o;
}

function buildDrone() {
  if (!ctx) return;
  const g = ctx.createGain();
  g.gain.value = 0.06;

  // two slowly detuned voices, a fifth apart
  const a = note(110); // A2
  const b = note(165); // E3
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.06;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 4;
  lfo.connect(lfoGain);
  lfoGain.connect(a.frequency);

  const lfo2 = ctx.createOscillator();
  lfo2.frequency.value = 0.08;
  const lfo2g = ctx.createGain();
  lfo2g.gain.value = 6;
  lfo2.connect(lfo2g);
  lfo2g.connect(b.frequency);

  // breath envelope on g
  const breath = ctx.createOscillator();
  breath.frequency.value = 0.08;
  const breathG = ctx.createGain();
  breathG.gain.value = 0.04;
  breath.connect(breathG);
  breathG.connect(g.gain);

  // gentle filter
  const filt = ctx.createBiquadFilter();
  filt.type = "lowpass";
  filt.frequency.value = 880;
  filt.Q.value = 0.6;

  a.connect(g);
  b.connect(g);
  g.connect(filt);
  filt.connect(master);

  a.start();
  b.start();
  lfo.start();
  lfo2.start();
  breath.start();
  drone = { a, b, lfo, lfo2, breath, g };
}

export function isActive() { return active; }

export async function toggle() {
  ensure();
  if (!ctx) return false;
  if (ctx.state === "suspended") await ctx.resume();
  if (!drone) buildDrone();
  active = !active;
  const target = active ? 0.22 : 0.0001;
  const now = ctx.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(master.gain.value, now);
  master.gain.exponentialRampToValueAtTime(target, now + (active ? 1.6 : 0.6));
  return active;
}

// a soft chime when augury resolves
export function chime() {
  ensure();
  if (!ctx) return;
  if (ctx.state === "suspended") return; // don't unmute on chime; only on toggle
  const now = ctx.currentTime;
  const freqs = [392, 587.33, 783.99]; // G4, D5, G5 — a fifth+octave
  freqs.forEach((f, i) => {
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = f;
    const g = ctx.createGain();
    g.gain.value = 0.0001;
    o.connect(g);
    g.connect(master);
    const start = now + i * 0.06;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(0.08, start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 1.8);
    o.start(start);
    o.stop(start + 2);
  });
}

// a short ascending shimmer when channeling begins
export function shimmer() {
  ensure();
  if (!ctx || ctx.state === "suspended") return;
  const now = ctx.currentTime;
  const base = 220;
  for (let i = 0; i < 5; i++) {
    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.value = base * Math.pow(2, i / 6);
    const g = ctx.createGain();
    g.gain.value = 0.0001;
    o.connect(g);
    g.connect(master);
    const start = now + i * 0.08;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(0.04, start + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 0.6);
    o.start(start);
    o.stop(start + 0.7);
  }
}
