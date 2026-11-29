/*
  Episode 2 dynamic POV overlays & kinetic transitions:
  - PriceSpark: bouncy "50$" coin badge when Abu Sami boasts on the couch.
  - PovBrokenPhone: full-screen POV close-up of the $50 website disaster —
    hangs at 12%, glitches into broken Arabic + missing image, crooked button
    physically dodges the tapping finger twice, then crashes with Error 404 + shake!
  - RasfWipe: bold kinetic Rasf blue stone-block transition ("حجراً حجراً").
  - PovRasfPhone: crisp full-screen POV of the Rasf-built site — loads in 0.4s,
    one-tap instant confirmation, plus live incoming order notifications popping!
*/

import { OffthreadVideo, Sequence, spring, staticFile } from 'remotion';
import { color, font } from '../brand';
import { tween } from './parts';

const INK = color.ink;
const RED = '#d93829';
const YELLOW = '#f4c542';
const GREEN = '#1f8a4c';

const arabic = (size: number, weight = 600) => ({ fontFamily: font.display.ar, fontWeight: weight, fontSize: size });

// ---- Full-Screen POV Broken $50 Website -------------------------------------

export const PovBrokenPhone = ({
  f,
  from,
  to,
  glitchAt,
  tap1,
  tap2,
  errorAt,
  fps,
}: {
  f: number;
  from: number;
  to: number;
  glitchAt: number;
  tap1: number;
  tap2: number;
  errorAt: number;
  fps: number;
}) => {
  if (f < from || f >= to) return null;
  const inV = spring({ frame: f - from, fps, config: { damping: 14, stiffness: 150 } });
  const loaded = f >= glitchAt;
  const glitching = f >= glitchAt && f < glitchAt + 14;
  const spinDeg = ((f - from) * 11) % 360;
  const pct = Math.floor((f - from) / 18) % 2 === 0 ? 12 : 13;

  // Dodging button physics: jumps right on tap1, jumps far left on tap2!
  const dodge1 = f >= tap1 ? spring({ frame: f - tap1, fps, config: { damping: 10, stiffness: 220 } }) : 0;
  const dodge2 = f >= tap2 ? spring({ frame: f - tap2, fps, config: { damping: 10, stiffness: 220 } }) : 0;
  const btnX = dodge1 * 135 - dodge2 * 255;
  const btnRot = 2.5 + dodge1 * -7 + dodge2 * 11;

  // Screen shake on glitch and Error 404 slam
  const shakeAmt =
    glitching
      ? 14
      : f >= errorAt && f < errorAt + 16
        ? (1 - (f - errorAt) / 16) * 20
        : 0;
  const sx = shakeAmt ? Math.sin(f * 3.7) * shakeAmt : 0;
  const sy = shakeAmt ? Math.cos(f * 4.3) * shakeAmt * 0.7 : 0;

  const errPop = f >= errorAt ? spring({ frame: f - errorAt, fps, config: { damping: 10, stiffness: 210 } }) : 0;

  const tapRipple = (t: number, x: number, y: number) => {
    if (f < t || f >= t + 18) return null;
    const p = (f - t) / 18;
    return (
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: 72,
          height: 72,
          marginLeft: -36,
          marginTop: -36,
          borderRadius: 999,
          border: `6px solid ${INK}`,
          background: 'rgba(255,255,255,0.7)',
          transform: `scale(${0.5 + p * 1.4})`,
          opacity: 1 - p,
          pointerEvents: 'none',
        }}
      />
    );
  };

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'radial-gradient(circle at 50% 45%, #3b2d22 0%, #1d1612 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Subtle warm tabletop light streaks */}
      <div
        style={{
          position: 'relative',
          width: 680,
          height: 1220,
          marginTop: 120,
          borderRadius: 84,
          background: INK,
          padding: 20,
          boxSizing: 'border-box',
          transform: `translate(${sx}px, ${(1 - inV) * 700 + sy}px) rotate(${(1 - inV) * -8 - 1.5}deg) scale(${0.92 + inV * 0.08})`,
          boxShadow: '0 38px 80px rgba(0,0,0,0.55)',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            borderRadius: 66,
            background: '#f2f2f2',
            overflow: 'hidden',
          }}
        >
          <div style={{ position: 'absolute', top: 20, left: '50%', width: 155, height: 34, marginLeft: -77, borderRadius: 20, background: INK, zIndex: 20 }} />

          {/* Browser bar */}
          <div
            style={{
              marginTop: 72,
              padding: '12px 24px',
              background: '#dedede',
              borderBottom: '4px solid #bdbdbd',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <span style={{ background: RED, color: '#fff', borderRadius: 10, padding: '0 14px 6px', ...arabic(34), lineHeight: 1.15 }}>
              ⚠ غير آمن
            </span>
            <span style={{ fontFamily: font.mono, fontSize: 25, color: '#555' }}>abu-sami.free.site</span>
          </div>

          {!loaded ? (
            <div style={{ height: 960, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28, background: '#fff' }}>
              <svg width={170} height={170} viewBox="0 0 170 170">
                <circle cx={85} cy={85} r={62} fill="none" stroke="#e4e4e4" strokeWidth={18} />
                <path
                  d="M 85 23 A 62 62 0 0 1 147 85"
                  fill="none"
                  stroke={RED}
                  strokeWidth={18}
                  strokeLinecap="round"
                  transform={`rotate(${spinDeg} 85 85)`}
                />
              </svg>
              <p dir="rtl" style={{ margin: 0, ...arabic(72), color: INK }}>
                جاري التحميل…
              </p>
              <div style={{ width: 380, height: 24, borderRadius: 12, background: '#e5e5e5', overflow: 'hidden', border: '3px solid #ccc' }}>
                <div style={{ width: `${pct}%`, height: '100%', background: RED }} />
              </div>
              <p style={{ margin: 0, fontFamily: font.mono, fontSize: 40, fontWeight: 700, color: '#777' }}>{pct}%</p>
            </div>
          ) : (
            <div style={{ position: 'relative', height: 980, background: '#fff7d6', padding: '24px 26px', boxSizing: 'border-box' }}>
              {/* Ugly marquee banner */}
              <div style={{ background: '#ff0066', color: '#ffff00', padding: '8px 16px', fontFamily: font.mono, fontSize: 26, fontWeight: 700, marginBottom: 20, transform: 'rotate(-1.5deg)' }}>
                WELCOME TO MY SITE!!!
              </div>

              {/* Broken unshaped reversed Arabic */}
              <div style={{ background: '#fff', border: '5px dashed #999', padding: '18px 20px', marginBottom: 22 }}>
                <p dir="ltr" style={{ margin: 0, fontFamily: font.display.ar, fontWeight: 600, fontSize: 74, color: INK, letterSpacing: '0.08em', lineHeight: 1.1 }}>
                  {'ي\u200Cم\u200Cا\u200Cس و\u200Cب\u200Cأ ى\u200Cه\u200Cق\u200Cم'}
                </p>
                <p style={{ margin: '8px 0 0', fontFamily: font.mono, fontSize: 26, color: '#777' }}>
                  Lorem ipsum dolor sit amet...
                </p>
              </div>

              {/* Broken image */}
              <div
                style={{
                  width: '100%',
                  height: 290,
                  background: '#e9e9e9',
                  border: '5px solid #bbb',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 14,
                  marginBottom: 26,
                }}
              >
                <svg width={114} height={114} viewBox="0 0 84 84">
                  <rect x={8} y={14} width={68} height={56} rx={6} fill="#fff" stroke="#888" strokeWidth={4} />
                  <path d="M 16 58 L 34 38 L 48 52 L 58 42 L 68 58 Z" fill="#ccc" />
                  <line x1={22} y1={22} x2={62} y2={62} stroke={RED} strokeWidth={7} strokeLinecap="round" />
                  <line x1={62} y1={22} x2={22} y2={62} stroke={RED} strokeWidth={7} strokeLinecap="round" />
                </svg>
                <span style={{ fontFamily: font.mono, fontSize: 26, color: RED }}>img_menu_final_v3.jpg</span>
              </div>

              <p dir="ltr" style={{ margin: '0 0 36px', fontFamily: font.display.ar, fontSize: 48, color: '#444' }}>
                {'ة\u200Cو\u200Cه\u200Cق — ???   |   ي\u200Cا\u200Cش — NaN'}
              </p>

              {/* Dodging crooked CTA button! */}
              <div style={{ position: 'relative', height: 140, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <div
                  style={{
                    width: 340,
                    padding: '16px 24px 24px',
                    background: '#ff3b30',
                    border: `6px solid ${INK}`,
                    borderRadius: 16,
                    color: '#ffff00',
                    textAlign: 'center',
                    ...arabic(68),
                    transform: `translateX(${btnX}px) rotate(${btnRot}deg)`,
                    boxShadow: '8px 8px 0 #18181c',
                  }}
                >
                  اطلب الآن !!!
                </div>
                {tapRipple(tap1, 295, 70)}
                {tapRipple(tap2, 430, 70)}
              </div>

              {/* Chromatic glitch bars right when broken site loads */}
              {glitching && (
                <>
                  <div style={{ position: 'absolute', left: 0, right: 0, top: 210 + (f % 4) * 90, height: 34, background: 'rgba(0, 255, 255, 0.55)' }} />
                  <div style={{ position: 'absolute', left: 0, right: 0, top: 480 - (f % 3) * 80, height: 42, background: 'rgba(255, 0, 128, 0.5)' }} />
                </>
              )}

              {/* Error 404 modal */}
              {errPop > 0.01 && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(24, 24, 28, 0.62)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 40,
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      background: '#fff',
                      border: `8px solid ${RED}`,
                      borderRadius: 34,
                      padding: '44px 30px',
                      textAlign: 'center',
                      transform: `scale(${errPop})`,
                      boxShadow: '0 20px 0 #00000033',
                    }}
                  >
                    <div
                      style={{
                        width: 116,
                        height: 116,
                        margin: '0 auto 18px',
                        borderRadius: 999,
                        background: RED,
                        color: '#fff',
                        fontFamily: font.display.en,
                        fontWeight: 800,
                        fontSize: 72,
                        lineHeight: '116px',
                      }}
                    >
                      ✕
                    </div>
                    <p style={{ margin: 0, fontFamily: font.mono, fontWeight: 700, fontSize: 64, color: RED }}>Error 404</p>
                    <p dir="rtl" style={{ margin: '10px 0 0', ...arabic(72), color: INK }}>
                      الصفحة لا تعمل!
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ---- Kinetic Rasf Blue Stone Wipe Transition --------------------------------

export const RasfWipe = ({ f, from, to }: { f: number; from: number; to: number }) => {
  if (f < from || f >= to) return null;
  const mid = (from + to) / 2;
  const stripes = 5;
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 40 }}>
      {Array.from({ length: stripes }, (_, i) => {
        const delay = i * 2.2;
        const enter = tween(f, from + delay, mid - 2 + delay);
        const exit = tween(f, mid + 2 + delay, to - 2 + delay);
        const x = (1 - enter) * 1080 - exit * 1080;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 0,
              top: (i * 1920) / stripes,
              width: 1080,
              height: 1920 / stripes + 4,
              background: i % 2 === 0 ? color.accent : '#123199',
              transform: `translateX(${x}px)`,
            }}
          />
        );
      })}
      {/* Center flash text */}
      <div
        dir="rtl"
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: tween(f, from + 8, mid) * (1 - tween(f, mid + 4, to - 6)),
        }}
      >
        <p style={{ margin: 0, ...arabic(132), color: '#fff' }}>بعد أيام…</p>
      </div>
    </div>
  );
};

