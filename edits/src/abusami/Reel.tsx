/*
  Abu Sami and the paper menu: a story reel for cafés and restaurants.
  Upright, about 23 s at 60 fps, Arabic, sound effects only.

  1. The pen: a price changed, so he strikes it out by hand.
  2. Sold out: a customer asks for what the menu still lists.
  3. The mess: coffee over the menu, then the printer's bill.
  4. The call: fed up, he calls Rasf.
  5. The fix: a QR menu; he changes a price from his phone, the customer sees it at once.
  6. The end card: Rasf.

  One continuous shot of the café until the end card, so the timeline is
  in frames from the start; the keys below are the story's beats.
*/

import { AbsoluteFill, Html5Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { color, contact, font } from '../brand';
import { Logo } from '../Logo';
import { Character, rest, type Point, type Pose } from './Character';
import { Bubble, Cafe, Caption, Counter, Customer, Frame, Magnifier, PhoneMenu, Receipt, track, trackPoint, tween, type BubbleSpec } from './parts';

const END = 1200;
export const reelLength = 1400;

// ---- Abu Sami, frame by frame ----------------------------------------------

const A = {
  rest: rest.handA,
  menu: { x: 335, y: 832 },
  head: { x: 258, y: 300 },
  tap: { x: 395, y: 640 },
};
const B = {
  rest: rest.handB,
  pocket: { x: 400, y: 760 },
  ear: { x: 486, y: 418 },
  chest: { x: 440, y: 690 },
};

const blinks = [20, 180, 300, 455, 625, 690, 850, 990, 1125, 1170];
const blinkAt = (f: number) =>
  Math.max(0, ...blinks.map((b) => interpolate(f, [b, b + 4, b + 8], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })));

/** The mouth moving through a line, between two frames. */
const talk = (f: number, from: number, to: number) => (f > from && f < to ? Math.abs(Math.sin((f - from) / 4.2)) * 0.75 : 0);

const poseAt = (f: number): Pose => {
  let handA = trackPoint(f, [
    [15, A.rest],
    [35, A.menu],
    [140, A.menu],
    [165, A.rest],
    [320, A.rest],
    [340, A.head],
    [395, A.head],
    [415, A.rest],
    [1048, A.rest],
    [1064, A.tap],
    [1090, A.tap],
    [1108, A.rest],
  ]);
  if (f > 40 && f < 132) handA = { x: handA.x + Math.sin((f - 40) / 2.2) * 16, y: handA.y + Math.cos((f - 40) / 1.6) * 4 };
  if (f > 340 && f < 395) handA = { ...handA, y: handA.y + Math.sin((f - 340) / 2.5) * 10 };
  if (f > 1064 && f < 1088) handA = { ...handA, y: handA.y - Math.abs(Math.sin((f - 1064) / 3.6)) * 16 };

  const handB = trackPoint(f, [
    [676, B.rest],
    [700, B.pocket],
    [728, B.ear],
    [905, B.ear],
    [935, B.chest],
  ]);

  return {
    ...rest,
    blink: blinkAt(f),
    frown: track(f, [[0, 1], [235, 1], [255, 0], [395, 0], [410, 0.6], [440, 0.6], [470, 0], [600, 0], [620, 1], [672, 1], [690, 0]]),
    raise: track(f, [[0, 0], [255, 0.3], [330, 0.8], [395, 0.8], [410, 0.3], [470, 0.2], [480, 1], [600, 1], [615, 0], [676, 0], [692, 0.8], [760, 0.6], [790, 0.3], [860, 0.6], [900, 0.2], [1060, 0], [1140, 0.4]]),
    smile: track(f, [[0, -1], [240, -1], [255, -0.2], [330, 0.5], [395, 0.5], [410, -0.5], [470, -0.5], [480, -1], [615, -1], [688, 0], [770, 0.2], [860, 0.6], [900, 1], [1050, 0.8], [1090, 1]]),
    mouth:
      track(f, [[0, 0], [478, 0], [488, 0.7], [520, 0.45], [540, 0.9], [600, 0.6], [615, 0], [634, 0], [644, 0.32], [688, 0], [880, 0], [905, 0.45], [1140, 0.55]]) +
      talk(f, 330, 372) +
      talk(f, 776, 822),
    look: trackPoint(f, [
      [0, { x: 0, y: 1.4 }],
      [235, { x: 0, y: 1.4 }],
      [250, { x: 0.7, y: 1 }],
      [455, { x: 0.7, y: 1 }],
      [472, { x: -0.7, y: 1.3 }],
      [530, { x: -0.7, y: 1.3 }],
      [545, { x: 1, y: -0.4 }],
      [600, { x: 1, y: -0.4 }],
      [615, { x: 0, y: 1.2 }],
      [686, { x: 0, y: 0 }],
      [740, { x: 0.8, y: -0.5 }],
      [840, { x: 0.8, y: -0.5 }],
      [870, { x: 0, y: 0 }],
      [930, { x: 0.3, y: 1.3 }],
      [1090, { x: 0.3, y: 1.3 }],
      [1105, { x: 0.6, y: 1 }],
      [1150, { x: 0, y: 0 }],
    ]),
    nod:
      track(f, [[0, 14], [235, 14], [255, 0], [470, 0], [480, -8], [600, -8], [615, 10], [636, 10], [656, 20], [690, 0], [930, 0], [945, 8], [1090, 8], [1110, 0]]) +
      (f > 850 && f < 900 ? Math.sin((f - 850) / 6) * 6 : 0),
    tilt: track(f, [[0, 0], [320, 0], [335, -6], [395, -6], [410, 0], [700, 0], [726, 7], [905, 7], [930, 0]]),
    sink: track(f, [[0, 0], [470, 0], [480, -8], [600, -8], [615, 0], [634, 0], [656, 12], [692, 0]]),
    handA,
    handB,
    phone: f >= 700 && f < END ? track(f, [[700, -10], [728, 8], [905, 8], [935, -8]]) : false,
    pen: f < 168,
  };
};

