import React from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { z } from 'zod';
import { FONT_FAMILIES } from '../design-system/fonts';
import {
  EASE_IN_SNAP,
  EASE_OUT_EXPO,
  SPRING_UI,
  SPRING_WHIP,
  cinematicGlide,
  handheldMicroSway,
  sineFloat,
  studioSpring,
} from '../design-system/physics';

export const DiwaliBeatSchema = z.object({
  id: z.string(),
  startSec: z.number(),
  endSec: z.number(),
  durationSec: z.number(),
  zoomScale: z.number(),
  captionTenglish: z.string(),
  captionEnglish: z.string(),
  mgType: z.string(),
});

export const DiwaliMovieStoryPropsSchema = z.object({
  bgVideoFile: z.string(),
  fgVideoFile: z.string(),
  totalDurationSec: z.number(),
  beats: z.array(DiwaliBeatSchema),
});

export type DiwaliMovieStoryProps = z.infer<typeof DiwaliMovieStoryPropsSchema>;

// Deterministic subtle floating golden Diwali dust / bokeh particles
const PARTICLES = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  x: ((i * 37.3) % 96) + 2,
  y: ((i * 53.7) % 88) + 6,
  size: 2.5 + ((i * 19) % 7),
  speed: 0.25 + ((i * 13) % 10) * 0.04,
  phase: i * 1.17,
  alpha: 0.16 + ((i * 7) % 5) * 0.08,
  warm: i % 3 !== 0,
}));

const CinemaTicket: React.FC<{
  title: string;
  year: string;
  tag: string;
  footerRight?: string;
  accent: string;
  muted?: boolean;
  progress: number;
  tiltDeg?: number;
}> = ({ title, year, tag, footerRight, accent, muted = false, progress, tiltDeg = -3 }) => {
  const tx = interpolate(progress, [0, 1], [110, 0], { extrapolateRight: 'clamp' });
  const rotY = interpolate(progress, [0, 1], [18, -6], { extrapolateRight: 'clamp' });
  const op = interpolate(progress, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <div
      style={{
        opacity: op * (muted ? 0.85 : 1),
        transform: `perspective(1000px) translateX(${tx}px) rotateY(${rotY}deg) rotateZ(${tiltDeg}deg)`,
        width: 400,
        borderRadius: 18,
        overflow: 'hidden',
        background: muted
          ? 'linear-gradient(135deg, rgba(22,22,28,0.9), rgba(14,14,18,0.94))'
          : 'linear-gradient(135deg, rgba(32,24,18,0.92), rgba(16,14,20,0.95))',
        border: `1.5px solid ${muted ? 'rgba(255,255,255,0.14)' : `${accent}77`}`,
        boxShadow: muted
          ? '0 24px 50px -18px rgba(0,0,0,0.75)'
          : `0 26px 65px -16px rgba(0,0,0,0.82), 0 0 42px -10px ${accent}55`,
        backdropFilter: 'blur(20px)',
      }}
    >
      <div
        style={{
          padding: '22px 26px 18px',
          borderBottom: '1px dashed rgba(244,239,230,0.24)',
          position: 'relative',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
          }}
        >
          <span
            style={{
              fontFamily: FONT_FAMILIES.jetbrains,
              fontSize: 12,
              letterSpacing: '0.18em',
              color: muted ? '#9CA3AF' : accent,
              textTransform: 'uppercase',
            }}
          >
            {tag}
          </span>
          <span
            style={{
              fontFamily: FONT_FAMILIES.jetbrains,
              fontSize: 14,
              fontWeight: 700,
              color: '#F4EFE6',
              opacity: 0.9,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {year}
          </span>
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILIES.bricolage,
            fontSize: 35,
            fontWeight: 800,
            letterSpacing: '-0.02em',
            color: muted ? '#D1D5DB' : '#FBF7F0',
            lineHeight: 1.05,
          }}
        >
          {title}
        </div>
      </div>
      <div
        style={{
          padding: '12px 26px 14px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: FONT_FAMILIES.jetbrains,
          fontSize: 11,
          letterSpacing: '0.14em',
          color: 'rgba(244,239,230,0.6)',
          textTransform: 'uppercase',
        }}
      >
        <span>FAMILY SCREENING</span>
        <span style={{ color: muted ? '#9CA3AF' : accent }}>
          {footerRight ?? (muted ? 'LAST SEEN' : '★ DIWALI NIGHT')}
        </span>
      </div>
    </div>
  );
};

