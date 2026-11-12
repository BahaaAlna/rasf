/*
  The pieces of Abu Sami's café, in scene units (1080 × 1920): the wall,
  the counter and what lies on it, the customer, the speech bubbles, the
  captions, and the close-ups. Each one is drawn from the frame it is given.
*/

import type { ReactNode } from 'react';
import { Easing, interpolate, spring } from 'remotion';
import { color, font } from '../brand';
import { skin, type Point } from './Character';

const INK = color.ink;
const RED = '#c0392b';
const COFFEE = '#7a4a2a';
export const W = 1080;
export const H = 1920;

const ease = Easing.bezier(0.45, 0, 0.2, 1);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
/** From `a` to `b` between frames `from` and `to`, eased. */
export const tween = (f: number, from: number, to: number, a = 0, b = 1) => interpolate(f, [from, to], [a, b], { ...clamp, easing: ease });

/** A track of [frame, value] keys, eased between them and held at the ends. */
export const track = (f: number, keys: [number, number][]) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, va] = keys[i];
    const [b, vb] = keys[i + 1];
    if (f <= b) return va + (vb - va) * ease((f - a) / (b - a || 1));
  }
  return keys[keys.length - 1][1];
};

export const trackPoint = (f: number, keys: [number, Point][]): Point => ({
  x: track(f, keys.map(([k, p]) => [k, p.x])),
  y: track(f, keys.map(([k, p]) => [k, p.y])),
});

/** How far in a pop-in (spring) and pop-out (last 8 frames) a shape is, 0..1. */
const popped = (f: number, from: number, to: number, fps: number) =>
  spring({ frame: f - from, fps, config: { damping: 12, stiffness: 170 } }) * (1 - tween(f, to - 8, to));

const arabic = (size: number, weight = 600) => ({ fontFamily: font.display.ar, fontWeight: weight, fontSize: size });

// ---- The café ---------------------------------------------------------------

/* The wall, an awning across the top, shelves of cups either side. */
export const Cafe = () => (
  <g strokeLinejoin="round">
    <rect x={0} y={0} width={W} height={H} fill={color.paper} />
    {Array.from({ length: 9 }, (_, i) => (
      <rect key={i} x={i * 120} y={0} width={120} height={220} fill={i % 2 ? color.paper : color.accent} />
    ))}
    {Array.from({ length: 9 }, (_, i) => (
      <path key={i} d={`M ${i * 120} 220 Q ${i * 120 + 60} 270 ${i * 120 + 120} 220 Z`} fill={i % 2 ? color.paper : color.accent} stroke={INK} strokeWidth={6} />
    ))}
    <rect x={70} y={760} width={250} height={14} rx={4} fill={INK} />
    <rect x={760} y={760} width={250} height={14} rx={4} fill={INK} />
    {[100, 175, 250, 790, 865, 940].map((x, i) => (
      <g key={x}>
        <path d={`M ${x - 26} 700 L ${x + 26} 700 L ${x + 20} 758 L ${x - 20} 758 Z`} fill={i % 3 === 1 ? color.accent : '#fff'} stroke={INK} strokeWidth={5} />
        <path d={`M ${x + 24} 714 q 18 2 14 22 q -4 12 -18 10`} fill="none" stroke={INK} strokeWidth={5} />
      </g>
    ))}
  </g>
);

// ---- The counter and what lies on it ----------------------------------------

export type CounterState = {
  /** The cup tipped over, 0..1, and the puddle spreading from it. */
  tip: number;
  spill: number;
  /** The paper menu flying away, 0..1. */
  gone: number;
  /** The QR stand standing up, 0..1 (a spring, so it overshoots). */
  qr: number;
  /** The QR glowing as it's scanned, 0..1. */
  scan: number;
};

/* A QR code's look: a fixed pattern of squares with the three corner eyes. */
const qrCells = (() => {
  const n = 11;
  let seed = 11;
  const cells: Point[] = [];
  const eye = (x: number, y: number) => (x < 3 && y < 3) || (x > n - 4 && y < 3) || (x < 3 && y > n - 4);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      seed = (seed * 16807) % 2147483647;
      if (!eye(x, y) && seed % 5 < 2) cells.push({ x, y });
    }
  return cells;
})();

