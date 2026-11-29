/*
  Episode 2 cast & setting: Abu Sami off-duty at home in his cozy evening
  living room, having tea on the sofa with his friend Abu Khaled.

  - LivingRoom: warm cream wall, night window with moon & stars, golden floor
    lamp, wall shelf with plant & art, deep teal sofa with pillows, and a
    foreground coffee table with steaming Arabic tea glasses.
  - HomeAbuSami: the same recognizable Abu Sami face, now wearing a relaxed
    olive-green knitted cardigan over a cream home tee (no café apron!),
    able to hold a phone or a glass of tea.
  - FriendAbuKhaled: brand-new character — round dark glasses, short neat
    beard, wavy brown hair, terracotta casual overshirt over navy tee.
*/

import { color } from '../brand';
import { skin, type Point } from './Character';

const INK = color.ink;
const LINE = 5;

const UPPER = 162;
const FORE = 144;

const reach = (s: Point, h: Point, outward: 1 | -1, elbowDown = false) => {
  const dx = h.x - s.x;
  const dy = h.y - s.y;
  const d = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(UPPER - FORE) + 1), UPPER + FORE - 1);
  const base = Math.atan2(dy, dx);
  const bend = Math.acos((UPPER * UPPER + d * d - FORE * FORE) / (2 * UPPER * d));
  const [e1, e2] = [base + bend, base - bend].map((a) => ({ x: s.x + UPPER * Math.cos(a), y: s.y + UPPER * Math.sin(a) }));
  const elbow = elbowDown ? (e1.y >= e2.y ? e1 : e2) : (e1.x - e2.x) * outward >= 0 ? e1 : e2;
  const fa = Math.atan2(h.y - elbow.y, h.x - elbow.x);
  const hand = { x: elbow.x + FORE * Math.cos(fa), y: elbow.y + FORE * Math.sin(fa) };
  return { elbow, hand, fa };
};

const Line = ({ a, b, w, c }: { a: Point; b: Point; w: number; c: string }) => (
  <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={c} strokeWidth={w} strokeLinecap="round" />
);

/** Classic waisted Arabic glass of amber tea (istikan). */
export const TeaGlass = ({ x, y, scale = 1, steam = 0 }: { x: number; y: number; scale?: number; steam?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} strokeLinejoin="round">
    {steam > 0 && (
      <g opacity={0.45} stroke="#ffffff" strokeWidth={5} fill="none" strokeLinecap="round">
        <path d={`M -10 -44 q ${Math.sin(steam) * 8} -16 0 -32`} />
        <path d={`M 10 -48 q ${-Math.sin(steam + 1.4) * 8} -18 0 -34`} />
      </g>
    )}
    {/* Saucer */}
    <ellipse cx={0} cy={36} rx={36} ry={9} fill="#f5f2eb" stroke={INK} strokeWidth={4} />
    {/* Glass body */}
    <path d="M -22 -30 C -15 -10 -15 8 -20 30 L 20 30 C 15 8 15 -10 22 -30 Z" fill="#ffffffcc" stroke={INK} strokeWidth={4} />
    {/* Amber tea fill */}
    <path d="M -17 -10 C -13 2 -14 14 -17 28 L 17 28 C 14 14 13 2 17 -10 Z" fill="#b84a1e" />
    {/* Glass rim shine */}
    <ellipse cx={0} cy={-30} rx={22} ry={5} fill="#f5e6d3" stroke={INK} strokeWidth={4} />
  </g>
);

