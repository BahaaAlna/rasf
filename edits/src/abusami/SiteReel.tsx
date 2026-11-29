/*
  Episode 2 — Abu Sami & his friend Abu Zaid at home (27.0s breathable, exciting cut).
  Upright (1080 × 1920), 60 fps, 1620 frames (27.0 s), Arabic, bespoke SFX + beat.

  Multi-angle story cuts:
  1. 0..265     Two-shot on the living-room sofa (tea & evening lamp):
                Abu Sami boasts about his $50 website; Abu Zaid asks to see it.
  2. 265..535   Full-screen POV phone close-up: hangs at 12%, glitches into
                broken Arabic + missing image, crooked button dodges twice,
                then crashes with Error 404 (beat drops to comic silence!).
  3. 535..655   Tight reaction close-up on Abu Zaid laughing: «هاد موقع… ولا لغز؟!»
  4. 655..780   Whip-pan tight close-up on blushing Abu Sami: «ابن خالتي قال احترافي…»
  5. 780..885   Medium shot: Abu Zaid pulls out his phone: «تعال شوف شغل رَصْف!»
  6. 885..1085  Full-screen POV of Abu Zaid showing the REAL rasf.studio scrolling!
  7. 1072..1116 Kinetic Rasf blue stone wipe («بعد أيام…») + full upbeat beat drop!
  8. 1108..1295 Full-screen POV clean Rasf site: loads in 0.4s, one-tap order,
                live incoming order notifications popping!
  9. 1295..1445 Living-room celebration two-shot: clinking tea glasses with Abu Zaid
                + "+١٤ طلب اليوم ⚡"!
  10. 1445..1620 Crisp Rasf EndCard.
*/

import { AbsoluteFill, Html5Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { color, contact, font } from '../brand';
import { Logo } from '../Logo';
import { Bubble, Caption, Frame, track, trackPoint, tween, type BubbleSpec } from './parts';
import {
  FriendAbuKhaled as FriendAbuZaid,
  friendRest,
  HomeAbuSami,
  homeRest,
  LivingRoomBack,
  TeaTableFront,
  type FriendPose,
  type HomePose,
} from './HomeCast';
import { BargainCoin, PovBrokenPhone, PovRasfPhone, PovRasfStudio, RasfWipe } from './SiteParts';

const END = 1445;
export const siteReelLength = 1620;

const talk = (f: number, from: number, to: number) => (f > from && f < to ? Math.abs(Math.sin((f - from) / 4.2)) * 0.78 : 0);
const blinkAt = (f: number, marks: number[]) =>
  Math.max(0, ...marks.map((b) => interpolate(f, [b, b + 3, b + 6], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })));

// ---- Living-room character poses -------------------------------------------

const abuSamiPose = (f: number): HomePose => {
  const handA = trackPoint(f, [
    [0, homeRest.handA],
    [22, { x: 225, y: 690 }], // holds phone proudly toward Abu Zaid
    [165, { x: 225, y: 690 }],
    [205, homeRest.handA],
    [655, { x: 255, y: 740 }],
    [775, { x: 255, y: 740 }],
    [1295, { x: 170, y: 680 }],
    [1332, { x: 112, y: 650 }], // clinks tea glass right in the center!
    [1352, { x: 145, y: 660 }],
    [END, { x: 145, y: 655 }],
  ]);

  const handB = trackPoint(f, [
    [0, homeRest.handB],
    [655, { x: 445, y: 315 }], // sheepishly scratches back of head in Shot 4
    [772, { x: 445, y: 315 }],
    [786, homeRest.handB],
  ]);

  return {
    ...homeRest,
    blink: blinkAt(f, [48, 190, 695, 830, 1375]),
    frown: track(f, [[0, 0], [650, 0], [664, 0.35], [778, 0.35], [794, 0]]),
    raise: track(f, [[0, 0.45], [220, 0.45], [650, 0.7], [776, 0.7], [820, 0.45], [1295, 0.55]]),
    smile: track(f, [[0, 1], [245, 0.85], [652, -0.6], [776, -0.5], [825, 0.55], [1295, 1]]),
    mouth:
      track(f, [[0, 0.15], [655, 0.12], [778, 0], [1295, 0.45]]) +
      talk(f, 20, 138) +
      talk(f, 668, 760),
    blush: track(f, [[650, 0], [666, 1], [778, 1], [798, 0]]),
    look: trackPoint(f, [
      [0, { x: -0.9, y: 0.1 }],
      [652, { x: -0.9, y: 0.1 }],
      [666, { x: -0.3, y: 1.1 }],
      [774, { x: -0.3, y: 1.1 }],
      [790, { x: -0.9, y: 0.1 }],
      [1295, { x: -0.8, y: 0 }],
    ]),
    tilt: track(f, [[0, -4], [140, -4], [655, 6], [774, 6], [792, 0], [1332, -4]]),
    nod: track(f, [[0, 0], [655, 16], [774, 18], [792, 0], [1332, -4]]),
    sink: track(f, [[0, 0], [655, 18], [774, 22], [792, 0]]),
    handA,
    handB,
    phone: f < 245 ? -14 : false,
    tea: f >= 1295,
  };
};