// ---- Full-Screen POV Clean Rasf Site + Live Orders --------------------------

const CupMini = ({ tint }: { tint: string }) => (
  <svg width={88} height={88} viewBox="0 0 96 96" style={{ flexShrink: 0 }}>
    <circle cx={48} cy={48} r={46} fill={tint} />
    <path d="M 30 36 L 62 36 L 59 66 L 33 66 Z" fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 62 42 q 12 1 10 12 q -2 7 -11 6" fill="none" stroke={INK} strokeWidth={4} />
  </svg>
);

export const PovRasfPhone = ({
  f,
  from,
  to,
  tapAt,
  order1,
  order2,
  fps,
}: {
  f: number;
  from: number;
  to: number;
  tapAt: number;
  order1: number;
  order2: number;
  fps: number;
}) => {
  if (f < from || f >= to) return null;
  const inV = spring({ frame: f - from, fps, config: { damping: 14, stiffness: 155 } });
  const bar = tween(f, from + 4, from + 14);
  const contentIn = tween(f, from + 10, from + 20);
  const confirmed = f >= tapAt + 5;
  const confirmPop = confirmed ? spring({ frame: f - (tapAt + 5), fps, config: { damping: 10, stiffness: 190 } }) : 0;
  const tapP = f >= tapAt && f < tapAt + 16 ? (f - tapAt) / 16 : -1;

  const notif = (at: number, top: number, text: string, side: 'left' | 'right') => {
    if (f < at) return null;
    const k = spring({ frame: f - at, fps, config: { damping: 11, stiffness: 185 } });
    return (
      <div
        dir="rtl"
        style={{
          position: 'absolute',
          top,
          [side]: 44,
          background: '#fff',
          border: `5px solid ${INK}`,
          borderRadius: 28,
          padding: '14px 28px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          transform: `scale(${k}) rotate(${side === 'right' ? 3 : -3}deg)`,
          boxShadow: '0 14px 0 #18181c30',
          zIndex: 30,
        }}
      >
        <span style={{ width: 22, height: 22, borderRadius: 999, background: color.accent, display: 'inline-block' }} />
        <span style={{ ...arabic(48), color: INK }}>{text}</span>
      </div>
    );
  };

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: `radial-gradient(circle at 50% 45%, #2448c7 0%, ${color.ink} 100%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: 680,
          height: 1220,
          marginTop: 120,
          borderRadius: 84,
          background: INK,
          padding: 20,
          boxSizing: 'border-box',
          transform: `translateY(${(1 - inV) * 520}px) rotate(${(1 - inV) * 6 + 1}deg) scale(${0.92 + inV * 0.08})`,
          boxShadow: '0 38px 80px rgba(0,0,0,0.55)',
        }}
      >
        <div
          dir="rtl"
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            borderRadius: 66,
            background: color.paper,
            overflow: 'hidden',
          }}
        >
          <div style={{ position: 'absolute', top: 20, left: '50%', width: 155, height: 34, marginLeft: -77, borderRadius: 20, background: INK, zIndex: 20 }} />

          <div
            style={{
              marginTop: 72,
              padding: '14px 28px',
              background: color.paperSunk,
              borderBottom: `3px solid ${color.rule}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ fontFamily: font.mono, fontSize: 26, color: INK, direction: 'ltr' }}>🔒 abusami.cafe</span>
            <span style={{ background: color.accent, color: '#fff', borderRadius: 999, padding: '4px 18px 6px', fontFamily: font.mono, fontSize: 24, fontWeight: 700, direction: 'ltr' }}>
              ⚡ 0.4s
            </span>
          </div>

          <div style={{ width: '100%', height: 6 }}>
            <div style={{ width: `${bar * 100}%`, height: '100%', background: color.accent, opacity: bar >= 1 ? 0 : 1 }} />
          </div>

          <div style={{ padding: '32px 38px', opacity: contentIn, transform: `translateY(${(1 - contentIn) * 24}px)` }}>
            <p style={{ margin: 0, ...arabic(96), color: INK, lineHeight: 1.05 }}>
              مقهى أبو سامي<span style={{ color: color.accent }}>.</span>
            </p>
            <p style={{ margin: '4px 0 30px', ...arabic(48, 400), color: color.inkMuted, lineHeight: 1.2 }}>
              قهوة طازجة وطلبات سريعة من جوالك
            </p>

            {[
              { name: 'قهوة تركية', price: '٣٠', tint: '#c9a27a' },
              { name: 'كابتشينو', price: '٣٥', tint: '#e9d7bf' },
              { name: 'كرواسان طازج', price: '٢٠', tint: '#f0c987' },
            ].map((item) => (
              <div
                key={item.name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 22,
                  padding: '18px 20px',
                  marginBottom: 18,
                  background: '#fff',
                  border: `4px solid ${INK}`,
                  borderRadius: 26,
                }}
              >
                <CupMini tint={item.tint} />
                <span style={{ flex: 1, ...arabic(62), color: INK }}>{item.name}</span>
                <span style={{ ...arabic(72), color: color.accent }}>{item.price}</span>
              </div>
            ))}

            <div style={{ position: 'relative', marginTop: 30 }}>
              <div
                style={{
                  width: '100%',
                  padding: '20px 24px 28px',
                  borderRadius: 30,
                  background: confirmed ? GREEN : color.accent,
                  color: '#fff',
                  textAlign: 'center',
                  ...arabic(68),
                  boxSizing: 'border-box',
                  transform: confirmed ? `scale(${0.92 + confirmPop * 0.08})` : 'scale(1)',
                  boxShadow: '0 10px 0 #18181c26',
                }}
              >
                {confirmed ? '✓ تم استلام طلبك!' : 'اطلب أو احجز الآن'}
              </div>

              {tapP >= 0 && (
                <div
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    width: 80,
                    height: 80,
                    marginLeft: -40,
                    marginTop: -40,
                    borderRadius: 999,
                    border: '6px solid #fff',
                    background: 'rgba(255,255,255,0.45)',
                    transform: `scale(${0.5 + tapP * 1.5})`,
                    opacity: 1 - tapP,
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {notif(order1, 310, 'طلب جديد #١٢ — توصيل', 'right')}
      {notif(order2, 1610, 'طلب جديد #١٣ — طاولة ٤', 'left')}
    </div>
  );
};