// ---- The words --------------------------------------------------------------

const captions: [number, number, string][] = [
  [0, 80, 'أبو سامي، صاحب مقهى'],
  [80, 200, 'كل ما يتغيّر سعر… شطب بالقلم'],
  [205, 458, 'صنف خلصان… والمنيو ما بيعرف'],
  [462, 530, 'بقعة وحدة… وراح المنيو'],
  [530, 625, 'وكل طبعة جديدة… فاتورة جديدة'],
  [632, 765, 'لحد ما قرّر يتصل برصف'],
  [920, 1022, 'منيو رقمي بـ QR، بدل الورق'],
  [1026, 1132, 'يعدّل من جواله… وبيوصل فوراً'],
  [1136, END, 'لا طباعة، لا شطب، لا «خلصان»'],
];

const toAbuSami: Point = { x: 650, y: 520 };
const toCustomer: Point = { x: 640, y: 1730 };
const bubbles: BubbleSpec[] = [
  { from: 245, to: 322, x: 330, y: 1590, w: 560, h: 150, tip: toCustomer, lines: ['قهوة بالبندق، لو سمحت'], size: 64 },
  { from: 330, to: 396, x: 800, y: 380, w: 420, h: 150, tip: toAbuSami, lines: ['والله… خلصانة'] },
  { from: 400, to: 456, x: 330, y: 1590, w: 520, h: 150, tip: toCustomer, lines: ['طب ليش بالمنيو؟!'] },
  { from: 776, to: 842, x: 790, y: 380, w: 420, h: 150, tip: toAbuSami, lines: ['ألو، رصف؟'] },
  { from: 846, to: 925, x: 760, y: 410, w: 560, h: 230, tip: { x: 740, y: 640 }, lines: ['ولا يهمّك!', 'منيو رقمي بيتحدّث بلحظة'], size: 66, rasf: true },
  { from: 1140, to: END, x: 300, y: 1590, w: 400, h: 150, tip: toCustomer, lines: ['هيك أحلى!'] },
];

// ---- Sound ------------------------------------------------------------------

const Sfx = ({ at, name, volume = 1, length = 1 }: { at: number; name: string; volume?: number; length?: number }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={Math.round(length * 60)}>
    <Html5Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
  </Sequence>
);