const zaidPose = (f: number): FriendPose => {
  const handB = trackPoint(f, [
    [0, friendRest.handB],
    [152, { x: 470, y: 725 }], // curious gesture
    [258, { x: 470, y: 725 }],
    [535, { x: 465, y: 710 }],
    [780, { x: 490, y: 680 }], // holds phone showing Rasf!
    [882, { x: 490, y: 680 }],
    [1295, { x: 525, y: 680 }],
    [1332, { x: 586, y: 650 }], // clinks tea glass right in the center!
    [1352, { x: 552, y: 660 }],
    [END, { x: 552, y: 655 }],
  ]);

  return {
    ...friendRest,
    blink: blinkAt(f, [95, 225, 585, 840, 1390]),
    raiseL: track(f, [[0, 0.1], [148, 0.9], [262, 0.9], [535, 1], [655, 1], [780, 0.45], [1295, 0.5]]),
    raiseR: track(f, [[0, 0.1], [148, 0.15], [262, 0.15], [535, 0.2], [655, 0.2], [780, 0.45], [1295, 0.5]]),
    smile: track(f, [[0, 0.3], [150, 0.1], [535, 0.95], [655, 0.95], [780, 0.85], [1295, 1]]),
    mouth:
      track(f, [[535, 0.35], [655, 0.3], [1295, 0.35]]) +
      talk(f, 152, 244) +
      talk(f, 544, 636) +
      talk(f, 788, 868) +
      talk(f, 1308, 1412),
    look: trackPoint(f, [
      [0, { x: 0.9, y: 0 }],
      [535, { x: 0.2, y: 0.1 }], // looks straight at camera for comedic roast!
      [654, { x: 0.2, y: 0.1 }],
      [780, { x: 0.9, y: 0 }],
    ]),
    tilt: track(f, [[0, 3], [150, 7], [535, -6], [654, -6], [780, 4], [1332, 4]]),
    nod: track(f, [[0, 0], [535, 0], [780, 0], [1332, -4]]) + (f > 544 && f < 636 ? Math.sin((f - 544) / 4.5) * 5 : 0),
    handA: friendRest.handA,
    handB,
    phone: f >= 780 && f < 888 ? 12 : false,
    tea: f >= 1295,
  };
};

// ---- Camera framing per living-room shot ------------------------------------

