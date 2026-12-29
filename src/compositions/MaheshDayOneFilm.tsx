import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { FONT_FAMILIES } from '../design-system/fonts';
import { PALETTES, hexAlpha, mixHex } from '../design-system/palettes';
import {
  EASE_IN_OUT_SILK,
  EASE_OUT_EXPO,
  cinematicGlide,
  seededRandom,
  sineFloat,
  slamScale,
  smooth5,
  stepTime,
} from '../design-system/physics';
import {
  MAHESH_CAPTIONS,
  MAHESH_CUT_DURATION,
  MAHESH_SHOTS,
} from './maheshTimeline';

const PAL = PALETTES.ink;
const CRIMSON = '#C8402F';
const GOLD = PAL.accent; // #F2B33D
const GOLD_SOFT = mixHex(GOLD, PAL.ink, 0.35);
const TEAL = PAL.accent2; // #5FB3A1

interface Particle {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  alpha: number;
  phase: number;
  isGold: boolean;
}

function useParticles(count = 46, seed = 20261228): Particle[] {
  return useMemo(() => {
    const rng = seededRandom(seed);
    return Array.from({ length: count }, () => ({
      x: rng() * 1920,
      y: rng() * 1080,
      r: 1.4 + rng() * 3.8,
      speed: 14 + rng() * 34,
      drift: (rng() - 0.5) * 28,
      alpha: 0.14 + rng() * 0.42,
      phase: rng() * Math.PI * 2,
      isGold: rng() > 0.32,
    }));
  }, [count, seed]);
}

function getShotAt(tSec: number) {
  for (const s of MAHESH_SHOTS) {
    if (tSec >= s.startSec && tSec < s.endSec) return s;
  }
  return MAHESH_SHOTS[MAHESH_SHOTS.length - 1];
}

/* -------------------------------------------------------------------------- */
/*  LIVING MOTION-ART BACKDROP ELEMENTS (ALWAYS BEHIND MAHESH — LAYER Z1)     */
/* -------------------------------------------------------------------------- */

const DustBokehField: React.FC<{
  tSec: number;
  tintGold?: number;
  speedMul?: number;
  opacity?: number;
  particles: Particle[];
}> = ({ tSec, tintGold = 0.5, speedMul = 1, opacity = 1, particles }) => {
  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity }}
    >
      {particles.map((p, idx) => {
        const y = ((p.y - tSec * p.speed * speedMul) % 1160 + 1160) % 1160 - 40;
        const x = p.x + Math.sin(tSec * 0.55 + p.phase) * p.drift;
        const twinkle = 0.55 + 0.45 * Math.sin(tSec * 1.9 + p.phase * 2.1);
        const col = p.isGold && tintGold > 0.25 ? GOLD : PAL.ink;
        return (
          <circle
            key={idx}
            cx={x}
            cy={y}
            r={p.r * (tintGold > 0.7 ? 1.25 : 1)}
            fill={col}
            opacity={p.alpha * twinkle * (p.isGold ? Math.max(0.4, tintGold) : 0.65)}
          />
        );
      })}
    </svg>
  );
};

