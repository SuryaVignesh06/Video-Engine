import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { FONT_FAMILIES } from '../design-system/fonts';
import { hexAlpha } from '../design-system/palettes';
import {
  EASE_IN_OUT_SILK,
  EASE_OUT_EXPO,
  cinematicGlide,
  seededRandom,
  sineFloat,
  slamScale,
  smooth5,
  stepTime,
  swiftSpring,
} from '../design-system/physics';
import {
  V2_CAPTIONS,
  V2_CUT_DURATION,
  V2_INTRO_PILLS,
  V2_PALETTE,
  type PillItem,
  type V2CaptionCard,
} from './maheshV2Timeline';

const P = V2_PALETTE;

interface Motes {
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
  isLime: boolean;
}

function useStudioMotes(count = 34, seed = 2026901): Motes[] {
  return useMemo(() => {
    const rng = seededRandom(seed);
    return Array.from({ length: count }, () => ({
      x: rng() * 1920,
      y: rng() * 1080,
      r: 2 + rng() * 5,
      speed: 10 + rng() * 24,
      phase: rng() * Math.PI * 2,
      isLime: rng() > 0.62,
    }));
  }, [count, seed]);
}

/* -------------------------------------------------------------------------- */
/*  REUSABLE REFERENCE-STYLE VECTOR ICONS (monoline, crisp at 4K)             */
/* -------------------------------------------------------------------------- */

const PillIcon: React.FC<{ icon: PillItem['icon']; color: string }> = ({ icon, color }) => {
  const s = { stroke: color, strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  switch (icon) {
    case 'student':
      return (
        <svg width={30} height={30} viewBox="0 0 24 24">
          <path d="M22 10L12 5 2 10l10 5 10-5z" {...s} />
          <path d="M6 12v5c3 3 9 3 12 0v-5" {...s} />
        </svg>
      );
    case 'brain':
      return (
        <svg width={30} height={30} viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="4" {...s} />
          <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" {...s} />
        </svg>
      );
    case 'code':
      return (
        <svg width={30} height={30} viewBox="0 0 24 24">
          <polyline points="16 18 22 12 16 6" {...s} />
          <polyline points="8 6 2 12 8 18" {...s} />
        </svg>
      );
    case 'rocket':
      return (
        <svg width={30} height={30} viewBox="0 0 24 24">
          <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" {...s} />
          <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" {...s} />
        </svg>
      );
    case 'cam':
      return (
        <svg width={30} height={30} viewBox="0 0 24 24">
          <rect x="2" y="6" width="14" height="12" rx="2.5" {...s} />
          <path d="M16 10l6-3v10l-6-3z" {...s} />
        </svg>
      );
  }
};

/* -------------------------------------------------------------------------- */
/*  COMPOSITION 1: LIGHT-THEME BEHIND LAYER (Z0 sunlit studio + Z1 art)       */
/*  Rendered at 1920x1080 `--scale=2` => TRUE NATIVE 3840x2160 (4K 16:9)!     */
/* -------------------------------------------------------------------------- */

const FlutedLightBackground: React.FC<{ tSec: number; mood: 'bright' | 'ash' | 'sunrise' }> = ({
  tSec,
  mood,
}) => {
  const slatShift = Math.sin(tSec * 0.25) * 14;
  const baseBg =
    mood === 'ash'
      ? 'radial-gradient(ellipse at 50% 35%, #EFECE5 0%, #DFD9CE 68%, #D4CDC0 100%)'
      : mood === 'sunrise'
        ? 'radial-gradient(ellipse at 50% 42%, #FFFDF4 0%, #F5F2DC 42%, #E9E6D4 100%)'
        : `radial-gradient(ellipse at 52% 38%, #FBF9F4 0%, ${P.bg} 55%, ${P.bgEdge} 100%)`;

  return (
    <AbsoluteFill style={{ background: baseBg, overflow: 'hidden' }}>
      {/* Subtle architectural vertical fluted wall slats echoing the reference studio */}
      <div
        style={{
          position: 'absolute',
          inset: '-20px',
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(22,26,20,0.032) 0px, rgba(22,26,20,0.032) 2px, transparent 2px, transparent 48px, rgba(255,255,255,0.45) 48px, rgba(255,255,255,0.45) 50px, transparent 50px, transparent 96px)',
          transform: `translateX(${slatShift}px)`,
        }}
      />

      {/* Organic sunlit diagonal window gobo shadow sweeping softly */}
      <div
        style={{
          position: 'absolute',
          top: -160,
          left: -180,
          width: 960,
          height: 1400,
          transform: `rotate(${-18 + Math.sin(tSec * 0.35) * 2.2}deg)`,
          background:
            'linear-gradient(90deg, rgba(22,26,20,0.065) 0%, rgba(22,26,20,0.0) 45%, rgba(255,255,255,0.34) 68%, rgba(22,26,20,0.04) 100%)',
          filter: 'blur(28px)',
        }}
      />

      {/* Soft lime/gold ambient sunlight pool behind subject */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '44%',
          width: mood === 'sunrise' ? 1680 : 1240,
          height: mood === 'sunrise' ? 1100 : 820,
          transform: 'translate(-50%, -50%)',
          background:
            mood === 'ash'
              ? `radial-gradient(ellipse at center, ${hexAlpha(P.coral, 0.14)} 0%, rgba(244,241,234,0) 70%)`
              : mood === 'sunrise'
                ? `radial-gradient(ellipse at center, rgba(201,242,39,0.36) 0%, rgba(252,216,96,0.22) 38%, rgba(244,241,234,0) 74%)`
                : `radial-gradient(ellipse at center, rgba(201,242,39,0.18) 0%, rgba(255,255,255,0.25) 42%, rgba(244,241,234,0) 74%)`,
          filter: 'blur(24px)',
        }}
      />
    </AbsoluteFill>
  );
};