const cameraAt = (f: number) => {
  // Shot 1 (0..265): Warm wide two-shot with gentle push-in
  if (f < 265) {
    const s = interpolate(f, [0, 265], [1.0, 1.04]);
    return { x: 0, y: 0, s };
  }
  // Shot 3 (535..655): Tight comic close-up straight on Abu Zaid!
  if (f >= 535 && f < 655) {
    const z = interpolate(f, [535, 558], [1.78, 1.88], { extrapolateRight: 'clamp' });
    return { x: 245, y: 40, s: z };
  }
  // Shot 4 (655..780): Fast whip-pan over to tight close-up on blushing Abu Sami!
  if (f >= 655 && f < 780) {
    const pan = tween(f, 655, 671);
    const x = interpolate(pan, [0, 1], [245, -255]);
    const z = interpolate(f, [671, 780], [1.85, 1.94], { extrapolateLeft: 'clamp' });
    return { x, y: 40, s: z };
  }
  // Shot 5 (780..885): Medium two-shot leaning slightly toward Abu Zaid
  if (f >= 780 && f < 885) {
    return { x: 60, y: 15, s: 1.15 };
  }
  // Shot 9 (1295..1445): Celebration two-shot with joyful punch-in on tea clink!
  const pop = f >= 1332 ? interpolate(f, [1332, 1352, END], [1.02, 1.07, 1.05], { extrapolateRight: 'clamp' }) : 1.02;
  return { x: 0, y: 0, s: pop };
};

// ---- Captions & Bubbles -----------------------------------------------------

const captions: [number, number, string][] = [
  [0, 260, 'سهرة شاي مع أبو زَيد… وموقع الـ 50$'],
  [268, 458, 'فتحوه… فإذا الموقع كله مكسّر!'],
  [462, 534, 'والزر بيهرب… وآخرتها Error 404!'],
  [782, 884, 'أبو زَيد فرجاه موقع رَصْف…'],
  [890, 1076, 'مواقع سريعة، مرتّبة، ومرصوفة حجراً حجراً'],
  [1112, 1292, 'فتح بـ 0.4 ثانية… والطلبات ما بتوقف!'],
  [1298, END, 'لا ترخّص بواجهة شغلك!'],
];

const bubbles: BubbleSpec[] = [
  // Shot 1 (two-shot): Abu Sami on right, Abu Zaid on left
  { from: 18, to: 146, x: 690, y: 495, w: 620, h: 155, tip: { x: 760, y: 740 }, lines: ['عملت موقع للمقهى بـ 50$!'], size: 64 },
  { from: 152, to: 262, x: 380, y: 495, w: 560, h: 145, tip: { x: 310, y: 740 }, lines: ['بـ 50$؟ فرجيني يا أبو سامي!'], size: 62 },
  // Shot 3 (tight close-up on Abu Zaid)
  { from: 542, to: 652, x: 540, y: 390, w: 680, h: 165, tip: { x: 540, y: 635 }, lines: ['هاد موقع… ولا لغز؟!'], size: 78 },
  // Shot 4 (tight close-up on blushing Abu Sami)
  { from: 666, to: 776, x: 540, y: 390, w: 720, h: 165, tip: { x: 540, y: 635 }, lines: ['ابن خالتي قال احترافي…'], size: 72 },
  // Shot 5 (Abu Zaid showing Rasf, blue Rasf bubble!)
  { from: 786, to: 882, x: 460, y: 495, w: 620, h: 160, tip: { x: 375, y: 725 }, lines: ['تعال شوف شغل رَصْف!'], size: 72, rasf: true },
  // Shot 9 (Celebration two-shot)
  { from: 1308, to: END, x: 365, y: 495, w: 560, h: 145, tip: { x: 310, y: 740 }, lines: ['هلأ صار حكي يا أبو سامي!'], size: 62 },
];

// ---- Sound Timeline (100% bespoke public/sfx/site/*.wav) --------------------

const SiteSfx = ({ at, name, volume = 1, length = 1 }: { at: number; name: string; volume?: number; length?: number }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={Math.round(length * 60)}>
    <Html5Audio src={staticFile(`sfx/site/${name}.wav`)} volume={volume} />
  </Sequence>
);

