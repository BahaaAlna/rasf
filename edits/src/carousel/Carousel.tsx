/*
  Instagram carousels, in Arabic: a deck of slides (decks.ts), each slide
  a still, at 1080 × 1920 (9:16) for Reels and Stories or 1080 × 1350
  (4:5) for a post; the composition's height picks the layout (road.ts).

  A slide is one of a few kinds: a cover, words, a list, a client's site
  in a browser or on a phone, and the closing call to get in touch.
  Labels are numbered by the slide's place in its deck.

  Under every slide runs one road of stones (road.ts), drawn once across
  the whole deck and shifted per slide, so it carries on from slide to
  slide as you swipe: loose and tossed on the first, laid by the middle,
  ending on the blue dot on the last.
*/

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { AbsoluteFill, continueRender, delayRender, Img, staticFile, useVideoConfig } from 'remotion';
import { color, contact, font, fontsIn } from '../brand';
import { Logo } from '../Logo';
import { IPhone } from '../devices/IPhone';
import { decks, type Slide } from './decks';
import { layout, layRoad, SLIDE } from './road';

const PAD = 96;
const DIGITS = '٠١٢٣٤٥٦٧٨٩';
const arabic = (n: number) => String(n).padStart(2, '0').replace(/\d/g, (d) => DIGITS[Number(d)]);

/** A big line whose closing full stop takes the accent, as on the site. */
const Heading = ({ children, size = 150 }: { children: string; size?: number }) => {
  const stop = children.endsWith('.');
  return (
    <h1
      style={{ margin: 0, fontFamily: font.display.ar, fontWeight: 600, fontSize: size, lineHeight: 1.12, color: color.ink, whiteSpace: 'pre-line' }}
    >
      {stop ? children.slice(0, -1) : children}
      {stop && <span style={{ color: color.accent }}>.</span>}
    </h1>
  );
};

const Body = ({ children, size = 62 }: { children: ReactNode; size?: number }) => (
  <p
    style={{ margin: 0, maxWidth: 880, fontFamily: font.display.ar, fontSize: size, lineHeight: 1.45, color: color.inkMuted, whiteSpace: 'pre-line' }}
  >
    {children}
  </p>
);

/** The small line over a slide's words: its place in the deck in the accent, then what it is. */
const Label = ({ n, children }: { n: number; children: string }) => (
  <p style={{ margin: 0, fontFamily: font.display.ar, fontSize: 48, color: color.inkMuted }}>
    {n > 0 && <span style={{ color: color.accent, marginInlineEnd: 18 }}>{arabic(n)}</span>}
    {children}
  </p>
);

/** A slide's words, held in the middle of the room left above the road. */
const Main = ({ children }: { children: ReactNode }) => <div style={{ marginBlock: 'auto' }}>{children}</div>;

/** A row of a list: hairline over it, then the title over its note, or beside it when compact. */
const Row = ({ n, title, note, compact }: { n: number; title: string; note: string; compact?: boolean }) => (
  <div style={{ display: 'flex', gap: 32, alignItems: 'baseline', paddingBlock: compact ? 12 : 20, borderTop: `2px solid ${color.rule}` }}>
    <span style={{ fontFamily: font.display.ar, fontSize: 44, color: color.accent, minWidth: 56 }}>{arabic(n)}</span>
    <div style={{ display: 'flex', flexDirection: compact ? 'row' : 'column', alignItems: compact ? 'baseline' : 'start', gap: compact ? 28 : 0 }}>
      <div style={{ fontFamily: font.display.ar, fontWeight: 600, fontSize: compact ? 60 : 76, lineHeight: 1.2, color: color.ink, minWidth: compact ? 230 : 0 }}>
        {title}
      </div>
      <div style={{ fontFamily: font.display.ar, fontSize: compact ? 44 : 48, lineHeight: 1.35, color: color.inkMuted }}>{note}</div>
    </div>
  </div>
);

const Chips = ({ items }: { items: string[] }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, marginTop: 56 }}>
    {items.map((chip) => (
      <span
        key={chip}
        style={{ fontFamily: font.display.ar, fontSize: 46, color: color.ink, border: `2px solid ${color.rule}`, borderRadius: 999, padding: '10px 36px' }}
      >
        {chip}
      </span>
    ))}
  </div>
);

