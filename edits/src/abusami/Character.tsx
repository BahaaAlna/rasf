/*
  Abu Sami, the café owner: a flat, outlined character drawn in SVG and
  posed from props, so every frame can set his face and arms.

  He stands behind his counter, so only his upper body is drawn: the scene
  passes the counter in as `counter`, drawn between his body and his arms,
  so his hands rest on it. Local units: 700 × 1000, the counter top at y≈830.
  "A" is the arm on the viewer's left, "B" the one on the right.
*/

import type { ReactNode } from 'react';
import { color } from '../brand';

export const skin = { base: '#e8b08a', shade: '#cf9169', blush: '#e07a6a' };
const hair = { dark: '#2a2a2f', grey: '#a8a296' };
const INK = color.ink;
const LINE = 5;

export type Point = { x: number; y: number };

export type Pose = {
  /** 0 open, 1 shut. */
  blink: number;
  /** Angry brows, 0..1. */
  frown: number;
  /** Raised brows, 0..1. */
  raise: number;
  /** −1 frown, 1 smile. */
  smile: number;
  /** 0 shut, 1 wide. */
  mouth: number;
  /** Where the pupils look, in units of a few px. */
  look: Point;
  /** Head tilt in degrees, and its nod (px, down positive). */
  tilt: number;
  nod: number;
  /** Whole body sink (a sigh drops the shoulders). */
  sink: number;
  /** Hand targets in local units; the elbows follow. */
  handA: Point;
  handB: Point;
  /** The phone in hand B, at this angle (degrees from upright), or none. */
  phone: number | false;
  /** A pen in hand A. */
  pen: boolean;
};

export const rest: Pose = {
  blink: 0,
  frown: 0,
  raise: 0,
  smile: 0,
  mouth: 0,
  look: { x: 0, y: 0 },
  tilt: 0,
  nod: 0,
  sink: 0,
  handA: { x: 250, y: 850 },
  handB: { x: 450, y: 850 },
  phone: false as number | false,
  pen: false,
};

const UPPER = 170;
const FORE = 150;

/** Two-bone reach: the elbow that puts the hand on the target, bent outward. */
const reach = (s: Point, h: Point, outward: 1 | -1) => {
  const dx = h.x - s.x;
  const dy = h.y - s.y;
  const d = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(UPPER - FORE) + 1), UPPER + FORE - 1);
  const base = Math.atan2(dy, dx);
  const bend = Math.acos((UPPER * UPPER + d * d - FORE * FORE) / (2 * UPPER * d));
  // Of the two elbows that work, the one further out to the side (outward 1 is right).
  const [e1, e2] = [base + bend, base - bend].map((a) => ({ x: s.x + UPPER * Math.cos(a), y: s.y + UPPER * Math.sin(a) }));
  const elbow = (e1.x - e2.x) * outward >= 0 ? e1 : e2;
  const fa = Math.atan2(h.y - elbow.y, h.x - elbow.x);
  const hand = { x: elbow.x + FORE * Math.cos(fa), y: elbow.y + FORE * Math.sin(fa) };
  return { elbow, hand, fa };
};

const Line = ({ a, b, w, c }: { a: Point; b: Point; w: number; c: string }) => (
  <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={c} strokeWidth={w} strokeLinecap="round" />
);

const Arm = ({ s, h, outward, phone, pen }: { s: Point; h: Point; outward: 1 | -1; phone?: number | false; pen?: boolean }) => {
  const { elbow, hand, fa } = reach(s, h, outward);
  const cuff = { x: elbow.x + 16 * Math.cos(fa), y: elbow.y + 16 * Math.sin(fa) };
  const deg = (fa * 180) / Math.PI;
  return (
    <g>
      <Line a={s} b={elbow} w={62 + LINE * 2} c={INK} />
      <Line a={elbow} b={hand} w={48 + LINE * 2} c={INK} />
      <Line a={s} b={elbow} w={62} c="#fff" />
      <Line a={elbow} b={hand} w={48} c={skin.base} />
      {/* The rolled-up sleeve. */}
      <Line a={elbow} b={cuff} w={66 + LINE * 2} c={INK} />
      <Line a={elbow} b={cuff} w={66} c="#fff" />
      {pen && (
        <g>
          <Line a={{ x: hand.x - 16, y: hand.y - 52 }} b={{ x: hand.x + 18, y: hand.y + 36 }} w={14 + LINE * 2} c={INK} />
          <Line a={{ x: hand.x - 16, y: hand.y - 52 }} b={{ x: hand.x + 18, y: hand.y + 36 }} w={14} c="#c0392b" />
        </g>
      )}
      {typeof phone === 'number' && (
        <g transform={`translate(${hand.x} ${hand.y}) rotate(${phone})`}>
          <rect x={-24} y={-78} width={48} height={124} rx={12} fill={INK} />
          <rect x={-17} y={-70} width={34} height={104} rx={7} fill={color.accent} />
        </g>
      )}
      <circle cx={hand.x} cy={hand.y} r={31} fill={skin.base} stroke={INK} strokeWidth={LINE} />
      <path
        d={`M ${hand.x - 18} ${hand.y - 4} q 8 10 20 6`}
        transform={`rotate(${deg - 90} ${hand.x} ${hand.y})`}
        fill="none"
        stroke={INK}
        strokeWidth={4}
        strokeLinecap="round"
      />
    </g>
  );
};