const sounds: { at: number; name: string; volume?: number; length?: number }[] = [
  { at: 26, name: 'pop', volume: 0.35, length: 0.5 },
  { at: 42, name: 'abusami/pen', volume: 1, length: 1.5 },
  { at: 86, name: 'abusami/pen', volume: 0.85, length: 0.6 },
  { at: 200, name: 'swipe', volume: 0.6, length: 0.5 },
  { at: 245, name: 'blip-1', volume: 0.3, length: 0.2 },
  { at: 330, name: 'blip-3', volume: 0.3, length: 0.2 },
  { at: 400, name: 'blip-1', volume: 0.3, length: 0.2 },
  { at: 445, name: 'swipe', volume: 0.5, length: 0.5 },
  { at: 470, name: 'click', volume: 0.5, length: 0.2 },
  { at: 474, name: 'abusami/gasp', volume: 0.75, length: 0.7 },
  { at: 482, name: 'abusami/spill', volume: 0.9, length: 0.8 },
  { at: 484, name: 'splash', volume: 0.3, length: 1.2 },
  { at: 530, name: 'abusami/paper-flutter', volume: 0.8, length: 1.1 },
  { at: 530, name: 'paper', volume: 0.3, length: 0.8 },
  { at: 548, name: 'abusami/gasp', volume: 0.5, length: 0.7 },
  { at: 546, name: 'drop', volume: 0.5, length: 0.9 },
  { at: 600, name: 'whoosh', volume: 0.4, length: 0.8 },
  { at: 630, name: 'abusami/sigh', volume: 0.95, length: 1.6 },
  { at: 696, name: 'swipe', volume: 0.5, length: 0.5 },
  { at: 730, name: 'abusami/ringback', volume: 0.45, length: 0.9 },
  { at: 776, name: 'blip-3', volume: 0.3, length: 0.2 },
  { at: 846, name: 'shimmer', volume: 0.35, length: 2.2 },
  { at: 918, name: 'whoosh-long', volume: 0.5, length: 1.2 },
  { at: 928, name: 'abusami/saucer', volume: 0.7, length: 0.5 },
  { at: 950, name: 'pop', volume: 0.7, length: 0.5 },
  { at: 960, name: 'swipe', volume: 0.5, length: 0.5 },
  { at: 1014, name: 'beep', volume: 0.5, length: 0.4 },
  { at: 1024, name: 'whoosh', volume: 0.45, length: 0.8 },
  { at: 1066, name: 'click', volume: 0.6, length: 0.2 },
  { at: 1078, name: 'click', volume: 0.6, length: 0.2 },
  { at: 1086, name: 'blip-6', volume: 0.45, length: 0.2 },
  { at: 1132, name: 'whoosh', volume: 0.35, length: 0.8 },
  { at: 1140, name: 'blip-3', volume: 0.25, length: 0.2 },
  { at: 1144, name: 'abusami/hm', volume: 0.7, length: 0.8 },
  { at: END, name: 'impact', volume: 0.55, length: 2.5 },
];

// ---- The scenes -------------------------------------------------------------

const S = 1.42;
const OX = 540 - 350 * S;
const OY = 1380 - 830 * S;