// ---- POV: Abu Zaid Showing the REAL rasf.studio Website ---------------------

export const PovRasfStudio = ({ f, from, to, fps }: { f: number; from: number; to: number; fps: number }) => {
  if (f < from || f >= to) return null;
  const inV = spring({ frame: f - from, fps, config: { damping: 15, stiffness: 145 } });
  const badgePop = f >= from + 24 ? spring({ frame: f - (from + 24), fps, config: { damping: 12, stiffness: 175 } }) : 0;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: `radial-gradient(circle at 50% 42%, #2b354f 0%, ${color.ink} 100%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: 660,
          height: 1250,
          marginTop: 125,
          borderRadius: 84,
          background: INK,
          padding: 20,
          boxSizing: 'border-box',
          transform: `translateY(${(1 - inV) * 620}px) rotate(${(1 - inV) * 6 - 1}deg) scale(${0.92 + inV * 0.08})`,
          boxShadow: '0 38px 80px rgba(0,0,0,0.55)',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            borderRadius: 66,
            background: color.paper,
            overflow: 'hidden',
          }}
        >
          <div style={{ position: 'absolute', top: 18, left: '50%', width: 150, height: 32, marginLeft: -75, borderRadius: 20, background: INK, zIndex: 20 }} />

          {/* Clean rasf.studio browser bar */}
          <div
            style={{
              marginTop: 64,
              padding: '12px 26px',
              background: color.paperSunk,
              borderBottom: `3px solid ${color.rule}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ fontFamily: font.mono, fontSize: 25, color: INK }}>🔒 rasf.studio</span>
            <span style={{ background: color.accent, color: '#fff', borderRadius: 999, padding: '3px 16px 5px', fontFamily: font.display.ar, fontWeight: 600, fontSize: 26 }}>
              استوديو رَصْف
            </span>
          </div>

          {/* Real recorded rasf.studio scrolling smoothly through Hero -> Work */}
          <div style={{ position: 'relative', width: '100%', height: 1085, overflow: 'hidden', background: color.paper }}>
            <Sequence from={from} durationInFrames={to - from}>
              <OffthreadVideo
                src={staticFile('rec/iphone-ar.mp4')}
                muted
                playbackRate={1.15}
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center', display: 'block' }}
              />
            </Sequence>
          </div>
        </div>
      </div>

      {/* Floating pill highlighting Abu Zaid's recommendation */}
      {badgePop > 0.01 && (
        <div
          dir="rtl"
          style={{
            position: 'absolute',
            top: 295,
            right: 48,
            background: color.accent,
            border: `5px solid ${INK}`,
            borderRadius: 999,
            padding: '10px 30px 16px',
            color: '#fff',
            ...arabic(50),
            transform: `scale(${badgePop}) rotate(4deg)`,
            boxShadow: '0 12px 0 #00000038',
            zIndex: 30,
          }}
        >
          شوف شغل رَصْف ✨
        </div>
      )}
    </div>
  );
};

// ---- Floating Bargain Badge & Celebration Badge -----------------------------

export const BargainCoin = ({ f, from, to, fps }: { f: number; from: number; to: number; fps: number }) => {
  if (f < from || f >= to) return null;
  const k = spring({ frame: f - from, fps, config: { damping: 10, stiffness: 190 } }) * (1 - tween(f, to - 8, to));
  const cx = 930;
  const cy = 675;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${k}) rotate(${-10 + Math.sin((f - from) / 7) * 4}) translate(${-cx} ${-cy})`} strokeLinejoin="round">
      <circle cx={cx} cy={cy} r={82} fill={YELLOW} stroke={INK} strokeWidth={7} />
      <circle cx={cx} cy={cy} r={66} fill="none" stroke="#c89212" strokeWidth={4} strokeDasharray="10 8" />
      <text x={cx} y={cy + 24} textAnchor="middle" fontFamily={font.display.en} fontWeight={800} fontSize={66} fill={RED}>
        50$
      </text>
    </g>
  );
};
