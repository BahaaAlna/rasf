/*
  Bespoke audio for Episode 2 (Abu Sami at home — 17s exciting cut).
  Generates 100% unique SFX + dynamic music bed in public/sfx/site/*.wav
  (48 kHz, 16-bit stereo).

  Usage: node scripts/site-sounds.mjs
*/

import fs from 'node:fs/promises';
import path from 'node:path';

const RATE = 48000;
const TAU = Math.PI * 2;

let seed = 42;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

const buffer = (s) => [new Float32Array(Math.ceil(s * RATE)), new Float32Array(Math.ceil(s * RATE))];
const make = (s, fn) => {
  const arr = new Float32Array(Math.ceil(s * RATE));
  for (let i = 0; i < arr.length; i++) arr[i] = fn(i / RATE, i);
  return arr;
};
const noise = (s) => make(s, () => rand());
const note = (n) => 440 * 2 ** ((n - 69) / 12);
const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d));

function mix(out, sig, at = 0, gain = 1, pan = 0) {
  const start = Math.round(at * RATE);
  const l = Math.cos(((pan + 1) * Math.PI) / 4) * gain;
  const r = Math.sin(((pan + 1) * Math.PI) / 4) * gain;
  for (let i = 0; i < sig.length; i++) {
    const j = start + i;
    if (j < 0 || j >= out[0].length) continue;
    out[0][j] += sig[i] * l;
    out[1][j] += sig[i] * r;
  }
}

function lowpass(sig, cutoff) {
  const out = new Float32Array(sig.length);
  let y = 0;
  for (let i = 0; i < sig.length; i++) {
    const fc = typeof cutoff === 'function' ? cutoff(i / RATE) : cutoff;
    const a = 1 - Math.exp((-TAU * fc) / RATE);
    y += a * (sig[i] - y);
    out[i] = y;
  }
  return out;
}

function bandpass(sig, centre, q = 1.2) {
  const out = new Float32Array(sig.length);
  let low = 0;
  let band = 0;
  for (let i = 0; i < sig.length; i++) {
    const fc = typeof centre === 'function' ? centre(i / RATE) : centre;
    const f = 2 * Math.sin((Math.PI * Math.min(fc, RATE / 6)) / RATE);
    low += f * band;
    const high = sig[i] - low - band / q;
    band += f * high;
    out[i] = band;
  }
  return out;
}

const highpass = (sig, cutoff) => {
  const lo = lowpass(sig, cutoff);
  return sig.map((v, i) => v - lo[i]);
};

function normalise(out, peak = 0.88) {
  let max = 0;
  for (const ch of out) for (const v of ch) max = Math.max(max, Math.abs(v));
  if (!max) return out;
  const k = peak / max;
  for (const ch of out) for (let i = 0; i < ch.length; i++) ch[i] *= k;
  return out;
}

async function write(name, out) {
  const frames = out[0].length;
  const data = Buffer.alloc(44 + frames * 4);
  data.write('RIFF', 0);
  data.writeUInt32LE(36 + frames * 4, 4);
  data.write('WAVEfmt ', 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(2, 22);
  data.writeUInt32LE(RATE, 24);
  data.writeUInt32LE(RATE * 4, 28);
  data.writeUInt16LE(4, 32);
  data.writeUInt16LE(16, 34);
  data.write('data', 36);
  data.writeUInt32LE(frames * 4, 40);
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < 2; c++) {
      const v = Math.max(-1, Math.min(1, out[c][i]));
      data.writeInt16LE(Math.round(v * 32767), 44 + i * 4 + c * 2);
    }
  }
  await fs.writeFile(path.join('public/sfx/site', `${name}.wav`), data);
  console.log('site/' + name, (frames / RATE).toFixed(2), 's');
}

// ---- Unique SFX -------------------------------------------------------------

/** Fast camera whip-pan swish. */
function whip() {
  const s = 0.28;
  const out = buffer(s);
  const n = bandpass(noise(s), (t) => 500 + 4800 * Math.sin((Math.PI * t) / s) ** 1.3, 1.4);
  mix(out, n.map((v, i) => v * Math.sin((Math.PI * i) / n.length) ** 1.6), 0, 1, 0.25);
  let p = 0;
  mix(out, make(s, (t) => {
    p += (TAU * (180 + 620 * Math.sin((Math.PI * t) / s))) / RATE;
    return Math.sin(p) * Math.sin((Math.PI * t) / s) ** 2;
  }), 0, 0.35);
  return normalise(out, 0.8);
}