const QrStand = ({ up, scan }: { up: number; scan: number }) => {
  if (up <= 0.001) return null;
  const cell = 9;
  const ox = 580 - (11 * cell) / 2;
  const oy = 1215;
  return (
    <g transform={`translate(580 1385) scale(${up}) translate(-580 -1385)`} strokeLinejoin="round">
      <rect x={545} y={1365} width={70} height={20} rx={6} fill={INK} />
      <rect x={510} y={1180} width={140} height={190} rx={14} fill="#fff" stroke={INK} strokeWidth={5} />
      {scan > 0 && <rect x={496} y={1166} width={168} height={218} rx={22} fill="none" stroke={color.accent} strokeWidth={8} opacity={scan} />}
      {[
        [0, 0],
        [8, 0],
        [0, 8],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={ox + x * cell} y={oy + y * cell} width={cell * 3} height={cell * 3} fill={INK} />
          <rect x={ox + x * cell + cell * 0.7} y={oy + y * cell + cell * 0.7} width={cell * 1.6} height={cell * 1.6} fill="#fff" />
        </g>
      ))}
      {qrCells.map((c) => (
        <rect key={`${c.x}-${c.y}`} x={ox + c.x * cell} y={oy + c.y * cell} width={cell} height={cell} fill={INK} />
      ))}
      <text x={580} y={1352} textAnchor="middle" direction="rtl" {...arabic(30)} fill={color.accent}>
        امسح للمنيو
      </text>
    </g>
  );
};

/* The counter top and front, the cup, the puddle, the paper menu with its struck-out prices, and the QR stand. */
export const Counter = ({ s }: { s: CounterState }) => {
  const menuMove = `translate(${s.gone * 700} ${-s.gone * 900}) rotate(${s.gone * 160} 560 1382)`;
  return (
    <g strokeLinejoin="round">
      <rect x={-10} y={1420} width={W + 20} height={520} fill="#e6ddcd" stroke={INK} strokeWidth={5} />
      {[180, 400, 620, 840].map((x) => (
        <line key={x} x1={x} y1={1440} x2={x} y2={1940} stroke={color.rule} strokeWidth={6} />
      ))}
      <path d="M -10 1340 L 1090 1340 L 1090 1420 L -10 1420 Z" fill="#fff" stroke={INK} strokeWidth={5} />
      {s.gone < 1 && (
        <g transform={menuMove} opacity={1 - s.gone}>
          <path d="M 420 1348 L 700 1348 L 720 1412 L 400 1412 Z" fill={color.paper} stroke={INK} strokeWidth={4} />
          {[1364, 1380, 1396].map((y, i) => (
            <g key={y}>
              <line x1={440} y1={y} x2={580} y2={y} stroke={color.inkMuted} strokeWidth={4} strokeLinecap="round" />
              <line x1={615} y1={y} x2={665} y2={y} stroke={color.inkMuted} strokeWidth={4} strokeLinecap="round" />
              {i !== 1 && <path d={`M 606 ${y + 6} L 674 ${y - 6}`} stroke={RED} strokeWidth={4} strokeLinecap="round" />}
            </g>
          ))}
        </g>
      )}
      {/* The puddle, kept to the counter top. */}
      <clipPath id="top">
        <rect x={0} y={1343} width={W} height={74} />
      </clipPath>
      {s.spill > 0 && (
        <g clipPath="url(#top)" opacity={1 - s.gone}>
          <ellipse cx={240 + s.spill * 170} cy={1386} rx={24 + s.spill * 190} ry={8 + s.spill * 20} fill={COFFEE} />
          <ellipse cx={210 + s.spill * 260} cy={1398} rx={10 + s.spill * 60} ry={4 + s.spill * 8} fill={COFFEE} />
        </g>
      )}
      {/* The cup, tipping over its right foot. */}
      <g transform={`translate(-90 0) rotate(${s.tip * 92} 282 1378)`}>
        <path d="M 178 1316 q -30 0 -28 26 q 2 24 32 22" fill="none" stroke={INK} strokeWidth={6} />
        <path d="M 196 1300 L 286 1300 L 278 1378 L 204 1378 Z" fill="#fff" stroke={INK} strokeWidth={5} />
        <rect x={199} y={1326} width={84} height={16} fill={color.accent} />
        <ellipse cx={241} cy={1302} rx={42} ry={8} fill={COFFEE} stroke={INK} strokeWidth={4} />
      </g>
      <QrStand up={s.qr} scan={s.scan} />
    </g>
  );
};

// ---- The customer -----------------------------------------------------------