/** A client's site as a desktop browser shows it: a quiet window, its address in the bar. */
const Browser = ({ image, site, width }: { image: string; site: string; width: number }) => (
  <div
    dir="ltr"
    style={{
      width,
      borderRadius: 22,
      overflow: 'hidden',
      background: color.paperSunk,
      border: `2px solid ${color.rule}`,
      boxShadow: '0 40px 70px -36px #18181c66',
    }}
  >
    <div style={{ height: 52, display: 'flex', alignItems: 'center', gap: 12, padding: '0 22px' }}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{ width: 14, height: 14, borderRadius: '50%', background: '#dcd8cf' }} />
      ))}
      <span
        style={{
          flex: 1,
          marginInline: 40,
          textAlign: 'center',
          fontFamily: font.display.en,
          fontSize: 24,
          color: color.inkMuted,
          background: color.paper,
          borderRadius: 999,
          padding: '6px 0',
        }}
      >
        {site}
      </span>
    </div>
    <Img src={staticFile(image)} style={{ display: 'block', width, height: (width * 3) / 4, objectFit: 'cover' }} />
  </div>
);

const Contacts = () => (
  <div dir="ltr" style={{ marginTop: 56, display: 'grid', gap: 10, textAlign: 'right' }}>
    {[contact.site, contact.email, contact.instagram].map((line, i) => (
      <span key={line} style={{ fontFamily: font.display.en, fontSize: i === 0 ? 64 : 48, letterSpacing: '-0.02em', color: i === 0 ? color.accent : color.ink }}>
        {line}
      </span>
    ))}
  </div>
);

const TopLogo = () => (
  <div style={{ marginTop: -70, marginRight: -40 }}>
    <Logo locale="ar" width={420} />
  </div>
);

/** One slide's words and pictures, by its kind; `n` is its place in the deck, from 0. */
function draw(slide: Slide, n: number): ReactNode {
  switch (slide.kind) {
    case 'cover':
      return (
        <>
          <TopLogo />
          <Main>
            <Heading size={slide.size ?? 176}>{slide.heading}</Heading>
            {slide.body && (
              <>
                <div style={{ height: 28 }} />
                <Body size={66}>{slide.body}</Body>
              </>
            )}
          </Main>
        </>
      );
    case 'text':
      return (
        <>
          <Label n={n}>{slide.label}</Label>
          <Main>
            <Heading size={slide.size}>{slide.heading}</Heading>
            {slide.body && (
              <>
                <div style={{ height: 44 }} />
                <Body size={slide.bodySize}>
                  {slide.body}
                  {slide.strong && <span style={{ color: color.ink }}>{slide.strong}</span>}
                </Body>
              </>
            )}
            {slide.chips && <Chips items={slide.chips} />}
          </Main>
        </>
      );
    case 'list':
      return (
        <>
          <Label n={n}>{slide.label}</Label>
          <Main>
            <Heading size={slide.size ?? 130}>{slide.heading}</Heading>
            <div style={{ height: 36 }} />
            {slide.rows.map((row, i) => (
              <Row key={row.title} n={i + 1} title={row.title} note={row.note} compact={slide.compact} />
            ))}
          </Main>
        </>
      );
    case 'work':
      return (
        <>
          <Label n={0}>من أعمالنا</Label>
          <Main>
            <Heading size={slide.size ?? 170}>{slide.name}</Heading>
            <div style={{ height: 8 }} />
            <Body size={60}>{slide.about}</Body>
            {slide.partner && (
              // Who the work came to us through, said as plainly as the name.
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'baseline',
                  gap: 16,
                  marginTop: 28,
                  padding: '10px 34px',
                  border: `2px solid ${color.accent}`,
                  borderRadius: 999,
                }}
              >
                <span style={{ fontFamily: font.display.ar, fontSize: 48, color: color.inkMuted }}>نُفّذ من خلال</span>
                <span dir="ltr" style={{ fontFamily: font.display.en, fontWeight: 600, fontSize: 40, color: color.ink }}>
                  {slide.partner}
                </span>
              </div>
            )}
            <div style={{ height: 56 }} />
            <Browser image={slide.image} site={slide.site} width={888} />
          </Main>
        </>
      );
    case 'phone':
      return (
        <>
          <Label n={n}>{slide.label}</Label>
          <Main>
            {slide.heading && (
              <>
                <Heading size={110}>{slide.heading}</Heading>
                <div style={{ height: 40 }} />
              </>
            )}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <IPhone k={0.98} site={slide.site}>
                <Img src={staticFile(slide.image)} style={{ display: 'block', width: '100%' }} />
              </IPhone>
            </div>
          </Main>
        </>
      );
    case 'cta':
      return (
        <>
          <TopLogo />
          <Main>
            <Heading size={slide.size ?? 150}>{slide.heading}</Heading>
            <div style={{ height: 36 }} />
            <Body>{slide.body}</Body>
            <Contacts />
          </Main>
        </>
      );
  }
}

