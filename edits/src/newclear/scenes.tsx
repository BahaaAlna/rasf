/*
  The NewClear79 reel, scene by scene. Each one is a hard cut from the
  last, in the way of a motion-design reel, and carries its own sound:
  effects only, no music.

  1. Assemble: the core appears, the arms grow out of it, it locks; the name types out.
  2. Grid: the ground turns white and the construction lines draw across.
  3. Evolution: the mark's four stages, from energy core to the final star.
  4. Lockup: the full logo slams in on black; NEW CLEAR wipes in after.
  5. Palette: the five colours slide in as bands; the lime one floods.
  6. Arabic: the Arabic wordmark writes in on lime.
  7. Variations: the logo cuts through its versions, one a beat.
  8. Credit: the star spins in; the name, the kind of work, then Rasf.
*/

import { AbsoluteFill, Easing, Html5Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { color, font, type Locale } from '../brand';
import { Logo } from '../Logo';
import { sec } from '../timeline';
import { credit, lines, nc, palette, tiles } from './brand';
import { Star } from './Star';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const out = Easing.out(Easing.cubic);
const W = 1080;
const H = 1920;

/** One effect from public/sfx, from frame `at`. */
const Sfx = ({ at, name, volume = 1, length = 1 }: { at: number; name: string; volume?: number; length?: number }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={sec(length)}>
    <Html5Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
  </Sequence>
);

/** The first frame a spring started at `from` reaches its rest, for a sound on the landing. */
function landing(fps: number, config: Parameters<typeof spring>[0]['config'], from = 0) {
  for (let f = 0; f < fps * 3; f++) if (spring({ frame: f, fps, config }) >= 0.995) return from + f;
  return from + fps;
}

/** A short, fading shake from frame `at`. */
function shake(frame: number, at: number, length: number, amount: number) {
  const t = frame - at;
  if (t < 0 || t > length) return '';
  const k = amount * (1 - t / length);
  return `translate(${Math.sin(t * 2.3) * k}px, ${Math.cos(t * 3.7) * k}px)`;
}

const Frame = ({ children }: { children: React.ReactNode }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
    {children}
  </svg>
);

const mono = (size: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
  fontFamily: font.mono,
  fontSize: size,
  letterSpacing: '0.04em',
  margin: 0,
  ...extra,
});

// The star's place in scenes 1 and 2, so the cut between them holds still.
const STAR = { x: W / 2, y: 880, size: 640 };

// ---- 1. Assemble ------------------------------------------------------------

// The way the mark itself was made (see scene 3): a core, then the arms
// pushed out of it one by one, clockwise from the top, as it turns into place.
const CORE_AT = sec(0.1);
const coreSpring = { damping: 11, stiffness: 200, mass: 0.6 };
const ARM_GAP = 4;
const ARM_GROW = 11;
const armAt = (i: number) => sec(0.4) + i * ARM_GAP;
const LOCK = armAt(7) + ARM_GROW;
const NAME = 'NewClear79';

export const Assemble = ({ length }: { length: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const build = {
    core: spring({ frame: frame - CORE_AT, fps, config: coreSpring }),
    arm: (i: number) => interpolate(frame, [armAt(i), armAt(i) + ARM_GROW], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) }),
  };
  const turn = interpolate(frame, [CORE_AT, LOCK + 4], [-45, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const scale =
    interpolate(frame, [LOCK, LOCK + 4, LOCK + 20], [1, 1.07, 1], clamp) + interpolate(frame, [LOCK, length], [0, 0.05], clamp);
  // A ring of energy goes out from the core as the last arm locks.
  const ring = interpolate(frame, [LOCK, LOCK + 34], [0, 1], { ...clamp, easing: out });

  const typeFrom = LOCK + sec(0.25);
  const shown = Math.max(0, Math.min(NAME.length, Math.floor((frame - typeFrom) / 3) + 1));

  return (
    <AbsoluteFill style={{ background: nc.black }}>
      <AbsoluteFill style={{ transform: `${shake(frame, LOCK, 14, 14)} scale(${scale}) rotate(${turn}deg)`, transformOrigin: `${STAR.x}px ${STAR.y}px` }}>
        <Frame>
          {frame >= LOCK && ring < 1 && (
            <circle cx={STAR.x} cy={STAR.y} r={180 + ring * 820} fill="none" stroke={nc.lime} strokeWidth={10 * (1 - ring)} opacity={0.55 * (1 - ring)} />
          )}
          {/* The exact outline once it has locked. */}
          <Star {...STAR} color={nc.lime} build={frame < LOCK ? build : undefined} />
        </Frame>
      </AbsoluteFill>
      <p style={mono(58, { position: 'absolute', top: 1400, width: '100%', textAlign: 'center', color: nc.white })}>
        {NAME.slice(0, frame >= typeFrom ? shown : 0)}
        <span style={{ color: nc.lime, opacity: frame >= typeFrom - 10 && Math.floor(frame / 15) % 2 === 0 ? 1 : 0 }}>_</span>
      </p>

      <Sfx at={CORE_AT} name="pop" volume={0.7} length={0.5} />
      <Sfx at={CORE_AT + 4} name="whoosh-long" volume={0.3} length={1.2} />
      {Array.from({ length: 8 }, (_, i) => (
        <Sfx key={i} at={armAt(i)} name={`tick-${i % 4}`} volume={0.65} length={0.1} />
      ))}
      <Sfx at={LOCK - 1} name="snap" volume={0.95} />
      {Array.from({ length: NAME.length }, (_, k) => (
        <Sfx key={k} at={typeFrom + k * 3} name={`key-${k % 6}`} volume={0.45} length={0.1} />
      ))}
    </AbsoluteFill>
  );
};

// ---- 2. Grid ----------------------------------------------------------------

/** A construction line, stretched past the frame's edges both ways. */
function stretch([x1, y1, x2, y2]: [number, number, number, number], flip: boolean) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const half = 1400;
  const a = [mx - ux * half, my - uy * half];
  const b = [mx + ux * half, my + uy * half];
  return flip ? { a: b, b: a, len: half * 2 } : { a, b, len: half * 2 };
}