/* Seen from behind, close to us, at the counter. `phone` (0..1) lifts his phone toward the QR. */
export const Customer = ({ x, shake, bob, phone }: { x: number; shake: number; bob: number; phone: number }) => {
  if (x >= 760) return null;
  const hand = { x: 680, y: 1940 - phone * 420 };
  return (
    <g transform={`translate(${x} ${bob}) rotate(${shake} 830 1760)`} strokeLinejoin="round">
      <path d="M 585 1940 C 595 1845 650 1800 722 1795 L 938 1795 C 1010 1800 1065 1845 1075 1940 Z" fill="#e0784a" stroke={INK} strokeWidth={5} />
      <rect x={792} y={1735} width={76} height={70} fill={skin.shade} stroke={INK} strokeWidth={5} />
      <circle cx={713} cy={1650} r={25} fill={skin.base} stroke={INK} strokeWidth={5} />
      <circle cx={947} cy={1650} r={25} fill={skin.base} stroke={INK} strokeWidth={5} />
      <ellipse cx={830} cy={1640} rx={118} ry={130} fill={skin.base} stroke={INK} strokeWidth={5} />
      <path
        d="M 714 1662 C 700 1540 760 1508 830 1508 C 900 1508 960 1540 946 1662 C 930 1704 880 1716 830 1716 C 780 1716 730 1704 714 1662 Z"
        fill="#5a3b2a"
        stroke={INK}
        strokeWidth={5}
      />
      {phone > 0 && (
        <g>
          <line x1={690} y1={1960} x2={hand.x} y2={hand.y} stroke={INK} strokeWidth={70} strokeLinecap="round" />
          <line x1={690} y1={1960} x2={hand.x} y2={hand.y} stroke="#e0784a" strokeWidth={60} strokeLinecap="round" />
          <g transform={`rotate(-8 ${hand.x} ${hand.y - 40})`}>
            <rect x={hand.x - 40} y={hand.y - 120} width={80} height={150} rx={16} fill={INK} />
            <circle cx={hand.x - 18} cy={hand.y - 96} r={8} fill="#55555c" />
          </g>
          <circle cx={hand.x} cy={hand.y} r={32} fill={skin.base} stroke={INK} strokeWidth={5} />
        </g>
      )}
    </g>
  );
};

// ---- Words ------------------------------------------------------------------

export type BubbleSpec = {
  from: number;
  to: number;
  /** The box's centre and size, and where its tail points. */
  x: number;
  y: number;
  w: number;
  h: number;
  tip: Point;
  lines: string[];
  size?: number;
  /** Rasf's reply is blue. */
  rasf?: boolean;
};

export const Bubble = ({ b, f, fps }: { b: BubbleSpec; f: number; fps: number }) => {
  if (f < b.from || f >= b.to) return null;
  const k = popped(f, b.from, b.to, fps);
  const fill = b.rasf ? color.accent : '#fff';
  const below = b.tip.y > b.y;
  const by = b.y + ((below ? 1 : -1) * b.h) / 2;
  const bx = Math.min(Math.max((b.x + b.tip.x) / 2, b.x - b.w / 2 + 70), b.x + b.w / 2 - 70);
  const dir = below ? 1 : -1;
  const size = b.size ?? 76;
  const lead = size * 1.05;
  return (
    <g transform={`translate(${b.tip.x} ${b.tip.y}) scale(${k}) translate(${-b.tip.x} ${-b.tip.y})`} strokeLinejoin="round">
      <path d={`M ${bx - 34} ${by} L ${bx + 34} ${by} L ${b.tip.x} ${b.tip.y} Z`} fill={fill} stroke={INK} strokeWidth={6} />
      <rect x={b.x - b.w / 2} y={b.y - b.h / 2} width={b.w} height={b.h} rx={44} fill={fill} stroke={INK} strokeWidth={6} />
      <path d={`M ${bx - 28} ${by - dir * 8} L ${bx + 28} ${by - dir * 8} L ${bx + (b.tip.x - bx) * 0.6} ${by + (b.tip.y - by) * 0.6} Z`} fill={fill} />
      {b.lines.map((line, i) => (
        <text
          key={line}
          x={b.x}
          y={b.y + (i - (b.lines.length - 1) / 2) * lead + size * 0.3}
          textAnchor="middle"
          direction="rtl"
          {...arabic(size)}
          fill={b.rasf ? '#fff' : INK}
        >
          {line}
        </text>
      ))}
    </g>
  );
};