/** Bright coin/cash cha-ching when boasting "$50!". */
function chaching() {
  const out = buffer(0.8);
  // Mechanical drawer click + bright metallic twin bells
  mix(out, bandpass(noise(0.05), 3200, 2).map((v, i) => v * env(i / RATE, 0.001, 0.012)), 0, 0.7);
  [note(91), note(98), note(103)].forEach((f, idx) => {
    mix(out, make(0.65, (t) => (Math.sin(TAU * f * t) + 0.4 * Math.sin(TAU * f * 2.75 * t)) * env(t, 0.002, 0.22)), 0.04 + idx * 0.045, 0.65 - idx * 0.1, idx % 2 ? 0.3 : -0.3);
  });
  return normalise(out, 0.72);
}

/** Digital glitch + record-scratch stutter when the cheap site loads broken. */
function glitch() {
  const s = 0.55;
  const out = buffer(s);
  const raw = make(s, (t, i) => {
    // Bit-crushed stepped pitch bursts
    const slice = Math.floor(t * 28);
    const f = [190, 940, 310, 1420, 120, 760, 480, 1180][slice % 8];
    const sq = Math.sign(Math.sin(TAU * f * t));
    const held = i % 14 < 7 ? sq : -sq * 0.5;
    return (held * 0.65 + rand() * 0.35) * env(t, 0.002, 0.22);
  });
  mix(out, bandpass(raw, 1400, 0.8), 0, 1);
  return normalise(out, 0.78);
}

/** Playful cartoon spring boing when the crooked button dodges the finger. */
function boing() {
  const s = 0.42;
  const out = buffer(s);
  let p = 0;
  mix(out, make(s, (t) => {
    const f = 210 + 340 * Math.sin(TAU * 6.5 * t) * Math.exp(-t * 5) + 180 * Math.min(1, t / 0.12);
    p += (TAU * Math.max(80, f)) / RATE;
    return (Math.sin(p) + 0.3 * Math.sin(p * 2)) * env(t, 0.004, 0.18);
  }));
  return normalise(out, 0.8);
}

/** Harsh comic game-show Error 404 buzzer. */
function buzzer() {
  const s = 0.55;
  const out = buffer(s);
  const raw = make(s, (t) => {
    const a = Math.tanh(2.5 * Math.sin(TAU * 116 * t));
    const b = Math.tanh(2.5 * Math.sin(TAU * 123 * t));
    const c = Math.sign(Math.sin(TAU * 232 * t)) * 0.35;
    return (a + b + c) * Math.min(1, t / 0.008) * Math.min(1, (s - t) / 0.08);
  });
  mix(out, lowpass(raw, 1600), 0, 1);
  return normalise(out, 0.82);
}

/** Snappy speech-bubble pop (warm marimba-like tap, distinct from Ep1 blips). */
function talkPop(pitch = 0) {
  const s = 0.14;
  const out = buffer(s);
  const f0 = [520, 660, 780][pitch % 3];
  let p = 0;
  mix(out, make(s, (t) => {
    p += (TAU * (f0 + 220 * Math.exp(-t * 45))) / RATE;
    return Math.sin(p) * env(t, 0.001, 0.032);
  }));
  return normalise(out, 0.65);
}

/** Rising crystalline synth sweep for Rasf kinetic wipe. */
function powerup() {
  const s = 0.85;
  const out = buffer(s);
  const notes = [64, 68, 71, 76, 80, 83]; // E major bright climb
  notes.forEach((n, idx) => {
    const f = note(n);
    mix(out, make(0.55, (t) => (Math.sin(TAU * f * t) + 0.25 * Math.sin(TAU * f * 2 * t)) * env(t, 0.004, 0.24)), idx * 0.055, 0.48, -0.4 + idx * 0.16);
  });
  mix(out, bandpass(noise(0.5), (t) => 600 + 4600 * (t / 0.5), 1.2).map((v, i, arr) => v * Math.sin((Math.PI * i) / arr.length)), 0, 0.38);
  return normalise(out, 0.8);
}

/** Crisp incoming-order notification chime (two-note happy ding). */
function orderDing(shift = 0) {
  const out = buffer(0.55);
  const n1 = note(79 + shift);
  const n2 = note(84 + shift);
  mix(out, make(0.35, (t) => Math.sin(TAU * n1 * t) * env(t, 0.002, 0.12)), 0, 0.7, -0.2);
  mix(out, make(0.45, (t) => (Math.sin(TAU * n2 * t) + 0.3 * Math.sin(TAU * n2 * 2 * t)) * env(t, 0.002, 0.22)), 0.085, 0.85, 0.2);
  return normalise(out, 0.76);
}

