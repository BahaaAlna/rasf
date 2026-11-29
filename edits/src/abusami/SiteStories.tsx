/*
  Episode 2 Instagram Stories: five stills (1080 × 1920) that follow up on
  "Abu Sami, Abu Zaid & the $50 website" reel, matching Episode 1's visual
  craft and Instagram safe zones (top 250 px, bottom 300 px, sticker gaps).

  1. Close up: Abu Zaid & blushing Abu Sami + $50 coin. "Did you see the reel?" (Poll sticker gap).
  2. The wreck: tilted broken $50 phone on the tea table + summary bullet card.
  3. Relatable question: sheepish Abu Sami thinking. "How many times did 'my cousin can do it' happen?" (Poll/Quiz gap).
  4. The fix: Abu Zaid's recommendation — clean 0.4s Rasf site + tea celebration.
  5. The CTA: Rasf on dark, Abu Sami & Abu Zaid peeking up from the bottom edge (Link sticker gap).
*/

import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { color, contact, font } from '../brand';
import { Logo } from '../Logo';
import { Bubble, Frame } from './parts';
import {
  FriendAbuKhaled as FriendAbuZaid,
  friendRest,
  HomeAbuSami,
  homeRest,
  TeaGlass,
  type FriendPose,
  type HomePose,
} from './HomeCast';

const INK = color.ink;
const RED = '#d93829';
const YELLOW = '#f4c542';
const GREEN = '#1f8a4c';
export const siteStoryCount = 5;

const ar = (size: number, weight = 600): CSSProperties => ({ fontFamily: font.display.ar, fontWeight: weight, fontSize: size });

const E = ({ c, size = '1em' }: { c: string; size?: number | string }) => (
  <Img
    src={staticFile(`emoji/${c}.png`)}
    style={{ width: size, height: size, display: 'inline-block', verticalAlign: '-0.18em', marginInline: '0.12em' }}
  />
);

const Words = ({ top, children, style }: { top: number; children: ReactNode; style?: CSSProperties }) => (
  <div dir="rtl" style={{ position: 'absolute', top, left: 60, right: 60, textAlign: 'center', ...style }}>
    {children}
  </div>
);

const Line = ({ children, size, c = INK, weight = 600, style }: { children: ReactNode; size: number; c?: string; weight?: number; style?: CSSProperties }) => (
  <p style={{ margin: 0, ...ar(size, weight), lineHeight: 1.22, color: c, ...style }}>{children}</p>
);

const PlaceSami = ({ x, y, s, cx = 350, cy = 365, rot = 0, pose }: { x: number; y: number; s: number; cx?: number; cy?: number; rot?: number; pose: HomePose }) => (
  <g transform={`rotate(${rot} ${x} ${y}) translate(${x - cx * s} ${y - cy * s}) scale(${s})`}>
    <HomeAbuSami pose={pose} />
  </g>
);

const PlaceZaid = ({ x, y, s, cx = 350, cy = 365, rot = 0, pose }: { x: number; y: number; s: number; cx?: number; cy?: number; rot?: number; pose: FriendPose }) => (
  <g transform={`rotate(${rot} ${x} ${y}) translate(${x - cx * s} ${y - cy * s}) scale(${s})`}>
    <FriendAbuZaid pose={pose} />
  </g>
);

// ---- 1. Close up hook (Poll sticker goes in the middle gap!) ----------------

