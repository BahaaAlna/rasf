/*
  The recorded sounds in the Abu Sami reel: a real sigh, a gasp, a café
  behind him. All CC0 (public domain) from Freesound, so nothing to credit
  or license; the sources are listed here anyway.

  Fetches each one's preview (MP3, 128 kbps) into public/sfx/abusami/ if it
  isn't there, then cuts the part the reel uses, fades its ends, evens its
  level and writes it beside the MP3 as <name>.wav (48 kHz, 16-bit, stereo).

  Usage: node scripts/abusami-sounds.mjs
*/

import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';

const DIR = 'public/sfx/abusami';
const FFMPEG = 'node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe';
const RATE = 48000;

/* name, Freesound id and preview path, the part to keep (s), and its peak level. */
const sounds = [
  { name: 'sigh', id: 519201, by: 'sandralaughs', preview: '519/519201_9640084', from: 1.9, to: 3.5, peak: 0.85 },
  { name: 'gasp', id: 677888, by: 'ranman22', preview: '677/677888_2507671', from: 0, to: 0.7, peak: 0.8 },
  { name: 'cafe', id: 380201, by: 'lunchmoney', preview: '380/380201_6692504', from: 4, to: 28, peak: 0.5 },
  { name: 'spill', id: 319418, by: 'Braleven', preview: '319/319418_2809401', from: 0.2, to: 1, peak: 0.85 },
  { name: 'paper-flutter', id: 382654, by: 'bbrocer', preview: '382/382654_4297074', from: 13.5, to: 14.6, peak: 0.8 },
  { name: 'pen', id: 82610, by: 'indigosierra', preview: '82/82610_1316563', from: 0.3, to: 3.8, peak: 0.8 },
  { name: 'ringback', id: 876538, by: 'measly_whelp', preview: '876/876538_9263480', from: 0, to: 0.9, peak: 0.6 },
  { name: 'saucer', id: 568758, by: 'bowlingballout', preview: '568/568758_485650', from: 0.2, to: 0.7, peak: 0.75 },
  { name: 'hm', id: 519112, by: 'trimono', preview: '519/519112_8351379', from: 0.1, to: 0.9, peak: 0.8 },
];

const FADE = 0.04;

async function readWav(file) {
  const b = await fs.readFile(file);
  const at = b.indexOf('data') + 8;
  const frames = Math.floor((b.length - at) / 4);
  const ch = [new Float32Array(frames), new Float32Array(frames)];
  for (let i = 0; i < frames; i++) {
    ch[0][i] = b.readInt16LE(at + i * 4) / 32768;
    ch[1][i] = b.readInt16LE(at + i * 4 + 2) / 32768;
  }
  return ch;
}

async function writeWav(file, ch) {
  const frames = ch[0].length;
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
  for (let i = 0; i < frames; i++)
    for (let c = 0; c < 2; c++) data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, ch[c][i])) * 32767), 44 + i * 4 + c * 2);
  await fs.writeFile(file, data);
}

await fs.mkdir(DIR, { recursive: true });
for (const s of sounds) {
  const mp3 = path.join(DIR, `${s.name}.mp3`);
  try {
    await fs.access(mp3);
  } catch {
    const res = await fetch(`https://cdn.freesound.org/previews/${s.preview}-hq.mp3`);
    if (!res.ok) throw new Error(`${s.name}: ${res.status}`);
    await fs.writeFile(mp3, Buffer.from(await res.arrayBuffer()));
  }
  const raw = path.join(DIR, `${s.name}.raw.wav`);
  execFileSync(FFMPEG, ['-v', 'error', '-y', '-i', mp3, '-ac', '2', '-ar', String(RATE), '-c:a', 'pcm_s16le', raw]);
  const all = await readWav(raw);
  await fs.rm(raw);

  const a = Math.round(s.from * RATE);
  const b = Math.min(Math.round(s.to * RATE), all[0].length);
  const cut = all.map((c) => c.slice(a, b));
  const fade = Math.round(FADE * RATE);
  let max = 0;
  for (const c of cut) for (const v of c) max = Math.max(max, Math.abs(v));
  const gain = max ? s.peak / max : 1;
  for (const c of cut)
    for (let i = 0; i < c.length; i++) c[i] *= gain * Math.min(1, i / fade, (c.length - 1 - i) / fade);
  await writeWav(path.join(DIR, `${s.name}.wav`), cut);
  console.log(s.name.padEnd(14), `${(cut[0].length / RATE).toFixed(2)} s`, `freesound.org/s/${s.id} by ${s.by}`);
}