const PillToggleCard: React.FC<{
  label: string;
  beforeText: string;
  afterText: string;
  accent: string;
  subNote: string;
  frame: number;
  fps: number;
  flipAtSec: number;
}> = ({ label, beforeText, afterText, accent, subNote, frame, fps, flipAtSec }) => {
  const enter = studioSpring(frame, fps, 0, SPRING_UI);
  const flipFrame = Math.round(flipAtSec * fps);
  const flipped = frame >= flipFrame;
  const flipProg = studioSpring(frame, fps, flipFrame, SPRING_WHIP);
  const press =
    frame >= flipFrame - 3 && frame < flipFrame
      ? interpolate(frame, [flipFrame - 3, flipFrame - 1], [1, 0.94], {
          easing: EASE_IN_SNAP,
          extrapolateRight: 'clamp',
        })
      : 1;

  return (
    <div
      style={{
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [28, 0])}px) scale(${press})`,
        width: 320,
        padding: '20px 22px',
        borderRadius: 20,
        background: 'rgba(13, 13, 18, 0.78)',
        border: `1px solid ${flipped ? `${accent}77` : 'rgba(255,255,255,0.12)'}`,
        boxShadow: flipped
          ? `0 24px 60px -16px rgba(0,0,0,0.8), 0 0 42px -12px ${accent}55`
          : '0 24px 50px -16px rgba(0,0,0,0.75)',
        backdropFilter: 'blur(22px)',
      }}
    >
      <div
        style={{
          fontFamily: FONT_FAMILIES.jetbrains,
          fontSize: 11,
          letterSpacing: '0.2em',
          color: '#A6A095',
          marginBottom: 10,
          textTransform: 'uppercase',
        }}
      >
        {label}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
        <div
          style={{
            fontFamily: FONT_FAMILIES.bricolage,
            fontSize: 30,
            fontWeight: 800,
            color: flipped ? accent : '#F87171',
            letterSpacing: '-0.02em',
          }}
        >
          {flipped ? afterText : beforeText}
        </div>
        {/* Tactile animated pill switch */}
        <div
          style={{
            width: 72,
            height: 38,
            borderRadius: 9999,
            padding: 4,
            background: flipped ? accent : 'rgba(239,68,68,0.28)',
            border: `1px solid ${flipped ? accent : 'rgba(248,113,113,0.45)'}`,
            display: 'flex',
            alignItems: 'center',
            position: 'relative',
          }}
        >
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 9999,
              background: '#FAF8F5',
              boxShadow: '0 4px 12px rgba(0,0,0,0.45)',
              transform: `translateX(${interpolate(flipProg, [0, 1], [0, 34])}px)`,
            }}
          />
        </div>
      </div>
      <div
        style={{
          marginTop: 10,
          fontFamily: FONT_FAMILIES.poppins,
          fontSize: 13,
          color: 'rgba(244,239,230,0.72)',
        }}
      >
        {subNote}
      </div>
    </div>
  );
};

const TheaterSeatIcon: React.FC<{
  name: string;
  present: boolean;
  highlight?: boolean;
  delayProg: number;
}> = ({ name, present, highlight, delayProg }) => {
  const accent = present ? (highlight ? '#F59E0B' : '#10B981') : '#6B7280';
  return (
    <div
      style={{
        opacity: delayProg,
        transform: `translateY(${interpolate(delayProg, [0, 1], [18, 0])}px)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 6,
      }}
    >
      <svg width="46" height="44" viewBox="0 0 46 44" fill="none">
        <rect
          x="7"
          y="4"
          width="32"
          height="24"
          rx="8"
          fill={present ? `${accent}33` : 'rgba(255,255,255,0.04)'}
          stroke={present ? accent : 'rgba(255,255,255,0.28)'}
          strokeWidth={present ? 2 : 1.5}
          strokeDasharray={present ? undefined : '4 3'}
        />
        <rect
          x="4"
          y="22"
          width="6"
          height="14"
          rx="3"
          fill={present ? accent : 'rgba(255,255,255,0.18)'}
        />
        <rect
          x="36"
          y="22"
          width="6"
          height="14"
          rx="3"
          fill={present ? accent : 'rgba(255,255,255,0.18)'}
        />
        <rect
          x="10"
          y="28"
          width="26"
          height="8"
          rx="4"
          fill={present ? accent : 'rgba(255,255,255,0.14)'}
        />
        {present ? (
          <path
            d="M17 16L21.5 20.5L29.5 12"
            stroke="#FAF8F5"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="M19 16H27"
            stroke="rgba(244,239,230,0.45)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        )}
      </svg>
      <span
        style={{
          fontFamily: FONT_FAMILIES.jetbrains,
          fontSize: 10,
          letterSpacing: '0.14em',
          color: present ? '#F4EFE6' : 'rgba(244,239,230,0.45)',
          fontWeight: present ? 600 : 400,
        }}
      >
        {name}
      </span>
    </div>
  );
};