const One = () => (
  <AbsoluteFill style={{ background: color.accent }}>
    <Frame>
      {[280, 440, 600, 760].map((r) => (
        <circle key={r} cx={540} cy={1420} r={r} fill="none" stroke="#ffffff" strokeOpacity={0.09} strokeWidth={46} />
      ))}
      {/* Abu Zaid on left laughing, Abu Sami on right blushing in his olive cardigan */}
      <PlaceZaid
        x={295}
        y={1435}
        s={1.48}
        rot={-4}
        pose={{ ...friendRest, raiseL: 1, raiseR: 0.25, smile: 1, mouth: 0.45, look: { x: 0.4, y: -0.4 }, tilt: -5 }}
      />
      <PlaceSami
        x={785}
        y={1450}
        s={1.48}
        rot={4}
        pose={{
          ...homeRest,
          raise: 0.75,
          smile: -0.45,
          mouth: 0.15,
          blush: 0.9,
          look: { x: -0.6, y: -0.5 },
          tilt: 5,
          handB: { x: 445, y: 315 },
        }}
      />
      {/* Floating $50 bargain coin */}
      <g transform="translate(885 1030) rotate(12)" strokeLinejoin="round">
        <circle cx={0} cy={0} r={90} fill={YELLOW} stroke={INK} strokeWidth={7} />
        <circle cx={0} cy={0} r={73} fill="none" stroke="#c89212" strokeWidth={4} strokeDasharray="10 8" />
        <text x={0} y={26} textAnchor="middle" fontFamily={font.display.en} fontWeight={800} fontSize={72} fill={RED}>
          50$
        </text>
      </g>
      {[
        [155, 1020, -14, 145],
        [540, 1075, 6, 115],
      ].map(([x, y, r, s]) => (
        <text key={x} x={x} y={y} textAnchor="middle" transform={`rotate(${r} ${x} ${y})`} style={ar(s)} fill="#fff">
          ؟
        </text>
      ))}
    </Frame>
    <Words top={275}>
      <Line size={136} c="#fff">
        شفتو موقع أبو سامي
      </Line>
      <Line size={136} c="#fff">
        تبع الـ 50$ بالريل؟ <E c="1f440" />
      </Line>
    </Words>
  </AbsoluteFill>
);

// ---- 2. The $50 website wreck on the wooden tea table -----------------------

const Two = () => (
  <AbsoluteFill style={{ background: '#e6ddcd' }}>
    <Frame>
      {[300, 620, 940, 1260, 1580].map((y) => (
        <line key={y} x1={0} y1={y} x2={1080} y2={y + 30} stroke={INK} strokeOpacity={0.08} strokeWidth={6} />
      ))}
      {/* Tea glass sitting on the wooden table beside the phone */}
      <TeaGlass x={900} y={1080} scale={1.9} steam={1.2} />
      {/* Tilted yellow $50 coin tucked by the top-left of the phone */}
      <g transform="translate(175 720) rotate(-14)" strokeLinejoin="round">
        <circle cx={0} cy={0} r={88} fill={YELLOW} stroke={INK} strokeWidth={7} />
        <text x={0} y={24} textAnchor="middle" fontFamily={font.display.en} fontWeight={800} fontSize={68} fill={RED}>
          50$
        </text>
      </g>
    </Frame>

    {/* Tilted phone showing the broken $50 site + Error 404 */}
    <div
      style={{
        position: 'absolute',
        left: 250,
        top: 560,
        width: 520,
        height: 690,
        borderRadius: 56,
        background: INK,
        padding: 15,
        boxSizing: 'border-box',
        transform: 'rotate(-4deg)',
        boxShadow: '20px 24px 0 #00000024',
      }}
    >
      <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 43, background: '#fff7d6', overflow: 'hidden' }}>
        <div style={{ padding: '14px 18px', background: '#dedede', borderBottom: '3px solid #bbb', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ background: RED, color: '#fff', borderRadius: 8, padding: '0 10px 4px', ...ar(28), lineHeight: 1.1 }}>⚠ غير آمن</span>
          <span style={{ fontFamily: font.mono, fontSize: 19, color: '#555' }}>abu-sami.free.site</span>
        </div>
        <div style={{ padding: 18 }}>
          <div style={{ background: '#ff0066', color: '#ffff00', padding: '5px 10px', fontFamily: font.mono, fontSize: 18, fontWeight: 700, marginBottom: 12 }}>
            WELCOME TO MY SITE!!!
          </div>
          <div style={{ background: '#fff', border: '4px dashed #999', padding: '10px 12px', marginBottom: 14 }}>
            <p dir="ltr" style={{ margin: 0, ...ar(54), color: INK, letterSpacing: '0.07em', lineHeight: 1.1 }}>
              {'ي\u200Cم\u200Cا\u200Cس و\u200Cب\u200Cأ ى\u200Cه\u200Cق\u200Cم'}
            </p>
            <p style={{ margin: '4px 0 0', fontFamily: font.mono, fontSize: 18, color: '#777' }}>Lorem ipsum dolor sit amet...</p>
          </div>
          {/* Red Error 404 card stamped over it */}
          <div
            style={{
              background: '#fff',
              border: `6px solid ${RED}`,
              borderRadius: 22,
              padding: '22px 16px',
              textAlign: 'center',
              transform: 'rotate(3deg)',
              boxShadow: '0 10px 0 #00000020',
            }}
          >
            <p style={{ margin: 0, fontFamily: font.mono, fontWeight: 700, fontSize: 48, color: RED }}>✕ Error 404</p>
            <p dir="rtl" style={{ margin: '4px 0 0', ...ar(52), color: INK }}>
              الصفحة لا تعمل!
            </p>
          </div>
        </div>
      </div>
    </div>

    <Words top={265}>
      <Line size={102} c={color.inkMuted} style={{ lineHeight: 1 }}>
        شو صار لما فتحوه؟
      </Line>
      <Line size={126}>
        كله مكسّر <E c="1f62e-200d-1f4a8" />
      </Line>
    </Words>

    <div
      dir="rtl"
      style={{
        position: 'absolute',
        left: 70,
        right: 70,
        top: 1300,
        padding: '24px 44px 32px',
        background: '#fff',
        border: `6px solid ${INK}`,
        borderRadius: 44,
        boxShadow: '0 14px 0 #0000001f',
      }}
    >
      {[
        ['274c', 'صفحة بتلفّ… وما بتفتح'],
        ['270f-fe0f', 'نص عربي مقلوب ومكسّر'],
        ['1f4f1', 'زر بيهرب… وآخرتها Error 404'],
      ].map(([c, t]) => (
        <p key={c} style={{ margin: 0, ...ar(62), lineHeight: 1.5, color: INK }}>
          <E c={c} size={58} /> {t}
        </p>
      ))}
    </div>
  </AbsoluteFill>
);

