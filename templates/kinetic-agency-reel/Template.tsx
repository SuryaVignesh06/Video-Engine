import React from 'react';
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { z } from 'zod';
import { LensEffects } from '../components/LensEffects';
import { LiveCursor } from '../components/LiveCursor';
import { FONT_FAMILIES } from '../design-system/fonts';
import {
  EASE_IN_OUT_SILK,
  EASE_IN_SNAP,
  EASE_OUT_EXPO,
  SPRING_EDITORIAL,
  SPRING_UI,
  SPRING_WHIP,
  ambientDriftScale,
  sineFloat,
  staggerDelay,
  studioSpring,
} from '../design-system/physics';

export const BeyondOneV2TimingSchema = z.object({
  s1End: z.number(),
  s2End: z.number(),
  s3End: z.number(),
  s4End: z.number(),
  s5End: z.number(),
  s6End: z.number(),
  s7End: z.number(),
  s8End: z.number(),
  s9End: z.number(),
  s10End: z.number(),
  s11End: z.number(),
  s12End: z.number(),
});

export const BeyondOneV2PropsSchema = z.object({
  timings: BeyondOneV2TimingSchema,
});

export type BeyondOneV2Timing = z.infer<typeof BeyondOneV2TimingSchema>;
export type BeyondOneV2Props = z.infer<typeof BeyondOneV2PropsSchema>;

// Default ~60s (3600 frames @ 60fps) — overridden precisely by `projects/beyond_one_v2/render_props.json`
export const DEFAULT_V2_TIMINGS: BeyondOneV2Timing = {
  s1End: 240,
  s2End: 480,
  s3End: 840,
  s4End: 1140,
  s5End: 1500,
  s6End: 1680,
  s7End: 1980,
  s8End: 2340,
  s9End: 2640,
  s10End: 2940,
  s11End: 3240,
  s12End: 3600,
};

const asset = (name: string) => staticFile(`beyond-one/${name}`);

// Subtle 124 BPM beat bounce (returns 1.0 -> 1.032 decaying on every beat)
function beatPulse(globalFrame: number, fps: number, bpm = 124, strength = 0.025): number {
  const beatDurSec = 60 / bpm;
  const phase = ((globalFrame / fps) % beatDurSec) / beatDurSec;
  return 1 + Math.exp(-phase * 7.5) * strength;
}

const HEADING = FONT_FAMILIES.bricolage;
const BODY = FONT_FAMILIES.poppins;
const MONO = FONT_FAMILIES.jetbrains;