/* --- Scene 1 Behind Art: MAHESH editorial light poster + horizon arc --- */
const V2Scene1Behind: React.FC<{ frame: number; fps: number; tSec: number }> = ({
  frame,
  fps,
  tSec,
}) => {
  const enter = cinematicGlide(frame, 0, 22);
  const floatY = sineFloat(frame, fps, 5, 4.6);
  const arcP = smooth5(interpolate(tSec, [0, 2.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const exit = interpolate(tSec, [6.2, 6.534], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ opacity: exit }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path
          d="M 100 840 Q 960 220 1820 840"
          fill="none"
          stroke={hexAlpha(P.ink, 0.12)}
          strokeWidth={2}
          strokeDasharray={2200}
          strokeDashoffset={2200 * (1 - arcP)}
        />
        <path
          d="M 200 900 Q 960 320 1720 900"
          fill="none"
          stroke={hexAlpha(P.limeDeep, 0.25)}
          strokeWidth={1.5}
          strokeDasharray="8 12"
        />
      </svg>

      <div
        style={{
          position: 'absolute',
          top: 58,
          left: 0,
          right: 0,
          textAlign: 'center',
          transform: `translateY(${(1 - enter) * 32 + floatY}px)`,
          opacity: enter,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILIES.jetbrains,
            fontSize: 16,
            letterSpacing: '0.38em',
            color: P.sub,
            marginBottom: 8,
          }}
        >
          BUILDING IN PUBLIC · EPISODE 001
        </div>
        <div
          style={{
            position: 'relative',
            display: 'inline-block',
            fontFamily: FONT_FAMILIES.syne,
            fontWeight: 800,
            fontSize: 204,
            lineHeight: 0.9,
            letterSpacing: '-0.025em',
            color: P.ink,
          }}
        >
          MAHESH
          <div
            style={{
              position: 'absolute',
              left: -12,
              right: -12,
              bottom: 12,
              height: 26,
              backgroundColor: P.lime,
              zIndex: -1,
              borderRadius: 6,
              transformOrigin: 'left center',
              transform: `scaleX(${enter})`,
              opacity: 0.85,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* --- Scene 2 Behind Art: 12fps Tactile Thought Cards behind profile --- */
const V2Scene2Behind: React.FC<{ frame: number; fps: number; tSec: number }> = ({
  frame,
  fps,
  tSec,
}) => {
  const lt = tSec - 6.534;
  const stepped = stepTime(frame, fps, 12) - 6.534;
  const wordIn = smooth5(interpolate(lt, [0, 0.7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const cardA = smooth5(interpolate(lt, [0.35, 1.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const cardB = smooth5(interpolate(lt, [2.2, 2.85], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const exit = interpolate(tSec, [12.88, 13.2], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ opacity: exit }}>
      {/* Soft diagonal drafting lines */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: 0.08 }}>
        {Array.from({ length: 18 }, (_, i) => (
          <line key={i} x1={i * 120} y1={0} x2={i * 120 - 220} y2={1080} stroke={P.ink} strokeWidth={1} />
        ))}
      </svg>

      {/* Architectural muted watermark behind profile */}
      <div
        style={{
          position: 'absolute',
          top: 76,
          left: 88,
          fontFamily: FONT_FAMILIES.syne,
          fontWeight: 800,
          fontSize: 162,
          letterSpacing: '-0.03em',
          color: hexAlpha(P.ink, 0.075),
          transform: `translateY(${(1 - wordIn) * 28}px)`,
        }}
      >
        DOUBTS
      </div>

      {/* Stepped 12fps subtle paper note far left balancing right caption stack */}
      <div
        style={{
          position: 'absolute',
          left: 96,
          top: 330,
          backgroundColor: '#FFFFFF',
          border: `1.5px solid ${hexAlpha(P.ink, 0.12)}`,
          borderLeft: `6px solid ${P.coral}`,
          borderRadius: 12,
          padding: '18px 26px',
          boxShadow: '0 22px 48px rgba(22,26,20,0.08)',
          opacity: cardA,
          transform: `translate(${(1 - cardA) * -60}px, ${Math.sin(stepped * 2) * 4}px) rotate(-2.5deg)`,
        }}
      >
        <div style={{ fontFamily: FONT_FAMILIES.jetbrains, fontSize: 12, letterSpacing: '0.24em', color: P.sub }}>
          THOUGHT // 01
        </div>
        <div style={{ fontFamily: FONT_FAMILIES.caveat, fontSize: 42, color: P.ink, fontWeight: 600 }}>
          &ldquo;what if they laugh?&rdquo;
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 128,
          top: 525,
          backgroundColor: '#FFFFFF',
          border: `1.5px solid ${hexAlpha(P.ink, 0.12)}`,
          borderLeft: `6px solid ${P.ink}`,
          borderRadius: 12,
          padding: '18px 26px',
          boxShadow: '0 22px 48px rgba(22,26,20,0.08)',
          opacity: cardB,
          transform: `translate(${(1 - cardB) * -60}px, ${Math.cos(stepped * 1.8) * 4}px) rotate(1.8deg)`,
        }}
      >
        <div style={{ fontFamily: FONT_FAMILIES.jetbrains, fontSize: 12, letterSpacing: '0.24em', color: P.sub }}>
          THOUGHT // 02
        </div>
        <div style={{ fontFamily: FONT_FAMILIES.caveat, fontSize: 40, color: P.ink, fontWeight: 600 }}>
          &ldquo;em anukuntaru?&rdquo;
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* --- Scene 3 Behind Art: THINKING crossed out -> IMPLEMENT lime bar! --- */
const V2Scene3Behind: React.FC<{ tSec: number }> = ({ tSec }) => {
  const lt = tSec - 13.201;
  const strike = smooth5(interpolate(lt, [1.2, 1.85], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const slam = slamScale(tSec, 15.16, { dur: 0.2, from: 1.42, under: 0.95 });
  const exit = interpolate(tSec, [16.54, 16.83], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ opacity: exit }}>
      <div
        style={{
          position: 'absolute',
          top: 66,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: slam > 0 ? 0.34 : 0.92,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            position: 'relative',
            fontFamily: FONT_FAMILIES.plusJakarta,
            fontWeight: 700,
            fontSize: 54,
            letterSpacing: '0.18em',
            color: P.sub,
          }}
        >
          JUST THINKING
          <svg
            width="110%"
            height={22}
            viewBox="0 0 600 22"
            preserveAspectRatio="none"
            style={{ position: 'absolute', left: '-5%', top: '42%' }}
          >
            <path
              d="M 6 12 Q 300 4 594 12"
              fill="none"
              stroke={P.coral}
              strokeWidth={10}
              strokeLinecap="round"
              strokeDasharray={620}
              strokeDashoffset={620 * (1 - strike)}
            />
          </svg>
        </div>
      </div>

      {slam > 0 && (
        <div
          style={{
            position: 'absolute',
            top: 132,
            left: 0,
            right: 0,
            textAlign: 'center',
            transform: `scale(${slam})`,
          }}
        >
          <div
            style={{
              display: 'inline-block',
              position: 'relative',
              fontFamily: FONT_FAMILIES.syne,
              fontWeight: 800,
              fontSize: 150,
              lineHeight: 0.94,
              letterSpacing: '-0.03em',
              color: P.ink,
              padding: '0 26px',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: '14% 0 6% 0',
                backgroundColor: P.lime,
                borderRadius: 16,
                zIndex: -1,
                boxShadow: `0 22px 60px ${P.limeGlow}`,
              }}
            />
            IMPLEMENT
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* --- Scene 4 Behind Art: Daylight AI Blueprint & Neural Constellation --- */
const V2Scene4Behind: React.FC<{ tSec: number }> = ({ tSec }) => {
  const lt = tSec - 16.834;
  const enter = smooth5(interpolate(lt, [0, 0.7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const draw = smooth5(interpolate(lt, [0.1, 2.7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const exit = interpolate(tSec, [22.64, 22.97], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const nodes = [
    [180, 320], [420, 210], [600, 380], [340, 560],
    [1340, 210], [1540, 360], [1740, 230], [1480, 580],
  ];
  const edges = [[0, 1], [1, 2], [0, 3], [3, 2], [4, 5], [5, 6], [4, 7], [5, 7]];

  return (
    <AbsoluteFill style={{ opacity: exit }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {/* Precision architectural drafting grid */}
        <g opacity={0.07 * enter}>
          {Array.from({ length: 16 }, (_, i) => (
            <line key={`v${i}`} x1={i * 128} y1={0} x2={i * 128} y2={1080} stroke={P.teal} strokeWidth={1} />
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <line key={`h${i}`} x1={0} y1={i * 128} x2={1920} y2={i * 128} stroke={P.teal} strokeWidth={1} />
          ))}
        </g>

        <g transform={`translate(960 470) rotate(${lt * 10})`} opacity={0.2 * enter}>
          <circle r={420} fill="none" stroke={P.teal} strokeWidth={1.6} strokeDasharray="16 14" />
          <circle r={540} fill="none" stroke={P.ink} strokeWidth={1} strokeDasharray="6 18" />
        </g>

        <path
          d="M 100 720 C 480 280, 1440 280, 1820 190"
          fill="none"
          stroke={P.limeDeep}
          strokeWidth={3}
          strokeDasharray={2100}
          strokeDashoffset={2100 * (1 - draw)}
          opacity={0.55}
        />

        {edges.map(([a, b], i) => (
          <line
            key={i}
            x1={nodes[a][0]}
            y1={nodes[a][1]}
            x2={nodes[b][0]}
            y2={nodes[b][1]}
            stroke={i < 4 ? P.teal : P.ink}
            strokeWidth={1.8}
            opacity={draw * 0.28}
          />
        ))}
        {nodes.map(([x, y], i) => (
          <g key={i} opacity={draw}>
            <circle cx={x} cy={y} r={14} fill={i < 4 ? hexAlpha(P.teal, 0.14) : hexAlpha(P.lime, 0.45)} />
            <circle cx={x} cy={y} r={5} fill={i < 4 ? P.teal : P.ink} />
          </g>
        ))}
      </svg>

      <div
        style={{
          position: 'absolute',
          top: 72,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: enter,
          transform: `translateY(${(1 - enter) * 28}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILIES.jetbrains,
            fontSize: 16,
            letterSpacing: '0.36em',
            color: P.teal,
            marginBottom: 4,
          }}
        >
          17.38° N · INDIA · AI VISION
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILIES.syne,
            fontWeight: 800,
            fontSize: 156,
            lineHeight: 0.92,
            letterSpacing: '-0.03em',
            color: P.ink,
          }}
        >
          AI <span style={{ color: P.teal }}>STARTUP</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* --- Scene 5 Behind Art: Hand-Drawn Editorial Journey Curve --- */
const V2Scene5Behind: React.FC<{ tSec: number }> = ({ tSec }) => {
  const lt = tSec - 22.968;
  const draw = smooth5(interpolate(lt, [0.1, 4.9], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const isFail = tSec >= 27.6;
  const failSlam = slamScale(tSec, 27.72, { dur: 0.2, from: 1.32, under: 0.96 });
  const exit = interpolate(tSec, [29.48, 29.835], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const path =
    'M 0 540 L 210 520 L 350 320 L 500 620 L 660 440 L 840 500 L 1060 460 L 1240 680 L 1400 560 L 1560 740 L 1720 640 L 1920 590';

  return (
    <AbsoluteFill style={{ opacity: exit }}>
      <div
        style={{
          position: 'absolute',
          top: 74,
          left: 0,
          right: 0,
          textAlign: 'center',
          transform: `scale(${isFail ? failSlam || 1 : 1})`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILIES.jetbrains,
            fontSize: 16,
            letterSpacing: '0.36em',
            color: isFail ? P.coral : P.sub,
            marginBottom: 6,
          }}
        >
          {isFail ? 'SETBACKS · MONEY PROBLEMS' : 'THE REAL JOURNEY'}
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILIES.syne,
            fontWeight: 800,
            fontSize: isFail ? 158 : 138,
            lineHeight: 0.94,
            letterSpacing: '-0.028em',
            color: isFail ? P.coral : P.ink,
          }}
        >
          {isFail ? 'FAILURES' : 'UPS & DOWNS'}
        </div>
      </div>

      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <line x1={0} y1={520} x2={1920} y2={520} stroke={hexAlpha(P.ink, 0.14)} strokeWidth={1.5} strokeDasharray="8 12" />
        <path
          d={path}
          fill="none"
          stroke={isFail ? P.coral : P.lime}
          strokeWidth={18}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={2400}
          strokeDashoffset={2400 * (1 - draw)}
          opacity={0.34}
        />
        <path
          d={path}
          fill="none"
          stroke={isFail ? P.coral : P.ink}
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={2400}
          strokeDashoffset={2400 * (1 - draw)}
        />
      </svg>
    </AbsoluteFill>
  );
};

/* --- Scene 6 Behind Art: Sunlit Jersey Drop — BEGINNING + Pillars --- */
const V2Scene6Behind: React.FC<{ frame: number; fps: number; tSec: number }> = ({
  frame,
  fps,
  tSec,
}) => {
  const lt = tSec - 29.835;
  const slam = slamScale(tSec, 29.88, { dur: 0.24, from: 1.32, under: 0.96 });
  const floatY = sineFloat(frame, fps, 6, 4.2);
  const exit = interpolate(tSec, [36.75, 37.1], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ opacity: exit }}>
      {/* Subtle rotating architectural sunburst rays in light mode */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: 0.26 }}>
        <g transform={`translate(960 430) rotate(${lt * 4.5})`}>
          {Array.from({ length: 16 }, (_, i) => {
            const ang = (i * 22.5 * Math.PI) / 180;
            return (
              <line
                key={i}
                x1={Math.cos(ang) * 140}
                y1={Math.sin(ang) * 140}
                x2={Math.cos(ang) * 1200}
                y2={Math.sin(ang) * 1200}
                stroke={i % 2 === 0 ? P.limeDeep : hexAlpha(P.ink, 0.2)}
                strokeWidth={i % 2 === 0 ? 2 : 1}
              />
            );
          })}
        </g>
      </svg>

      <div
        style={{
          position: 'absolute',
          top: 72,
          left: 0,
          right: 0,
          textAlign: 'center',
          transform: `scale(${slam || 1}) translateY(${floatY}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILIES.caveat,
            fontSize: 64,
            color: P.sub,
            marginBottom: -18,
          }}
        >
          just the
        </div>
        <div
          style={{
            display: 'inline-block',
            position: 'relative',
            fontFamily: FONT_FAMILIES.syne,
            fontWeight: 800,
            fontSize: 158,
            lineHeight: 0.92,
            letterSpacing: '-0.03em',
            color: P.ink,
            padding: '0 28px',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: '16% 0 4% 0',
              backgroundColor: P.lime,
              borderRadius: 18,
              zIndex: -1,
              boxShadow: `0 24px 70px ${P.limeGlow}`,
            }}
          />
          BEGINNING
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* --- Scene 7 Behind Art: Colossal DAY 01 Poster --- */
const V2Scene7Behind: React.FC<{ tSec: number }> = ({ tSec }) => {
  const slam = slamScale(tSec, 37.12, { dur: 0.24, from: 1.38, under: 0.96 });
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          top: 56,
          left: 0,
          right: 0,
          textAlign: 'center',
          transform: `scale(${slam || 1})`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILIES.jetbrains,
            fontSize: 18,
            letterSpacing: '0.42em',
            color: P.sub,
            marginBottom: -8,
          }}
        >
          EPISODE 001 / 365
        </div>
        <div
          style={{
            display: 'inline-block',
            position: 'relative',
            fontFamily: FONT_FAMILIES.poppins,
            fontWeight: 800,
            fontSize: 278,
            lineHeight: 0.9,
            letterSpacing: '-0.04em',
            color: P.ink,
            padding: '0 36px',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: '14% 0 4% 0',
              backgroundColor: P.lime,
              borderRadius: 20,
              zIndex: -1,
              boxShadow: `0 24px 80px ${P.limeGlow}`,
            }}
          />
          DAY 01
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MaheshV2Behind4K: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tSec = frame / fps;
  const motes = useStudioMotes(34, 2026901);

  const mood: 'bright' | 'ash' | 'sunrise' =
    tSec >= 29.835
      ? 'sunrise'
      : tSec >= 22.968
        ? 'ash'
        : tSec >= 6.534 && tSec < 13.201
          ? 'ash'
          : 'bright';

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <FlutedLightBackground tSec={tSec} mood={mood} />

      {/* Subtle sunlit floating dust motes */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {motes.map((m, i) => {
          const y = (((m.y - tSec * m.speed) % 1140) + 1140) % 1140 - 30;
          const x = m.x + Math.sin(tSec * 0.6 + m.phase) * 20;
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={m.r}
              fill={m.isLime ? P.lime : P.ink}
              opacity={m.isLime ? 0.28 : 0.06}
            />
          );
        })}
      </svg>

      {tSec < 6.534 && <V2Scene1Behind frame={frame} fps={fps} tSec={tSec} />}
      {tSec >= 6.534 && tSec < 13.201 && <V2Scene2Behind frame={frame} fps={fps} tSec={tSec} />}
      {tSec >= 13.201 && tSec < 16.834 && <V2Scene3Behind tSec={tSec} />}
      {tSec >= 16.834 && tSec < 22.968 && <V2Scene4Behind tSec={tSec} />}
      {tSec >= 22.968 && tSec < 29.835 && <V2Scene5Behind tSec={tSec} />}
      {tSec >= 29.835 && tSec < 37.102 && <V2Scene6Behind frame={frame} fps={fps} tSec={tSec} />}
      {tSec >= 37.102 && tSec < V2_CUT_DURATION && <V2Scene7Behind tSec={tSec} />}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/*  COMPOSITION 2: LIGHT-THEME FRONT LAYER (TRANSPARENT VP9 yuva420p @ 4K!)   */
/*  Reference stacked pills + glass numeric cards + 3-tier Tenglish captions  */
/*  + dynamic editorial transitions + alabaster End Card                      */
/* -------------------------------------------------------------------------- */

const IntroPillStack: React.FC<{ tSec: number }> = ({ tSec }) => {
  const exit = interpolate(tSec, [6.05, 6.5], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  if (tSec > 6.55) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 64,
        top: 294,
        display: 'flex',
        flexDirection: 'column',
        gap: 15,
        opacity: exit,
      }}
    >
      {V2_INTRO_PILLS.map((pill) => {
        const sp = swiftSpring(tSec - pill.delaySec, { duration: 0.48, bounce: 0.16 });
        if (tSec < pill.delaySec) return null;
        return (
          <div
            key={pill.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 15,
              transform: `translateX(${(1 - sp) * -55}px) scale(${0.88 + 0.12 * sp})`,
              opacity: Math.min(1, sp * 1.4),
            }}
          >
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 20,
                background: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(16px)',
                border: `2px solid ${P.lime}`,
                boxShadow: `0 12px 32px rgba(22,26,20,0.10), 0 0 22px ${P.limeGlow}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <PillIcon icon={pill.icon} color={P.ink} />
            </div>
            <div>
              <div
                style={{
                  fontFamily: FONT_FAMILIES.plusJakarta,
                  fontWeight: 700,
                  fontSize: 22,
                  color: P.ink,
                  lineHeight: 1.15,
                  textShadow: '0 2px 12px rgba(255,255,255,0.85)',
                }}
              >
                {pill.label}
              </div>
              <div
                style={{
                  fontFamily: FONT_FAMILIES.jetbrains,
                  fontSize: 13,
                  letterSpacing: '0.16em',
                  color: P.sub,
                  textTransform: 'uppercase',
                }}
              >
                {pill.sub}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const SideCaptionCard: React.FC<{ card: V2CaptionCard; tSec: number }> = ({ card, tSec }) => {
  const lt = tSec - card.startSec;
  const rem = card.endSec - tSec;
  const enter = interpolate(lt, [0, 0.28], [0, 1], {
    easing: EASE_OUT_EXPO,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const swipe = smooth5(interpolate(lt, [0.1, 0.44], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const exit = interpolate(rem, [0, 0.18], [0, 1], {
    easing: EASE_IN_OUT_SILK,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const alpha = Math.min(enter, exit);
  const arrowBob = Math.sin(tSec * 6.5) * 6;

  const isRight = card.side === 'right';
  const accentBg = card.tone === 'coral' ? P.coral : card.tone === 'teal' ? P.teal : P.lime;
  const accentFg = card.tone === 'lime' || !card.tone ? P.ink : '#FFFFFF';

  return (
    <div
      style={{
        position: 'absolute',
        [isRight ? 'right' : 'left']: 58,
        top: card.badge ? 410 : 480,
        maxWidth: 440,
        textAlign: isRight ? 'right' : 'left',
        opacity: alpha,
        transform: `translateY(${(1 - enter) * 20}px)`,
      }}
    >
      {/* Signature reference glass-outlined numeric badge (901..905 inspired!) */}
      {card.badge && (
        <div
          style={{
            display: 'inline-flex',
            flexDirection: 'column',
            alignItems: isRight ? 'flex-end' : 'flex-start',
            marginBottom: 18,
            padding: '10px 22px 12px',
            borderRadius: 18,
            backgroundColor: 'rgba(255,255,255,0.82)',
            border: `1.5px solid ${hexAlpha(P.ink, 0.2)}`,
            boxShadow: `0 14px 36px rgba(22,26,20,0.08)`,
          }}
        >
          <span
            style={{
              fontFamily: FONT_FAMILIES.poppins,
              fontWeight: 800,
              fontSize: 66,
              lineHeight: 0.96,
              letterSpacing: '-0.03em',
              fontVariantNumeric: 'tabular-nums',
              color: P.ink,
            }}
          >
            {card.badge}
          </span>
          {card.badgeSub && (
            <span
              style={{
                fontFamily: FONT_FAMILIES.jetbrains,
                fontSize: 12,
                letterSpacing: '0.26em',
                color: P.sub,
                marginTop: 4,
              }}
            >
              {card.badgeSub}
            </span>
          )}
        </div>
      )}

      {/* Subtle directional arrow matching reference tiles 15-16 */}
      {card.showArrow && (
        <div
          style={{
            fontFamily: FONT_FAMILIES.plusJakarta,
            fontWeight: 700,
            fontSize: 34,
            color: P.ink,
            marginBottom: 6,
            transform: `translateY(${arrowBob}px)`,
          }}
        >
          ↓
        </div>
      )}

      {/* Exact 3-Tier Reference Caption Stack (100% Tenglish / English!) */}
      <div
        style={{
          fontFamily: FONT_FAMILIES.plusJakarta,
          fontWeight: 600,
          fontSize: 26,
          color: P.ink,
          lineHeight: 1.25,
          marginBottom: 6,
          textShadow: '0 2px 16px rgba(244,241,234,0.92)',
        }}
      >
        {card.topLine}
      </div>

      <div style={{ display: 'inline-block', position: 'relative', marginBottom: 8 }}>
        <div
          style={{
            position: 'absolute',
            inset: '-2px -12px',
            backgroundColor: accentBg,
            borderRadius: 10,
            transformOrigin: isRight ? 'right center' : 'left center',
            transform: `scaleX(${swipe})`,
            boxShadow: `0 10px 28px ${card.tone === 'lime' || !card.tone ? P.limeGlow : 'rgba(22,26,20,0.14)'}`,
          }}
        />
        <span
          style={{
            position: 'relative',
            fontFamily: FONT_FAMILIES.poppins,
            fontWeight: 800,
            fontSize: card.heroLine.length > 16 ? 29 : 36,
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
            color: accentFg,
            padding: '0 2px',
          }}
        >
          {card.heroLine}
        </span>
      </div>

      <div
        style={{
          fontFamily: FONT_FAMILIES.plusJakarta,
          fontWeight: 500,
          fontSize: 20,
          color: P.sub,
          lineHeight: 1.3,
          textShadow: '0 2px 14px rgba(244,241,234,0.92)',
        }}
      >
        {card.bottomLine}
      </div>
    </div>
  );
};

/* --- Dynamic Editorial Transitions Between Every Single Shot --- */
const EditorialTransitions: React.FC<{ tSec: number }> = ({ tSec }) => {
  // 1. M1 -> 2 (6.534s): Warm cream-lime diagonal whip sweep
  const whip1 = tSec >= 6.36 && tSec <= 6.76 ? (tSec - 6.36) / 0.4 : -1;
  // 2. 2 -> M3 (13.201s): Crisp chartreuse-lime shutter bar wipe!
  const bar2 = tSec >= 13.06 && tSec <= 13.42 ? (tSec - 13.06) / 0.36 : -1;
  // 3. M3 -> M4 (16.834s): Soft sunlit lens leak bloom
  const bloom3 = tSec >= 16.68 && tSec <= 17.08 ? Math.sin(((tSec - 16.68) / 0.4) * Math.PI) : 0;
  // 4. M4 -> M5 (22.968s): Clean editorial white shutter flash
  const shutter4 = tSec >= 22.84 && tSec <= 23.14 ? Math.sin(((tSec - 22.84) / 0.3) * Math.PI) : 0;
  // 5. M5 -> M6 (29.835s): MASSIVE Jersey Train Station Sunlight Drop Burst!
  const drop5 = tSec >= 29.68 && tSec <= 30.28 ? Math.sin(((tSec - 29.68) / 0.6) * Math.PI) : 0;
  // 6. M6 -> Last (37.102s): Crisp bright camera flash lock onto DAY 01
  const flash6 = tSec >= 37.02 && tSec <= 37.32 ? Math.sin(((tSec - 37.02) / 0.3) * Math.PI) : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {whip1 >= 0 && (
        <div
          style={{
            position: 'absolute',
            top: -120,
            bottom: -120,
            width: 560,
            left: `${-35 + whip1 * 170}%`,
            transform: 'skewX(-18deg)',
            background: `linear-gradient(90deg, rgba(244,241,234,0) 0%, ${P.lime} 46%, rgba(255,255,255,0.92) 56%, rgba(244,241,234,0) 100%)`,
            opacity: 0.92,
          }}
        />
      )}

      {bar2 >= 0 && (
        <>
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              width: 340,
              left: `${-25 + bar2 * 150}%`,
              backgroundColor: P.lime,
              boxShadow: `0 0 90px ${P.limeGlow}`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              width: 14,
              left: `${-12 + bar2 * 150}%`,
              backgroundColor: P.ink,
            }}
          />
        </>
      )}

      {bloom3 > 0 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 48%, rgba(255,255,255,${bloom3 * 0.72}) 0%, rgba(201,242,39,${bloom3 * 0.25}) 48%, rgba(255,255,255,0) 80%)`,
          }}
        />
      )}

      {shutter4 > 0 && (
        <AbsoluteFill style={{ backgroundColor: `rgba(244,241,234,${shutter4 * 0.76})` }} />
      )}

      {drop5 > 0 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 46%, rgba(255,255,255,${drop5 * 0.95}) 0%, rgba(201,242,39,${drop5 * 0.55}) 46%, rgba(255,255,255,0) 85%)`,
          }}
        />
      )}

      {flash6 > 0 && (
        <AbsoluteFill style={{ backgroundColor: `rgba(255,255,255,${flash6 * 0.85})` }} />
      )}
    </AbsoluteFill>
  );
};

/* --- Light Editorial Studio End Card (slides up smoothly at 39.602s) --- */
const V2LightEndCard: React.FC<{ tSec: number }> = ({ tSec }) => {
  const lt = tSec - V2_CUT_DURATION;
  const curtain = smooth5(interpolate(lt, [0, 0.52], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const content = smooth5(interpolate(lt, [0.35, 1.05], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const bar = smooth5(interpolate(lt, [0.65, 2.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 42%, #FFFFFF 0%, ${P.bg} 62%, ${P.bgEdge} 100%)`,
        transform: `translateY(${(1 - curtain) * 100}%)`,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {/* Matching fluted light wall texture */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(22,26,20,0.03) 0px, rgba(22,26,20,0.03) 2px, transparent 2px, transparent 48px)',
        }}
      />

      <div
        style={{
          position: 'relative',
          textAlign: 'center',
          padding: '60px 104px',
          opacity: content,
          transform: `scale(${0.95 + 0.05 * content})`,
        }}
      >
        {[
          { top: 0, left: 0, borderTop: `3px solid ${P.ink}`, borderLeft: `3px solid ${P.ink}` },
          { top: 0, right: 0, borderTop: `3px solid ${P.ink}`, borderRight: `3px solid ${P.ink}` },
          { bottom: 0, left: 0, borderBottom: `3px solid ${P.ink}`, borderLeft: `3px solid ${P.ink}` },
          { bottom: 0, right: 0, borderBottom: `3px solid ${P.ink}`, borderRight: `3px solid ${P.ink}` },
        ].map((c, i) => (
          <div key={i} style={{ position: 'absolute', width: 32, height: 32, ...c }} />
        ))}

        <div
          style={{
            fontFamily: FONT_FAMILIES.jetbrains,
            fontSize: 15,
            letterSpacing: '0.4em',
            color: P.sub,
            marginBottom: 14,
          }}
        >
          MAHESH · BUILDING AI FROM INDIA
        </div>

        <div
          style={{
            display: 'inline-block',
            position: 'relative',
            fontFamily: FONT_FAMILIES.poppins,
            fontWeight: 800,
            fontSize: 162,
            lineHeight: 0.92,
            letterSpacing: '-0.04em',
            color: P.ink,
            padding: '0 28px',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: '18% 0 4% 0',
              backgroundColor: P.lime,
              borderRadius: 16,
              zIndex: -1,
            }}
          />
          DAY 001
        </div>

        <div
          style={{
            fontFamily: FONT_FAMILIES.playfair,
            fontStyle: 'italic',
            fontSize: 34,
            color: P.ink,
            marginTop: 18,
          }}
        >
          Not a success story. Just the beginning.
        </div>

        <div
          style={{
            width: 380,
            height: 6,
            borderRadius: 99,
            backgroundColor: hexAlpha(P.ink, 0.1),
            margin: '32px auto 12px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${Math.max(5, bar * 16)}%`,
              height: '100%',
              backgroundColor: P.lime,
              borderRadius: 99,
              boxShadow: `0 0 18px ${P.limeGlow}`,
            }}
          />
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILIES.jetbrains,
            fontSize: 14,
            letterSpacing: '0.28em',
            color: P.sub,
          }}
        >
          EPISODE 001 / 365 · SEE YOU IN THE NEXT VIDEO
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MaheshV2Front4K: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tSec = frame / fps;
  const activeCard = V2_CAPTIONS.find((c) => tSec >= c.startSec && tSec <= c.endSec);

  return (
    <AbsoluteFill style={{ backgroundColor: 'transparent', pointerEvents: 'none' }}>
      <style>{'html, body { background: transparent !important; }'}</style>

      {tSec < V2_CUT_DURATION && (
        <>
          {/* Clean minimalist top telemetry bar (light theme) */}
          <div
            style={{
              position: 'absolute',
              top: 38,
              left: 56,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 18px',
              borderRadius: 99,
              backgroundColor: 'rgba(255,255,255,0.78)',
              border: `1px solid ${hexAlpha(P.ink, 0.12)}`,
            }}
          >
            <div
              style={{
                width: 9,
                height: 9,
                borderRadius: '50%',
                backgroundColor: tSec >= 29.835 ? P.limeDeep : P.coral,
                opacity: 0.6 + 0.4 * Math.sin(tSec * 4.5),
              }}
            />
            <span
              style={{
                fontFamily: FONT_FAMILIES.jetbrains,
                fontSize: 13,
                letterSpacing: '0.22em',
                color: P.ink,
              }}
            >
              DAY 001 · MAHESH
            </span>
          </div>

          <div
            style={{
              position: 'absolute',
              top: 38,
              right: 56,
              padding: '8px 18px',
              borderRadius: 99,
              backgroundColor: 'rgba(255,255,255,0.78)',
              border: `1px solid ${hexAlpha(P.ink, 0.12)}`,
              fontFamily: FONT_FAMILIES.jetbrains,
              fontSize: 13,
              letterSpacing: '0.2em',
              color: P.sub,
            }}
          >
            4K · AI JOURNEY
          </div>

          {/* Reference-style stacked glowing lime glass icon pills during M1 */}
          <IntroPillStack tSec={tSec} />

          {/* Exact 3-tier side-anchored Tenglish caption + glass number card */}
          {activeCard && <SideCaptionCard card={activeCard} tSec={tSec} />}

          {/* Crisp lime bottom timeline progress bar */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              bottom: 0,
              height: 5,
              width: `${(tSec / V2_CUT_DURATION) * 100}%`,
              backgroundColor: P.lime,
              boxShadow: `0 0 18px ${P.limeGlow}`,
            }}
          />
        </>
      )}

      {/* Snappy dynamic editorial transitions between every cut */}
      <EditorialTransitions tSec={tSec} />

      {/* Bright light-theme alabaster studio End Card */}
      {tSec >= V2_CUT_DURATION && <V2LightEndCard tSec={tSec} />}
    </AbsoluteFill>
  );
};
