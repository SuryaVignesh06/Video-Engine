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

export const BeyondOneSceneTimingSchema = z.object({
  s1Start: z.number(),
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
});

export const BeyondOnePropsSchema = z.object({
  timings: BeyondOneSceneTimingSchema,
});

export type BeyondOneSceneTiming = z.infer<typeof BeyondOneSceneTimingSchema>;
export type BeyondOneProps = z.infer<typeof BeyondOnePropsSchema>;

export const DEFAULT_BEYOND_ONE_TIMINGS: BeyondOneSceneTiming = {
  s1Start: 0,
  s1End: 95,
  s2End: 229,
  s3End: 606,
  s4End: 787,
  s5End: 999,
  s6End: 1167,
  s7End: 1338,
  s8End: 1530,
  s9End: 1821,
  s10End: 2172,
};

const asset = (name: string) => staticFile(`beyond-one/${name}`);

// ---------------------------------------------------------------------------
// Scene 1: Obsidian Minimalist Logo Intro (Ref: frame_01)
// ---------------------------------------------------------------------------
const Scene1LogoIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enter = studioSpring(frame, fps, 6, SPRING_EDITORIAL);
  const exit = interpolate(frame, [durationInFrames - 18, durationInFrames], [0, 1], {
    easing: EASE_IN_SNAP,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const drift = ambientDriftScale(frame, durationInFrames, 0.96, 1.035);
  const glowBreathe = 0.55 + Math.sin((frame / fps) * 2.1) * 0.16;

  return (
    <AbsoluteFill style={{ backgroundColor: '#050507', overflow: 'hidden' }}>
      {/* Soft obsidian ambient glow */}
      <AbsoluteFill
        style={{
          opacity: glowBreathe,
          filter: 'blur(90px)',
          background:
            'radial-gradient(620px circle at 50% 62%, rgba(244,119,34,0.22), transparent 62%), radial-gradient(700px circle at 30% 35%, rgba(7,81,63,0.34), transparent 68%)',
        }}
      />

      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 28,
            transform: `scale(${(interpolate(enter, [0, 1], [0.88, 1]) * drift * (1 + exit * 0.08)).toFixed(4)})`,
            opacity: interpolate(enter, [0, 0.4, 1], [0, 1, 1]) * (1 - exit),
            filter: `blur(${(exit * 10).toFixed(2)}px)`,
          }}
        >
          <Img
            src={asset('beyond-one-logo.png')}
            style={{
              width: 470,
              height: 'auto',
              filter: 'drop-shadow(0 18px 44px rgba(0,0,0,0.65))',
            }}
          />
          <div
            style={{
              fontFamily: FONT_FAMILIES.jetbrains,
              fontSize: 15,
              fontWeight: 500,
              letterSpacing: '0.32em',
              color: 'rgba(255,255,255,0.62)',
              textTransform: 'uppercase',
            }}
          >
            Creative Studio · Brand · Web · Film
          </div>
        </div>
      </AbsoluteFill>
      <LensEffects grainOpacity={0} vignetteStrength={0.5} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Scene 2: "take shape." + 3D Tilted Showcase Mockup (Ref: frame_02)
// ---------------------------------------------------------------------------
const Scene2TakeShape: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const w1 = studioSpring(frame, fps, 4, SPRING_EDITORIAL);
  const w2 = studioSpring(frame, fps, 11, SPRING_EDITORIAL);
  const panelIn = studioSpring(frame, fps, 6, SPRING_UI);
  const scrollY = interpolate(frame, [0, durationInFrames], [40, -240], {
    easing: EASE_IN_OUT_SILK,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const drift = ambientDriftScale(frame, durationInFrames, 1.0, 1.045);

  const tiles = [
    'branding.webp',
    'coral.webp',
    'reel-2.webp',
    'websites.webp',
    'digital-marketing.webp',
    'wall-1.webp',
    '2.webp',
    'reel-4.webp',
    'wall-4.webp',
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: '#060709', overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          filter: 'blur(90px)',
          background:
            'radial-gradient(640px circle at 76% 52%, rgba(244,119,34,0.28), transparent 64%), radial-gradient(560px circle at 24% 80%, rgba(26,158,116,0.2), transparent 68%)',
        }}
      />

      <AbsoluteFill
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 100px 0 130px',
          transform: `scale(${drift.toFixed(4)})`,
        }}
      >
        {/* Left staggered editorial headline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, zIndex: 10 }}>
          <span
            style={{
              fontFamily: FONT_FAMILIES.jetbrains,
              fontSize: 13,
              letterSpacing: '0.2em',
              color: '#F47722',
              marginBottom: 18,
              textTransform: 'uppercase',
            }}
          >
            [01] · Beyond One
          </span>
          <div
            style={{
              fontFamily: FONT_FAMILIES.dmSans,
              fontSize: 118,
              fontWeight: 700,
              letterSpacing: '-0.045em',
              lineHeight: 0.94,
              color: '#FAFAFA',
              transform: `translateY(${interpolate(w1, [0, 1], [54, 0]).toFixed(1)}px)`,
              opacity: w1,
            }}
          >
            take
          </div>
          <div
            style={{
              fontFamily: FONT_FAMILIES.dmSans,
              fontSize: 118,
              fontWeight: 800,
              letterSpacing: '-0.045em',
              lineHeight: 0.94,
              color: '#FAFAFA',
              paddingLeft: 82,
              transform: `translateY(${interpolate(w2, [0, 1], [58, 0]).toFixed(1)}px)`,
              opacity: w2,
            }}
          >
            shape<span style={{ color: '#F47722' }}>.</span>
          </div>
          <div
            style={{
              fontFamily: FONT_FAMILIES.dmSans,
              fontSize: 22,
              fontWeight: 400,
              color: 'rgba(255,255,255,0.68)',
              marginTop: 28,
              maxWidth: 420,
              lineHeight: 1.45,
              opacity: interpolate(w2, [0, 1], [0, 1]),
            }}
          >
            Where bold ideas become identities impossible to overlook.
          </div>
        </div>

        {/* Right glowing tilted feed frame */}
        <div
          style={{
            width: 820,
            height: 760,
            borderRadius: 48,
            background: '#FFFFFF',
            padding: 28,
            overflow: 'hidden',
            boxShadow:
              '0 38px 90px -20px rgba(0,0,0,0.75), 0 0 80px -10px rgba(244,119,34,0.34)',
            transform: `translateX(${interpolate(panelIn, [0, 1], [220, 0]).toFixed(1)}px) perspective(1100px) rotateY(-12deg) rotateZ(-3deg)`,
            opacity: panelIn,
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 18,
              transform: `translateY(${scrollY.toFixed(1)}px) rotate(-6deg) scale(1.12)`,
            }}
          >
            {tiles.map((img, i) => (
              <div
                key={`${img}-${i}`}
                style={{
                  borderRadius: 20,
                  overflow: 'hidden',
                  background: '#F4F4F5',
                  boxShadow: '0 14px 28px -12px rgba(0,0,0,0.18)',
                  height: 290,
                }}
              >
                <Img
                  src={asset(img)}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            ))}
          </div>
        </div>
      </AbsoluteFill>
      <LensEffects grainOpacity={0} vignetteStrength={0.42} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Scene 3: Multi-Colored Staggered Service Pillars Wall (Ref: frame_03)