export const Grid = ({ length }: { length: number }) => {
  const frame = useCurrentFrame();
  const startOf = (i: number) => sec(0.08) + i * 4;
  const scale = interpolate(frame, [0, length], [1.05, 0.94], { ...clamp, easing: Easing.inOut(Easing.sin) });

  return (
    <AbsoluteFill style={{ background: nc.white }}>
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: `${STAR.x}px ${STAR.y}px` }}>
        <Frame>
          <Star {...STAR} color={nc.grey}>
            {lines.map((line, i) => {
              const { a, b, len } = stretch(line, i % 2 === 1);
              const p = interpolate(frame, [startOf(i), startOf(i) + 26], [0, 1], { ...clamp, easing: out });
              return (
                <line
                  key={i}
                  x1={a[0]}
                  y1={a[1]}
                  x2={b[0]}
                  y2={b[1]}
                  stroke={nc.black}
                  strokeOpacity={0.7}
                  strokeWidth={1.6}
                  vectorEffect="non-scaling-stroke"
                  strokeDasharray={len}
                  strokeDashoffset={len * (1 - p)}
                />
              );
            })}
          </Star>
        </Frame>
      </AbsoluteFill>
      {lines.map((_, i) => (
        <Sfx key={i} at={startOf(i)} name={`tick-${i % 4}`} volume={0.5} length={0.1} />
      ))}
    </AbsoluteFill>
  );
};

// ---- 3. Evolution -----------------------------------------------------------

const STAGES = [
  { src: 'newclear79/evo-1.svg', width: 214 },
  { src: 'newclear79/evo-2.svg', width: 182 },
  { src: 'newclear79/evo-3.svg', width: 182 },
  { src: 'newclear79/evo-4.svg', width: 219 },
];
const pop = { damping: 13, stiffness: 180, mass: 0.7 };