/** Two tea glasses clinking warmly. */
function clink() {
  const out = buffer(0.5);
  [3180, 4420, 6190].forEach((f, i) => {
    mix(out, make(0.45, (t) => Math.sin(TAU * f * t) * env(t, 0.001, 0.14 - i * 0.03)), i * 0.003, 0.6 - i * 0.15, i % 2 ? 0.2 : -0.2);
  });
  return normalise(out, 0.7);
}

/**
 * Energetic 27.2s rhythmic beat that tracks the exact 27s comedy beats:
 * - 0.0s..7.7s:  bouncy upbeat groove (living room chat with Abu Zaid + opening cheap site)
 * - 7.7s..12.8s: drops out on Error 404 + Abu Zaid's roast + Abu Sami's blush (comic silence!)
 * - 12.8s..18.0s: warm mid-energy groove as Abu Zaid shows rasf.studio
 * - 18.0s..27.2s: full crisp energetic finale for Abu Sami's new site, clink & EndCard!
 */
function beat() {
  const length = 27.3;
  const out = buffer(length);
  const bpm = 122;
  const step = 60 / bpm / 2;
  const chords = [
    [52, 59, 64, 68], // Emaj
    [57, 64, 69, 73], // Amaj
    [54, 61, 66, 69], // F#m
    [59, 66, 71, 75], // Bmaj
  ];

  const totalSteps = Math.floor(length / step);
  for (let s = 0; s < totalSteps; s++) {
    const t = s * step;
    // Dramatic comic silence on Error 404 crash + roast + blush!
    if (t >= 7.68 && t < 12.9) continue;

    const showcase = t >= 12.9 && t < 18.0;
    const finale = t >= 18.0 && t < 26.2;
    const fadeOut = t >= 26.2 ? Math.max(0, 1 - (t - 26.2) / 1.1) : 1;
    const level = (showcase ? 0.56 : finale ? 1.0 : 0.72) * fadeOut;

    const chord = chords[Math.floor(s / 8) % 4];

    // Punchy kick on 0, 4 (and syncopated 6 in finale)
    if (s % 4 === 0 || (finale && s % 8 === 6)) {
      let ph = 0;
      mix(out, make(0.24, (u) => {
        ph += (TAU * (52 + 120 * Math.exp(-u * 38))) / RATE;
        return Math.sin(ph) * env(u, 0.002, 0.09);
      }), t, (showcase ? 0.35 : 0.55) * level);
    }

    // Crisp snap/clap on 2, 6
    if (s % 4 === 2) {
      mix(out, bandpass(noise(0.08), 2200, 1.3).map((v, i) => v * env(i / RATE, 0.001, 0.022)), t, 0.28 * level, 0.15);
    }

    // Light hi-hat on off-beats
    if (s % 2 === 1) {
      mix(out, highpass(noise(0.04), 7500).map((v, i) => v * env(i / RATE, 0.0008, 0.01)), t, 0.12 * level, -0.25);
    }

    // Bouncy marimba/pluck melody
    const pat = [0, 2, 1, 3, 2, 3, 1, 2][s % 8];
    const midi = chord[pat] + (finale ? 12 : 0);
    const f = note(midi);
    mix(out, lowpass(make(0.26, (u) => Math.sin(TAU * f * u + 0.9 * Math.exp(-u * 18) * Math.sin(TAU * f * 2 * u)) * env(u, 0.002, 0.09)), 4200), t, 0.24 * level, s % 2 ? 0.3 : -0.3);

    // Warm sub bass on downbeat of each bar
    if (s % 8 === 0) {
      const fb = note(chord[0] - 12);
      mix(out, make(step * 6, (u) => Math.sin(TAU * fb * u) * env(u, 0.008, 0.45)), t, 0.32 * level);
    }
  }
  return normalise(out, 0.65);
}

// ---- Generate all -----------------------------------------------------------

await fs.mkdir('public/sfx/site', { recursive: true });
await write('beat', beat());
await write('whip', whip());
await write('chaching', chaching());
await write('glitch', glitch());
await write('boing', boing());
await write('buzzer', buzzer());
await write('pop-0', talkPop(0));
await write('pop-1', talkPop(1));
await write('pop-2', talkPop(2));
await write('powerup', powerup());
await write('ding-0', orderDing(0));
await write('ding-1', orderDing(3));
await write('ding-2', orderDing(5));
await write('clink', clink());