const sounds: { at: number; name: string; volume?: number; length?: number }[] = [
  { at: 18, name: 'pop-0', volume: 0.65, length: 0.25 },
  { at: 46, name: 'chaching', volume: 0.75, length: 0.85 },
  { at: 152, name: 'pop-1', volume: 0.65, length: 0.25 },
  { at: 263, name: 'whip', volume: 0.8, length: 0.32 },
  // Broken POV phone
  { at: 342, name: 'glitch', volume: 0.85, length: 0.6 },
  { at: 392, name: 'boing', volume: 0.8, length: 0.45 },
  { at: 430, name: 'boing', volume: 0.85, length: 0.45 },
  { at: 462, name: 'buzzer', volume: 0.85, length: 0.6 },
  // Comedy reaction cuts (during comic silence in the beat!)
  { at: 533, name: 'whip', volume: 0.75, length: 0.32 },
  { at: 542, name: 'pop-1', volume: 0.7, length: 0.25 },
  { at: 654, name: 'whip', volume: 0.8, length: 0.32 },
  { at: 666, name: 'pop-0', volume: 0.7, length: 0.25 },
  { at: 778, name: 'whip', volume: 0.65, length: 0.32 },
  { at: 786, name: 'pop-2', volume: 0.75, length: 0.25 },
  // Abu Zaid shows real rasf.studio
  { at: 884, name: 'whip', volume: 0.7, length: 0.32 },
  { at: 910, name: 'ding-0', volume: 0.55, length: 0.55 },
  // Rasf kinetic wipe + Abu Sami's new site
  { at: 1072, name: 'powerup', volume: 0.85, length: 0.9 },
  { at: 1178, name: 'pop-2', volume: 0.6, length: 0.25 },
  { at: 1184, name: 'ding-0', volume: 0.8, length: 0.6 },
  { at: 1212, name: 'ding-1', volume: 0.78, length: 0.6 },
  { at: 1244, name: 'ding-2', volume: 0.78, length: 0.6 },
  // Celebration clink
  { at: 1294, name: 'whip', volume: 0.7, length: 0.32 },
  { at: 1308, name: 'pop-1', volume: 0.65, length: 0.25 },
  { at: 1332, name: 'clink', volume: 0.95, length: 0.55 },
  // EndCard
  { at: END, name: 'powerup', volume: 0.6, length: 0.9 },
];

// ---- Living Room Scene Renderer ---------------------------------------------

const LivingRoomScene = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = cameraAt(f);
  const breath = Math.sin(f / 32);

  const sweatSlide = ((f - 662) % 38) / 38;
  const showSweat = f >= 664 && f < 776;

  const clinkSpark = f >= 1332 && f < 1372 ? spring({ frame: f - 1332, fps, config: { damping: 10, stiffness: 200 } }) * (1 - tween(f, 1358, 1372)) : 0;
  const badgePop = f >= 1344 ? spring({ frame: f - 1344, fps, config: { damping: 11, stiffness: 185 } }) : 0;

  return (
    <Frame>
      <g transform={`translate(540 960) scale(${cam.s}) translate(${-540 + cam.x} ${-960 + cam.y})`}>
        <LivingRoomBack f={f} />

        {/* Abu Zaid on the left side of the sofa */}
        <g transform="translate(-45 590) scale(0.95)">
          <FriendAbuZaid pose={zaidPose(f)} breath={breath} />
        </g>

        {/* Off-duty Abu Sami in olive home cardigan on the right side of the sofa */}
        <g transform="translate(460 590) scale(0.95)">
          <HomeAbuSami pose={abuSamiPose(f)} breath={-breath} />
        </g>

        {showSweat && (
          <path
            d={`M 912 ${880 + sweatSlide * 34} Q 926 ${904 + sweatSlide * 34} 912 ${916 + sweatSlide * 34} Q 898 ${904 + sweatSlide * 34} 912 ${880 + sweatSlide * 34} Z`}
            fill="#7ec8ff"
            stroke={color.ink}
            strokeWidth={3.5}
            opacity={sweatSlide < 0.8 ? 1 : (1 - sweatSlide) * 5}
          />
        )}

        <TeaTableFront f={f} clinked={f >= 1295} />

        <BargainCoin f={f} from={46} to={250} fps={fps} />

        {clinkSpark > 0.01 && (
          <g transform={`translate(540 1165) scale(${clinkSpark})`} stroke="#f4c542" strokeWidth={8} strokeLinecap="round">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line key={deg} x1={0} y1={-36} x2={0} y2={-66} transform={`rotate(${deg})`} />
            ))}
          </g>
        )}

        {badgePop > 0.01 && (
          <g transform={`translate(815 620) scale(${badgePop}) rotate(4) translate(-815 -620)`} strokeLinejoin="round">
            <rect x={630} y={565} width={370} height={106} rx={53} fill={color.accent} stroke={color.ink} strokeWidth={6} />
            <text x={815} y={634} textAnchor="middle" direction="rtl" fontFamily={font.display.ar} fontWeight={600} fontSize={52} fill="#fff">
              +١٤ طلب اليوم ⚡
            </text>
          </g>
        )}
      </g>

      {bubbles.map((b) => (
        <Bubble key={b.from} b={b} f={f} fps={fps} />
      ))}
    </Frame>
  );
};