/** The line across the top that tells the story, one at a time. */
export const Caption = ({ items, f }: { items: [number, number, string][]; f: number }) => {
  const now = items.find(([from, to]) => f >= from && f < to);
  if (!now) return null;
  const [from, to, text] = now;
  const v = tween(f, from, from + 12) * (1 - tween(f, to - 8, to));
  return (
    <div style={{ position: 'absolute', top: 76, width: '100%', display: 'flex', justifyContent: 'center' }}>
      <p
        dir="rtl"
        style={{
          margin: 0,
          padding: '6px 44px 16px',
          borderRadius: 999,
          background: INK,
          color: '#fff',
          ...arabic(78),
          lineHeight: 1.25,
          opacity: v,
          transform: `translateY(${(1 - v) * -24}px) scale(${0.94 + v * 0.06})`,
          boxShadow: '0 10px 0 #0000001f',
        }}
      >
        {text}
      </p>
    </div>
  );
};

// ---- Close-ups --------------------------------------------------------------

/* A round close-up of the menu: the old price struck out, the new one written in by hand. */
export const Magnifier = ({ f, from, to, fps }: { f: number; from: number; to: number; fps: number }) => {
  if (f < from || f >= to) return null;
  const k = popped(f, from, to, fps);
  const strike = tween(f, from + 24, from + 50);
  const write = tween(f, from + 56, from + 92);
  const cx = 860;
  const cy = 560;
  return (
    <g transform={`translate(${cx - 140} ${cy + 150}) scale(${k}) translate(${-(cx - 140)} ${-(cy + 150)})`} strokeLinejoin="round">
      <path d={`M ${cx - 120} ${cy + 110} L ${cx - 175} ${cy + 175} L ${cx - 70} ${cy + 140} Z`} fill={color.paper} stroke={INK} strokeWidth={6} />
      <circle cx={cx} cy={cy} r={170} fill={color.paper} stroke={INK} strokeWidth={8} />
      <path d={`M ${cx - 115} ${cy + 118} L ${cx - 80} ${cy + 136} L ${cx - 70} ${cy + 140} Z`} fill={color.paper} />
      <text x={cx} y={cy - 40} textAnchor="middle" direction="rtl" {...arabic(72)} fill={INK}>
        قهوة تركية
      </text>
      <text x={cx + 60} y={cy + 72} textAnchor="middle" {...arabic(104)} fill={INK}>
        ٢٥
      </text>
      <line
        x1={cx + 8}
        y1={cy + 56}
        x2={cx + 8 + 104 * strike}
        y2={cy + 56 - 34 * strike}
        stroke={RED}
        strokeWidth={10}
        strokeLinecap="round"
      />
      <clipPath id="write">
        <rect x={cx - 120 + (1 - write) * 110} y={cy - 10} width={130} height={140} />
      </clipPath>
      <text x={cx - 58} y={cy + 82} textAnchor="middle" {...arabic(112, 400)} fill={RED} clipPath="url(#write)" transform={`rotate(-6 ${cx - 58} ${cy + 60})`}>
        ٣٠
      </text>
    </g>
  );
};

/* The printer's bill, dropping from above and swinging beside him. */
export const Receipt = ({ f, from, to, fps }: { f: number; from: number; to: number; fps: number }) => {
  if (f < from || f >= to + 30) return null;
  const down = spring({ frame: f - from, fps, config: { damping: 9, stiffness: 120 } });
  const up = tween(f, to, to + 26);
  const y = -1000 + down * 1000 - up * 1100;
  const swing = Math.sin((f - from) / 9) * 4 * Math.exp(-(f - from) / 60);
  const zig = Array.from({ length: 10 }, (_, i) => `L ${965 - i * 19 - 9.5} ${i % 2 ? 810 : 826} L ${965 - (i + 1) * 19} 810`).join(' ');
  return (
    <g transform={`translate(0 ${y}) rotate(${swing} 870 -300)`} strokeLinejoin="round">
      <path d={`M 775 -300 L 965 -300 L 965 810 ${zig} Z`} fill="#fff" stroke={INK} strokeWidth={5} />
      <text x={870} y={470} textAnchor="middle" direction="rtl" {...arabic(38)} fill={INK}>
        فاتورة المطبعة
      </text>
      {[515, 545, 575, 605, 635].map((ly, i) => (
        <g key={ly}>
          <line x1={815} y1={ly} x2={880 - (i % 2) * 20} y2={ly} stroke={color.inkMuted} strokeWidth={5} strokeLinecap="round" />
          <line x1={905} y1={ly} x2={928} y2={ly} stroke={color.inkMuted} strokeWidth={5} strokeLinecap="round" />
        </g>
      ))}
      <line x1={810} y1={665} x2={930} y2={665} stroke={INK} strokeWidth={4} strokeDasharray="8 8" />
      <text x={870} y={715} textAnchor="middle" direction="rtl" {...arabic(40)} fill={color.inkMuted}>
        المجموع
      </text>
      <text x={870} y={785} textAnchor="middle" {...arabic(62)} fill={RED}>
        ١٢٠٬٠٠٠
      </text>
    </g>
  );
};