const Story = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pose = poseAt(f);
  const counter = {
    tip: spring({ frame: f - 470, fps, config: { damping: 11, stiffness: 140 } }) * (1 - spring({ frame: f - 922, fps, config: { damping: 12, stiffness: 160 } })),
    spill: tween(f, 482, 530),
    gone: tween(f, 918, 950),
    qr: f < 948 ? 0 : spring({ frame: f - 948, fps, config: { damping: 10, stiffness: 160 } }),
    scan: f > 1012 && f < 1040 ? Math.abs(Math.sin((f - 1012) / 4)) : 0,
  };
  const customerX = track(f, [[200, 760], [236, 0], [442, 0], [472, 760], [958, 760], [990, 0]]);
  const moving = (f > 200 && f < 236) || (f > 442 && f < 472) || (f > 958 && f < 990);
  const rings = f >= 730 && f < 776 ? ((f - 730) % 16) / 16 : -1;

  return (
    <AbsoluteFill>
      <Frame>
        <Cafe />
        <g transform={`translate(${OX} ${OY}) scale(${S})`}>
          <Character
            pose={pose}
            breath={Math.sin(f / 38)}
            counter={
              <g transform={`scale(${1 / S}) translate(${-OX} ${-OY})`}>
                <Counter s={counter} />
              </g>
            }
          />
        </g>
        <Receipt f={f} from={530} to={600} fps={fps} />
        {rings >= 0 && (
          <g stroke={color.accent} strokeWidth={7} fill="none" strokeLinecap="round" opacity={1 - rings * 0.6}>
            <path d={`M ${790 + rings * 10} 600 q 22 30 0 60`} />
            <path d={`M ${820 + rings * 14} 580 q 34 50 0 100`} />
          </g>
        )}
        <Magnifier f={f} from={26} to={190} fps={fps} />
        <Customer
          x={customerX}
          bob={moving ? -Math.abs(Math.sin(f / 4)) * 14 : 0}
          shake={f > 404 && f < 434 ? Math.sin((f - 404) / 2.4) * 5 : 0}
          phone={track(f, [[995, 0], [1012, 1], [1128, 1], [1150, 0]])}
        />
        {bubbles.map((b) => (
          <Bubble key={b.from} b={b} f={f} fps={fps} />
        ))}
      </Frame>
      <PhoneMenu f={f} from={1024} to={1134} update={1086} fps={fps} />
      <Caption items={captions} f={f} />
    </AbsoluteFill>
  );
};

/* Rasf, on dark: the logo writes in, its dot drops, then what we make. */
const EndCard = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = tween(f, 12, 58);
  const dotIn = spring({ frame: f - 58, fps, config: { damping: 9, stiffness: 140 } });
  const rise = (from: number) => {
    const v = tween(f, from, from + 18);
    return { opacity: v, transform: `translateY(${(1 - v) * 30}px)` };
  };
  return (
    <AbsoluteFill style={{ background: color.ink, alignItems: 'center' }}>
      <div style={{ position: 'absolute', top: 470 }}>
        <Logo locale="ar" width={900} reveal={reveal} dot={f < 58 ? 0 : 1} dotLift={(1 - dotIn) * 260} light />
      </div>
      <div dir="rtl" style={{ position: 'absolute', top: 1110, width: '100%', display: 'grid', justifyItems: 'center', gap: 8 }}>
        <p style={{ margin: 0, fontFamily: font.display.ar, fontWeight: 600, fontSize: 96, color: '#fff', ...rise(70) }}>منيو رقمي لمحلّك</p>
        <p style={{ margin: 0, fontFamily: font.display.ar, fontSize: 64, color: color.inkMuted, ...rise(84) }}>نبنيه لك، حجراً حجراً.</p>
      </div>
      <div style={{ position: 'absolute', top: 1520, width: '100%', display: 'grid', justifyItems: 'center', gap: 14, ...rise(100) }}>
        <p style={{ margin: 0, fontFamily: font.mono, fontSize: 40, color: '#fff' }}>{contact.instagram}</p>
        <p style={{ margin: 0, fontFamily: font.mono, fontSize: 32, color: color.inkMuted }}>{contact.site}</p>
      </div>
      <Sfx at={0} name="whoosh" volume={0.35} length={0.8} />
      <Sfx at={74} name="pop" volume={0.8} length={0.5} />
      <Sfx at={80} name="shimmer" volume={0.35} length={2.2} />
    </AbsoluteFill>
  );
};

export const AbuSamiReel = () => (
  <AbsoluteFill style={{ background: color.paper }}>
    <Sequence durationInFrames={END}>
      <Story />
    </Sequence>
    <Sequence from={END}>
      <EndCard />
    </Sequence>
    {/* A real café behind him, under the story, fading out into the end card. */}
    <Sequence durationInFrames={END + 40}>
      <Html5Audio
        src={staticFile('sfx/abusami/cafe.wav')}
        volume={(f) => 0.32 * interpolate(f, [0, 30, END - 10, END + 40], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
      />
    </Sequence>
    {sounds.map((s) => (
      <Sfx key={`${s.at}-${s.name}`} {...s} />
    ))}
  </AbsoluteFill>
);