/* --- Scene 1: Editorial Mahesh Poster Behind Shoulders (0.00 - 6.53s) --- */
const Scene1IntroArt: React.FC<{ frame: number; fps: number; tSec: number }> = ({
  frame,
  fps,
  tSec,
}) => {
  const enter = cinematicGlide(frame, 0, 26);
  const exit = interpolate(tSec, [6.05, 6.53], [1, 0], {
    easing: EASE_IN_OUT_SILK,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const teEnter = cinematicGlide(frame, 8, 28);
  const yFloat = sineFloat(frame, fps, 6, 4.8);
  const arcProg = smooth5(interpolate(tSec, [0.0, 2.2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));

  return (
    <AbsoluteFill style={{ opacity: exit }}>
      {/* Warm golden horizon halo softly behind his head */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '36%',
          width: 1180,
          height: 680,
          transform: 'translate(-50%, -50%)',
          background: `radial-gradient(ellipse at center, ${hexAlpha(GOLD, 0.24)} 0%, ${hexAlpha(TEAL, 0.08)} 48%, rgba(18,20,23,0) 76%)`,
          filter: 'blur(18px)',
        }}
      />

      {/* Architectural horizon arc sweeping behind shoulders */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path
          d="M -40 760 Q 960 220 1960 760"
          fill="none"
          stroke={hexAlpha(GOLD, 0.34)}
          strokeWidth={1.8}
          strokeDasharray={2200}
          strokeDashoffset={2200 * (1 - arcProg)}
        />
        <path
          d="M 80 820 Q 960 320 1840 820"
          fill="none"
          stroke={hexAlpha(PAL.ink, 0.14)}
          strokeWidth={1}
          strokeDasharray="6 10"
        />
      </svg>

      {/* Giant Behind-Person Typography: MAHESH + మహేష్ */}
      <div
        style={{
          position: 'absolute',
          top: 68,
          left: 0,
          right: 0,
          textAlign: 'center',
          transform: `translateY(${(1 - enter) * 40 + yFloat}px)`,
          opacity: enter,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILIES.jetbrains,
            fontSize: 17,
            letterSpacing: '0.38em',
            color: hexAlpha(GOLD_SOFT, 0.88),
            marginBottom: 8,
            textTransform: 'uppercase',
          }}
        >
          20 YRS · B.TECH · DAY 001
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILIES.syne,
            fontWeight: 800,
            fontSize: 196,
            lineHeight: 0.9,
            letterSpacing: '-0.02em',
            color: 'transparent',
            background: `linear-gradient(180deg, ${hexAlpha(PAL.ink, 0.96)} 0%, ${hexAlpha(GOLD, 0.85)} 100%)`,
            WebkitBackgroundClip: 'text',
            filter: `drop-shadow(0 20px 55px ${hexAlpha(GOLD, 0.2)})`,
          }}
        >
          MAHESH
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILIES.tiroTelugu,
            fontSize: 64,
            color: hexAlpha(GOLD, 0.92),
            marginTop: -6,
            transform: `translateY(${(1 - teEnter) * 18}px)`,
            opacity: teEnter,
            textShadow: `0 0 28px ${hexAlpha(GOLD, 0.35)}`,
          }}
        >
          మహేష్ · నా ప్రయాణం
        </div>
      </div>

      {/* Subtle side drafting labels far outside shoulder silhouette */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          top: 740,
          fontFamily: FONT_FAMILIES.jetbrains,
          fontSize: 14,
          letterSpacing: '0.2em',
          color: hexAlpha(PAL.ink, 0.46),
          transform: 'rotate(-90deg)',
          transformOrigin: 'left top',
        }}
      >
        FRAME 001 // FIRST CAMERA
      </div>
      <div
        style={{
          position: 'absolute',
          right: 88,
          top: 520,
          textAlign: 'right',
          opacity: teEnter * 0.92,
          transform: `translateY(${(1 - teEnter) * 26}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILIES.jetbrains,
            fontSize: 14,
            letterSpacing: '0.28em',
            color: hexAlpha(TEAL, 0.9),
            marginBottom: 8,
          }}
        >
          STATUS
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILIES.plusJakarta,
            fontWeight: 700,
            fontSize: 30,
            color: PAL.ink,
            letterSpacing: '-0.02em',
          }}
        >
          STARTING
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILIES.caveat,
            fontSize: 38,
            color: GOLD,
            marginTop: -8,
          }}
        >
          from scratch
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* --- Scene 2: Moody Profile Confession — 12fps Paper-Cutout Doubts (6.53 - 13.20s) --- */
const Scene2DoubtsArt: React.FC<{ frame: number; fps: number; tSec: number }> = ({
  frame,
  fps,
  tSec,
}) => {
  const lt = tSec - 6.534;
  // Tactile 12fps stop-motion stepping for collage paper cards while world stays smooth!
  const stepped = stepTime(frame, fps, 12) - 6.534;
  const card1 = smooth5(interpolate(lt, [0.15, 0.95], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const card2 = smooth5(interpolate(lt, [2.05, 2.85], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const card3 = smooth5(interpolate(lt, [4.1, 4.9], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const fadeOut = interpolate(tSec, [12.78, 13.2], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const drift1 = Math.sin(stepped * 2.1) * 4;
  const drift2 = Math.cos(stepped * 1.8) * 5;
  const drift3 = Math.sin(stepped * 1.5 + 1.2) * 4;

  const noteBase: React.CSSProperties = {
    position: 'absolute',
    backgroundColor: '#EDE7DC',
    color: '#191815',
    padding: '20px 30px',
    borderRadius: 4,
    boxShadow: '0 24px 52px rgba(0,0,0,0.52)',
    borderLeft: `5px solid ${hexAlpha(PAL.sub, 0.7)}`,
  };

  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      {/* Moody slate shadow wash + faint diagonal rain lines */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 62% 38%, rgba(95,179,161,0.10) 0%, rgba(18,20,23,0.42) 72%)',
        }}
      />
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: 0.16 }}>
        {Array.from({ length: 24 }, (_, i) => {
          const x = (i * 97 + ((tSec * 220) % 240)) % 2040 - 60;
          const y0 = ((i * 173 + tSec * 480) % 1200) - 120;
          return (
            <line
              key={i}
              x1={x}
              y1={y0}
              x2={x - 36}
              y2={y0 + 130}
              stroke={PAL.ink}
              strokeWidth={1}
            />
          );
        })}
      </svg>

      {/* Big muted italic backdrop word */}
      <div
        style={{
          position: 'absolute',
          right: 110,
          top: 90,
          fontFamily: FONT_FAMILIES.playfair,
          fontStyle: 'italic',
          fontSize: 158,
          color: hexAlpha(PAL.ink, 0.08),
          letterSpacing: '-0.03em',
          transform: `translateY(${Math.sin(tSec * 0.7) * 6}px)`,
        }}
      >
        nervous
      </div>

      {/* Tactile 12fps collage thought-cards positioned in clear right wall space */}
      <div
        style={{
          ...noteBase,
          right: 120,
          top: 220,
          transform: `translate(${(1 - card1) * 90}px, ${drift1}px) rotate(-3.2deg)`,
          opacity: card1 * 0.92,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILIES.jetbrains,
            fontSize: 12,
            letterSpacing: '0.24em',
            color: '#6B655B',
            marginBottom: 4,
          }}
        >
          THOUGHT #01
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILIES.caveat,
            fontSize: 48,
            fontWeight: 600,
            lineHeight: 1.0,
          }}
        >
          &ldquo;a little nervous…&rdquo;
        </div>
      </div>

      <div
        style={{
          ...noteBase,
          right: 195,
          top: 410,
          borderLeft: `5px solid ${hexAlpha(CRIMSON, 0.75)}`,
          transform: `translate(${(1 - card2) * 110}px, ${drift2}px) rotate(2.1deg)`,
          opacity: card2 * 0.95,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILIES.notoTelugu,
            fontWeight: 700,
            fontSize: 38,
            lineHeight: 1.2,
          }}
        >
          ఏమనుకుంటారు?
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILIES.playfair,
            fontStyle: 'italic',
            fontSize: 22,
            color: '#5B554C',
            marginTop: 2,
          }}
        >
          What will people say?
        </div>
      </div>

      <div
        style={{
          ...noteBase,
          right: 90,
          top: 615,
          borderLeft: `5px solid ${hexAlpha(CRIMSON, 0.85)}`,
          transform: `translate(${(1 - card3) * 100}px, ${drift3}px) rotate(-1.8deg)`,
          opacity: card3 * 0.95,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILIES.notoTelugu,
            fontWeight: 700,
            fontSize: 36,
          }}
        >
          నవ్వుతారా?
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILIES.caveat,
            fontSize: 34,
            color: '#5B554C',
            marginTop: -2,
          }}
        >
          Will they laugh at me?
        </div>
      </div>

      {/* Subtle architectural line left wall */}
      <div
        style={{
          position: 'absolute',
          left: 88,
          top: 170,
          opacity: card1 * 0.75,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILIES.jetbrains,
            fontSize: 14,
            letterSpacing: '0.28em',
            color: hexAlpha(PAL.ink, 0.55),
          }}
        >
          REALITY CHECK
        </div>
        <div
          style={{
            width: 58,
            height: 2,
            backgroundColor: hexAlpha(CRIMSON, 0.75),
            marginTop: 10,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/* --- Scene 3: Turning Point — THINKING crossed out -> IMPLEMENT Slam! (13.20 - 16.83s) --- */
const Scene3ImplementArt: React.FC<{ frame: number; tSec: number }> = ({ frame, tSec }) => {
  const lt = tSec - 13.201;
  const flash = Math.max(0, 1 - lt / 0.24);
  const thinkEnter = cinematicGlide(frame, Math.round(13.25 * 30), 18);
  const strikeProg = smooth5(interpolate(lt, [1.35, 1.92], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const slam = slamScale(tSec, 15.16, { dur: 0.2, from: 1.48, under: 0.94 });
  const teSub = smooth5(interpolate(lt, [2.05, 2.55], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const exit = interpolate(tSec, [16.52, 16.83], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ opacity: exit }}>
      {/* Warm golden ignition radial flare behind head */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '38%',
          width: 1400,
          height: 820,
          transform: 'translate(-50%, -50%)',
          background: `radial-gradient(ellipse at center, ${hexAlpha(GOLD, 0.34 * (0.4 + 0.6 * (slam > 0 ? 1 : 0.3)))} 0%, rgba(18,20,23,0) 70%)`,
        }}
      />

      {/* Part A: "JUST THINKING" -> struck through sharply */}
      <div
        style={{
          position: 'absolute',
          top: 112,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: thinkEnter * (slam > 0 ? 0.32 : 0.92),
          transform: `translateY(${slam > 0 ? -52 : 0}px)`,
          transition: 'none',
        }}
      >
        <div
          style={{
            display: 'inline-block',
            position: 'relative',
            fontFamily: FONT_FAMILIES.plusJakarta,
            fontWeight: 600,
            fontSize: 66,
            letterSpacing: '0.18em',
            color: hexAlpha(PAL.ink, 0.85),
          }}
        >
          JUST THINKING
          <svg
            width="112%"
            height={24}
            viewBox="0 0 600 24"
            preserveAspectRatio="none"
            style={{ position: 'absolute', left: '-6%', top: '42%', overflow: 'visible' }}
          >
            <path
              d="M 4 14 Q 300 6 596 12"
              fill="none"
              stroke={CRIMSON}
              strokeWidth={9}
              strokeLinecap="round"
              strokeDasharray={620}
              strokeDashoffset={620 * (1 - strikeProg)}
            />
          </svg>
        </div>
      </div>

      {/* Part B: Giant Behind-Person IMPLEMENT Slam */}
      {slam > 0 && (
        <div
          style={{
            position: 'absolute',
            top: 122,
            left: 0,
            right: 0,
            textAlign: 'center',
            transform: `scale(${slam})`,
            transformOrigin: '50% 42%',
          }}
        >
          <div
            style={{
              fontFamily: FONT_FAMILIES.syne,
              fontWeight: 800,
              fontSize: 148,
              lineHeight: 0.94,
              letterSpacing: '-0.025em',
              color: GOLD,
              textShadow: `0 0 65px ${hexAlpha(GOLD, 0.5)}, 0 18px 40px rgba(0,0,0,0.55)`,
            }}
          >
            IMPLEMENT
          </div>
          <div
            style={{
              fontFamily: FONT_FAMILIES.tiroTelugu,
              fontSize: 64,
              color: PAL.ink,
              opacity: teSub,
              transform: `translateY(${(1 - teSub) * 18}px)`,
              marginTop: 4,
              textShadow: `0 6px 26px rgba(0,0,0,0.6)`,
            }}
          >
            ఆచరణ · FIX అయ్యాను
          </div>
        </div>
      )}

      {/* Brief crisp 2-frame warm camera shutter ignition */}
      {flash > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: `rgba(255, 224, 165, ${flash * 0.24})`,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/* --- Scene 4: AI Startup Blueprint Constellation & India Pulse (16.83 - 22.97s) --- */
const Scene4DreamArt: React.FC<{ frame: number; tSec: number }> = ({ frame, tSec }) => {
  const lt = tSec - 16.834;
  const enter = cinematicGlide(frame, Math.round(16.85 * 30), 26);
  const draw = smooth5(interpolate(lt, [0.1, 2.8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const indiaReveal = smooth5(interpolate(lt, [3.15, 4.1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const ringRot = lt * 12;
  const exit = interpolate(tSec, [22.62, 22.97], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const nodes = [
    [220, 310],
    [430, 190],
    [620, 360],
    [360, 520],
    [1310, 210],
    [1520, 330],
    [1690, 210],
    [1440, 520],
    [1660, 540],
  ];
  const edges = [
    [0, 1],
    [1, 2],
    [0, 3],
    [3, 2],
    [4, 5],
    [5, 6],
    [4, 7],
    [5, 7],
    [5, 8],
    [6, 8],
  ];

  return (
    <AbsoluteFill style={{ opacity: exit }}>
      {/* Warm gold + muted stadium teal ambient field (ZERO purple/violet!) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at 50% 40%, ${hexAlpha(TEAL, 0.2)} 0%, ${hexAlpha(GOLD, 0.08)} 40%, rgba(18,20,23,0) 76%)`,
        }}
      />

      {/* Fine blueprint drafting grid */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: 0.14 * enter }}>
        {Array.from({ length: 16 }, (_, i) => (
          <line key={`v${i}`} x1={i * 128} y1={0} x2={i * 128} y2={1080} stroke={TEAL} strokeWidth={1} />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`h${i}`} x1={0} y1={i * 128} x2={1920} y2={i * 128} stroke={TEAL} strokeWidth={1} />
        ))}
      </svg>

      {/* Neural Blueprint Constellation sweeping BEHIND Mahesh */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {/* Rotating compass drafting rings */}
        <g transform={`translate(960 460) rotate(${ringRot})`} opacity={0.26 * enter}>
          <circle r={420} fill="none" stroke={GOLD} strokeWidth={1.2} strokeDasharray="18 14" />
          <circle r={540} fill="none" stroke={TEAL} strokeWidth={1} strokeDasharray="6 18" />
        </g>

        {/* Sweeping trajectory arc */}
        <path
          d="M 100 680 C 480 280, 1440 280, 1820 180"
          fill="none"
          stroke={GOLD}
          strokeWidth={2.5}
          strokeDasharray={2100}
          strokeDashoffset={2100 * (1 - draw)}
          opacity={0.72}
        />

        {/* Edges */}
        {edges.map(([a, b], idx) => (
          <line
            key={idx}
            x1={nodes[a][0]}
            y1={nodes[a][1]}
            x2={nodes[b][0]}
            y2={nodes[b][1]}
            stroke={idx < 4 ? TEAL : GOLD}
            strokeWidth={1.5}
            opacity={draw * 0.6}
          />
        ))}
        {/* Nodes */}
        {nodes.map(([x, y], idx) => {
          const pulse = 1 + 0.25 * Math.sin(tSec * 3.1 + idx);
          return (
            <g key={idx} opacity={draw}>
              <circle cx={x} cy={y} r={10 * pulse} fill={hexAlpha(idx < 4 ? TEAL : GOLD, 0.2)} />
              <circle cx={x} cy={y} r={4.2} fill={idx < 4 ? TEAL : GOLD} />
            </g>
          );
        })}
      </svg>

      {/* Giant Behind-Person Typography: DREAM -> AI STARTUP */}
      <div
        style={{
          position: 'absolute',
          top: 86,
          left: 0,
          right: 0,
          textAlign: 'center',
          transform: `translateY(${(1 - enter) * 32}px)`,
          opacity: enter,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILIES.jetbrains,
            fontSize: 18,
            letterSpacing: '0.38em',
            color: TEAL,
            marginBottom: 8,
          }}
        >
          THE DREAM · కల
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILIES.syne,
            fontWeight: 800,
            fontSize: 152,
            lineHeight: 0.92,
            letterSpacing: '-0.025em',
            color: PAL.ink,
            textShadow: `0 16px 50px rgba(0,0,0,0.5)`,
          }}
        >
          AI <span style={{ color: GOLD }}>STARTUP</span>
        </div>
      </div>

      {/* India origin stamp on right margin */}
      <div
        style={{
          position: 'absolute',
          right: 92,
          bottom: 245,
          textAlign: 'right',
          opacity: indiaReveal,
          transform: `translateX(${(1 - indiaReveal) * 34}px)`,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            fontFamily: FONT_FAMILIES.jetbrains,
            fontSize: 15,
            letterSpacing: '0.24em',
            color: GOLD,
            marginBottom: 6,
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: GOLD,
              boxShadow: `0 0 18px ${GOLD}`,
            }}
          />
          17.38° N · INDIA
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILIES.playfair,
            fontStyle: 'italic',
            fontSize: 40,
            color: PAL.ink,
          }}
        >
          Built from scratch
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* --- Scene 5: Emotional Peak — Living Chalk ECG / Journey Graph (22.97 - 29.84s) --- */
const Scene5StruggleArt: React.FC<{ tSec: number }> = ({ tSec }) => {
  const lt = tSec - 22.968;
  const lineDraw = smooth5(interpolate(lt, [0.15, 5.2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const isFailureBeat = tSec >= 27.6;
  const failSlam = slamScale(tSec, 27.72, { dur: 0.2, from: 1.38, under: 0.96 });
  const exit = interpolate(tSec, [29.45, 29.84], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Living trajectory: rises on "ups", crashes crimson on "downs" & "left" & "failures"
  const ecgPath =
    'M 0 540 L 210 520 L 340 310 L 490 610 L 620 430 L 820 510 L 1060 470 L 1220 690 L 1380 570 L 1540 760 L 1700 660 L 1920 620';

  return (
    <AbsoluteFill style={{ opacity: exit }}>
      {/* Emotional crimson-ash tension atmosphere */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: isFailureBeat
            ? `radial-gradient(ellipse at 50% 45%, ${hexAlpha(CRIMSON, 0.28)} 0%, rgba(12,13,16,0.72) 72%)`
            : `radial-gradient(ellipse at 50% 42%, ${hexAlpha(GOLD, 0.14)} 0%, rgba(14,16,19,0.52) 72%)`,
        }}
      />

      {/* Giant behind-head header shifting from UPS & DOWNS -> FAILURES */}
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: 0,
          right: 0,
          textAlign: 'center',
        }}
      >
        {!isFailureBeat ? (
          <>
            <div
              style={{
                fontFamily: FONT_FAMILIES.jetbrains,
                fontSize: 17,
                letterSpacing: '0.38em',
                color: hexAlpha(PAL.ink, 0.65),
              }}
            >
              THE REAL JOURNEY
            </div>
            <div
              style={{
                fontFamily: FONT_FAMILIES.syne,
                fontWeight: 800,
                fontSize: 138,
                lineHeight: 0.94,
                letterSpacing: '-0.025em',
                color: PAL.ink,
                opacity: 0.92,
              }}
            >
              UPS <span style={{ color: CRIMSON }}>&amp;</span> DOWNS
            </div>
          </>
        ) : (
          <div style={{ transform: `scale(${failSlam || 1})` }}>
            <div
              style={{
                fontFamily: FONT_FAMILIES.jetbrains,
                fontSize: 17,
                letterSpacing: '0.38em',
                color: CRIMSON,
              }}
            >
              MONEY PROBLEMS · SETBACKS
            </div>
            <div
              style={{
                fontFamily: FONT_FAMILIES.syne,
                fontWeight: 800,
                fontSize: 162,
                lineHeight: 0.94,
                letterSpacing: '-0.025em',
                color: PAL.ink,
                textShadow: `0 0 65px ${hexAlpha(CRIMSON, 0.45)}`,
              }}
            >
              FAILURES
            </div>
          </div>
        )}
      </div>

      {/* Hand-drawn ECG journey line across the entire dark wall behind Mahesh */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {/* Baseline */}
        <line x1={0} y1={520} x2={1920} y2={520} stroke={hexAlpha(PAL.ink, 0.14)} strokeWidth={1.2} strokeDasharray="8 12" />
        {/* Soft under-glow path */}
        <path
          d={ecgPath}
          fill="none"
          stroke={isFailureBeat ? CRIMSON : GOLD}
          strokeWidth={12}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={2400}
          strokeDashoffset={2400 * (1 - lineDraw)}
          opacity={0.22}
        />
        {/* Crisp ink/chalk trajectory */}
        <path
          d={ecgPath}
          fill="none"
          stroke={isFailureBeat ? CRIMSON : GOLD_SOFT}
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={2400}
          strokeDashoffset={2400 * (1 - lineDraw)}
        />
        {/* Annotation labels */}
        <g opacity={interpolate(lt, [0.8, 1.5], [0, 0.85], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}>
          <text x={312} y={288} fill={GOLD} fontFamily={FONT_FAMILIES.jetbrains} fontSize={18} letterSpacing={3}>
            HIGH
          </text>
          <text x={456} y={655} fill={CRIMSON} fontFamily={FONT_FAMILIES.jetbrains} fontSize={18} letterSpacing={3}>
            LOW
          </text>
        </g>
        <g opacity={interpolate(lt, [3.2, 4.1], [0, 0.85], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}>
          <text x={1350} y={796} fill={CRIMSON} fontFamily={FONT_FAMILIES.caveat} fontSize={42}>
            kept going anyway.
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* --- Scene 6: THE JERSEY SUNRISE DROP (29.84 - 37.10s) --- */
const Scene6SunriseArt: React.FC<{ frame: number; fps: number; tSec: number }> = ({
  frame,
  fps,
  tSec,
}) => {
  const lt = tSec - 29.835;
  const flash = Math.max(0, 1 - lt / 0.35);
  const sunRise = smooth5(interpolate(lt, [0, 2.2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const slam = slamScale(tSec, 29.88, { dur: 0.24, from: 1.32, under: 0.96 });
  const pillarsMode = lt >= 2.8;
  const pillarsIn = smooth5(interpolate(lt, [2.8, 3.5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const exit = interpolate(tSec, [36.75, 37.1], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const floatY = sineFloat(frame, fps, 6, 4.2);

  return (
    <AbsoluteFill style={{ opacity: exit }}>
      {/* Warm golden-hour Jersey stadium sunrise halo behind shoulders */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: `${54 - sunRise * 14}%`,
          width: 1580,
          height: 1120,
          transform: 'translate(-50%, -50%)',
          background: `radial-gradient(circle at center, ${hexAlpha('#F7C861', 0.42)} 0%, ${hexAlpha('#D96B38', 0.22)} 34%, ${hexAlpha(TEAL, 0.08)} 56%, rgba(18,20,23,0) 76%)`,
          filter: 'blur(22px)',
        }}
      />

      {/* Subtle golden sun rays rotating very slowly */}
      <svg
        width={1920}
        height={1080}
        style={{ position: 'absolute', inset: 0, opacity: 0.22 * sunRise }}
      >
        <g transform={`translate(960 450) rotate(${lt * 3.5})`}>
          {Array.from({ length: 12 }, (_, i) => {
            const ang = (i * 30 * Math.PI) / 180;
            return (
              <line
                key={i}
                x1={Math.cos(ang) * 140}
                y1={Math.sin(ang) * 140}
                x2={Math.cos(ang) * 1200}
                y2={Math.sin(ang) * 1200}
                stroke={GOLD}
                strokeWidth={i % 2 === 0 ? 2 : 1}
              />
            );
          })}
        </g>
      </svg>

      {!pillarsMode ? (
        <div
          style={{
            position: 'absolute',
            top: 96,
            left: 0,
            right: 0,
            textAlign: 'center',
            transform: `scale(${slam || 1}) translateY(${floatY}px)`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_FAMILIES.caveat,
              fontSize: 72,
              color: PAL.ink,
              marginBottom: -28,
            }}
          >
            just the
          </div>
          <div
            style={{
              fontFamily: FONT_FAMILIES.syne,
              fontWeight: 800,
              fontSize: 150,
              lineHeight: 0.92,
              letterSpacing: '-0.025em',
              color: GOLD,
              textShadow: `0 0 80px ${hexAlpha(GOLD, 0.55)}, 0 18px 46px rgba(0,0,0,0.45)`,
            }}
          >
            BEGINNING
          </div>
          <div
            style={{
              fontFamily: FONT_FAMILIES.tiroTelugu,
              fontSize: 64,
              color: PAL.ink,
              marginTop: 4,
              textShadow: '0 6px 26px rgba(0,0,0,0.55)',
            }}
          >
            ఇది ప్రారంభం మాత్రమే
          </div>
        </div>
      ) : (
        <AbsoluteFill style={{ opacity: pillarsIn }}>
          {/* 3 Editorial Pillars framing Mahesh cleanly on left/top/right */}
          {[
            { label: '01', word: 'EXPERIENCES', te: 'అనుభవాలు', left: 76, top: 380, delay: 0 },
            { label: '02', word: 'FAILURES', te: 'ఓటములు', left: 0, right: 0, top: 88, center: true, delay: 0.55 },
            { label: '03', word: 'PROGRESS', te: 'ప్రగతి', right: 76, top: 380, delay: 1.05 },
          ].map((p) => {
            const prog = smooth5(
              interpolate(lt - 2.8, [p.delay, p.delay + 0.55], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
            );
            return (
              <div
                key={p.label}
                style={{
                  position: 'absolute',
                  top: p.top,
                  left: p.center ? 0 : p.left,
                  right: p.center ? 0 : p.right,
                  textAlign: p.center ? 'center' : p.right ? 'right' : 'left',
                  opacity: prog,
                  transform: `translateY(${(1 - prog) * 34}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: FONT_FAMILIES.jetbrains,
                    fontSize: 16,
                    letterSpacing: '0.3em',
                    color: GOLD,
                    marginBottom: 4,
                  }}
                >
                  {p.label}
                </div>
                <div
                  style={{
                    fontFamily: FONT_FAMILIES.syne,
                    fontWeight: 800,
                    fontSize: p.center ? 132 : 52,
                    letterSpacing: '-0.02em',
                    lineHeight: 0.94,
                    color: p.center ? GOLD : PAL.ink,
                    textShadow: '0 12px 42px rgba(0,0,0,0.55)',
                  }}
                >
                  {p.word}
                </div>
                <div
                  style={{
                    fontFamily: FONT_FAMILIES.tiroTelugu,
                    fontSize: p.center ? 50 : 34,
                    color: hexAlpha(PAL.ink, 0.88),
                    marginTop: 4,
                  }}
                >
                  {p.te}
                </div>
              </div>
            );
          })}
        </AbsoluteFill>
      )}

      {flash > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: `rgba(255, 224, 150, ${flash * 0.28})`,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/* --- Scene 7: Monumental Behind-Person DAY 01 Poster (37.10 - 39.60s) --- */
const Scene7DayOneArt: React.FC<{ tSec: number }> = ({ tSec }) => {
  const lt = tSec - 37.102;
  const slam = slamScale(tSec, 37.12, { dur: 0.24, from: 1.4, under: 0.96 });
  const glow = smooth5(interpolate(lt, [0, 0.9], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));

  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '44%',
          width: 1700,
          height: 1100,
          transform: 'translate(-50%, -50%)',
          background: `radial-gradient(ellipse at center, ${hexAlpha('#F7C861', 0.48 * glow)} 0%, ${hexAlpha('#D96B38', 0.2)} 38%, rgba(18,20,23,0) 74%)`,
          filter: 'blur(26px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 76,
          left: 0,
          right: 0,
          textAlign: 'center',
          transform: `scale(${slam || 1})`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILIES.jetbrains,
            fontSize: 20,
            letterSpacing: '0.42em',
            color: PAL.ink,
            opacity: 0.85,
            marginBottom: -22,
          }}
        >
          THE JOURNEY STARTS NOW
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILIES.syne,
            fontWeight: 800,
            fontSize: 256,
            lineHeight: 0.9,
            letterSpacing: '-0.035em',
            color: GOLD,
            textShadow: `0 0 90px ${hexAlpha(GOLD, 0.55)}, 0 24px 60px rgba(0,0,0,0.45)`,
          }}
        >
          DAY 01
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/*  COMPOSITION 1: BEHIND LAYER (Z0 graded wall + Z1 living motion art)       */
/* -------------------------------------------------------------------------- */

export const MaheshBehindLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tSec = frame / fps;
  const particles = useParticles(52, 20261228);

  const isEnd = tSec >= MAHESH_CUT_DURATION;
  const tintGold =
    tSec >= 29.835
      ? 1.0
      : tSec >= 22.968
        ? 0.35
        : tSec >= 13.201
          ? 0.82
          : tSec >= 6.534
            ? 0.18
            : 0.65;

  return (
    <AbsoluteFill style={{ backgroundColor: PAL.bg, overflow: 'hidden' }}>
      {!isEnd && (
        <OffthreadVideo
          src={staticFile('m_edit/bg_graded.mp4')}
          muted
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      )}

      {/* Subtle architectural vignette framing the room softly into cinema obsidian */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 44%, rgba(18,20,23,0.08) 0%, rgba(12,14,17,0.52) 72%, rgba(8,9,11,0.82) 100%)',
        }}
      />

      {/* Always-alive subtle bokeh dust motes */}
      <DustBokehField
        tSec={tSec}
        tintGold={tintGold}
        speedMul={tSec >= 29.835 ? 1.45 : tSec >= 22.968 ? 0.65 : 1.0}
        opacity={isEnd ? 0.5 : 0.85}
        particles={particles}
      />

      {/* Scene-specific living behind-person art */}
      {tSec < 6.534 && <Scene1IntroArt frame={frame} fps={fps} tSec={tSec} />}
      {tSec >= 6.534 && tSec < 13.201 && <Scene2DoubtsArt frame={frame} fps={fps} tSec={tSec} />}
      {tSec >= 13.201 && tSec < 16.834 && <Scene3ImplementArt frame={frame} tSec={tSec} />}
      {tSec >= 16.834 && tSec < 22.968 && <Scene4DreamArt frame={frame} tSec={tSec} />}
      {tSec >= 22.968 && tSec < 29.835 && <Scene5StruggleArt tSec={tSec} />}
      {tSec >= 29.835 && tSec < 37.102 && <Scene6SunriseArt frame={frame} fps={fps} tSec={tSec} />}
      {tSec >= 37.102 && tSec < MAHESH_CUT_DURATION && <Scene7DayOneArt tSec={tSec} />}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/*  COMPOSITION 2: FRONT LAYER (transparent UI, bilingual captions, End Card) */
/* -------------------------------------------------------------------------- */

function renderPrimaryCaption(text: string, highlight: string | undefined, tone: 'gold' | 'crimson' | 'neutral') {
  const accentCol = tone === 'crimson' ? '#F06A57' : GOLD;
  if (!highlight) return text;
  const idx = text.indexOf(highlight);
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <span
        style={{
          color: accentCol,
          textShadow: `0 0 22px ${hexAlpha(accentCol, 0.45)}, 0 4px 18px rgba(0,0,0,0.9)`,
        }}
      >
        {highlight}
      </span>
      {text.slice(idx + highlight.length)}
    </>
  );
}

const CinematicEndCard: React.FC<{ tSec: number }> = ({ tSec }) => {
  const lt = tSec - MAHESH_CUT_DURATION;
  const bgFade = smooth5(interpolate(lt, [0, 0.45], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const contentIn = smooth5(interpolate(lt, [0.22, 1.05], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const barProg = smooth5(interpolate(lt, [0.65, 2.1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const fadeOut = interpolate(lt, [2.55, 3.0], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0E1013',
        opacity: bgFade,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {/* Subtle warm golden studio glow */}
      <div
        style={{
          position: 'absolute',
          width: 1100,
          height: 700,
          background: `radial-gradient(ellipse at center, ${hexAlpha(GOLD, 0.16)} 0%, rgba(14,16,19,0) 70%)`,
          filter: 'blur(30px)',
          opacity: fadeOut,
        }}
      />

      {/* Editorial viewfinder corner brackets */}
      <div
        style={{
          position: 'relative',
          padding: '64px 110px',
          textAlign: 'center',
          opacity: contentIn * fadeOut,
          transform: `scale(${0.95 + 0.05 * contentIn})`,
        }}
      >
        {[
          { top: 0, left: 0, borderTop: `2px solid ${hexAlpha(GOLD, 0.65)}`, borderLeft: `2px solid ${hexAlpha(GOLD, 0.65)}` },
          { top: 0, right: 0, borderTop: `2px solid ${hexAlpha(GOLD, 0.65)}`, borderRight: `2px solid ${hexAlpha(GOLD, 0.65)}` },
          { bottom: 0, left: 0, borderBottom: `2px solid ${hexAlpha(GOLD, 0.65)}`, borderLeft: `2px solid ${hexAlpha(GOLD, 0.65)}` },
          { bottom: 0, right: 0, borderBottom: `2px solid ${hexAlpha(GOLD, 0.65)}`, borderRight: `2px solid ${hexAlpha(GOLD, 0.65)}` },
        ].map((corner, i) => (
          <div key={i} style={{ position: 'absolute', width: 32, height: 32, ...corner }} />
        ))}

        <div
          style={{
            fontFamily: FONT_FAMILIES.jetbrains,
            fontSize: 16,
            letterSpacing: '0.42em',
            color: hexAlpha(PAL.ink, 0.62),
            marginBottom: 12,
          }}
        >
          MAHESH · BUILDING AI FROM INDIA
        </div>

        <div
          style={{
            fontFamily: FONT_FAMILIES.syne,
            fontWeight: 800,
            fontSize: 146,
            lineHeight: 0.92,
            letterSpacing: '-0.04em',
            color: GOLD,
            textShadow: `0 0 60px ${hexAlpha(GOLD, 0.35)}`,
          }}
        >
          DAY 001
        </div>

        <div
          style={{
            fontFamily: FONT_FAMILIES.tiroTelugu,
            fontSize: 54,
            color: PAL.ink,
            marginTop: 8,
          }}
        >
          మొదటి అడుగు
        </div>

        <div
          style={{
            fontFamily: FONT_FAMILIES.playfair,
            fontStyle: 'italic',
            fontSize: 28,
            color: hexAlpha(PAL.ink, 0.78),
            marginTop: 10,
          }}
        >
          Not a success story. Just the beginning.
        </div>

        {/* 1 / 365 progress bar */}
        <div
          style={{
            width: 380,
            height: 2,
            backgroundColor: hexAlpha(PAL.ink, 0.16),
            margin: '32px auto 12px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${Math.max(4, 100 * (barProg * 0.14))}%`,
              height: '100%',
              backgroundColor: GOLD,
              boxShadow: `0 0 12px ${GOLD}`,
            }}
          />
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILIES.jetbrains,
            fontSize: 14,
            letterSpacing: '0.28em',
            color: GOLD_SOFT,
          }}
        >
          EPISODE 001 / 365
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MaheshFrontLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tSec = frame / fps;
  const activeShot = getShotAt(tSec);

  const activeCap = MAHESH_CAPTIONS.find((c) => tSec >= c.startSec && tSec <= c.endSec);
  const capEnter = activeCap
    ? interpolate(tSec - activeCap.startSec, [0, 0.24], [0, 1], {
        easing: EASE_OUT_EXPO,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const capExit = activeCap
    ? interpolate(activeCap.endSec - tSec, [0, 0.16], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const capAlpha = Math.min(capEnter, capExit);

  return (
    <AbsoluteFill style={{ backgroundColor: 'transparent', pointerEvents: 'none' }}>
      <style>{'html, body { background: transparent !important; }'}</style>
      {tSec < MAHESH_CUT_DURATION && (
        <>
          {/* Soft dark cinematic bottom gradient scrim (guarantees caption contrast, zero box!) */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: 290,
              background:
                'linear-gradient(180deg, rgba(10,11,14,0) 0%, rgba(10,11,14,0.48) 54%, rgba(10,11,14,0.82) 100%)',
            }}
          />

          {/* Screen-space locked subtle viewfinder corner telemetry */}
          <div
            style={{
              position: 'absolute',
              top: 42,
              left: 56,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              opacity: 0.72,
            }}
          >
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: tSec >= 29.835 ? GOLD : '#D9482B',
                opacity: 0.55 + 0.45 * Math.sin(tSec * 4.2),
              }}
            />
            <span
              style={{
                fontFamily: FONT_FAMILIES.jetbrains,
                fontSize: 14,
                letterSpacing: '0.26em',
                color: PAL.ink,
              }}
            >
              DAY 001 · MAHESH
            </span>
          </div>

          <div
            style={{
              position: 'absolute',
              top: 42,
              right: 56,
              fontFamily: FONT_FAMILIES.jetbrains,
              fontSize: 14,
              letterSpacing: '0.24em',
              color: hexAlpha(PAL.ink, 0.62),
            }}
          >
            {activeShot.chapter}
          </div>

          {/* Bilingual English + Telugu Cinema Auto-Captions */}
          {activeCap && (
            <div
              style={{
                position: 'absolute',
                left: 110,
                right: 110,
                bottom: 54,
                textAlign: 'center',
                opacity: capAlpha,
                transform: `translateY(${(1 - capEnter) * 14}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: `${FONT_FAMILIES.notoTelugu}, ${FONT_FAMILIES.plusJakarta}, sans-serif`,
                  fontWeight: 700,
                  fontSize: 40,
                  lineHeight: 1.28,
                  color: PAL.ink,
                  letterSpacing: '-0.01em',
                  textShadow: '0 4px 24px rgba(0,0,0,0.92), 0 1px 4px rgba(0,0,0,0.95)',
                }}
              >
                {renderPrimaryCaption(activeCap.primary, activeCap.highlight, activeCap.tone ?? 'neutral')}
              </div>
              <div
                style={{
                  fontFamily: `${FONT_FAMILIES.playfair}, ${FONT_FAMILIES.tiroTelugu}, serif`,
                  fontStyle: 'italic',
                  fontSize: 25,
                  lineHeight: 1.32,
                  color: hexAlpha('#EFE9DF', 0.88),
                  marginTop: 4,
                  textShadow: '0 3px 16px rgba(0,0,0,0.92)',
                }}
              >
                {activeCap.secondary}
              </div>
            </div>
          )}

          {/* Hairline bottom cinema timeline progress bar */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              bottom: 0,
              height: 3,
              width: `${(tSec / MAHESH_CUT_DURATION) * 100}%`,
              backgroundColor: GOLD,
              opacity: 0.72,
            }}
          />
        </>
      )}

      {tSec >= MAHESH_CUT_DURATION && <CinematicEndCard tSec={tSec} />}
    </AbsoluteFill>
  );
};