// ---- 3. Relatable question (Poll / Quiz sticker goes in the middle gap!) ----

const Three = () => (
  <AbsoluteFill style={{ background: color.paperSunk }}>
    <Frame>
      {Array.from({ length: 8 }, (_, i) => (
        <line key={i} x1={i * 160 - 400} y1={1920} x2={i * 160 + 400} y2={0} stroke={INK} strokeOpacity={0.045} strokeWidth={60} />
      ))}
      <PlaceSami
        x={560}
        y={1560}
        s={1.85}
        rot={3}
        pose={{
          ...homeRest,
          frown: 0.45,
          raise: 0.65,
          smile: -0.45,
          blush: 0.85,
          look: { x: -0.9, y: -1.1 },
          tilt: -6,
          handA: { x: 260, y: 295 },
          handB: { x: 430, y: 690 },
        }}
      />
      {/* Thought bubble beside him: 50$ vs Rasf */}
      <g strokeLinejoin="round" transform="translate(0 155)">
        <circle cx={880} cy={1145} r={18} fill="#fff" stroke={INK} strokeWidth={5} />
        <circle cx={920} cy={1075} r={28} fill="#fff" stroke={INK} strokeWidth={5} />
        <path
          d="M 680 980 C 640 980 630 920 680 905 C 680 850 760 840 780 870 C 810 830 890 835 900 880 C 950 870 990 920 965 960 C 1000 990 970 1040 930 1030 C 910 1065 840 1065 820 1035 C 790 1060 710 1050 710 1010 C 690 1010 675 1000 680 980 Z"
          fill="#fff"
          stroke={INK}
          strokeWidth={6}
        />
        <text x={820} y={962} textAnchor="middle" fontFamily={font.display.en} fontWeight={800} fontSize={74} fill={RED}>
          50$?!
        </text>
      </g>
    </Frame>
    <Words top={270}>
      <Line size={114}>كم مرة سمعت جملة</Line>
      <Line size={136} c={color.accent}>
        «ابن خالتي بيعمله»؟ <E c="1f602" />
      </Line>
    </Words>
  </AbsoluteFill>
);