export const Evolution = ({ length }: { length: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = Math.floor((length - sec(0.2)) / STAGES.length);
  const startOf = (i: number) => i * step;
  const now = Math.min(STAGES.length - 1, Math.floor(frame / step));
  const p = spring({ frame: frame - startOf(now), fps, config: pop });
  const stage = STAGES[now];

  return (
    <AbsoluteFill style={{ background: nc.white }}>
      <AbsoluteFill style={{ alignItems: 'center', top: 880 - 400, height: 800, justifyContent: 'center' }}>
        <Img
          src={staticFile(stage.src)}
          style={{
            width: stage.width * 2.9,
            transform: `scale(${interpolate(p, [0, 1], [0.55, 1])}) rotate(${interpolate(p, [0, 1], [now === 0 ? -90 : -25, 0])}deg)`,
          }}
        />
      </AbsoluteFill>
      <div style={{ position: 'absolute', top: 1420, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 18 }}>
        <span style={mono(120, { color: nc.black })}>0{now + 1}</span>
        <span style={mono(44, { color: nc.grey })}>/ 0{STAGES.length}</span>
      </div>
      <div style={{ position: 'absolute', top: 1600, left: 240, width: 600, height: 4, background: '#0b0b0d1a' }}>
        <div style={{ width: `${interpolate(frame, [0, startOf(STAGES.length - 1) + 12], [12, 100], clamp)}%`, height: '100%', background: nc.orange }} />
      </div>

      {STAGES.map((_, i) => (
        <Sfx key={i} at={startOf(i)} name={i === STAGES.length - 1 ? 'pop' : 'click'} volume={i === STAGES.length - 1 ? 0.75 : 0.8} length={0.5} />
      ))}
      <Sfx at={0} name="swipe" volume={0.5} length={0.5} />
    </AbsoluteFill>
  );
};

// ---- 4. Lockup --------------------------------------------------------------

// Where NEW CLEAR sits in lockup.svg, in percent: page (985, 600) in its
// 512 × 444 box from (704, 318). Nothing of the star falls inside.
const WORDS = { left: 54.5, top: 63 };
const slam = { damping: 18, stiffness: 220, mass: 1 };

export const Lockup = ({ length }: { length: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: slam });
  const land = landing(fps, slam);
  const wipeAt = sec(0.55);
  const wipe = interpolate(frame, [wipeAt, wipeAt + 18], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const drift = interpolate(frame, [0, length], [1, 1.04]);
  const width = 800;
  const img = (clip: string) => (
    <Img src={staticFile('newclear79/lockup.svg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', clipPath: clip }} />
  );

  return (
    <AbsoluteFill style={{ background: nc.black, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'relative', width, height: (width * 444) / 512, marginTop: -80, transform: `${shake(frame, land - 4, 12, 12)} scale(${drift})` }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `scale(${interpolate(p, [0, 1], [1.45, 1])})`,
            filter: `blur(${interpolate(p, [0, 0.8], [22, 0], clamp)}px)`,
            opacity: interpolate(frame, [0, 4], [0, 1], clamp),
          }}
        >
          {img(`polygon(0 0, 100% 0, 100% ${WORDS.top}%, ${WORDS.left}% ${WORDS.top}%, ${WORDS.left}% 100%, 0 100%)`)}
        </div>
        {img(`inset(${WORDS.top}% ${(1 - wipe) * (100 - WORDS.left)}% 0 ${WORDS.left}%)`)}
      </div>

      <Sfx at={0} name="drop" volume={0.9} />
      <Sfx at={land - 4} name="impact" volume={0.35} length={1.5} />
      <Sfx at={wipeAt - 2} name="zip" volume={0.6} length={0.4} />
    </AbsoluteFill>
  );
};

// ---- 5. Palette -------------------------------------------------------------

const BAND = H / palette.length;
const LIME = palette.indexOf(nc.lime);
const onBand = (c: string) => (c === nc.white || c === nc.lime || c === nc.orange ? nc.black : nc.white);

export const Palette = ({ length }: { length: number }) => {
  const frame = useCurrentFrame();
  const startOf = (i: number) => sec(0.05) + i * 7;
  const floodAt = length - sec(0.6);
  const flood = interpolate(frame, [floodAt, floodAt + 22], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });

  return (
    <AbsoluteFill style={{ background: nc.black, overflow: 'hidden' }}>
      {palette.map((c, i) => {
        const p = interpolate(frame, [startOf(i), startOf(i) + 16], [0, 1], { ...clamp, easing: out });
        const from = i % 2 ? W : -W;
        const lime = i === LIME;
        const top = lime ? interpolate(flood, [0, 1], [i * BAND, 0]) : i * BAND;
        const height = lime ? interpolate(flood, [0, 1], [BAND, H]) : BAND;
        return (
          <div
            key={c}
            style={{
              position: 'absolute',
              left: 0,
              top,
              width: W,
              height: height + 1,
              background: c,
              transform: `translateX(${(1 - p) * from}px)`,
              zIndex: lime ? 2 : 1,
              display: 'flex',
              alignItems: 'center',
              gap: 36,
              padding: '0 96px',
              boxSizing: 'border-box',
            }}
          >
            <svg width={72} height={72} viewBox="0 0 72 72" style={{ opacity: lime ? 1 - flood : 1 }}>
              <Star x={36} y={36} size={72} color={onBand(c)} />
            </svg>
            <span style={mono(54, { color: onBand(c), opacity: lime ? 1 - flood : 1 })}>{c}</span>
          </div>
        );
      })}

      {palette.map((_, i) => (
        <Sfx key={i} at={startOf(i)} name="zip" volume={0.4} length={0.4} />
      ))}
      <Sfx at={floodAt - 4} name="whoosh" volume={0.55} length={0.8} />
    </AbsoluteFill>
  );
};

// ---- 6. Arabic --------------------------------------------------------------

const EDGE = 14;