// ---- The digital menu, on the customer's phone --------------------------------

const Cup = ({ tint }: { tint: string }) => (
  <svg width={96} height={96} viewBox="0 0 96 96" style={{ flexShrink: 0 }}>
    <circle cx={48} cy={48} r={46} fill={tint} />
    <path d="M 30 36 L 62 36 L 59 66 L 33 66 Z" fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 62 42 q 12 1 10 12 q -2 7 -11 6" fill="none" stroke={INK} strokeWidth={4} />
  </svg>
);

type Row = { name: string; price: string; tint: string; out?: boolean };

export const PhoneMenu = ({ f, from, to, update, fps }: { f: number; from: number; to: number; update: number; fps: number }) => {
  if (f < from || f >= to) return null;
  const inV = spring({ frame: f - from, fps, config: { damping: 15, stiffness: 120 } });
  const outV = tween(f, to - 14, to);
  const flip = tween(f, update, update + 12);
  const toast = tween(f, update - 10, update + 2) * (1 - tween(f, update + 60, update + 72));
  const rows: Row[] = [
    { name: 'قهوة تركية', price: flip < 0.5 ? '٢٥' : '٣٠', tint: '#c9a27a' },
    { name: 'قهوة بالبندق', price: 'غير متوفر', tint: '#e0a04a', out: true },
    { name: 'كابتشينو', price: '٣٥', tint: '#e9d7bf' },
    { name: 'كرواسان', price: '٢٠', tint: '#f0c987' },
  ];
  const glow = tween(f, update, update + 6) * (1 - tween(f, update + 50, update + 80));
  return (
    <div
      style={{
        position: 'absolute',
        left: 50,
        top: 470,
        width: 470,
        height: 900,
        borderRadius: 66,
        background: INK,
        padding: 16,
        boxSizing: 'border-box',
        transform: `translateY(${(1 - inV) * 1300 + outV * 1300}px) rotate(${(1 - inV) * -6}deg)`,
        boxShadow: '0 24px 0 #00000026',
      }}
    >
      <div dir="rtl" style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 52, background: color.paper, overflow: 'hidden', padding: '70px 30px 0', boxSizing: 'border-box' }}>
        <div style={{ position: 'absolute', top: 18, left: '50%', width: 120, height: 30, marginLeft: -60, borderRadius: 20, background: INK }} />
        <p style={{ margin: 0, ...arabic(64), color: INK, lineHeight: 1.1 }}>مقهى أبو سامي</p>
        <p style={{ margin: '4px 0 26px', fontFamily: font.mono, fontSize: 22, letterSpacing: '0.14em', color: color.inkMuted }}>MENU</p>
        {rows.map((r, i) => (
          <div
            key={r.name}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              padding: '14px 12px',
              margin: '0 -12px 8px',
              borderRadius: 24,
              background: i === 0 ? `rgba(24, 63, 192, ${0.14 * glow})` : 'transparent',
              opacity: r.out ? 0.5 : 1,
            }}
          >
            <Cup tint={r.tint} />
            <span style={{ flex: 1, ...arabic(50), color: INK, textDecoration: r.out ? 'line-through' : 'none' }}>{r.name}</span>
            <span
              style={{
                ...arabic(r.out ? 36 : 68),
                color: i === 0 && flip >= 0.5 ? color.accent : INK,
                display: 'inline-block',
                transform: i === 0 ? `scaleY(${Math.abs(Math.cos(flip * Math.PI))})` : undefined,
              }}
            >
              {r.price}
            </span>
          </div>
        ))}
        <div
          style={{
            position: 'absolute',
            left: 24,
            right: 24,
            bottom: 34,
            padding: '14px 20px 22px',
            borderRadius: 26,
            background: color.accent,
            color: '#fff',
            ...arabic(40),
            textAlign: 'center',
            opacity: toast,
            transform: `translateY(${(1 - toast) * 40}px)`,
          }}
        >
          تحدّث الآن، من جوال أبو سامي
        </div>
      </div>
    </div>
  );
};

export const Frame = ({ children }: { children: ReactNode }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
    {children}
  </svg>
);