export const DiwaliMovieStory: React.FC<DiwaliMovieStoryProps> = ({
  bgVideoFile,
  fgVideoFile,
  totalDurationSec,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const nowSec = frame / fps;

  const activeBeat =
    beats.find((b) => nowSec >= b.startSec && nowSec < b.endSec) ??
    beats[beats.length - 1];

  const beatStartFrame = Math.round(activeBeat.startSec * fps);
  const beatLocalFrame = Math.max(0, frame - beatStartFrame);
  const beatDurFrames = Math.max(1, Math.round(activeBeat.durationSec * fps));
  const beatLocalSec = beatLocalFrame / fps;

  // Weighted camera punch-in settle + slow organic drift + handheld micro-sway
  const zSettle = cinematicGlide(beatLocalFrame, 0, Math.min(20, beatDurFrames));
  const slowDrift = interpolate(beatLocalFrame, [0, beatDurFrames], [0, 0.018], {
    extrapolateRight: 'clamp',
  });
  const targetZoom = activeBeat.zoomScale;
  const startZoom = Math.max(1.0, targetZoom - 0.028);
  const scale = startZoom + (targetZoom - startZoom) * zSettle + slowDrift;
  const sway = handheldMicroSway(frame, fps, 0.5);

  // Subtle ambient Diwali amber vs deep midnight aura shift
  const isWarmMoment =
    activeBeat.mgType === 'opening_hook' ||
    activeBeat.mgType === 'behind_8_years' ||
    activeBeat.mgType === 'behind_diwali' ||
    activeBeat.mgType === 'toggle_daddy' ||
    activeBeat.mgType === 'timeline_ramayana' ||
    activeBeat.mgType === 'warm_halo' ||
    activeBeat.mgType === 'behind_magic' ||
    activeBeat.mgType === 'hits_different';
  const warmGlowOpacity = isWarmMoment ? 0.34 : 0.14;

  // Layer 1 Giant Behind-the-Subject word selection
  let behindWord: string | null = null;
  let behindColor = '#E8B87D';
  let behindSize = 230;
  let behindTracking = '0.09em';
  if (activeBeat.mgType === 'behind_8_years') {
    behindWord = '8 YEARS';
    behindColor = '#E8B87D';
    behindSize = 228;
    behindTracking = '0.10em';
  } else if (activeBeat.mgType === 'behind_diwali') {
    behindWord = 'DIWALI';
    behindColor = '#F59E0B';
    behindSize = 250;
    behindTracking = '0.16em';
  } else if (activeBeat.mgType === 'behind_magic') {
    behindWord = 'MAGIC';
    behindColor = '#FBBF24';
    behindSize = 262;
    behindTracking = '0.20em';
  }

  const behindReveal = behindWord
    ? interpolate(beatLocalFrame, [0, 22], [0, 1], {
        easing: EASE_OUT_EXPO,
        extrapolateRight: 'clamp',
      })
    : 0;
  const behindExit = behindWord
    ? interpolate(beatLocalFrame, [Math.max(1, beatDurFrames - 10), beatDurFrames], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Subtitle illumination across beat
  const words = activeBeat.captionTenglish.split(' ');
  const activeWordIdx = Math.min(
    words.length - 1,
    Math.floor((beatLocalFrame / Math.max(1, beatDurFrames * 0.92)) * words.length),
  );
  const subIn = cinematicGlide(beatLocalFrame, 0, 9);
  const subOut = interpolate(
    beatLocalFrame,
    [Math.max(1, beatDurFrames - 6), beatDurFrames],
    [1, 0.2],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const subOpacity = Math.min(subIn, subOut);

  // Subtle fade-to-black tail
  const endFade = interpolate(
    frame,
    [Math.max(0, durationInFrames - 22), durationInFrames - 1],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // Timeline progress bar
  const progressPct = Math.min(100, (nowSec / Math.max(0.1, totalDurationSec)) * 100);

  // Beat-specific foreground motion graphics helpers
  const cardEnter = studioSpring(beatLocalFrame, fps, 2, SPRING_UI);
  const cardExit = interpolate(
    beatLocalFrame,
    [Math.max(1, beatDurFrames - 8), beatDurFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const mgOp = cardEnter * cardExit;

  return (
    <AbsoluteFill style={{ backgroundColor: '#090A10', overflow: 'hidden' }}>
      {/* ========== LAYER 0: GRADED f/1.4 BOKEH STUDIO BACKGROUND + DIWALI AURA ========== */}
      <AbsoluteFill
        style={{
          transform: `scale(${scale * 1.02}) translate(${sway.x * 0.6}px, ${sway.y * 0.6}px)`,
          transformOrigin: '50% 24%',
        }}
      >
        <OffthreadVideo
          src={staticFile(bgVideoFile)}
          muted
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </AbsoluteFill>

      {/* Motivated Diwali warm practical light + deep midnight teal atmospheric orbs */}
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        <div
          style={{
            position: 'absolute',
            top: '-14%',
            left: '28%',
            width: 820,
            height: 620,
            borderRadius: '50%',
            background: `radial-gradient(circle, rgba(245,158,11,${warmGlowOpacity}) 0%, rgba(232,184,125,0.08) 42%, transparent 72%)`,
            filter: 'blur(60px)',
            transform: `translateY(${sineFloat(frame, fps, 14, 5.5)}px)`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '10%',
            right: '-6%',
            width: 560,
            height: 560,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(108,142,164,0.22) 0%, transparent 70%)',
            filter: 'blur(70px)',
          }}
        />
        {/* Floating golden Diwali bokeh dust particles */}
        {PARTICLES.map((p) => {
          const yDrift = (p.y - (frame / fps) * p.speed * 7) % 100;
          const yy = yDrift < 0 ? yDrift + 100 : yDrift;
          const xx = p.x + Math.sin(frame / fps + p.phase) * 1.4;
          return (
            <div
              key={p.id}
              style={{
                position: 'absolute',
                left: `${xx}%`,
                top: `${yy}%`,
                width: p.size,
                height: p.size,
                borderRadius: '50%',
                backgroundColor: p.warm ? '#FBBF24' : '#F4EFE6',
                opacity: p.alpha * (isWarmMoment ? 1.15 : 0.55),
                boxShadow: p.warm ? '0 0 12px rgba(251,191,36,0.55)' : undefined,
              }}
            />
          );
        })}
      </AbsoluteFill>

      {/* ========== LAYER 1: GIANT BEHIND-THE-SUBJECT TYPOGRAPHY (TRUE Z-SPACE DEPTH!) ========== */}
      {behindWord && (
        <AbsoluteFill
          style={{
            alignItems: 'center',
            justifyContent: 'flex-start',
            paddingTop: activeBeat.mgType === 'behind_magic' ? 46 : 42,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              padding: '30px 100px',
            }}
          >
            <div
              style={{
                fontFamily: FONT_FAMILIES.bricolage,
                fontSize: behindSize,
                fontWeight: 800,
                letterSpacing: behindTracking,
                lineHeight: 0.9,
                color: behindColor,
                opacity: behindReveal * behindExit * 0.9,
                transform: `translateY(${interpolate(behindReveal, [0, 1], [90, 0])}px) scale(${interpolate(
                  beatLocalFrame,
                  [0, beatDurFrames],
                  [0.98, 1.035],
                )})`,
                textShadow: `0 0 90px ${behindColor}55, 0 24px 60px rgba(0,0,0,0.65)`,
                filter: `blur(${interpolate(behindReveal, [0, 1], [10, 0.4])}px)`,
                whiteSpace: 'nowrap',
              }}
            >
              {behindWord}
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Subtle golden halo bloom behind speaker on emotional warm_halo beat */}
      {activeBeat.mgType === 'warm_halo' && (
        <AbsoluteFill style={{ pointerEvents: 'none', alignItems: 'center', justifyContent: 'center' }}>
          <div
            style={{
              width: 720,
              height: 720,
              borderRadius: '50%',
              marginBottom: 120,
              background:
                'radial-gradient(circle, rgba(245,158,11,0.42) 0%, rgba(232,184,125,0.16) 40%, transparent 72%)',
              filter: 'blur(42px)',
              opacity: mgOp * (0.85 + 0.15 * Math.sin(frame / 10)),
              transform: `scale(${0.92 + 0.1 * Math.sin(frame / 14)})`,
            }}
          />
        </AbsoluteFill>
      )}

      {/* ========== LAYER 2: MATTED SPEAKER CUTOUT (VP9 ALPHA WEBM) ========== */}
      <AbsoluteFill
        style={{
          transform: `scale(${scale}) translate(${sway.x}px, ${sway.y}px)`,
          transformOrigin: '50% 24%',
          pointerEvents: 'none',
        }}
      >
        <OffthreadVideo
          src={staticFile(fgVideoFile)}
          transparent
          muted
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: isWarmMoment
              ? 'drop-shadow(0 0 24px rgba(232,184,125,0.22))'
              : 'drop-shadow(0 18px 40px rgba(0,0,0,0.45))',
          }}
        />
      </AbsoluteFill>

      {/* Subtle radial negative fill vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse at 50% 42%, transparent 48%, rgba(4,5,10,0.52) 100%)',
        }}
      />

      {/* ========== LAYER 3: FOREGROUND AFTER EFFECTS MOTION GRAPHICS ========== */}
      {/* Top-left editorial chapter slate on Beat 01 & 02 */}
      {(activeBeat.mgType === 'opening_hook' || activeBeat.mgType === 'behind_8_years') && (
        <div
          style={{
            position: 'absolute',
            top: 48,
            left: 58,
            opacity: interpolate(nowSec, [0, 0.35, 5.8, 6.45], [0, 1, 1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            transform: `translateX(${interpolate(nowSec, [0, 0.45], [-20, 0], {
              easing: EASE_OUT_EXPO,
              extrapolateRight: 'clamp',
            })}px)`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <div style={{ width: 28, height: 1.5, backgroundColor: '#E8B87D' }} />
            <span
              style={{
                fontFamily: FONT_FAMILIES.jetbrains,
                fontSize: 11,
                letterSpacing: '0.22em',
                color: '#E8B87D',
                textTransform: 'uppercase',
              }}
            >
              DIWALI SPECIAL · 2026
            </span>
          </div>
          <div
            style={{
              fontFamily: FONT_FAMILIES.montserrat,
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: '#F4EFE6',
              textTransform: 'uppercase',
            }}
          >
            8 YEARS LATER
          </div>
        </div>
      )}

      {/* Beat 02 right-flank year ticker badge */}
      {activeBeat.mgType === 'behind_8_years' && (
        <div
          style={{
            position: 'absolute',
            right: 76,
            top: 290,
            opacity: mgOp,
            transform: `translateY(${interpolate(cardEnter, [0, 1], [24, 0])}px)`,
            padding: '20px 28px',
            borderRadius: 18,
            background: 'rgba(13,13,18,0.78)',
            border: '1.5px solid rgba(232,184,125,0.42)',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 22px 50px -16px rgba(0,0,0,0.8)',
          }}
        >
          <div
            style={{
              fontFamily: FONT_FAMILIES.jetbrains,
              fontSize: 12,
              letterSpacing: '0.2em',
              color: '#E8B87D',
              marginBottom: 6,
            }}
          >
            FAMILY MOVIE GAP
          </div>
          <div
            style={{
              fontFamily: FONT_FAMILIES.jetbrains,
              fontSize: 38,
              fontWeight: 700,
              color: '#F4EFE6',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {Math.round(
              interpolate(beatLocalFrame, [0, 42], [2018, 2026], {
                easing: EASE_OUT_EXPO,
                extrapolateRight: 'clamp',
              }),
            )}{' '}
            <span style={{ color: '#E8B87D', fontSize: 22 }}>→ 8 YRS</span>
          </div>
        </div>
      )}

      {/* Beat 03: Timeline Ticket 1 — Baahubali 2 */}
      {activeBeat.mgType === 'timeline_baahubali' && (
        <div style={{ position: 'absolute', right: 72, top: 230, opacity: cardExit }}>
          <CinemaTicket
            title="BAAHUBALI 2"
            year="2017"
            tag="01 · FIRST MEMORY"
            footerRight="LAST FULL FAMILY"
            accent="#E8B87D"
            progress={cardEnter}
            tiltDeg={-2.5}
          />
          <div
            style={{
              marginTop: 18,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              opacity: cardEnter,
              fontFamily: FONT_FAMILIES.jetbrains,
              fontSize: 11,
              color: '#E8B87D',
              letterSpacing: '0.16em',
            }}
          >
            <div style={{ width: 90, height: 2, background: 'linear-gradient(90deg, #E8B87D, transparent)' }} />
            <span>THEN SILENCE…</span>
          </div>
        </div>
      )}

      {/* Beat 04: Timeline Ticket 2 — Radhe Shyam */}
      {activeBeat.mgType === 'timeline_radheshyam' && (
        <div style={{ position: 'absolute', left: 68, top: 230, opacity: cardExit }}>
          <CinemaTicket
            title="RADHE SHYAM"
            year="2022"
            tag="02 · WITH AMMA"
            footerRight="LAST WITH MOM"
            accent="#9CA3AF"
            muted
            progress={cardEnter}
            tiltDeg={2.5}
          />
        </div>
      )}

      {/* Beat 05: Minimalist HUD — Dad Theater Interest 0% */}
      {activeBeat.mgType === 'hud_dad_zero' && (
        <div
          style={{
            position: 'absolute',
            right: 76,
            top: 250,
            opacity: mgOp,
            transform: `translateY(${interpolate(cardEnter, [0, 1], [24, 0])}px)`,
            width: 310,
            padding: '20px 22px',
            borderRadius: 12,
            background: 'rgba(12,12,16,0.74)',
            border: '1px solid rgba(255,255,255,0.12)',
            backdropFilter: 'blur(20px)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: FONT_FAMILIES.jetbrains,
              fontSize: 10,
              letterSpacing: '0.18em',
              color: '#A6A095',
              marginBottom: 10,
            }}
          >
            <span>DADDY · THEATER</span>
            <span style={{ color: '#F87171' }}>DECLINED</span>
          </div>
          <div
            style={{
              fontFamily: FONT_FAMILIES.bricolage,
              fontSize: 44,
              fontWeight: 800,
              color: '#F4EFE6',
              fontVariantNumeric: 'tabular-nums',
              marginBottom: 12,
            }}
          >
            {Math.round(
              interpolate(beatLocalFrame, [0, 34], [38, 0], {
                easing: EASE_OUT_EXPO,
                extrapolateRight: 'clamp',
              }),
            )}
            %
          </div>
          <div
            style={{
              height: 4,
              width: '100%',
              background: 'rgba(255,255,255,0.1)',
              borderRadius: 99,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${interpolate(beatLocalFrame, [0, 34], [38, 2], {
                  easing: EASE_OUT_EXPO,
                  extrapolateRight: 'clamp',
                })}%`,
                background: '#F87171',
                borderRadius: 99,
              }}
            />
          </div>
        </div>
      )}

      {/* Beat 06: Excuses Rolling Tally + NO Stamp */}
      {activeBeat.mgType === 'excuses_ticker' && (
        <div
          style={{
            position: 'absolute',
            left: 70,
            top: 250,
            opacity: mgOp,
            transform: `translateY(${interpolate(cardEnter, [0, 1], [24, 0])}px)`,
            width: 300,
            padding: '20px 22px',
            borderRadius: 16,
            background: 'rgba(13,13,18,0.78)',
            border: '1px solid rgba(248,113,113,0.32)',
            backdropFilter: 'blur(20px)',
          }}
        >
          <div
            style={{
              fontFamily: FONT_FAMILIES.jetbrains,
              fontSize: 10,
              letterSpacing: '0.2em',
              color: '#F87171',
              marginBottom: 6,
            }}
          >
            RESPONSE HISTORY
          </div>
          <div
            style={{
              fontFamily: FONT_FAMILIES.bricolage,
              fontSize: 40,
              fontWeight: 800,
              color: '#F4EFE6',
              lineHeight: 1.0,
            }}
          >
            “RANU”
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: FONT_FAMILIES.poppins,
              fontSize: 13,
              color: 'rgba(244,239,230,0.68)',
            }}
          >
            8 consecutive years · every invite
          </div>
        </div>
      )}

      {/* Beat 08: Tactile Toggle — AMMA: NO -> OKAY */}
      {activeBeat.mgType === 'toggle_amma' && (
        <div style={{ position: 'absolute', right: 72, top: 245, opacity: cardExit }}>
          <PillToggleCard
            label="INVITE 01 · AMMA"
            beforeText="VADDU"
            afterText="OKAY ✓"
            accent="#E8B87D"
            subNote="Said no first… then agreed."
            frame={beatLocalFrame}
            fps={fps}
            flipAtSec={2.65}
          />
        </div>
      )}

      {/* Beat 09: Tactile Toggle — DADDY: NO -> INSTANT YES */}
      {activeBeat.mgType === 'toggle_daddy' && (
        <div style={{ position: 'absolute', left: 68, top: 245, opacity: cardExit }}>
          <PillToggleCard
            label="INVITE 02 · DADDY"
            beforeText="NEVER"
            afterText="YES! ⚡"
            accent="#10B981"
            subNote="8 yrs of NO → instant YES!"
            frame={beatLocalFrame}
            fps={fps}
            flipAtSec={4.55}
          />
        </div>
      )}

      {/* Beat 10: Figma-style SelectionFrame snapping onto SHOCK */}
      {activeBeat.mgType === 'selection_shock' && (
        <div
          style={{
            position: 'absolute',
            right: 92,
            top: 230,
            opacity: mgOp,
            transform: `scale(${interpolate(cardEnter, [0, 1], [0.85, 1])}) rotate(3deg)`,
          }}
        >
          <div
            style={{
              position: 'relative',
              padding: '16px 32px',
              border: '2px solid #F59E0B',
              background: 'rgba(245,158,11,0.14)',
              backdropFilter: 'blur(16px)',
            }}
          >
            {/* 4 Figma corner anchor squares */}
            {[
              { top: -5, left: -5 },
              { top: -5, right: -5 },
              { bottom: -5, left: -5 },
              { bottom: -5, right: -5 },
            ].map((pos, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  width: 9,
                  height: 9,
                  background: '#FAF8F5',
                  border: '2px solid #F59E0B',
                  ...pos,
                }}
              />
            ))}
            <div
              style={{
                fontFamily: FONT_FAMILIES.bricolage,
                fontSize: 48,
                fontWeight: 800,
                color: '#FBBF24',
                letterSpacing: '0.02em',
              }}
            >
              SHOCK.
            </div>
          </div>
        </div>
      )}

      {/* Beat 11: Completed 3-Node Timeline — RAMAYANA 2026 */}
      {activeBeat.mgType === 'timeline_ramayana' && (
        <div style={{ position: 'absolute', right: 72, top: 200, opacity: cardExit }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              marginBottom: 14,
              opacity: cardEnter,
              fontFamily: FONT_FAMILIES.jetbrains,
              fontSize: 11,
              letterSpacing: '0.16em',
              color: '#F4EFE6',
            }}
          >
            <span style={{ opacity: 0.45 }}>2017</span>
            <div style={{ width: 22, height: 1, background: 'rgba(244,239,230,0.3)' }} />
            <span style={{ opacity: 0.55 }}>2022</span>
            <div style={{ width: 26, height: 2, background: '#F59E0B' }} />
            <span style={{ color: '#F59E0B', fontWeight: 700 }}>2026 ★</span>
          </div>
          <CinemaTicket
            title="RAMAYANA"
            year="2026"
            tag="03 · DIWALI NIGHT"
            footerRight="★ DIWALI NIGHT"
            accent="#F59E0B"
            progress={cardEnter}
            tiltDeg={-2}
          />
        </div>
      )}

      {/* Beat 14: FRIENDS vs FAMILY -> HITS DIFFERENT */}
      {activeBeat.mgType === 'hits_different' && (
        <div
          style={{
            position: 'absolute',
            left: 68,
            top: 230,
            opacity: mgOp,
            transform: `translateY(${interpolate(cardEnter, [0, 1], [24, 0])}px)`,
            padding: '22px 26px',
            borderRadius: 18,
            background: 'rgba(13,13,18,0.78)',
            border: '1px solid rgba(232,184,125,0.42)',
            backdropFilter: 'blur(22px)',
            boxShadow: '0 26px 60px -16px rgba(0,0,0,0.82)',
          }}
        >
          <div
            style={{
              fontFamily: FONT_FAMILIES.jetbrains,
              fontSize: 12,
              letterSpacing: '0.18em',
              color: 'rgba(244,239,230,0.45)',
              textDecoration: 'line-through',
              marginBottom: 8,
            }}
          >
            FRIENDS NIGHT OUT
          </div>
          <div
            style={{
              fontFamily: FONT_FAMILIES.bricolage,
              fontSize: 34,
              fontWeight: 800,
              color: '#F4EFE6',
              lineHeight: 1.02,
            }}
          >
            FAMILY FEEL
          </div>
          <div
            style={{
              marginTop: 4,
              fontFamily: FONT_FAMILIES.playfair,
              fontSize: 30,
              fontStyle: 'italic',
              fontWeight: 600,
              color: '#F59E0B',
              opacity: interpolate(beatLocalSec, [2.6, 3.3], [0.25, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
            }}
          >
            hits different.
          </div>
        </div>
      )}

      {/* Beat 15: Animated 4-Seat Cinema Row — Family + Akka Missing */}
      {activeBeat.mgType === 'cinema_seats_family' && (
        <div
          style={{
            position: 'absolute',
            right: 64,
            top: 235,
            opacity: mgOp,
            transform: `translateY(${interpolate(cardEnter, [0, 1], [24, 0])}px)`,
            padding: '20px 26px',
            borderRadius: 20,
            background: 'rgba(13,13,18,0.8)',
            border: '1px solid rgba(255,255,255,0.14)',
            backdropFilter: 'blur(22px)',
            boxShadow: '0 26px 60px -16px rgba(0,0,0,0.8)',
          }}
        >
          <div
            style={{
              fontFamily: FONT_FAMILIES.jetbrains,
              fontSize: 10,
              letterSpacing: '0.2em',
              color: '#E8B87D',
              marginBottom: 14,
              textAlign: 'center',
            }}
          >
            ROW A · DIWALI SHOW
          </div>
          <div style={{ display: 'flex', gap: 18 }}>
            <TheaterSeatIcon
              name="AMMA"
              present
              delayProg={studioSpring(beatLocalFrame, fps, 2, SPRING_UI)}
            />
            <TheaterSeatIcon
              name="ME"
              present
              highlight
              delayProg={studioSpring(beatLocalFrame, fps, 6, SPRING_UI)}
            />
            <TheaterSeatIcon
              name="DADDY"
              present
              delayProg={studioSpring(beatLocalFrame, fps, 10, SPRING_UI)}
            />
            <TheaterSeatIcon
              name="AKKA"
              present={false}
              delayProg={studioSpring(beatLocalFrame, fps, 15, SPRING_UI)}
            />
          </div>
        </div>
      )}

      {/* Beat 16: Specular Glass Comment CTA Card (positioned cleanly in open left negative space — ZERO hair overlap!) */}
      {activeBeat.mgType === 'cta_comment' && (
        <div
          style={{
            position: 'absolute',
            left: 68,
            top: 235,
            transform: `translateY(${interpolate(cardEnter, [0, 1], [24, 0])}px) scale(${interpolate(cardEnter, [0, 1], [0.94, 1])})`,
            opacity: mgOp,
          }}
        >
          <div
            style={{
              position: 'relative',
              overflow: 'hidden',
              width: 380,
              padding: '22px 26px',
              borderRadius: 20,
              background: 'rgba(18,16,22,0.86)',
              border: '1.5px solid rgba(232,184,125,0.55)',
              boxShadow: '0 24px 60px -14px rgba(0,0,0,0.84), 0 0 42px -10px rgba(245,158,11,0.38)',
              backdropFilter: 'blur(24px)',
            }}
          >
            {/* Sweeping specular highlight sheen */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                width: 90,
                left: `${interpolate((frame % 110) / 110, [0, 1], [-30, 130])}%`,
                background:
                  'linear-gradient(90deg, transparent, rgba(255,255,255,0.20), transparent)',
                transform: 'skewX(-20deg)',
              }}
            />
            <div
              style={{
                fontFamily: FONT_FAMILIES.jetbrains,
                fontSize: 10,
                letterSpacing: '0.2em',
                color: '#F59E0B',
                marginBottom: 8,
              }}
            >
              YOUR TURN · COMMENT ↓
            </div>
            <div
              style={{
                fontFamily: FONT_FAMILIES.bricolage,
                fontSize: 28,
                fontWeight: 800,
                color: '#FAF8F5',
                lineHeight: 1.12,
                letterSpacing: '-0.02em',
              }}
            >
              Share your memorable family movie day
            </div>
          </div>
        </div>
      )}

      {/* ========== BOTTOM CINEMA GRADIENT SCRIM & BILINGUAL AUTO-CAPTIONS ========== */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'linear-gradient(to top, rgba(6,7,11,0.88) 0%, rgba(6,7,11,0.45) 18%, transparent 38%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          bottom: 44,
          textAlign: 'center',
          opacity: subOpacity,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILIES.poppins,
            fontSize: activeBeat.captionTenglish.length > 74 ? 32 : 38,
            fontWeight: 600,
            lineHeight: 1.24,
            letterSpacing: '-0.01em',
            textShadow: '0 4px 24px rgba(0,0,0,0.92), 0 1px 4px rgba(0,0,0,0.9)',
          }}
        >
          {words.map((w, i) => {
            const isActive = i === activeWordIdx;
            const isSpoken = i < activeWordIdx;
            return (
              <span
                key={`${activeBeat.id}-${i}`}
                style={{
                  color: isActive ? '#F5B971' : '#F4EFE6',
                  opacity: isActive ? 1 : isSpoken ? 0.96 : 0.62,
                  marginRight: 10,
                  display: 'inline-block',
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
        <div
          style={{
            marginTop: 8,
            fontFamily: FONT_FAMILIES.playfair,
            fontStyle: 'italic',
            fontSize: 20,
            fontWeight: 500,
            color: 'rgba(244,239,230,0.78)',
            textShadow: '0 2px 14px rgba(0,0,0,0.95)',
          }}
        >
          {activeBeat.captionEnglish}
        </div>
      </div>

      {/* Hairline golden progress bar along bottom edge */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 3,
          background: 'rgba(255,255,255,0.08)',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progressPct}%`,
            background: 'linear-gradient(90deg, #D6A76C, #F59E0B)',
          }}
        />
      </div>

      {/* Clean cinematic fade-to-black tail */}
      {endFade > 0 && (
        <AbsoluteFill style={{ backgroundColor: '#050507', opacity: endFade, pointerEvents: 'none' }} />
      )}
    </AbsoluteFill>
  );
};