export const Arabic = ({ length }: { length: number }) => {
  const frame = useCurrentFrame();
  const reveal = interpolate(frame, [sec(0.05), sec(0.6)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const at = -EDGE + reveal * (100 + EDGE);
  const mask = `linear-gradient(to left, #000 ${at}%, transparent ${at + EDGE}%)`;
  const popAt = sec(0.62);
  const scale = interpolate(frame, [popAt, popAt + 5, popAt + 20], [1, 1.05, 1], clamp) + interpolate(frame, [0, length], [0, 0.04]);

  return (
    <AbsoluteFill style={{ background: nc.lime, alignItems: 'center', justifyContent: 'center' }}>
      <Img
        src={staticFile('newclear79/ar-color.svg')}
        style={{ width: 860, marginTop: -80, maskImage: mask, WebkitMaskImage: mask, transform: `scale(${scale})` }}
      />
      <Sfx at={0} name="whoosh" volume={0.45} length={0.8} />
      <Sfx at={popAt - 1} name="pop" volume={0.8} length={0.5} />
    </AbsoluteFill>
  );
};

// ---- 7. Variations ----------------------------------------------------------

export const Variations = ({ length }: { length: number }) => {
  const frame = useCurrentFrame();
  const beat = Math.floor((length - sec(0.25)) / tiles.length);
  const now = Math.min(tiles.length - 1, Math.floor(frame / beat));
  const t = frame - now * beat;
  const tile = tiles[now];
  const last = now === tiles.length - 1;
  const scale = interpolate(t, [0, 6], [1.07, 1], { ...clamp, easing: out }) + (last ? interpolate(t, [0, length - now * beat], [0, 0.04], clamp) : 0);

  return (
    <AbsoluteFill style={{ background: tile.ground, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <Img src={staticFile(tile.src)} style={{ width: 1500, flexShrink: 0, marginTop: -80, transform: `scale(${scale})` }} />
      {tiles.map((_, i) => (
        <Sfx key={i} at={i * beat} name={`blip-${i}`} volume={0.5} length={0.2} />
      ))}
    </AbsoluteFill>
  );
};

// ---- 8. Credit --------------------------------------------------------------

const spin = { damping: 14, stiffness: 110, mass: 0.9 };

export const Credit = ({ locale }: { locale: Locale }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = credit[locale];
  const p = spring({ frame, fps, config: spin });
  const land = landing(fps, spin);
  const rise = (from: number) => {
    const v = interpolate(frame, [from, from + 18], [0, 1], { ...clamp, easing: out });
    return { opacity: v, transform: `translateY(${(1 - v) * 30}px)`, filter: `blur(${(1 - v) * 6}px)` };
  };
  const ar = locale === 'ar';

  return (
    <AbsoluteFill style={{ background: nc.black }}>
      <Frame>
        <g transform={`rotate(${(1 - p) * 180} ${W / 2} 660) translate(${W / 2} 660) scale(${p}) translate(${-W / 2} -660)`}>
          <Star x={W / 2} y={660} size={230} color={nc.lime} />
        </g>
      </Frame>
      <div dir={ar ? 'rtl' : 'ltr'} style={{ position: 'absolute', top: 860, width: '100%', display: 'grid', justifyItems: 'center', gap: 12 }}>
        <p style={{ ...mono(66, { color: nc.white }), ...rise(sec(0.35)) }}>NewClear79</p>
        <p
          style={{
            margin: 0,
            fontFamily: ar ? font.display.ar : font.mono,
            fontSize: ar ? 70 : 36,
            letterSpacing: ar ? 0 : '0.14em',
            textTransform: 'uppercase',
            color: nc.grey,
            ...rise(sec(0.5)),
          }}
        >
          {words.kind}
        </p>
      </div>
      <div dir={ar ? 'rtl' : 'ltr'} style={{ position: 'absolute', top: 1240, width: '100%', display: 'grid', justifyItems: 'center', ...rise(sec(0.9)) }}>
        <p style={{ margin: 0, fontFamily: ar ? font.display.ar : font.mono, fontSize: ar ? 62 : 30, letterSpacing: ar ? 0 : '0.14em', textTransform: 'uppercase', color: color.inkMuted }}>
          {words.by}
        </p>
        {/* The logo's image is mostly margin; pull it up under the line above. */}
        <div style={{ marginTop: -150, marginBottom: -200 }}>
          <Logo locale={locale} width={820} light />
        </div>
        <p style={mono(34, { color: nc.white, opacity: 0.8 })}>rasf.studio</p>
      </div>

      <Sfx at={0} name="whoosh" volume={0.4} length={0.8} />
      <Sfx at={land - 1} name="pop" volume={0.8} length={0.5} />
      <Sfx at={sec(0.85)} name="shimmer" volume={0.35} length={2.2} />
    </AbsoluteFill>
  );
};