// ---------------------------------------------------------------------------
// 01: Obsidian Logo Intro -> Whip-Slam Out (Ref: sheet_part1 row 1 cols 1-2)
// ---------------------------------------------------------------------------
const Scene01Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const logoIn = studioSpring(frame, fps, 6, SPRING_EDITORIAL);
  const subIn = studioSpring(frame, fps, 22, SPRING_UI);
  const whip = interpolate(frame, [durationInFrames - 18, durationInFrames], [0, 1], {
    easing: EASE_IN_SNAP,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cardPeek = interpolate(frame, [durationInFrames - 16, durationInFrames], [1100, 160], {
    easing: EASE_IN_SNAP,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#050507', overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          filter: 'blur(110px)',
          background:
            'radial-gradient(640px circle at 50% 48%, rgba(244,119,34,0.28), transparent 60%), radial-gradient(600px circle at 30% 72%, rgba(7,81,63,0.38), transparent 68%)',
        }}
      />

      {/* Logo + tagline whip-slams left */}
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 80px',
          transform: `translateX(${(-whip * 960).toFixed(1)}px) scale(${(interpolate(logoIn, [0, 1], [0.82, 1]) * beatPulse(frame, fps, 124, 0.018)).toFixed(4)})`,
          filter: whip > 0.05 ? `blur(${(whip * 18).toFixed(1)}px)` : undefined,
          opacity: interpolate(logoIn, [0, 0.35, 1], [0, 1, 1]),
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
          <Img
            src={asset('beyond-one-logo.png')}
            style={{ width: 620, height: 'auto', filter: 'drop-shadow(0 24px 60px rgba(0,0,0,0.75))' }}
          />
          <div
            style={{
              fontFamily: BODY,
              fontSize: 32,
              fontWeight: 500,
              color: 'rgba(255,255,255,0.82)',
              textAlign: 'center',
              lineHeight: 1.35,
              maxWidth: 740,
              opacity: subIn,
              transform: `translateY(${interpolate(subIn, [0, 1], [28, 0]).toFixed(1)}px)`,
            }}
          >
            The creative studio for brands ready to move forward.
          </div>
          <div
            style={{
              fontFamily: MONO,
              fontSize: 18,
              letterSpacing: '0.26em',
              color: '#F47722',
              opacity: subIn,
              textTransform: 'uppercase',
            }}
          >
            Brand · Web · Campaigns · Film
          </div>
        </div>
      </AbsoluteFill>

      {/* Incoming whip card flash matching reference frame 2 */}
      <div
        style={{
          position: 'absolute',
          top: 420,
          left: cardPeek,
          width: 780,
          height: 1080,
          borderRadius: 64,
          overflow: 'hidden',
          boxShadow: '0 0 120px rgba(244,119,34,0.65)',
          filter: 'blur(10px)',
          opacity: whip,
          transform: 'rotate(-5deg)',
        }}
      >
        <Img src={asset('coral.webp')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>

      <LensEffects grainOpacity={0} vignetteStrength={0.44} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 02: Dual-Flip "where ideas|" <-> "take shape." (Ref: sheet_part1 row 1 cols 3-4)
// ---------------------------------------------------------------------------
const Scene02TakeShapeFlip: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const mid = Math.floor(durationInFrames * 0.5);
  const flip = studioSpring(frame, fps, mid, SPRING_WHIP);
  const isSecond = frame >= mid;

  const phrase1 = 'where ideas';
  const typed1 = phrase1.slice(
    0,
    Math.max(1, Math.floor(interpolate(frame, [4, Math.max(20, mid - 24)], [1, phrase1.length], { easing: EASE_OUT_EXPO, extrapolateRight: 'clamp' }))),
  );
  const phrase2 = 'take shape.';
  const typed2 = phrase2.slice(
    0,
    Math.max(1, Math.floor(interpolate(frame, [mid + 4, durationInFrames - 58], [1, phrase2.length], { easing: EASE_OUT_EXPO, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }))),
  );
  const cursorOn = Math.floor(frame / 14) % 2 === 0;

  const scrollY = interpolate(frame, [0, durationInFrames], [0, -480], {
    easing: EASE_IN_OUT_SILK,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Card swaps smoothly from Top -> Bottom while text swaps Bottom -> Top!
  const cardTop = interpolate(flip, [0, 1], [150, 790]);
  const cardRot = interpolate(flip, [0, 1], [-5, 4]);
  const textTop = interpolate(flip, [0, 1], [1220, 260]);

  const feedTiles = [
    'coral.webp', 'branding.webp', 'reel-2.webp',
    'websites.webp', '2.webp', 'digital-marketing.webp',
    'wall-1.webp', 'reel-4.webp', 'wall-2.webp',
    '5.webp', '13.webp', 'wall-4.webp',
    '6.webp', 'reel-0.webp', 'wall-7.webp',
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: '#050507', overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          filter: 'blur(110px)',
          background:
            'radial-gradient(640px circle at 50% 35%, rgba(244,119,34,0.34), transparent 64%), radial-gradient(540px circle at 70% 80%, rgba(26,158,116,0.28), transparent 68%)',
        }}
      />

      {/* Animated curved swoosh line behind card on beat 2 (ref: col 4) */}
      <svg
        width="1080"
        height="1920"
        style={{ position: 'absolute', inset: 0, opacity: interpolate(flip, [0, 0.5, 1], [0, 0.85, 0.9]) }}
      >
        <path
          d="M 110 1050 Q 540 640 990 920"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="20"
          strokeLinecap="round"
          strokeDasharray="1200"
          strokeDashoffset={interpolate(flip, [0, 1], [1200, 0])}
        />
      </svg>

      {/* Rounded tilted mockup frame */}
      <div
        style={{
          position: 'absolute',
          left: 84,
          top: cardTop,
          width: 912,
          height: 940,
          borderRadius: 56,
          background: '#FFFFFF',
          padding: 26,
          overflow: 'hidden',
          boxShadow: '0 40px 100px -18px rgba(0,0,0,0.8), 0 0 90px -12px rgba(244,119,34,0.42)',
          transform: `perspective(1200px) rotateX(6deg) rotateZ(${cardRot.toFixed(2)}deg) scale(${beatPulse(frame, fps, 124, 0.016).toFixed(4)})`,
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 18,
            transform: `translateY(${scrollY.toFixed(1)}px) rotate(-4deg) scale(1.12)`,
          }}
        >
          {feedTiles.map((im, i) => (
            <div key={i} style={{ height: 340, borderRadius: 24, overflow: 'hidden', background: '#F4F4F5' }}>
              <Img src={asset(im)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          ))}
        </div>
      </div>

      {/* Swapping bold Bricolage Grotesque headline */}
      <div
        style={{
          position: 'absolute',
          left: 84,
          right: 84,
          top: textTop,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
        }}
      >
        <span
          style={{
            fontFamily: MONO,
            fontSize: 20,
            letterSpacing: '0.24em',
            color: '#F47722',
            textTransform: 'uppercase',
          }}
        >
          {isSecond ? '[02] · Bold & Unmistakable' : '[01] · Beyond One'}
        </span>
        <div
          style={{
            fontFamily: HEADING,
            fontSize: 122,
            fontWeight: 800,
            letterSpacing: '-0.045em',
            lineHeight: 0.96,
            color: '#FFFFFF',
            textAlign: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span>{isSecond ? typed2 : typed1}</span>
          <span
            style={{
              display: 'inline-block',
              width: 8,
              height: 108,
              marginLeft: 8,
              borderRadius: 4,
              backgroundColor: cursorOn ? '#F47722' : 'transparent',
            }}
          />
        </div>
        <div
          style={{
            fontFamily: BODY,
            fontSize: 30,
            fontWeight: 500,
            color: 'rgba(255,255,255,0.72)',
            textAlign: 'center',
          }}
        >
          {isSecond ? 'Bold, sharp, and unmistakable.' : 'Where rough ideas come alive.'}
        </div>
      </div>

      <LensEffects grainOpacity={0} vignetteStrength={0.36} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 03: Rainbow Vertical Staggered Service Pillars (Ref: sheet_part1 row 2 cols 1-2)
// ---------------------------------------------------------------------------
const V_PILLARS = [
  { label: 'Brand Strategy', bg: '#F59E0B', fg: '#111827', img: 'branding.webp', tag: '01' },
  { label: 'Logo Design', bg: '#22C55E', fg: '#052E16', img: 'reel-4.webp', tag: '02' },
  { label: 'Visual Identity', bg: '#F47722', fg: '#FFFFFF', img: 'coral.webp', tag: '03' },
  { label: 'Websites', bg: '#1D4ED8', fg: '#FFFFFF', img: 'websites.webp', tag: '04' },
  { label: 'Packaging', bg: '#E7E5E4', fg: '#111827', img: '2.webp', tag: '05' },
  { label: 'Social Content', bg: '#38BDF8', fg: '#0C4A6E', img: 'wall-4.webp', tag: '06' },
  { label: 'Campaigns', bg: '#EF4444', fg: '#FFFFFF', img: 'digital-marketing.webp', tag: '07' },
  { label: 'Motion & Film', bg: '#A855F7', fg: '#FFFFFF', img: 'reel-0.webp', tag: '08' },
];

const Scene03ServicePillars: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Horizontal conveyor pan showcasing all 8 vibrant vertical strips inside 9:16 portrait!
  const cardWidth = 315;
  const gap = 22;
  const totalTrackW = V_PILLARS.length * (cardWidth + gap);
  const trackX = interpolate(frame, [0, durationInFrames], [90, -(totalTrackW - 990)], {
    easing: EASE_IN_OUT_SILK,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const headIn = studioSpring(frame, fps, 4, SPRING_EDITORIAL);

  return (
    <AbsoluteFill style={{ backgroundColor: '#F7F7F5', overflow: 'hidden' }}>
      {/* Top bold editorial header */}
      <div
        style={{
          position: 'absolute',
          top: 120,
          left: 64,
          right: 64,
          zIndex: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          opacity: headIn,
          transform: `translateY(${interpolate(headIn, [0, 1], [-40, 0]).toFixed(1)}px)`,
        }}
      >
        <span style={{ fontFamily: MONO, fontSize: 18, letterSpacing: '0.2em', color: '#F47722' }}>
          ALL UNDER ONE ROOF
        </span>
        <div style={{ fontFamily: HEADING, fontSize: 84, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.96, color: '#111827' }}>
          Everything your brand needs.
        </div>
      </div>

      {/* Moving rainbow staggered pillar strip */}
      <div
        style={{
          position: 'absolute',
          top: 410,
          bottom: 130,
          left: 0,
          display: 'flex',
          alignItems: 'stretch',
          gap,
          transform: `translateX(${trackX.toFixed(1)}px)`,
        }}
      >
        {V_PILLARS.map((p, i) => {
          const enter = studioSpring(frame, fps, staggerDelay(i, 4), SPRING_WHIP);
          const staggerTop = (i % 3) * 58;
          const bob = sineFloat(frame, fps, 14, 3.0 + (i % 3) * 0.4, i * 0.9);
          return (
            <div
              key={p.label}
              style={{
                width: cardWidth,
                marginTop: staggerTop,
                marginBottom: (2 - (i % 3)) * 36,
                borderRadius: 34,
                backgroundColor: p.bg,
                color: p.fg,
                padding: '32px 22px 22px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 30px 64px -20px rgba(0,0,0,0.28)',
                transform: `translateY(${(interpolate(enter, [0, 1], [620, 0]) + bob).toFixed(1)}px) scale(${beatPulse(frame, fps, 124, 0.012).toFixed(4)})`,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span style={{ fontFamily: MONO, fontSize: 18, opacity: 0.72 }}>[{p.tag}]</span>
                <div style={{ fontFamily: HEADING, fontSize: 42, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.05 }}>
                  {p.label}
                </div>
              </div>
              <div style={{ height: '72%', borderRadius: 24, overflow: 'hidden', boxShadow: '0 16px 32px rgba(0,0,0,0.25)' }}>
                <Img src={asset(p.img)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom rounded Poppins status pill */}
      <div
        style={{
          position: 'absolute',
          bottom: 70,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            fontFamily: BODY,
            fontSize: 24,
            fontWeight: 600,
            color: '#FFFFFF',
            background: '#111827',
            padding: '14px 32px',
            borderRadius: 9999,
            boxShadow: '0 16px 36px rgba(0,0,0,0.22)',
          }}
        >
          Strategy · Identity · Web · Film
        </div>
      </div>

      <LensEffects grainOpacity={0} vignetteStrength={0.14} isLight />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 04: Floating Portfolio Galaxy + Playful Badges + Figma Box (Ref: row 2 cols 3-4)
// ---------------------------------------------------------------------------
const V_GALAXY = [
  { img: 'branding.webp', x: 54, y: 170, w: 430, h: 290, tag: 'Identity', c: '#10B981' },
  { img: '5.webp', x: 580, y: 150, w: 440, h: 290, tag: 'Campaigns', c: '#2563EB' },
  { img: 'coral.webp', x: 70, y: 520, w: 360, h: 240, tag: 'Direction', c: '#F47722' },
  { img: 'websites.webp', x: 640, y: 510, w: 380, h: 255, tag: 'Websites', c: '#38BDF8' },
  { img: 'wall-2.webp', x: 60, y: 1210, w: 440, h: 310, tag: 'Editorial', c: '#EF4444' },
  { img: 'digital-marketing.webp', x: 580, y: 1220, w: 440, h: 300, tag: 'Growth', c: '#DB2777' },
  { img: 'wall-1.webp', x: 260, y: 1570, w: 560, h: 240, tag: 'Systems', c: '#22C55E' },
];

const Scene04FigmaGalaxy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const boxIn = studioSpring(frame, fps, 6, SPRING_WHIP);
  const word = 'Built for real.';
  const chars = Math.max(
    1,
    Math.floor(interpolate(frame, [6, 56], [1, word.length], { easing: EASE_OUT_EXPO, extrapolateRight: 'clamp' })),
  );
  const blink = Math.floor(frame / 13) % 2 === 0;
  const drift = ambientDriftScale(frame, durationInFrames, 0.96, 1.04);

  return (
    <AbsoluteFill style={{ backgroundColor: '#050507', overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          filter: 'blur(110px)',
          background:
            'radial-gradient(520px circle at 25% 28%, rgba(16,185,129,0.3), transparent 65%), radial-gradient(520px circle at 78% 72%, rgba(219,39,119,0.32), transparent 66%), radial-gradient(480px circle at 52% 48%, rgba(67,56,202,0.42), transparent 62%)',
        }}
      />

      <AbsoluteFill style={{ transform: `scale(${drift.toFixed(4)})` }}>
        {V_GALAXY.map((c, idx) => {
          const prog = studioSpring(frame, fps, staggerDelay(idx, 3), SPRING_UI);
          const floatY = sineFloat(frame, fps, 14, 3.6 + (idx % 3) * 0.4, idx * 0.8);
          return (
            <div
              key={c.img}
              style={{
                position: 'absolute',
                left: c.x,
                top: c.y,
                width: c.w,
                height: c.h,
                borderRadius: 28,
                overflow: 'hidden',
                border: '1.5px solid rgba(255,255,255,0.2)',
                boxShadow: `0 28px 60px -18px rgba(0,0,0,0.85), 0 0 42px ${c.c}44`,
                transform: `translateY(${(interpolate(prog, [0, 1], [70, 0]) + floatY).toFixed(1)}px) scale(${(interpolate(prog, [0, 1], [0.82, 1]) * beatPulse(frame, fps, 124, 0.015)).toFixed(4)})`,
                opacity: interpolate(prog, [0, 0.3, 1], [0, 1, 0.96]),
              }}
            >
              <Img src={asset(c.img)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 50%, rgba(5,5,7,0.78) 100%)' }} />
              <div style={{ position: 'absolute', left: 18, right: 18, bottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: BODY, fontSize: 20, fontWeight: 600, color: '#FFFFFF' }}>{c.tag}</span>
                <span style={{ fontFamily: BODY, fontSize: 13, fontWeight: 600, color: '#FFFFFF', background: 'rgba(10,10,16,0.76)', border: '1px solid rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: 9999 }}>
                  Our work
                </span>
              </div>
            </div>
          );
        })}

        {/* Playful studio avatar reaction stickers (ref: frame_04) */}
        {[
          { emoji: '⚡', x: 465, y: 405, bg: '#F47722' },
          { emoji: '🎨', x: 840, y: 740, bg: '#22C55E' },
          { emoji: '✨', x: 110, y: 1110, bg: '#38BDF8' },
        ].map((st, idx) => (
          <div
            key={st.emoji}
            style={{
              position: 'absolute',
              left: st.x,
              top: st.y,
              width: 92,
              height: 92,
              borderRadius: 9999,
              backgroundColor: st.bg,
              border: '4px solid #FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 44,
              boxShadow: '0 16px 36px rgba(0,0,0,0.55)',
              transform: `translateY(${sineFloat(frame, fps, 12, 2.8, idx * 1.4).toFixed(1)}px) rotate(${Math.sin((frame / fps) * 2 + idx) * 8}deg)`,
            }}
          >
            {st.emoji}
          </div>
        ))}

        {/* Central Figma Selection Box */}
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', padding: '0 64px' }}>
          <div
            style={{
              position: 'relative',
              padding: '28px 46px',
              background: 'rgba(5,5,7,0.88)',
              backdropFilter: 'blur(22px)',
              border: '3px solid #38BDF8',
              boxShadow: '0 0 64px rgba(56,189,248,0.5)',
              transform: `scale(${interpolate(boxIn, [0, 1], [0.76, 1]).toFixed(4)})`,
              opacity: boxIn,
              textAlign: 'center',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: -36,
                left: -3,
                background: '#38BDF8',
                color: '#050507',
                fontFamily: MONO,
                fontSize: 16,
                fontWeight: 600,
                padding: '4px 14px',
                borderRadius: '6px 6px 0 0',
              }}
            >
              NO BORING TEMPLATES
            </div>
            {(['tl', 'tr', 'bl', 'br'] as const).map((k) => (
              <span
                key={k}
                style={{
                  position: 'absolute',
                  width: 16,
                  height: 16,
                  background: '#FFFFFF',
                  border: '3px solid #38BDF8',
                  borderRadius: 3,
                  top: k.startsWith('t') ? -9 : undefined,
                  bottom: k.startsWith('b') ? -9 : undefined,
                  left: k.endsWith('l') ? -9 : undefined,
                  right: k.endsWith('r') ? -9 : undefined,
                }}
              />
            ))}
            <div style={{ fontFamily: HEADING, fontSize: 92, fontWeight: 800, letterSpacing: '-0.04em', color: '#FFFFFF', lineHeight: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span>{word.slice(0, chars)}</span>
              <span style={{ display: 'inline-block', width: 7, height: 84, marginLeft: 8, background: blink ? '#F47722' : 'transparent' }} />
            </div>
            <div style={{ fontFamily: BODY, fontSize: 26, fontWeight: 500, color: 'rgba(255,255,255,0.75)', marginTop: 14 }}>
              No mixed messages. One studio.
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      <LensEffects grainOpacity={0} vignetteStrength={0.42} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 05: 3D Tilted Bento Wall w/ Platform Titles (Ref: sheet_part1 row 3 cols 1-2)
// ---------------------------------------------------------------------------
const BENTO_VERTICAL = [
  { img: 'coral.webp', title: 'Instagram' },
  { img: 'websites.webp', title: 'Web Design' },
  { img: 'branding.webp', title: 'Identity' },
  { img: '13.webp', title: 'UI / UX' },
  { img: 'digital-marketing.webp', title: 'Campaigns' },
  { img: 'reel-2.webp', title: 'Art Dir.' },
  { img: 'wall-4.webp', title: 'Stories' },
  { img: '6.webp', title: 'Social' },
  { img: 'wall-7.webp', title: 'Lookbooks' },
  { img: '5.webp', title: 'Launch Ads' },
  { img: 'wall-0.webp', title: 'Motion' },
  { img: 'reel-0.webp', title: 'Film' },
];

const Scene05TiltedBento: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const shiftX = interpolate(frame, [0, durationInFrames], [180, -240], { easing: EASE_IN_OUT_SILK, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const shiftY = interpolate(frame, [0, durationInFrames], [120, -340], { easing: EASE_IN_OUT_SILK, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const labels = ['Instagram', 'Websites', 'Campaigns'];
  const idx = Math.min(2, Math.floor((frame / durationInFrames) * 3));
  const labelLocal = frame % Math.floor(durationInFrames / 3);
  const pop = studioSpring(labelLocal, fps, 0, SPRING_WHIP);

  return (
    <AbsoluteFill style={{ backgroundColor: '#05060B', overflow: 'hidden' }}>
      <AbsoluteFill style={{ filter: 'blur(110px)', background: 'radial-gradient(760px circle at 50% 50%, rgba(79,70,229,0.44), transparent 64%), radial-gradient(600px circle at 25% 75%, rgba(244,119,34,0.28), transparent 65%)' }} />

      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', perspective: 1100 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 520px)',
            gap: 28,
            transform: `rotateX(28deg) rotateZ(-16deg) translate3d(${shiftX.toFixed(1)}px, ${shiftY.toFixed(1)}px, 0) scale(1.12)`,
          }}
        >
          {BENTO_VERTICAL.map((b, i) => (
            <div key={i} style={{ position: 'relative', height: 420, borderRadius: 34, overflow: 'hidden', border: '1.5px solid rgba(255,255,255,0.22)', boxShadow: '0 32px 64px rgba(0,0,0,0.8)' }}>
              <Img src={asset(b.img)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 50%, rgba(5,6,11,0.82) 100%)' }} />
              <div style={{ position: 'absolute', left: 26, right: 26, bottom: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: BODY, fontSize: 28, fontWeight: 700, color: '#FFFFFF' }}>{b.title}</span>
                <span style={{ fontFamily: BODY, fontSize: 16, fontWeight: 600, color: '#FFFFFF', background: 'rgba(10,10,18,0.82)', border: '1px solid rgba(255,255,255,0.22)', padding: '8px 18px', borderRadius: 9999 }}>
                  Explore
                </span>
              </div>
            </div>
          ))}
        </div>
      </AbsoluteFill>

      {/* Bold platform label cycling like reference Youtube / Facebook */}
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(ellipse 80% 24% at 50% 50%, rgba(5,6,11,0.72), transparent 100%)' }}>
        <div
          key={labels[idx]}
          style={{
            fontFamily: HEADING,
            fontSize: 128,
            fontWeight: 800,
            letterSpacing: '-0.04em',
            color: '#FFFFFF',
            fontStyle: 'italic',
            textShadow: '0 16px 56px rgba(0,0,0,0.95)',
            transform: `scale(${(interpolate(pop, [0, 1], [0.78, 1]) * beatPulse(frame, fps, 124, 0.025)).toFixed(4)})`,
          }}
        >
          {labels[idx]}
        </div>
      </AbsoluteFill>
      <LensEffects grainOpacity={0} vignetteStrength={0.44} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 06: Beat-Drop Dramatic Card "Our core reflects our craft." (Ref: row 3 col 3)
// ---------------------------------------------------------------------------
const Scene06CoreCraft: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const words = ['Our', 'core', 'reflects', 'our', 'craft.'];
  const drift = ambientDriftScale(frame, durationInFrames, 0.96, 1.05);

  return (
    <AbsoluteFill style={{ backgroundColor: '#050507', alignItems: 'center', justifyContent: 'center', padding: '0 84px', overflow: 'hidden' }}>
      <AbsoluteFill style={{ filter: 'blur(120px)', background: 'radial-gradient(600px circle at 50% 50%, rgba(26,158,116,0.22), transparent 65%)' }} />
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: 24,
          rowGap: 8,
          transform: `scale(${drift.toFixed(4)})`,
        }}
      >
        {words.map((w, i) => {
          const p = studioSpring(frame, fps, staggerDelay(i, 4), SPRING_EDITORIAL);
          return (
            <span
              key={w + i}
              style={{
                fontFamily: HEADING,
                fontSize: 102,
                fontWeight: 800,
                letterSpacing: '-0.04em',
                lineHeight: 1.02,
                color: w === 'craft.' ? '#F47722' : '#FAFAFA',
                opacity: p,
                transform: `translateY(${interpolate(p, [0, 1], [44, 0]).toFixed(1)}px)`,
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
      <LensEffects grainOpacity={0} vignetteStrength={0.5} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 07: Triple Tactile Pill Toggle Stack (Ref: sheet_part1 row 3 cols 4-5 + p2 r1 c1)
// ---------------------------------------------------------------------------
const Scene07TripleToggle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const toggles = [
    { label: 'Vision', kind: 'spark', enterAt: 42, snapAt: 80, side: 'left', color: '#F47722' },
    { label: 'Design', kind: 'pen', enterAt: 86, snapAt: 118, side: 'right', color: '#1D4ED8' },
    { label: 'Motion', kind: 'play', enterAt: 124, snapAt: 158, side: 'left', color: '#10B981' },
  ] as const;

  const exitBlur = interpolate(frame, [durationInFrames - 18, durationInFrames], [0, 1], { easing: EASE_IN_SNAP, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: '#EFEFEF', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 38,
          transform: `scale(${(1 + exitBlur * 0.14).toFixed(4)})`,
          filter: exitBlur > 0.05 ? `blur(${(exitBlur * 16).toFixed(1)}px)` : undefined,
        }}
      >
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: '0.22em', color: '#52525B', textTransform: 'uppercase', marginBottom: 14 }}>
          One Studio · Three Pillars
        </div>
        {toggles.map((tg) => {
          const e = studioSpring(frame, fps, tg.enterAt, SPRING_UI);
          const s = studioSpring(frame, fps, tg.snapAt, { stiffness: 280, damping: 20, mass: 0.8 });
          const isOn = frame >= tg.snapAt + 3;
          const knobLeft = tg.side === 'left' ? interpolate(s, [0, 1], [16, 368]) : interpolate(s, [0, 1], [368, 16]);
          return (
            <div
              key={tg.label}
              style={{
                position: 'relative',
                width: 520,
                height: 168,
                borderRadius: 9999,
                backgroundColor: isOn ? '#111827' : '#2E2E32',
                boxShadow: isOn
                  ? `0 28px 60px -16px ${tg.color}66, inset 0 2px 6px rgba(255,255,255,0.14)`
                  : '0 22px 44px -16px rgba(0,0,0,0.28)',
                transform: `translateY(${interpolate(e, [0, 1], [80, 0]).toFixed(1)}px) scale(${(interpolate(e, [0, 1], [0.78, 1]) * (isOn ? beatPulse(frame, fps, 124, 0.015) : 1)).toFixed(4)})`,
                opacity: e,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: knobLeft,
                  width: 136,
                  height: 136,
                  borderRadius: 9999,
                  backgroundColor: isOn ? tg.color : '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 54,
                  color: isOn ? '#FFFFFF' : '#111827',
                  boxShadow: '0 10px 26px rgba(0,0,0,0.28)',
                }}
              >
                {tg.kind === 'spark' ? (
                  <svg width="56" height="56" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
                  </svg>
                ) : tg.kind === 'pen' ? (
                  <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 19l7-7 3 3-7 7-3-3z" />
                    <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                    <circle cx="11" cy="11" r="2" fill="currentColor" stroke="none" />
                  </svg>
                ) : (
                  <svg width="54" height="54" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: 5 }}>
                    <path d="M6 4l15 8-15 8V4z" />
                  </svg>
                )}
              </div>
              <span
                style={{
                  position: 'absolute',
                  left: tg.side === 'left' ? (isOn ? 64 : undefined) : isOn ? undefined : 64,
                  right: tg.side === 'left' ? (isOn ? undefined : 64) : isOn ? 64 : undefined,
                  fontFamily: HEADING,
                  fontSize: 58,
                  fontWeight: 800,
                  letterSpacing: '-0.03em',
                  color: '#FFFFFF',
                }}
              >
                {tg.label}
              </span>
            </div>
          );
        })}
      </div>
      <LensEffects grainOpacity={0} vignetteStrength={0.12} isLight />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 08: 3D Floating White Browser Moodboard (Ref: sheet_part2 row 1 cols 2-5)
// ---------------------------------------------------------------------------
const BOARD_ITEMS = [
  { img: 'branding.webp', tag: 'Clear Brief', x: 36, y: 80, w: 380, h: 280 },
  { img: 'coral.webp', tag: 'Smart System', x: 452, y: 120, w: 390, h: 290 },
  { img: 'websites.webp', tag: 'Crisp UI', x: 48, y: 420, w: 390, h: 290 },
  { img: 'digital-marketing.webp', tag: 'Fast Build', x: 468, y: 468, w: 372, h: 270 },
  { img: 'wall-2.webp', tag: 'One Story', x: 180, y: 760, w: 520, h: 240 },
];

const Scene08BrowserBoard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const tiltIn = studioSpring(frame, fps, 2, SPRING_EDITORIAL);
  const rotY = interpolate(tiltIn, [0, 1], [-44, 0]);
  const rotX = interpolate(frame, [durationInFrames - 40, durationInFrames], [0, 10], { easing: EASE_IN_OUT_SILK, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: '#04090B', alignItems: 'center', justifyContent: 'center', perspective: 1300, overflow: 'hidden' }}>
      <AbsoluteFill style={{ filter: 'blur(120px)', background: 'radial-gradient(640px circle at 50% 50%, rgba(16,185,129,0.28), transparent 65%)' }} />

      {/* Top crisp header */}
      <div style={{ position: 'absolute', top: 150, left: 64, right: 64, textAlign: 'center' }}>
        <div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: '0.2em', color: '#34D399' }}>HOW WE WORK</div>
        <div style={{ fontFamily: HEADING, fontSize: 70, fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.035em', marginTop: 10 }}>
          One shared story.
        </div>
      </div>

      {/* Floating white canvas */}
      <div
        style={{
          position: 'relative',
          width: 888,
          height: 1060,
          marginTop: 160,
          borderRadius: 40,
          backgroundColor: '#FFFFFF',
          boxShadow: '0 40px 100px rgba(0,0,0,0.85), 0 0 80px rgba(16,185,129,0.22)',
          overflow: 'hidden',
          transform: `rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) scale(${beatPulse(frame, fps, 124, 0.014).toFixed(4)})`,
        }}
      >
        {/* Browser dots */}
        <div style={{ position: 'absolute', top: 22, left: 26, display: 'flex', gap: 10 }}>
          {['#EF4444', '#F59E0B', '#10B981'].map((col) => (
            <span key={col} style={{ width: 14, height: 14, borderRadius: 9999, background: col }} />
          ))}
        </div>

        {BOARD_ITEMS.map((item, idx) => {
          const p = studioSpring(frame, fps, 14 + staggerDelay(idx, 10), SPRING_WHIP);
          return (
            <div
              key={item.tag}
              style={{
                position: 'absolute',
                left: item.x,
                top: item.y,
                width: item.w,
                height: item.h,
                borderRadius: 24,
                overflow: 'hidden',
                boxShadow: '0 18px 36px -12px rgba(0,0,0,0.25)',
                transform: `scale(${interpolate(p, [0, 1], [0.4, 1]).toFixed(4)})`,
                opacity: p,
              }}
            >
              <Img src={asset(item.img)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div
                style={{
                  position: 'absolute',
                  left: 14,
                  bottom: 14,
                  background: '#EF4444',
                  color: '#FFFFFF',
                  fontFamily: BODY,
                  fontSize: 18,
                  fontWeight: 700,
                  padding: '6px 16px',
                  borderRadius: 9999,
                  boxShadow: '0 8px 18px rgba(239,68,68,0.45)',
                }}
              >
                {item.tag}
              </div>
            </div>
          );
        })}

        <LiveCursor fromX={720} fromY={920} toX={620} toY={280} moveStartFrame={40} moveDurationFrames={48} clickFrame={92} accentColor="#EF4444" />
      </div>
      <LensEffects grainOpacity={0} vignetteStrength={0.38} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 09: Rapid Multi-Color Kinetic Word-Wall STROBE (Ref: sheet_part2 row 2 cols 1-3!)
// ---------------------------------------------------------------------------
const STROBE_FLASHES = [
  { bg: '#E11D48', dim: 'rgba(60,4,18,0.72)', hi: '#FFFFFF', rows: ['dynamic design', 'creative minds', 'meets purpose'] },
  { bg: '#F47722', dim: 'rgba(54,18,2,0.72)', hi: '#FFFFFF', rows: ['flat concepts', 'we turn bold', 'into motion'] },
  { bg: '#0E0524', dim: 'rgba(168,85,247,0.85)', hi: '#FFFFFF', rows: ['bold ideas', 'living motion', 'stop the scroll'] },
  { bg: '#059669', dim: 'rgba(2,44,34,0.72)', hi: '#FFFFFF', rows: ['built to stand', 'out everywhere', 'every time'] },
];

const Scene09StrobeWall: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const sliceLen = durationInFrames / STROBE_FLASHES.length;
  const idx = Math.min(STROBE_FLASHES.length - 1, Math.floor(frame / sliceLen));
  const local = frame - idx * sliceLen;
  const fl = STROBE_FLASHES[idx];

  const popScale = interpolate(local, [0, 8], [1.14, 1.0], { easing: EASE_OUT_EXPO, extrapolateRight: 'clamp' });
  const r1 = interpolate(local, [0, sliceLen], [140, -180], { easing: EASE_IN_OUT_SILK });
  const r2 = interpolate(local, [0, sliceLen], [-140, 140], { easing: EASE_IN_OUT_SILK });
  const r3 = interpolate(local, [0, sliceLen], [160, -140], { easing: EASE_IN_OUT_SILK });

  const rowStyle: React.CSSProperties = {
    fontFamily: HEADING,
    fontSize: 228,
    fontWeight: 800,
    letterSpacing: '-0.045em',
    lineHeight: 0.94,
    whiteSpace: 'nowrap',
    textTransform: 'lowercase',
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: fl.bg,
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 34,
          transform: `scale(${(popScale * beatPulse(frame, fps, 124, 0.028)).toFixed(4)})`,
        }}
      >
        <div style={{ ...rowStyle, color: fl.dim, transform: `translateX(${r1.toFixed(1)}px)` }}>{fl.rows[0]}</div>
        <div style={{ ...rowStyle, color: fl.hi, transform: `translateX(${r2.toFixed(1)}px)` }}>{fl.rows[1]}</div>
        <div style={{ ...rowStyle, color: fl.dim, transform: `translateX(${r3.toFixed(1)}px)` }}>{fl.rows[2]}</div>
      </div>
      <LensEffects grainOpacity={0} vignetteStrength={0.22} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 10: Atmospheric Banner + Live Speech Bubble (Ref: sheet_part2 row 2 cols 4-5)
// ---------------------------------------------------------------------------
const Scene10SpeechBanner: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const text = 'Connecting your brand to the world.';
  const shown = Math.max(1, Math.floor(interpolate(frame, [10, durationInFrames - 40], [1, text.length], { easing: EASE_OUT_EXPO, extrapolateRight: 'clamp' })));
  const scale = ambientDriftScale(frame, durationInFrames, 1.0, 1.09);
  const bubbleIn = studioSpring(frame, fps, 6, SPRING_UI);

  return (
    <AbsoluteFill style={{ backgroundColor: '#050507', alignItems: 'center', justifyContent: 'center', padding: '0 64px' }}>
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 1520,
          borderRadius: 52,
          overflow: 'hidden',
          boxShadow: '0 40px 100px rgba(0,0,0,0.85)',
        }}
      >
        <Img
          src={asset('wall-4.webp')}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale.toFixed(4)})` }}
        />
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(5,5,7,0.3) 0%, rgba(5,5,7,0.18) 45%, rgba(5,5,7,0.84) 100%)' }} />

        {/* Speech bubble pill prompt matching reference */}
        <div
          style={{
            position: 'absolute',
            left: 52,
            right: 52,
            bottom: 120,
            background: '#FFFFFF',
            color: '#111827',
            borderRadius: 40,
            padding: '38px 42px',
            boxShadow: '0 30px 70px rgba(0,0,0,0.45)',
            transform: `translateY(${interpolate(bubbleIn, [0, 1], [60, 0]).toFixed(1)}px) scale(${interpolate(bubbleIn, [0, 1], [0.9, 1]).toFixed(4)})`,
            opacity: bubbleIn,
          }}
        >
          <div style={{ fontFamily: MONO, fontSize: 16, letterSpacing: '0.18em', color: '#F47722', marginBottom: 12 }}>
            BEYOND ONE · WORLDWIDE
          </div>
          <div style={{ fontFamily: BODY, fontSize: 40, fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1.25 }}>
            {text.slice(0, shown)}
          </div>
        </div>
      </div>
      <LensEffects grainOpacity={0} vignetteStrength={0.36} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 11: Concentric Orbital Brand Network (Ref: sheet_part2 row 3 cols 1-2)
// ---------------------------------------------------------------------------
const V_ORBIT_NODES = [
  { label: 'Brand', r: 225, speed: 0.42, start: 0.2, color: '#10B981', img: 'branding.webp', badge: '✦' },
  { label: 'Web', r: 225, speed: 0.42, start: 3.34, color: '#38BDF8', img: 'websites.webp', badge: '⚡' },
  { label: 'Social', r: 345, speed: -0.34, start: 1.0, color: '#F47722', img: 'coral.webp', badge: '♥' },
  { label: 'Ads', r: 345, speed: -0.34, start: 4.14, color: '#DB2777', img: 'digital-marketing.webp', badge: '↗' },
  { label: 'Film', r: 465, speed: 0.28, start: 2.3, color: '#A78BFA', img: 'reel-0.webp', badge: '▶' },
];

const Scene11OrbitNetwork: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const enter = studioSpring(frame, fps, 4, SPRING_EDITORIAL);

  return (
    <AbsoluteFill style={{ backgroundColor: '#050608', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <AbsoluteFill style={{ filter: 'blur(110px)', background: 'radial-gradient(540px circle at 50% 50%, rgba(29,78,216,0.34), transparent 64%), radial-gradient(520px circle at 50% 62%, rgba(16,185,129,0.22), transparent 68%)' }} />

      {[225, 345, 465].map((rad) => (
        <div
          key={rad}
          style={{
            position: 'absolute',
            width: rad * 2,
            height: rad * 2,
            borderRadius: 9999,
            border: '2px solid rgba(255,255,255,0.16)',
            transform: `scale(${enter.toFixed(4)})`,
          }}
        />
      ))}

      {/* Core Sphere */}
      <div
        style={{
          position: 'absolute',
          width: 230,
          height: 230,
          borderRadius: 9999,
          background: 'radial-gradient(circle at 32% 28%, #38BDF8 0%, #1D4ED8 50%, #07513F 100%)',
          boxShadow: '0 0 90px rgba(56,189,248,0.52), inset 0 4px 24px rgba(255,255,255,0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 32,
          transform: `scale(${(enter * beatPulse(frame, fps, 124, 0.025)).toFixed(4)})`,
        }}
      >
        <Img src={asset('beyond-one-logo.png')} style={{ width: '100%', height: 'auto' }} />
      </div>

      {/* Orbiting Avatar Nodes + Reaction Mini-Badges */}
      {V_ORBIT_NODES.map((n, i) => {
        const ang = n.start + t * n.speed;
        const x = Math.cos(ang) * n.r;
        const y = Math.sin(ang) * n.r;
        const p = studioSpring(frame, fps, staggerDelay(i, 5), SPRING_UI);
        return (
          <div
            key={n.label}
            style={{
              position: 'absolute',
              transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${p.toFixed(4)})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <div style={{ position: 'relative', width: 106, height: 106, borderRadius: 9999, padding: 6, background: n.color, boxShadow: `0 0 36px ${n.color}66` }}>
              <div style={{ width: '100%', height: '100%', borderRadius: 9999, overflow: 'hidden' }}>
                <Img src={asset(n.img)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <span
                style={{
                  position: 'absolute',
                  top: -6,
                  right: -6,
                  width: 34,
                  height: 34,
                  borderRadius: 9999,
                  background: '#FFFFFF',
                  color: '#111827',
                  fontSize: 18,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 6px 14px rgba(0,0,0,0.4)',
                }}
              >
                {n.badge}
              </span>
            </div>
            <span style={{ fontFamily: BODY, fontSize: 22, fontWeight: 700, color: '#FFFFFF', textShadow: '0 4px 12px rgba(0,0,0,0.85)' }}>
              {n.label}
            </span>
          </div>
        );
      })}

      {/* Bottom tagline */}
      <div style={{ position: 'absolute', bottom: 130, left: 72, right: 72, textAlign: 'center' }}>
        <div style={{ fontFamily: HEADING, fontSize: 54, fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.03em' }}>
          One coherent direction.
        </div>
        <div style={{ fontFamily: BODY, fontSize: 26, color: 'rgba(255,255,255,0.72)', marginTop: 10 }}>
          Connecting your brand everywhere people look.
        </div>
      </div>
      <LensEffects grainOpacity={0} vignetteStrength={0.44} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 12: Morphing Specular Glass Pill End Card (Ref: sheet_part2 row 3 cols 3-5)
// ---------------------------------------------------------------------------
const Scene12EndPillMorph: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const logoIn = studioSpring(frame, fps, 4, SPRING_EDITORIAL);
  const morphAt = Math.floor(durationInFrames * 0.48);
  const isUrl = frame >= morphAt;
  const morphPop = studioSpring(frame, fps, morphAt, SPRING_WHIP);
  const glint = interpolate((frame / fps) % 2.1, [0, 2.1], [-120, 240]);
  const drift = ambientDriftScale(frame, durationInFrames, 0.98, 1.04);

  return (
    <AbsoluteFill style={{ backgroundColor: '#050507', alignItems: 'center', justifyContent: 'center', padding: '0 72px', overflow: 'hidden' }}>
      <AbsoluteFill style={{ filter: 'blur(110px)', background: 'radial-gradient(640px circle at 50% 42%, rgba(244,119,34,0.28), transparent 62%), radial-gradient(620px circle at 50% 72%, rgba(7,81,63,0.4), transparent 68%)' }} />

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 46, transform: `scale(${drift.toFixed(4)})` }}>
        <Img
          src={asset('beyond-one-logo.png')}
          style={{ width: 520, height: 'auto', opacity: logoIn, transform: `translateY(${interpolate(logoIn, [0, 1], [34, 0]).toFixed(1)}px)` }}
        />

        <div style={{ fontFamily: HEADING, fontSize: 70, fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1.04, color: '#FAFAFA', textAlign: 'center', opacity: logoIn }}>
          Make your brand impossible to overlook.
        </div>

        {/* Morphing Specular Glass Pill */}
        <div
          style={{
            position: 'relative',
            padding: '28px 52px',
            borderRadius: 9999,
            background: 'rgba(18,19,26,0.9)',
            backdropFilter: 'blur(24px)',
            border: '1.5px solid rgba(255,255,255,0.34)',
            boxShadow: '0 24px 64px -14px rgba(0,0,0,0.85), 0 0 48px rgba(255,255,255,0.16), inset 0 1px 0 rgba(255,255,255,0.34)',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            transform: `scale(${(isUrl ? interpolate(morphPop, [0, 1], [0.88, 1]) : logoIn).toFixed(4)})`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(108deg, transparent ${glint - 28}%, rgba(255,255,255,0.42) ${glint}%, transparent ${glint + 28}%)`,
            }}
          />
          <span
            style={{
              position: 'relative',
              width: 18,
              height: 18,
              borderRadius: 9999,
              backgroundColor: '#F47722',
              boxShadow: '0 0 22px #F47722',
              flexShrink: 0,
            }}
          />
          <span
            style={{
              position: 'relative',
              fontFamily: isUrl ? MONO : BODY,
              fontSize: isUrl ? 28 : 36,
              fontWeight: 700,
              color: '#FFFFFF',
              letterSpacing: isUrl ? '0.01em' : '-0.02em',
            }}
          >
            {isUrl ? 'suryavignesh06.github.io/Beyond-one' : 'Start a project!'}
          </span>
        </div>

        <div style={{ fontFamily: BODY, fontSize: 26, fontWeight: 500, color: 'rgba(255,255,255,0.62)', textAlign: 'center' }}>
          Beyond One — Creative Studio
        </div>
      </div>

      <LensEffects grainOpacity={0} vignetteStrength={0.48} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Master 9:16 60s Vertical Composition (1080x1920 @ 60fps)
// ---------------------------------------------------------------------------
export const BeyondOneVerticalReel: React.FC<BeyondOneV2Props> = ({ timings }) => {
  const seg = (from: number, to: number) => ({
    from: Math.max(0, Math.round(from)),
    durationInFrames: Math.max(1, Math.round(to - from)),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#050507' }}>
      <Sequence {...seg(0, timings.s1End)} name="01 Intro Whip"><Scene01Intro /></Sequence>
      <Sequence {...seg(timings.s1End, timings.s2End)} name="02 Take Shape Flip"><Scene02TakeShapeFlip /></Sequence>
      <Sequence {...seg(timings.s2End, timings.s3End)} name="03 Service Pillars"><Scene03ServicePillars /></Sequence>
      <Sequence {...seg(timings.s3End, timings.s4End)} name="04 Figma Galaxy"><Scene04FigmaGalaxy /></Sequence>
      <Sequence {...seg(timings.s4End, timings.s5End)} name="05 Tilted Bento"><Scene05TiltedBento /></Sequence>
      <Sequence {...seg(timings.s5End, timings.s6End)} name="06 Core Craft"><Scene06CoreCraft /></Sequence>
      <Sequence {...seg(timings.s6End, timings.s7End)} name="07 Triple Toggle"><Scene07TripleToggle /></Sequence>
      <Sequence {...seg(timings.s7End, timings.s8End)} name="08 Browser Board"><Scene08BrowserBoard /></Sequence>
      <Sequence {...seg(timings.s8End, timings.s9End)} name="09 Strobe Word Wall"><Scene09StrobeWall /></Sequence>
      <Sequence {...seg(timings.s9End, timings.s10End)} name="10 Speech Banner"><Scene10SpeechBanner /></Sequence>
      <Sequence {...seg(timings.s10End, timings.s11End)} name="11 Orbit Network"><Scene11OrbitNetwork /></Sequence>
      <Sequence {...seg(timings.s11End, timings.s12End)} name="12 Specular End Pill"><Scene12EndPillMorph /></Sequence>
    </AbsoluteFill>
  );
};