const HomeArm = ({
  s,
  h,
  outward,
  sleeve,
  skinTone,
  phone,
  tea,
  elbowDown,
}: {
  s: Point;
  h: Point;
  outward: 1 | -1;
  sleeve: string;
  skinTone: string;
  phone?: number | false;
  tea?: boolean;
  elbowDown?: boolean;
}) => {
  const { elbow, hand, fa } = reach(s, h, outward, elbowDown);
  const cuff = { x: elbow.x + 28 * Math.cos(fa), y: elbow.y + 28 * Math.sin(fa) };
  const deg = (fa * 180) / Math.PI;
  return (
    <g>
      <Line a={s} b={elbow} w={60 + LINE * 2} c={INK} />
      <Line a={elbow} b={hand} w={46 + LINE * 2} c={INK} />
      <Line a={s} b={elbow} w={60} c={sleeve} />
      <Line a={elbow} b={hand} w={46} c={skinTone} />
      <Line a={elbow} b={cuff} w={64 + LINE * 2} c={INK} />
      <Line a={elbow} b={cuff} w={64} c={sleeve} />
      {typeof phone === 'number' && (
        <g transform={`translate(${hand.x} ${hand.y - 10}) rotate(${phone})`}>
          <rect x={-26} y={-82} width={52} height={126} rx={13} fill={INK} />
          <rect x={-19} y={-74} width={38} height={106} rx={8} fill={color.accent} />
        </g>
      )}
      {tea && <TeaGlass x={hand.x} y={hand.y - 26} scale={0.9} />}
      <circle cx={hand.x} cy={hand.y} r={29} fill={skinTone} stroke={INK} strokeWidth={LINE} />
      <path
        d={`M ${hand.x - 16} ${hand.y - 4} q 8 9 18 5`}
        transform={`rotate(${deg - 90} ${hand.x} ${hand.y})`}
        fill="none"
        stroke={INK}
        strokeWidth={4}
        strokeLinecap="round"
      />
    </g>
  );
};

// ---- Off-Duty Abu Sami (Olive Home Cardigan, No Apron!) ---------------------

export type HomePose = {
  blink: number;
  frown: number;
  raise: number;
  smile: number;
  mouth: number;
  blush?: number;
  look: Point;
  tilt: number;
  nod: number;
  sink: number;
  handA: Point;
  handB: Point;
  phone?: number | false;
  tea?: boolean;
};

export const homeRest: HomePose = {
  blink: 0,
  frown: 0,
  raise: 0,
  smile: 0.4,
  mouth: 0,
  blush: 0,
  look: { x: -0.6, y: 0 },
  tilt: 0,
  nod: 0,
  sink: 0,
  handA: { x: 245, y: 830 },
  handB: { x: 455, y: 830 },
  phone: false,
  tea: false,
};

const CARDIGAN = '#4a6b4e';
const CARDIGAN_DARK = '#36503a';
const HAIR_DARK = '#2a2a2f';
const HAIR_GREY = '#a8a296';