// ---- 4. Abu Zaid's fix: Clean 0.4s Rasf site + Living-room tea clink --------

const CupMini = ({ tint }: { tint: string }) => (
  <svg width={64} height={64} viewBox="0 0 96 96" style={{ flexShrink: 0 }}>
    <circle cx={48} cy={48} r={46} fill={tint} />
    <path d="M 30 36 L 62 36 L 59 66 L 33 66 Z" fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 62 42 q 12 1 10 12 q -2 7 -11 6" fill="none" stroke={INK} strokeWidth={4} />
  </svg>
);

const Four = () => (
  <AbsoluteFill style={{ background: '#eee7d8' }}>
    <Frame>
      {/* Clean warm evening wall with soft lamp glow & teal sofa (no dark window behind top text!) */}
      <rect x={0} y={0} width={1080} height={1920} fill="#eee7d8" />
      <rect x={0} y={1080} width={1080} height={840} fill="#e4dac6" />
      <line x1={0} y1={1080} x2={1080} y2={1080} stroke="#cfc3ac" strokeWidth={6} />
      <defs>
        <radialGradient id="s4Glow" cx="50%" cy="35%" r="55%">
          <stop offset="0%" stopColor="#ffd88a" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#ffd88a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={910} cy={780} r={420} fill="url(#s4Glow)" />
      {/* Floor lamp on far right */}
      <g transform="translate(885 620)">
        <line x1={55} y1={165} x2={55} y2={760} stroke={INK} strokeWidth={10} />
        <path d="M 10 170 L 100 170 L 82 55 L 28 55 Z" fill="#f4ca73" stroke={INK} strokeWidth={6} />
      </g>
      {/* Teal living-room sofa */}
      <rect x={-40} y={1030} width={1160} height={460} rx={54} fill="#2c4a52" stroke={INK} strokeWidth={6} />
      <rect x={485} y={1180} width={175} height={175} rx={32} fill="#d99b43" stroke={INK} strokeWidth={5} transform="rotate(-7 572 1268)" />

      {/* Happy Abu Sami in olive cardigan on the right, totally unobstructed! */}
      <g transform="translate(445 685) scale(0.95)">
        <HomeAbuSami
          pose={{
            ...homeRest,
            smile: 1,
            raise: 0.55,
            mouth: 0.45,
            look: { x: -0.7, y: 0.1 },
            tilt: -4,
            handA: { x: 185, y: 660 },
            tea: true,
          }}
        />
      </g>
      <Bubble
        b={{ from: 0, to: 999, x: 760, y: 740, w: 430, h: 135, tip: { x: 755, y: 895 }, lines: ['هلأ صار حكي!'], size: 68 }}
        f={60}
        fps={60}
      />
      {/* Coffee table foreground */}
      <rect x={-40} y={1450} width={1160} height={510} fill="#9e6d43" stroke={INK} strokeWidth={6} />
      <rect x={-40} y={1450} width={1160} height={62} fill="#b58052" stroke={INK} strokeWidth={6} />
      <TeaGlass x={875} y={1465} scale={1.15} steam={1.4} />
    </Frame>

    {/* Tilted Rasf-built website phone on the left */}
    <div
      style={{
        position: 'absolute',
        left: 38,
        top: 840,
        width: 465,
        height: 785,
        borderRadius: 56,
        background: INK,
        padding: 15,
        boxSizing: 'border-box',
        transform: 'rotate(-5deg)',
        boxShadow: '16px 22px 0 #0000002c',
      }}
    >
      <div dir="rtl" style={{ width: '100%', height: '100%', borderRadius: 44, background: color.paper, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', background: color.paperSunk, borderBottom: `2px solid ${color.rule}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: font.mono, fontSize: 19, color: INK, direction: 'ltr' }}>🔒 abusami.cafe</span>
          <span style={{ background: color.accent, color: '#fff', borderRadius: 999, padding: '2px 12px 4px', fontFamily: font.mono, fontSize: 17, fontWeight: 700, direction: 'ltr' }}>
            ⚡ 0.4s
          </span>
        </div>
        <div style={{ padding: '20px 22px' }}>
          <p style={{ margin: 0, ...ar(68), color: INK, lineHeight: 1.05 }}>
            مقهى أبو سامي<span style={{ color: color.accent }}>.</span>
          </p>
          <p style={{ margin: '2px 0 18px', ...ar(36, 400), color: color.inkMuted }}>قهوة طازجة وطلبات سريعة</p>
          {[
            { name: 'قهوة تركية', price: '٣٠', tint: '#c9a27a' },
            { name: 'كابتشينو', price: '٣٥', tint: '#e9d7bf' },
            { name: 'كرواسان', price: '٢٠', tint: '#f0c987' },
          ].map((item) => (
            <div
              key={item.name}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 12px',
                marginBottom: 11,
                background: '#fff',
                border: `3px solid ${INK}`,
                borderRadius: 18,
              }}
            >
              <CupMini tint={item.tint} />
              <span style={{ flex: 1, ...ar(46), color: INK }}>{item.name}</span>
              <span style={{ ...ar(52), color: color.accent }}>{item.price}</span>
            </div>
          ))}
          <div
            style={{
              marginTop: 14,
              padding: '12px 16px 18px',
              borderRadius: 20,
              background: GREEN,
              color: '#fff',
              textAlign: 'center',
              ...ar(48),
            }}
          >
            ✓ تم استلام طلبك!
          </div>
        </div>
      </div>
    </div>

    <Words top={270} style={{ left: 65, right: 65 }}>
      <Line size={118}>
        أبو زَيد دلّه على رَصْف <E c="1f929" />
      </Line>
      <Line size={64} weight={400} style={{ lineHeight: 1.48 }}>
        <E c="1f4f1" /> موقع يفتح بأقل من ثانية على كل جوال
      </Line>
      <Line size={64} weight={400} style={{ lineHeight: 1.48 }}>
        <E c="2705" /> عربي صح، واضح، وطلبات ما بتوقف
      </Line>
    </Words>
  </AbsoluteFill>
);

