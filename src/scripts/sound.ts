// all the sounds are noise that got shaped a bit, there are no audio files

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let ripping: { gain: GainNode; tone: BiquadFilterNode } | null = null;
let quiet = false;

try {
  quiet = localStorage.getItem("quiet") === "1";
} catch {}

export const isQuiet = () => quiet;

export function setQuiet(q: boolean) {
  quiet = q;
  try {
    localStorage.setItem("quiet", q ? "1" : "0");
  } catch {}
  if (q && ripping) ripping.gain.gain.value = 0;
}

/** browsers only allow this after you touched something, and you always did when we get here */
export function wake(): AudioContext | null {
  if (quiet) return null;
  if (!ctx) {
    ctx = new AudioContext();
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

/** sticky tape noise. call it while peeling, faster = louder. 0 stops it */
export function rip(speed: number) {
  const c = speed > 0 ? wake() : ctx;
  if (!c || quiet) return;
  if (!ripping) {
    if (!speed) return;
    const src = c.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const tone = c.createBiquadFilter();
    tone.type = "bandpass";
    tone.Q.value = 0.9;
    // glue lets go in tiny jumps, thats the crackle
    const crackle = c.createOscillator();
    crackle.type = "sawtooth";
    crackle.frequency.value = 71;
    const depth = c.createGain();
    depth.gain.value = 0.5;
    const chop = c.createGain();
    chop.gain.value = 0.6;
    crackle.connect(depth).connect(chop.gain);
    const gain = c.createGain();
    gain.gain.value = 0;
    src.connect(tone).connect(chop).connect(gain).connect(c.destination);
    src.start();
    crackle.start();
    ripping = { gain, tone };
  }
  const v = Math.min(1, speed);
  ripping.gain.gain.setTargetAtTime(v * 0.16, c.currentTime, 0.02);
  ripping.tone.frequency.setTargetAtTime(1500 + v * 2600, c.currentTime, 0.03);
}

/** a hand putting a sticker down. bigger stickers sound bigger */
export function slap(size = 0.5) {
  const c = wake();
  if (!c || !noise) return;
  const t = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noise;
  const low = c.createBiquadFilter();
  low.type = "lowpass";
  low.frequency.setValueAtTime(3800 - size * 1800, t);
  low.frequency.exponentialRampToValueAtTime(260, t + 0.09);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.42, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  src.connect(low).connect(g).connect(c.destination);
  src.start(t, Math.random() * 0.7, 0.2);
  const thud = c.createOscillator();
  thud.frequency.setValueAtTime(170 - size * 60, t);
  thud.frequency.exponentialRampToValueAtTime(60, t + 0.08);
  const tg = c.createGain();
  tg.gain.setValueAtTime(0.28, t);
  tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
  thud.connect(tg).connect(c.destination);
  thud.start(t);
  thud.stop(t + 0.12);
}

/** flip dots. every disc is one tiny click, but nobody hears more than a few at once */
export function clack(count: number) {
  // only if something already made a sound. a sign that starts clacking on its own is annoying
  if (quiet || !ctx || ctx.state !== "running" || !noise) return;
  const n = Math.min(5, Math.ceil(count / 12));
  for (let i = 0; i < n; i++) {
    const at = ctx.currentTime + Math.random() * 0.016;
    const s = ctx.createBufferSource();
    s.buffer = noise;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 2300 + Math.random() * 1500;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.05 + Math.random() * 0.06, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.014);
    s.connect(f).connect(g).connect(ctx.destination);
    s.start(at, Math.random() * 0.9, 0.02);
  }
}

/** the little plastic clip on the plug */
export function click() {
  const c = wake();
  if (!c || !noise) return;
  for (const [wait, pitch, loud] of [
    [0, 2600, 0.3],
    [0.035, 1700, 0.42],
  ]) {
    const at = c.currentTime + wait;
    const s = c.createBufferSource();
    s.buffer = noise;
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = pitch;
    f.Q.value = 2.4;
    const g = c.createGain();
    g.gain.setValueAtTime(loud, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.03);
    s.connect(f).connect(g).connect(c.destination);
    s.start(at, Math.random() * 0.9, 0.04);
  }
}