// ---------------------------------------------------------------------------
interface PillarSpec {
  label: string;
  bg: string;
  fg: string;
  img: string;
  topOffset: number;
  heightPct: number;
}

const SERVICE_PILLARS: PillarSpec[] = [
  { label: 'Brand\nStrategy', bg: '#F59E0B', fg: '#111827', img: 'branding.webp', topOffset: 100, heightPct: 86 },
  { label: 'Packaging\n& Print', bg: '#E7E5E4', fg: '#111827', img: '2.webp', topOffset: 24, heightPct: 92 },
  { label: 'Logo\nDesign', bg: '#22C55E', fg: '#052E16', img: 'reel-4.webp', topOffset: 82, heightPct: 88 },
  { label: 'Visual\nIdentity', bg: '#F47722', fg: '#FFFFFF', img: 'coral.webp', topOffset: 18, heightPct: 94 },
  { label: 'UI & UX\nDesign', bg: '#38BDF8', fg: '#0C4A6E', img: '13.webp', topOffset: 94, heightPct: 86 },
  { label: 'Campaign\nCreative', bg: '#EF4444', fg: '#FFFFFF', img: 'digital-marketing.webp', topOffset: 44, heightPct: 90 },
  { label: 'Motion &\nFilm', bg: '#A855F7', fg: '#FFFFFF', img: 'reel-0.webp', topOffset: 112, heightPct: 84 },
  { label: 'Web\nSystems', bg: '#1D4ED8', fg: '#FFFFFF', img: 'websites.webp', topOffset: 28, heightPct: 92 },
  { label: 'Social\nGrowth', bg: '#A3E635', fg: '#1A2E05', img: 'wall-0.webp', topOffset: 68, heightPct: 88 },
];