/** One road per deck length and height, laid once. */
const roads = new Map<string, ReturnType<typeof layRoad>>();
const roadFor = (slides: number, top: number) => {
  const key = `${slides}:${top}`;
  if (!roads.has(key)) roads.set(key, layRoad(slides, top));
  return roads.get(key)!;
};

/** The road under every slide, the same strip shifted to where this slide sits. */
const Road = ({ index, slides, top }: { index: number; slides: number; top: number }) => {
  const road = roadFor(slides, top);
  return (
    <div style={{ position: 'absolute', top: 0, left: -index * SLIDE.width, width: slides * SLIDE.width, height: '100%' }}>
      {road.stones.map((s, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: s.x,
            top: s.y,
            width: s.width,
            height: s.height,
            background: s.colour,
            opacity: s.opacity,
            transform: `rotate(${s.turn}deg)`,
          }}
        />
      ))}
      <div
        style={{
          position: 'absolute',
          left: road.dot.x,
          top: road.dot.y,
          width: road.dot.size,
          height: road.dot.size,
          borderRadius: '50%',
          background: color.accent,
        }}
      />
    </div>
  );
};

/** One slide of a deck, from 1. */
export const CarouselSlide = ({ deck, slide }: { deck: string; slide: number }) => {
  const slides = decks[deck].slides ?? [];
  const index = Math.min(slides.length, Math.max(1, slide)) - 1;
  const { height } = useVideoConfig();
  const at = layout(height);
  const current = slides[index];
  // Words stay clear of the highest stone tossed on this slide; pictures may sit over them.
  const from = index * SLIDE.width;
  const highest = Math.min(
    at.road,
    ...roadFor(slides.length, at.road)
      .stones.filter((s) => s.x + s.width > from && s.x < from + SLIDE.width)
      .map((s) => s.y - (Math.abs(Math.sin((s.turn * Math.PI) / 180)) * s.width) / 2),
  );
  const clear = (current.kind === 'work' ? 0 : at.road - highest) + 52;
  // A slide written for the reel's taller room shrinks, as a whole, until it fits a post's.
  const room = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(1);
  const [measuring] = useState(() => delayRender('Fitting the slide'));
  useLayoutEffect(() => {
    // Measured once the frame is on screen at its size and the fonts are in.
    const el = room.current!;
    const watch = new ResizeObserver(() => {
      if (!el.clientHeight) return;
      watch.disconnect();
      fontsIn.then(() => {
        setFit(Math.min(1, el.clientHeight / el.scrollHeight));
        continueRender(measuring);
      });
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, [measuring]);
  return (
    <AbsoluteFill style={{ background: color.paper, overflow: 'hidden' }}>
      <Road index={index} slides={slides.length} top={at.road} />
      <div
        ref={room}
        dir="rtl"
        style={{
          position: 'absolute',
          top: at.top,
          left: PAD,
          right: PAD,
          bottom: height - at.road + clear,
        }}
      >
        <div style={{ zoom: fit, height: (at.road - clear - at.top) / fit, display: 'flex', flexDirection: 'column' }}>{draw(current, index)}</div>
      </div>
      {/* Where we are in the deck, and on the first a nudge to swipe. */}
      <div
        dir="rtl"
        style={{
          position: 'absolute',
          left: PAD,
          right: PAD,
          top: at.foot,
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: font.display.ar,
          fontSize: 42,
          color: color.inkMuted,
        }}
      >
        <span>رصف · استوديو برمجيات وتصميم</span>
        <span>
          {index === 0 ? <span style={{ color: color.ink }}>اسحب ←</span> : `${arabic(index + 1)} / ${arabic(slides.length)}`}
        </span>
      </div>
    </AbsoluteFill>
  );
};