export const HomeAbuSami = ({ pose, breath = 0 }: { pose: HomePose; breath?: number }) => {
  const p = pose;
  const lift = breath * 3 + p.sink;
  const browRot = 16 * p.frown - 7 * p.raise;
  const browY = 312 - 12 * p.raise + 5 * p.frown;
  const smileY = 452 + p.smile * 16;
  const shoulderA = { x: 205, y: 585 + lift };
  const shoulderB = { x: 495, y: 585 + lift };
  const blushAlpha = 0.28 + (p.blush ?? 0) * 0.55;

  return (
    <g strokeLinejoin="round">
      {/* Body — Cozy olive home cardigan over cream Henley shirt */}
      <g transform={`translate(0 ${lift})`}>
        <path
          d="M 160 1010 L 160 650 C 160 585 215 552 292 540 L 408 540 C 485 552 540 585 540 650 L 540 1010 Z"
          fill={CARDIGAN}
          stroke={INK}
          strokeWidth={LINE}
        />
        {/* Inner cream tee V-panel */}
        <path d="M 304 540 L 350 676 L 396 540 Z" fill={color.paper} stroke={INK} strokeWidth={LINE} />
        {/* Cardigan lapels & center seam */}
        <path d="M 294 542 L 346 686 L 346 1010 M 406 542 L 354 686 L 354 1010" fill="none" stroke={CARDIGAN_DARK} strokeWidth={12} strokeLinecap="round" />
        <line x1={350} y1={684} x2={350} y2={1010} stroke={INK} strokeWidth={LINE} />
        {/* Wooden cardigan buttons */}
        {[720, 785, 850].map((by) => (
          <circle key={by} cx={370} cy={by} r={9} fill="#c48a4a" stroke={INK} strokeWidth={3.5} />
        ))}
        {/* Cozy cardigan patch pockets */}
        <path d="M 200 810 L 285 810 L 285 895 Q 285 910 270 910 L 215 910 Q 200 910 200 895 Z" fill={CARDIGAN_DARK} stroke={INK} strokeWidth={4} />
        <path d="M 415 810 L 500 810 L 500 895 Q 500 910 485 910 L 430 910 Q 415 910 415 895 Z" fill={CARDIGAN_DARK} stroke={INK} strokeWidth={4} />
      </g>

      {/* Head — Same iconic Abu Sami face */}
      <g transform={`translate(0 ${lift * 0.9 + p.nod}) rotate(${p.tilt} 350 500)`}>
        <rect x={318} y={445} width={64} height={100} fill={skin.shade} stroke={INK} strokeWidth={LINE} />
        <circle cx={237} cy={380} r={27} fill={skin.base} stroke={INK} strokeWidth={LINE} />
        <circle cx={463} cy={380} r={27} fill={skin.base} stroke={INK} strokeWidth={LINE} />
        <ellipse cx={350} cy={365} rx={116} ry={138} fill={skin.base} stroke={INK} strokeWidth={LINE} />
        <path
          d="M 236 372 C 226 252 288 214 350 214 C 414 214 474 252 464 372 L 452 372 C 450 322 434 296 404 288 C 376 302 324 302 296 288 C 266 296 250 322 248 372 Z"
          fill={HAIR_DARK}
          stroke={INK}
          strokeWidth={LINE}
        />
        <path d="M 237 330 L 252 330 L 249 372 L 238 372 Z M 448 330 L 463 330 L 462 372 L 451 372 Z" fill={HAIR_GREY} />
        <ellipse cx={288} cy={412} rx={24} ry={14} fill={skin.blush} opacity={blushAlpha} />
        <ellipse cx={412} cy={412} rx={24} ry={14} fill={skin.blush} opacity={blushAlpha} />
        <rect x={305 - 28} y={browY - 8} width={56} height={16} rx={8} fill={HAIR_DARK} transform={`rotate(${browRot} 305 ${browY})`} />
        <rect x={395 - 28} y={browY - 8} width={56} height={16} rx={8} fill={HAIR_DARK} transform={`rotate(${-browRot} 395 ${browY})`} />
        <ellipse cx={305 + p.look.x * 4} cy={350 + p.look.y * 4} rx={11} ry={Math.max(14 * (1 - p.blink), 2)} fill={INK} />
        <ellipse cx={395 + p.look.x * 4} cy={350 + p.look.y * 4} rx={11} ry={Math.max(14 * (1 - p.blink), 2)} fill={INK} />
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
        <path
          d="M 350 414 C 330 404 300 410 294 432 C 312 428 330 434 350 428 C 370 434 388 428 406 432 C 400 410 370 404 350 414 Z"
          fill={HAIR_DARK}
          stroke={INK}
          strokeWidth={LINE}
        />
      </g>

      <HomeArm s={shoulderA} h={p.handA} outward={-1} sleeve={CARDIGAN} skinTone={skin.base} phone={p.phone} tea={p.tea} elbowDown={Boolean(p.tea || typeof p.phone === 'number')} />
      <HomeArm s={shoulderB} h={p.handB} outward={1} sleeve={CARDIGAN} skinTone={skin.base} />
    </g>
  );
};

// ---- New Character: Abu Khaled (Visiting Friend) ----------------------------

const KHALED_SKIN = '#dfa17b';
const KHALED_SHADE = '#c4835e';
const KHALED_HAIR = '#3d2a20';
const JACKET = '#c45b3e';
const JACKET_INNER = '#25334a';

export type FriendPose = {
  blink: number;
  raiseL: number;
  raiseR: number;
  smile: number;
  mouth: number;
  look: Point;
  tilt: number;
  nod: number;
  handA: Point;
  handB: Point;
  phone?: number | false;
  tea?: boolean;
};