const Scene3ServicePillars: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const panX = interpolate(frame, [0, durationInFrames], [40, -110], {
    easing: EASE_IN_OUT_SILK,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#F6F6F4', overflow: 'hidden' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'stretch',
          gap: 14,
          width: 2140,
          height: '100%',
          padding: '0 24px',
          transform: `translateX(${panX.toFixed(1)}px)`,
        }}
      >
        {SERVICE_PILLARS.map((p, idx) => {
          const prog = studioSpring(frame, fps, staggerDelay(idx, 3), SPRING_WHIP);
          const slideY = interpolate(prog, [0, 1], [idx % 2 === 0 ? 480 : -480, 0]);
          const bob = sineFloat(frame, fps, 9, 3.6 + (idx % 3) * 0.4, idx * 0.8);

          return (
            <div
              key={p.label}
              style={{
                flex: 1,
                marginTop: p.topOffset,
                height: `${p.heightPct}%`,
                borderRadius: 20,
                backgroundColor: p.bg,
                color: p.fg,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '28px 16px 18px',
                overflow: 'hidden',
                boxShadow: '0 24px 50px -18px rgba(0,0,0,0.22)',
                transform: `translateY(${(slideY + bob).toFixed(1)}px)`,
                opacity: interpolate(prog, [0, 0.25, 1], [0, 1, 1]),
              }}
            >
              <div
                style={{
                  fontFamily: FONT_FAMILIES.dmSans,
                  fontSize: 22,
                  fontWeight: 700,
                  letterSpacing: '-0.025em',
                  lineHeight: 1.15,
                  textAlign: 'center',
                  whiteSpace: 'pre-line',
                }}
              >
                {p.label}
              </div>

              <div
                style={{
                  height: '72%',
                  borderRadius: 14,
                  overflow: 'hidden',
                  boxShadow: '0 14px 28px -12px rgba(0,0,0,0.3)',
                }}
              >
                <Img
                  src={asset(p.img)}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: `scale(${ambientDriftScale(frame, durationInFrames, 1.04, 1.12).toFixed(4)})`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <LensEffects grainOpacity={0} vignetteStrength={0.18} isLight />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Scene 4: Floating Portfolio Galaxy + Figma Selection Box (Ref: frame_04)
// ---------------------------------------------------------------------------
const GALAXY_CARDS = [
  { img: 'branding.webp', x: 140, y: 150, w: 300, h: 210, tag: 'Identity', accent: '#10B981' },
  { img: '5.webp', x: 640, y: 80, w: 330, h: 215, tag: 'Campaigns', accent: '#2563EB' },
  { img: 'coral.webp', x: 1180, y: 76, w: 340, h: 205, tag: 'Direction', accent: '#F47722' },
  { img: 'websites.webp', x: 1470, y: 400, w: 330, h: 225, tag: 'Websites', accent: '#38BDF8' },
  { img: 'wall-2.webp', x: 210, y: 690, w: 320, h: 225, tag: 'Editorial', accent: '#EF4444' },
  { img: 'wall-1.webp', x: 760, y: 720, w: 280, h: 235, tag: 'Systems', accent: '#22C55E' },
  { img: 'digital-marketing.webp', x: 1210, y: 690, w: 340, h: 220, tag: 'Growth', accent: '#DB2777' },
];

const Scene4FigmaGalaxy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const boxIn = studioSpring(frame, fps, 6, SPRING_WHIP);
  const fullPhrase = 'Built for bold';
  const charsShown = Math.min(
    fullPhrase.length,
    Math.max(1, Math.floor(interpolate(frame, [4, 48], [1, fullPhrase.length], { easing: EASE_OUT_EXPO, extrapolateRight: 'clamp' }))),
  );
  const typedText = fullPhrase.slice(0, charsShown);
  const cursorBlink = Math.floor(frame / 14) % 2 === 0;
  const drift = ambientDriftScale(frame, durationInFrames, 0.98, 1.05);

  return (
    <AbsoluteFill style={{ backgroundColor: '#050507', overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          filter: 'blur(95px)',
          background:
            'radial-gradient(500px circle at 24% 30%, rgba(16,185,129,0.28), transparent 65%), radial-gradient(520px circle at 76% 64%, rgba(219,39,119,0.26), transparent 66%), radial-gradient(480px circle at 54% 25%, rgba(67,56,202,0.34), transparent 65%)',
        }}
      />

      <AbsoluteFill style={{ transform: `scale(${drift.toFixed(4)})` }}>
        {GALAXY_CARDS.map((c, idx) => {
          const prog = studioSpring(frame, fps, staggerDelay(idx, 3), SPRING_UI);
          const floatY = sineFloat(frame, fps, 10, 4.0 + (idx % 3) * 0.5, idx * 0.9);
          return (
            <div
              key={c.img}
              style={{
                position: 'absolute',
                left: c.x,
                top: c.y,
                width: c.w,
                height: c.h,
                borderRadius: 24,
                overflow: 'hidden',
                border: '1px solid rgba(255,255,255,0.16)',
                boxShadow: `0 26px 56px -18px rgba(0,0,0,0.8), 0 0 36px ${c.accent}33`,
                transform: `translateY(${(interpolate(prog, [0, 1], [56, 0]) + floatY).toFixed(1)}px) scale(${interpolate(prog, [0, 1], [0.85, 1]).toFixed(4)})`,
                opacity: interpolate(prog, [0, 0.35, 1], [0, 0.9, 0.92]),
              }}
            >
              <Img src={asset(c.img)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, transparent 52%, rgba(5,5,7,0.78) 100%)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: 16,
                  bottom: 14,
                  right: 16,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ fontFamily: FONT_FAMILIES.dmSans, fontSize: 16, fontWeight: 600, color: '#FFFFFF' }}>
                  {c.tag}
                </span>
                <span
                  style={{
                    fontFamily: FONT_FAMILIES.jetbrains,
                    fontSize: 11,
                    color: '#FFFFFF',
                    background: 'rgba(10,10,14,0.72)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    padding: '4px 10px',
                    borderRadius: 9999,
                  }}
                >
                  Our work
                </span>
              </div>
            </div>
          );
        })}

        {/* Central Figma Selection Box */}
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <div
            style={{
              position: 'relative',
              padding: '22px 44px',
              background: 'rgba(5, 5, 7, 0.82)',
              backdropFilter: 'blur(20px)',
              border: '2.5px solid #38BDF8',
              boxShadow: '0 0 0 1px rgba(0,0,0,0.6), 0 0 54px rgba(56,189,248,0.42)',
              transform: `scale(${interpolate(boxIn, [0, 1], [0.8, 1]).toFixed(4)})`,
              opacity: boxIn,
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: -32,
                left: -2,
                background: '#38BDF8',
                color: '#050507',
                fontFamily: FONT_FAMILIES.jetbrains,
                fontSize: 13,
                fontWeight: 600,
                padding: '3px 10px',
                borderRadius: '5px 5px 0 0',
                letterSpacing: '0.06em',
              }}
            >
              BEYOND ONE · HERO
            </div>
            {(['topLeft', 'topRight', 'botLeft', 'botRight'] as const).map((corner) => (
              <span
                key={corner}
                style={{
                  position: 'absolute',
                  width: 13,
                  height: 13,
                  background: '#FFFFFF',
                  border: '2.5px solid #38BDF8',
                  borderRadius: 2,
                  top: corner.startsWith('top') ? -7 : undefined,
                  bottom: corner.startsWith('bot') ? -7 : undefined,
                  left: corner.endsWith('Left') ? -7 : undefined,
                  right: corner.endsWith('Right') ? -7 : undefined,
                }}
              />
            ))}
            <div
              style={{
                fontFamily: FONT_FAMILIES.dmSans,
                fontSize: 82,
                fontWeight: 700,
                letterSpacing: '-0.04em',
                color: '#FFFFFF',
                lineHeight: 1,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <span>{typedText}</span>
              <span
                style={{
                  display: 'inline-block',
                  width: 5,
                  height: 76,
                  marginLeft: 6,
                  backgroundColor: cursorBlink ? '#F47722' : 'transparent',
                }}
              />
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      <LensEffects grainOpacity={0} vignetteStrength={0.46} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Scene 5: 3D Perspective Tilted Bento Showcase Grid (Ref: frame_05)
// ---------------------------------------------------------------------------
const BENTO_IMGS = [
  { img: 'branding.webp', title: 'Brand Systems' },
  { img: 'coral.webp', title: 'Campaign Film' },
  { img: 'websites.webp', title: 'Web Builds' },
  { img: '13.webp', title: 'Digital Craft' },
  { img: 'digital-marketing.webp', title: 'Launch Ads' },
  { img: 'reel-2.webp', title: 'Art Direction' },
  { img: 'wall-4.webp', title: 'Editorial' },
  { img: '6.webp', title: 'Social Stories' },
  { img: 'wall-7.webp', title: 'Lookbooks' },
];

const Scene5TiltedBento: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const shiftX = interpolate(frame, [0, durationInFrames], [120, -140], {
    easing: EASE_IN_OUT_SILK,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const shiftY = interpolate(frame, [0, durationInFrames], [40, -90], {
    easing: EASE_IN_OUT_SILK,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#05060B', overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          filter: 'blur(90px)',
          background:
            'radial-gradient(760px circle at 50% 50%, rgba(79,70,229,0.38), transparent 64%), radial-gradient(500px circle at 80% 75%, rgba(244,119,34,0.22), transparent 65%)',
        }}
      />

      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          perspective: 1100,
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 500px)',
            gap: 28,
            transform: `rotateX(30deg) rotateZ(-18deg) translate3d(${shiftX.toFixed(1)}px, ${shiftY.toFixed(1)}px, 0) scale(1.16)`,
          }}
        >
          {BENTO_IMGS.map((b, i) => (
            <div
              key={`${b.img}-${i}`}
              style={{
                position: 'relative',
                height: 300,
                borderRadius: 28,
                overflow: 'hidden',
                border: '1px solid rgba(255,255,255,0.18)',
                boxShadow: '0 32px 60px -18px rgba(0,0,0,0.85)',
              }}
            >
              <Img src={asset(b.img)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, transparent 48%, rgba(5,6,11,0.78) 100%)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: 22,
                  right: 22,
                  bottom: 18,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ fontFamily: FONT_FAMILIES.dmSans, fontSize: 22, fontWeight: 700, color: '#FFFFFF' }}>
                  {b.title}
                </span>
                <span
                  style={{
                    fontFamily: FONT_FAMILIES.dmSans,
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#FFFFFF',
                    background: 'rgba(10,10,18,0.78)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    padding: '6px 14px',
                    borderRadius: 9999,
                  }}
                >
                  Explore more
                </span>
              </div>
            </div>
          ))}
        </div>
      </AbsoluteFill>

      {/* Center overlay banner with subtle scrim for magazine legibility */}
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse 62% 32% at 50% 50%, rgba(5,6,11,0.62) 0%, rgba(5,6,11,0.22) 55%, transparent 100%)',
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILIES.dmSans,
            fontSize: 98,
            fontWeight: 800,
            letterSpacing: '-0.04em',
            color: '#FFFFFF',
            fontStyle: 'italic',
            textShadow: '0 14px 48px rgba(0,0,0,0.92)',
            opacity: interpolate(frame, [10, 32], [0, 1], { easing: EASE_OUT_EXPO, extrapolateRight: 'clamp' }),
          }}
        >
          First scroll to enquiry.
        </div>
      </AbsoluteFill>
      <LensEffects grainOpacity={0} vignetteStrength={0.44} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Scene 6: High-Key Off-White Studio Pill Toggle Switch (Ref: frame_06)