// ---- 5. The CTA on dark (Link sticker goes in the gap above their heads!) ---

const Y5 = 1715;

const Five = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Frame>
      <PlaceZaid
        x={335}
        y={Y5}
        s={1.15}
        cy={560}
        pose={{
          ...friendRest,
          smile: 1,
          raiseL: 0.7,
          raiseR: 0.7,
          mouth: 0.25,
          look: { x: 0.2, y: -1.1 },
          handA: { x: 185, y: 580 },
          handB: { x: 515, y: 580 },
        }}
      />
      <PlaceSami
        x={745}
        y={Y5}
        s={1.15}
        cy={560}
        pose={{
          ...homeRest,
          smile: 1,
          raise: 0.9,
          mouth: 0.25,
          look: { x: -0.2, y: -1.1 },
          handA: { x: 185, y: 580 },
          handB: { x: 515, y: 580 },
        }}
      />
      <rect x={-10} y={Y5} width={1100} height={350} fill={color.accent} stroke={INK} strokeWidth={6} />
    </Frame>
    <div style={{ position: 'absolute', top: 195, width: '100%', display: 'flex', justifyContent: 'center' }}>
      <Logo locale="ar" width={560} light />
    </div>
    <Words top={545}>
      <Line size={134} c="#fff">
        مشروعك كمان
      </Line>
      <Line size={134} c="#fff">
        بدّه موقع مرصوف صح؟
      </Line>
      <Line size={72} c={color.inkMuted} weight={400} style={{ marginTop: 18 }}>
        منبنيه لك، حجراً حجراً. <E c="1f9f1" />
      </Line>
      <Line size={66} c="#fff" weight={400} style={{ marginTop: 6 }}>
        ابعتلنا رسالة <E c="1f4ac" /> <bdi dir="ltr" style={{ fontFamily: font.mono, fontSize: 40 }}>{contact.instagram}</bdi>
      </Line>
    </Words>
  </AbsoluteFill>
);

const stories = [One, Two, Three, Four, Five];

export const AbuSamiSiteStory = ({ n }: { n: number }) => {
  const Story = stories[Math.min(Math.max(n, 1), siteStoryCount) - 1];
  return <Story />;
};