export const friendRest: FriendPose = {
  blink: 0,
  raiseL: 0.1,
  raiseR: 0.1,
  smile: 0.35,
  mouth: 0,
  look: { x: 0.7, y: 0 },
  tilt: 0,
  nod: 0,
  handA: { x: 255, y: 830 },
  handB: { x: 450, y: 830 },
  phone: false,
  tea: false,
};

export const FriendAbuKhaled = ({ pose, breath = 0 }: { pose: FriendPose; breath?: number }) => {
  const p = pose;
  const lift = breath * 2.5;
  const smileY = 448 + p.smile * 18;
  const shoulderA = { x: 215, y: 588 + lift };
  const shoulderB = { x: 485, y: 588 + lift };

  return (
    <g strokeLinejoin="round">
      {/* Body — Warm terracotta casual overshirt over navy tee */}
      <g transform={`translate(0 ${lift})`}>
        <path
          d="M 172 1010 L 172 652 C 172 588 222 556 296 544 L 404 544 C 478 556 528 588 528 652 L 528 1010 Z"
          fill={JACKET}
          stroke={INK}
          strokeWidth={LINE}
        />
        {/* Open overshirt revealing dark navy crew neck */}
        <path d="M 300 544 L 308 1010 L 392 1010 L 400 544 Z" fill={JACKET_INNER} stroke={INK} strokeWidth={LINE} />
        {/* Overshirt collar */}
        <path d="M 294 544 L 266 592 L 302 606 M 406 544 L 434 592 L 398 606" fill={JACKET} stroke={INK} strokeWidth={LINE} />
        {/* Crew neck rim */}
        <path d="M 312 544 Q 350 582 388 544" fill="none" stroke="#3c4f6e" strokeWidth={8} strokeLinecap="round" />
      </g>

      {/* Head — Round glasses, wavy brown hair, neat short beard */}
      <g transform={`translate(0 ${lift * 0.9 + p.nod}) rotate(${p.tilt} 350 500)`}>
        <rect x={320} y={448} width={60} height={96} fill={KHALED_SHADE} stroke={INK} strokeWidth={LINE} />
        <circle cx={244} cy={382} r={24} fill={KHALED_SKIN} stroke={INK} strokeWidth={LINE} />
        <circle cx={456} cy={382} r={24} fill={KHALED_SKIN} stroke={INK} strokeWidth={LINE} />
        <ellipse cx={350} cy={366} rx={108} ry={132} fill={KHALED_SKIN} stroke={INK} strokeWidth={LINE} />

        {/* Short neat beard along jawline */}
        <path
          d="M 248 396 C 254 468 296 502 350 502 C 404 502 446 468 452 396 C 432 420 404 434 384 434 C 368 424 332 424 316 434 C 296 434 268 420 248 396 Z"
          fill={KHALED_HAIR}
          stroke={INK}
          strokeWidth={4}
        />

        {/* Wavy stylish dark-brown hair */}
        <path
          d="M 240 356 C 230 250 284 200 356 204 C 424 208 468 252 460 356 L 444 356 C 442 308 422 284 388 278 C 362 292 318 286 286 276 C 260 288 252 316 252 356 Z"
          fill={KHALED_HAIR}
          stroke={INK}
          strokeWidth={LINE}
        />
        {/* Little hair tuft on top */}
        <path d="M 326 208 Q 358 184 396 212" fill={KHALED_HAIR} stroke={INK} strokeWidth={LINE} />

        {/* Independent expressive eyebrows (great for skeptical raised-eyebrow roast!) */}
        <rect
          x={280}
          y={308 - 18 * p.raiseL}
          width={50}
          height={13}
          rx={6}
          fill={KHALED_HAIR}
          transform={`rotate(${-10 * p.raiseL} 305 ${314 - 18 * p.raiseL})`}
        />
        <rect
          x={370}
          y={308 - 18 * p.raiseR}
          width={50}
          height={13}
          rx={6}
          fill={KHALED_HAIR}
          transform={`rotate(${10 * p.raiseR} 395 ${314 - 18 * p.raiseR})`}
        />

        {/* Eyes */}
        <ellipse cx={305 + p.look.x * 4} cy={352 + p.look.y * 4} rx={10} ry={Math.max(13 * (1 - p.blink), 2)} fill={INK} />
        <ellipse cx={395 + p.look.x * 4} cy={352 + p.look.y * 4} rx={10} ry={Math.max(13 * (1 - p.blink), 2)} fill={INK} />

        {/* Stylish round glasses */}
        <g fill="#ffffff28" stroke={INK} strokeWidth={6}>
          <circle cx={305} cy={354} r={34} />
          <circle cx={395} cy={354} r={34} />
          <path d="M 339 354 Q 350 346 361 354" fill="none" />
          <line x1={271} y1={352} x2={244} y2={364} />
          <line x1={429} y1={352} x2={456} y2={364} />
        </g>

        {/* Nose */}
        <path d="M 344 368 L 338 400 L 358 400" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />

        {/* Mouth */}
        {p.mouth > 0.04 ? (
          <path
            d={`M 322 444 Q 350 ${smileY - 4} 378 444 Q 350 ${smileY + 10 + p.mouth * 32} 322 444 Z`}
            fill="#6a2424"
            stroke={INK}
            strokeWidth={4.5}
          />
        ) : (
          <path d={`M 324 446 Q 350 ${smileY} 376 446`} fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
        )}
      </g>

      <HomeArm s={shoulderA} h={p.handA} outward={-1} sleeve={JACKET} skinTone={KHALED_SKIN} />
      <HomeArm s={shoulderB} h={p.handB} outward={1} sleeve={JACKET} skinTone={KHALED_SKIN} phone={p.phone} tea={p.tea} elbowDown={Boolean(p.tea || typeof p.phone === 'number')} />
    </g>
  );
};