const Brow = ({ x, y, rot }: { x: number; y: number; rot: number }) => (
  <rect x={x - 28} y={y - 8} width={56} height={16} rx={8} fill={hair.dark} transform={`rotate(${rot} ${x} ${y})`} />
);

const Eye = ({ x, y, blink, look }: { x: number; y: number; blink: number; look: Point }) => (
  <ellipse cx={x + look.x * 4} cy={y + look.y * 4} rx={11} ry={Math.max(14 * (1 - blink), 2)} fill={INK} />
);

export const Character = ({ pose, breath = 0, counter }: { pose: Pose; breath?: number; counter?: ReactNode }) => {
  const p = pose;
  const lift = breath * 3 + p.sink;
  const browRot = 16 * p.frown - 7 * p.raise;
  const browY = 312 - 12 * p.raise + 5 * p.frown;
  const smileY = 452 + p.smile * 16;
  const shoulderA = { x: 205, y: 585 + lift };
  const shoulderB = { x: 495, y: 585 + lift };

  return (
    <g strokeLinejoin="round">
      {/* Body */}
      <g transform={`translate(0 ${lift})`}>
        <path
          d="M 160 1010 L 160 650 C 160 585 215 552 292 540 L 408 540 C 485 552 540 585 540 650 L 540 1010 Z"
          fill="#fff"
          stroke={INK}
          strokeWidth={LINE}
        />
        <path d="M 245 650 L 455 650 L 472 1010 L 228 1010 Z" fill={color.accent} stroke={INK} strokeWidth={LINE} />
        <path d="M 258 652 L 312 546 M 442 652 L 388 546" stroke={color.accent} strokeWidth={16} strokeLinecap="round" />
        <rect x={300} y={720} width={100} height={70} rx={10} fill="none" stroke="#ffffff66" strokeWidth={5} />
        <rect x={372} y={694} width={10} height={40} rx={5} fill={INK} />
        <path d="M 318 540 L 350 600 L 382 540" fill="none" stroke={INK} strokeWidth={LINE} strokeLinecap="round" />
      </g>

      {/* Head */}
      <g transform={`translate(0 ${lift * 0.9 + p.nod}) rotate(${p.tilt} 350 500)`}>
        <rect x={318} y={445} width={64} height={100} fill={skin.shade} stroke={INK} strokeWidth={LINE} />
        <circle cx={237} cy={380} r={27} fill={skin.base} stroke={INK} strokeWidth={LINE} />
        <circle cx={463} cy={380} r={27} fill={skin.base} stroke={INK} strokeWidth={LINE} />
        <ellipse cx={350} cy={365} rx={116} ry={138} fill={skin.base} stroke={INK} strokeWidth={LINE} />
        {/* Hair, greying at the temples */}
        <path
          d="M 236 372 C 226 252 288 214 350 214 C 414 214 474 252 464 372 L 452 372 C 450 322 434 296 404 288 C 376 302 324 302 296 288 C 266 296 250 322 248 372 Z"
          fill={hair.dark}
          stroke={INK}
          strokeWidth={LINE}
        />
        <path d="M 237 330 L 252 330 L 249 372 L 238 372 Z M 448 330 L 463 330 L 462 372 L 451 372 Z" fill={hair.grey} />
        <ellipse cx={288} cy={412} rx={22} ry={13} fill={skin.blush} opacity={0.28} />
        <ellipse cx={412} cy={412} rx={22} ry={13} fill={skin.blush} opacity={0.28} />
        <Brow x={305} y={browY} rot={browRot} />
        <Brow x={395} y={browY} rot={-browRot} />
        <Eye x={305} y={350} blink={p.blink} look={p.look} />
        <Eye x={395} y={350} blink={p.blink} look={p.look} />
        {/* Mouth: a line when shut, a shape when open */}
        {p.mouth > 0.04 ? (
          <path
            d={`M 322 448 Q 350 ${smileY - 2} 378 448 Q 350 ${smileY + 6 + p.mouth * 34} 322 448 Z`}
            fill="#6a2424"
            stroke={INK}
            strokeWidth={LINE}
          />
        ) : (
          <path d={`M 324 450 Q 350 ${smileY} 376 450`} fill="none" stroke={INK} strokeWidth={LINE} strokeLinecap="round" />
        )}
        <path d="M 338 362 C 326 392 330 404 350 404 C 368 404 374 394 362 362" fill={skin.shade} stroke={INK} strokeWidth={LINE} />
        {/* The moustache */}
        <path
          d="M 350 414 C 330 404 300 410 294 432 C 312 428 330 434 350 428 C 370 434 388 428 406 432 C 400 410 370 404 350 414 Z"
          fill={hair.dark}
          stroke={INK}
          strokeWidth={LINE}
        />
      </g>

      {counter}

      <Arm s={shoulderA} h={p.handA} outward={-1} pen={p.pen} />
      <Arm s={shoulderB} h={p.handB} outward={1} phone={p.phone} />
    </g>
  );
};