// ---------------------------------------------------------------------------
const Scene6PillToggle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const toggleFrame = Math.floor(durationInFrames * 0.42);
  const flip = studioSpring(frame, fps, toggleFrame, { stiffness: 280, damping: 20, mass: 0.85 });
  const enter = studioSpring(frame, fps, 2, SPRING_UI);
  const knobX = interpolate(flip, [0, 1], [0, 186]);
  const isOn = frame >= toggleFrame + 4;

  return (
    <AbsoluteFill style={{ backgroundColor: '#EFEFEF', alignItems: 'center', justifyContent: 'center' }}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 36,
          transform: `scale(${(interpolate(enter, [0, 1], [0.85, 1]) * ambientDriftScale(frame, durationInFrames, 1.0, 1.06)).toFixed(4)})`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILIES.jetbrains,
            fontSize: 15,
            letterSpacing: '0.2em',
            color: '#52525B',
            textTransform: 'uppercase',
          }}
        >
          One Studio · One Coherent Direction
        </div>

        {/* Oversized Tactile Toggle */}
        <div
          style={{
            position: 'relative',
            width: 390,
            height: 156,
            borderRadius: 9999,
            backgroundColor: isOn ? '#111827' : '#262626',
            boxShadow: isOn
              ? '0 28px 60px -16px rgba(244,119,34,0.42), inset 0 2px 6px rgba(255,255,255,0.12)'
              : '0 26px 52px -18px rgba(0,0,0,0.32), inset 0 2px 6px rgba(255,255,255,0.1)',
            padding: 18,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Knob */}
          <div
            style={{
              position: 'absolute',
              left: 18 + knobX,
              width: 120,
              height: 120,
              borderRadius: 9999,
              backgroundColor: isOn ? '#F47722' : '#FFFFFF',
              boxShadow: '0 10px 26px rgba(0,0,0,0.28)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                width: 44,
                height: 18,
                borderRadius: 9999,
                backgroundColor: isOn ? '#FFFFFF' : '#111827',
              }}
            />
          </div>

          <span
            style={{
              position: 'absolute',
              left: isOn ? 48 : undefined,
              right: isOn ? undefined : 46,
              fontFamily: FONT_FAMILIES.dmSans,
              fontSize: 38,
              fontWeight: 700,
              letterSpacing: '-0.03em',
              color: '#FFFFFF',
            }}
          >
            {isOn ? 'Vision' : 'Idea'}
          </span>
        </div>
      </div>

      <LiveCursor
        fromX={760}
        fromY={790}
        toX={960}
        toY={585}
        moveStartFrame={Math.max(4, toggleFrame - 34)}
        moveDurationFrames={30}
        clickFrame={toggleFrame}
        accentColor="#F47722"
      />
      <LensEffects grainOpacity={0} vignetteStrength={0.14} isLight />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Scene 7: Luminous Obsidian Spotlight Orb (Ref: frame_07)
// ---------------------------------------------------------------------------
const Scene7SpotlightOrb: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const orbScale = studioSpring(frame, fps, 2, SPRING_EDITORIAL);
  const t1 = studioSpring(frame, fps, 8, SPRING_EDITORIAL);
  const t2 = studioSpring(frame, fps, 22, SPRING_WHIP);
  const drift = ambientDriftScale(frame, durationInFrames, 1.0, 1.06);

  return (
    <AbsoluteFill style={{ backgroundColor: '#050507', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <div
        style={{
          position: 'relative',
          width: 680,
          height: 680,
          borderRadius: 9999,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background:
            'radial-gradient(circle at 30% 34%, rgba(255,255,255,0.22) 0%, rgba(160,160,180,0.08) 38%, rgba(5,5,7,0.92) 72%)',
          boxShadow:
            'inset 18px 18px 60px rgba(255,255,255,0.14), 0 0 110px rgba(255,255,255,0.08)',
          transform: `scale(${(interpolate(orbScale, [0, 1], [0.65, 1]) * drift).toFixed(4)})`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILIES.dmSans,
            fontSize: 34,
            fontWeight: 500,
            color: 'rgba(255,255,255,0.82)',
            marginBottom: 8,
            opacity: t1,
            transform: `translateY(${interpolate(t1, [0, 1], [24, 0]).toFixed(1)}px)`,
          }}
        >
          make them stop and
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILIES.dmSans,
            fontSize: 112,
            fontWeight: 800,
            letterSpacing: '-0.045em',
            color: '#FFFFFF',
            textShadow: '0 0 42px rgba(255,255,255,0.45)',
            opacity: t2,
            transform: `scale(${interpolate(t2, [0, 1], [0.8, 1]).toFixed(4)})`,
          }}
        >
          “stare.”
        </div>
      </div>
      <LensEffects grainOpacity={0} vignetteStrength={0.58} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Scene 8: Saturated Signal Orange Kinetic Word Wall (Ref: frame_09)
// ---------------------------------------------------------------------------
const Scene8OrangeKineticWall: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const row1X = interpolate(frame, [0, durationInFrames], [120, -240], {
    easing: EASE_IN_OUT_SILK,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const row2X = interpolate(frame, [0, durationInFrames], [-140, 180], {
    easing: EASE_IN_OUT_SILK,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const row3X = interpolate(frame, [0, durationInFrames], [160, -220], {
    easing: EASE_IN_OUT_SILK,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const baseRow: React.CSSProperties = {
    fontFamily: FONT_FAMILIES.dmSans,
    fontSize: 280,
    fontWeight: 800,
    letterSpacing: '-0.05em',
    lineHeight: 0.9,
    whiteSpace: 'nowrap',
    color: 'rgba(20, 8, 2, 0.72)',
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#F47722',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ ...baseRow, transform: `translateX(${row1X.toFixed(1)}px)` }}>
          from flat concept
        </div>
        <div style={{ ...baseRow, transform: `translateX(${row2X.toFixed(1)}px)` }}>
          we <span style={{ color: '#FFFFFF' }}>turn</span> ideas
        </div>
        <div style={{ ...baseRow, transform: `translateX(${row3X.toFixed(1)}px)` }}>
          into <span style={{ color: '#FFFFFF' }}>motion</span>
        </div>
      </div>
      <LensEffects grainOpacity={0} vignetteStrength={0.28} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Scene 9: Concentric Orbital Brand Ecosystem (Ref: frame_11)
// ---------------------------------------------------------------------------
const ORBIT_NODES = [
  { label: 'Brand', radius: 195, speed: 0.42, startAngle: 0.1, color: '#10B981', img: 'branding.webp' },
  { label: 'Web', radius: 195, speed: 0.42, startAngle: 3.24, color: '#38BDF8', img: 'websites.webp' },
  { label: 'Social', radius: 300, speed: -0.34, startAngle: 1.05, color: '#F47722', img: 'coral.webp' },
  { label: 'Ads', radius: 300, speed: -0.34, startAngle: 4.19, color: '#DB2777', img: 'digital-marketing.webp' },
  { label: 'Film', radius: 405, speed: 0.28, startAngle: 2.15, color: '#A78BFA', img: 'reel-0.webp' },
];

const Scene9BrandOrbit: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const enter = studioSpring(frame, fps, 4, SPRING_EDITORIAL);

  return (
    <AbsoluteFill style={{ backgroundColor: '#050608', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          filter: 'blur(90px)',
          background:
            'radial-gradient(480px circle at 50% 50%, rgba(26,31,251,0.28), transparent 64%), radial-gradient(520px circle at 48% 58%, rgba(16,185,129,0.18), transparent 68%)',
        }}
      />

      {/* Orbital Rings */}
      {[195, 300, 405].map((r) => (
        <div
          key={r}
          style={{
            position: 'absolute',
            width: r * 2,
            height: r * 2,
            borderRadius: 9999,
            border: '1.5px solid rgba(255,255,255,0.14)',
            transform: `scale(${enter.toFixed(4)})`,
          }}
        />
      ))}

      {/* Central Core */}
      <div
        style={{
          position: 'absolute',
          width: 190,
          height: 190,
          borderRadius: 9999,
          background: 'radial-gradient(circle at 35% 30%, #38BDF8 0%, #1D4ED8 48%, #07513F 100%)',
          boxShadow: '0 0 80px rgba(56,189,248,0.45), inset 0 2px 18px rgba(255,255,255,0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          transform: `scale(${enter.toFixed(4)})`,
        }}
      >
        <Img src={asset('beyond-one-logo.png')} style={{ width: '100%', height: 'auto' }} />
      </div>

      {/* Orbiting Touchpoints */}
      {ORBIT_NODES.map((n, i) => {
        const ang = n.startAngle + t * n.speed;
        const x = Math.cos(ang) * n.radius;
        const y = Math.sin(ang) * n.radius;
        const nodeIn = studioSpring(frame, fps, staggerDelay(i, 4), SPRING_UI);

        return (
          <div
            key={n.label}
            style={{
              position: 'absolute',
              transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${nodeIn.toFixed(4)})`,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 18px 8px 8px',
              borderRadius: 9999,
              background: 'rgba(14, 15, 22, 0.88)',
              backdropFilter: 'blur(16px)',
              border: `1.5px solid ${n.color}88`,
              boxShadow: `0 12px 30px rgba(0,0,0,0.6), 0 0 24px ${n.color}38`,
            }}
          >
            <div style={{ width: 42, height: 42, borderRadius: 9999, overflow: 'hidden' }}>
              <Img src={asset(n.img)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <span style={{ fontFamily: FONT_FAMILIES.dmSans, fontSize: 18, fontWeight: 700, color: '#FFFFFF' }}>
              {n.label}
            </span>
          </div>
        );
      })}

      <div
        style={{
          position: 'absolute',
          bottom: 58,
          fontFamily: FONT_FAMILIES.dmSans,
          fontSize: 28,
          fontWeight: 600,
          color: 'rgba(255,255,255,0.88)',
          letterSpacing: '-0.02em',
        }}
      >
        One coherent direction — everywhere people look.
      </div>
      <LensEffects grainOpacity={0} vignetteStrength={0.48} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Scene 10: Obsidian End-Card Specular Glass Pill CTA (Ref: frame_12)
// ---------------------------------------------------------------------------
const Scene10EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enter = studioSpring(frame, fps, 4, SPRING_EDITORIAL);
  const pillIn = studioSpring(frame, fps, 22, SPRING_UI);
  const sheen = interpolate((frame / fps) % 2.5, [0, 2.5], [-120, 240]);
  const drift = ambientDriftScale(frame, durationInFrames, 0.98, 1.03);

  return (
    <AbsoluteFill style={{ backgroundColor: '#050507', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          filter: 'blur(100px)',
          background:
            'radial-gradient(640px circle at 50% 42%, rgba(244,119,34,0.22), transparent 64%), radial-gradient(640px circle at 50% 78%, rgba(7,81,63,0.34), transparent 66%)',
        }}
      />

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 36,
          transform: `scale(${drift.toFixed(4)})`,
        }}
      >
        <Img
          src={asset('beyond-one-logo.png')}
          style={{
            width: 390,
            height: 'auto',
            opacity: enter,
            transform: `translateY(${interpolate(enter, [0, 1], [32, 0]).toFixed(1)}px)`,
          }}
        />

        <div
          style={{
            fontFamily: FONT_FAMILIES.dmSans,
            fontSize: 56,
            fontWeight: 700,
            letterSpacing: '-0.035em',
            color: '#FAFAFA',
            opacity: enter,
          }}
        >
          Make your brand impossible to overlook.
        </div>

        {/* Specular glass pill CTA */}
        <div
          style={{
            position: 'relative',
            padding: '22px 48px',
            borderRadius: 9999,
            background: 'rgba(18, 19, 26, 0.85)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.26)',
            boxShadow:
              '0 22px 60px -14px rgba(0,0,0,0.75), 0 0 42px rgba(255,255,255,0.08), inset 0 1px 0 rgba(255,255,255,0.28)',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            transform: `scale(${interpolate(pillIn, [0, 1], [0.88, 1]).toFixed(4)})`,
            opacity: pillIn,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(108deg, transparent ${sheen - 26}%, rgba(255,255,255,0.36) ${sheen}%, transparent ${sheen + 26}%)`,
            }}
          />
          <span
            style={{
              position: 'relative',
              width: 12,
              height: 12,
              borderRadius: 9999,
              backgroundColor: '#F47722',
              boxShadow: '0 0 18px #F47722',
            }}
          />
          <span
            style={{
              position: 'relative',
              fontFamily: FONT_FAMILIES.dmSans,
              fontSize: 26,
              fontWeight: 600,
              color: '#FFFFFF',
              letterSpacing: '-0.01em',
            }}
          >
            Start a project · Beyond One
          </span>
        </div>

        <div
          style={{
            fontFamily: FONT_FAMILIES.jetbrains,
            fontSize: 15,
            letterSpacing: '0.08em',
            color: 'rgba(255,255,255,0.52)',
            opacity: pillIn,
          }}
        >
          suryavignesh06.github.io/Beyond-one
        </div>
      </div>

      <LensEffects grainOpacity={0} vignetteStrength={0.5} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Master Beyond One Showreel Composition (1920x1080 @ 60fps)
// ---------------------------------------------------------------------------
export const BeyondOneShowreel: React.FC<BeyondOneProps> = ({ timings }) => {
  const seg = (from: number, to: number) => ({
    from: Math.max(0, Math.round(from)),
    durationInFrames: Math.max(1, Math.round(to - from)),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#050507' }}>
      <Sequence {...seg(timings.s1Start, timings.s1End)} name="01 Logo Intro">
        <Scene1LogoIntro />
      </Sequence>
      <Sequence {...seg(timings.s1End, timings.s2End)} name="02 Take Shape">
        <Scene2TakeShape />
      </Sequence>
      <Sequence {...seg(timings.s2End, timings.s3End)} name="03 Service Pillars">
        <Scene3ServicePillars />
      </Sequence>
      <Sequence {...seg(timings.s3End, timings.s4End)} name="04 Figma Galaxy">
        <Scene4FigmaGalaxy />
      </Sequence>
      <Sequence {...seg(timings.s4End, timings.s5End)} name="05 Tilted Bento">
        <Scene5TiltedBento />
      </Sequence>
      <Sequence {...seg(timings.s5End, timings.s6End)} name="06 Vision Toggle">
        <Scene6PillToggle />
      </Sequence>
      <Sequence {...seg(timings.s6End, timings.s7End)} name="07 Spotlight Orb">
        <Scene7SpotlightOrb />
      </Sequence>
      <Sequence {...seg(timings.s7End, timings.s8End)} name="08 Orange Kinetic Wall">
        <Scene8OrangeKineticWall />
      </Sequence>
      <Sequence {...seg(timings.s8End, timings.s9End)} name="09 Brand Orbit">
        <Scene9BrandOrbit />
      </Sequence>
      <Sequence {...seg(timings.s9End, timings.s10End)} name="10 Specular End Card">
        <Scene10EndCard />
      </Sequence>
    </AbsoluteFill>
  );
};