// ---- Story Director ---------------------------------------------------------

const Story = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inBrokenPov = f >= 265 && f < 535;
  const inStudioPov = f >= 885 && f < 1088;
  const inRasfPov = f >= 1108 && f < 1295;

  return (
    <AbsoluteFill>
      {!inBrokenPov && !inStudioPov && !inRasfPov && <LivingRoomScene />}
      <PovBrokenPhone f={f} from={265} to={535} glitchAt={342} tap1={392} tap2={430} errorAt={462} fps={fps} />
      <PovRasfStudio f={f} from={885} to={1088} fps={fps} />
      <PovRasfPhone f={f} from={1108} to={1295} tapAt={1178} order1={1212} order2={1244} fps={fps} />
      <RasfWipe f={f} from={1072} to={1116} />
      <Caption items={captions} f={f} />
    </AbsoluteFill>
  );
};

// ---- Crisp 2.9s Rasf EndCard -----------------------------------------------

const EndCard = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = tween(f, 8, 48);
  const dotIn = spring({ frame: f - 48, fps, config: { damping: 9, stiffness: 160 } });
  const rise = (from: number) => {
    const v = tween(f, from, from + 16);
    return { opacity: v, transform: `translateY(${(1 - v) * 28}px)` };
  };
  return (
    <AbsoluteFill style={{ background: color.ink, alignItems: 'center' }}>
      <div style={{ position: 'absolute', top: 470 }}>
        <Logo locale="ar" width={900} reveal={reveal} dot={f < 48 ? 0 : 1} dotLift={(1 - dotIn) * 240} light />
      </div>
      <div dir="rtl" style={{ position: 'absolute', top: 1110, width: '100%', display: 'grid', justifyItems: 'center', gap: 8 }}>
        <p style={{ margin: 0, fontFamily: font.display.ar, fontWeight: 600, fontSize: 94, color: '#fff', ...rise(58) }}>موقع متقن لمشروعك</p>
        <p style={{ margin: 0, fontFamily: font.display.ar, fontSize: 64, color: color.inkMuted, ...rise(70) }}>نبنيه لك، حجراً حجراً.</p>
      </div>
      <div style={{ position: 'absolute', top: 1520, width: '100%', display: 'grid', justifyItems: 'center', gap: 14, ...rise(84) }}>
        <p style={{ margin: 0, fontFamily: font.mono, fontSize: 40, color: '#fff' }}>{contact.instagram}</p>
        <p style={{ margin: 0, fontFamily: font.mono, fontSize: 32, color: color.inkMuted }}>{contact.site}</p>
      </div>
      <SiteSfx at={56} name="ding-2" volume={0.6} length={0.55} />
    </AbsoluteFill>
  );
};

export const AbuSamiSiteReel = () => (
  <AbsoluteFill style={{ background: color.ink }}>
    <Sequence durationInFrames={END}>
      <Story />
    </Sequence>
    <Sequence from={END}>
      <EndCard />
    </Sequence>
    {/* Bespoke 27s rhythmic beat */}
    <Html5Audio src={staticFile('sfx/site/beat.wav')} volume={0.58} />
    {sounds.map((s) => (
      <SiteSfx key={`${s.at}-${s.name}`} {...s} />
    ))}
  </AbsoluteFill>
);