// ---- Cozy Evening Living Room Backdrop & Foreground Tea Table ---------------

export const LivingRoomBack = ({ f }: { f: number }) => {
  const twinkle = 0.5 + 0.5 * Math.sin(f / 10);
  return (
    <g strokeLinejoin="round">
      {/* Warm evening wall */}
      <rect x={-300} y={-200} width={1680} height={2300} fill="#eee7d8" />
      {/* Subtle wall wainscoting */}
      <rect x={-300} y={1140} width={1680} height={900} fill="#e4dac6" />
      <line x1={-300} y1={1140} x2={1380} y2={1140} stroke="#cfc3ac" strokeWidth={6} />

      {/* Warm golden floor lamp glow (right side) */}
      <defs>
        <radialGradient id="lampGlow" cx="50%" cy="35%" r="55%">
          <stop offset="0%" stopColor="#ffd88a" stopOpacity={0.5} />
          <stop offset="100%" stopColor="#ffd88a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={930} cy={610} r={440} fill="url(#lampGlow)" />

      {/* Night window (left side) */}
      <g transform="translate(65 290)">
        <rect x={0} y={0} width={330} height={470} rx={16} fill="#1b2646" stroke={INK} strokeWidth={6} />
        {/* Crescent moon & twinkling stars */}
        <circle cx={245} cy={110} r={34} fill="#ffe49e" />
        <circle cx={260} cy={100} r={30} fill="#1b2646" />
        <circle cx={95} cy={95} r={5} fill="#fff" opacity={0.4 + twinkle * 0.6} />
        <circle cx={155} cy={175} r={4} fill="#fff" opacity={1 - twinkle * 0.5} />
        <circle cx={75} cy={220} r={3.5} fill="#fff" opacity={0.6} />
        {/* Soft distant warm city silhouettes */}
        <path d="M 8 462 L 8 360 L 66 360 L 66 390 L 122 390 L 122 330 L 185 330 L 185 375 L 250 375 L 250 345 L 322 345 L 322 462 Z" fill="#121a33" />
        {[
          [26, 385],
          [142, 355],
          [158, 395],
          [275, 370],
        ].map(([wx, wy]) => (
          <rect key={`${wx}-${wy}`} x={wx} y={wy} width={14} height={18} rx={2} fill="#ffcf70" opacity={0.85} />
        ))}
        {/* Window muntins */}
        <line x1={165} y1={0} x2={165} y2={470} stroke={INK} strokeWidth={6} />
        <line x1={0} y1={240} x2={330} y2={240} stroke={INK} strokeWidth={6} />
        {/* Sheer warm curtain drapes */}
        <path d="M -18 -14 L 58 -14 Q 36 220 14 480 L -18 480 Z" fill="#f7f1e3" stroke={INK} strokeWidth={5} />
        <path d="M 348 -14 L 272 -14 Q 294 220 316 480 L 348 480 Z" fill="#f7f1e3" stroke={INK} strokeWidth={5} />
        <rect x={-26} y={-26} width={382} height={16} rx={8} fill={INK} />
      </g>

      {/* Framed geometric art & shelf with plant (center-right) */}
      <g transform="translate(505 340)">
        <rect x={0} y={0} width={220} height={260} rx={8} fill="#fff" stroke={INK} strokeWidth={6} />
        <rect x={22} y={22} width={176} height={216} fill={color.paper} />
        <circle cx={110} cy={130} r={54} fill={color.accent} opacity={0.88} />
        <path d="M 56 184 L 164 184" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      </g>

      {/* Floor lamp */}
      <g transform="translate(880 420)">
        <line x1={55} y1={170} x2={55} y2={760} stroke={INK} strokeWidth={10} />
        <path d="M 10 175 L 100 175 L 82 55 L 28 55 Z" fill="#f4ca73" stroke={INK} strokeWidth={6} />
      </g>

      {/* Deep teal living-room sofa behind the characters */}
      <g transform="translate(0 935)">
        {/* Sofa backrest */}
        <rect x={-60} y={20} width={1200} height={470} rx={58} fill="#2c4a52" stroke={INK} strokeWidth={6} />
        {/* Tufted center divider line */}
        <line x1={540} y1={35} x2={540} y2={480} stroke="#1e353b" strokeWidth={6} />
        {/* Warm throw pillows */}
        <rect x={445} y={180} width={190} height={190} rx={36} fill="#d99b43" stroke={INK} strokeWidth={5} transform="rotate(-7 540 275)" />
        {/* Sofa armrests */}
        <rect x={-90} y={190} width={145} height={340} rx={44} fill="#233c43" stroke={INK} strokeWidth={6} />
        <rect x={1025} y={190} width={145} height={340} rx={44} fill="#233c43" stroke={INK} strokeWidth={6} />
      </g>
    </g>
  );
};

export const TeaTableFront = ({ f, clinked = false }: { f: number; clinked?: boolean }) => {
  const steam = f / 10;
  return (
    <g strokeLinejoin="round">
      {/* Wooden coffee table foreground */}
      <rect x={-80} y={1500} width={1240} height={480} rx={36} fill="#9e6d43" stroke={INK} strokeWidth={6} />
      <rect x={-80} y={1500} width={1240} height={68} rx={26} fill="#b58052" stroke={INK} strokeWidth={6} />
      {/* Brass hospitality tray */}
      <ellipse cx={540} cy={1542} rx={220} ry={34} fill="#d8ae5e" stroke={INK} strokeWidth={5} />
      {/* Small teapot in center */}
      <g transform="translate(540 1502)">
        <ellipse cx={0} cy={14} rx={44} ry={30} fill="#e6ecf2" stroke={INK} strokeWidth={4.5} />
        <path d="M 38 4 Q 68 -8 64 16 Q 60 32 36 22" fill="none" stroke={INK} strokeWidth={5} />
        <path d="M -38 8 Q -66 -12 -58 -24" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <ellipse cx={0} cy={-14} rx={22} ry={8} fill="#d0dae3" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={-24} r={7} fill={INK} />
      </g>
      {/* Tea glasses rest on the tray unless they are raised for the clink celebration */}
      {!clinked && (
        <>
          <TeaGlass x={410} y={1512} scale={0.95} steam={steam} />
          <TeaGlass x={670} y={1512} scale={0.95} steam={steam + 1.5} />
        </>
      )}
    </g>
  );
};
