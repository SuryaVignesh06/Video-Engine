import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Presentation, User, Users, X } from 'lucide-react';
import { EASE_CAMERA_PULL, KIT_FONTS, mix, move, parseAccent, Smear, Vignette } from '../motion-kit';
import { EASE_IN_SNAP, EASE_OUT_EXPO, seededRandom, sineFloat } from '../design-system/physics';

/**
 * Mahesh Day 1 — Hybrid `dark-funnel` + `depth-text` Master Edit
 *
 * Uses Mahesh's REAL original background video (`public/m_edit/cut_video_bg.mp4`),
 * relit softly per scene (`warmNight` for depth-text, `greyRoom` for dark-funnel)
 * so his real room & car-poster wall stay visible 1.2–1.4 stops under his face.
 *
 * Strict palette discipline from BOTH templates:
 *   - depth-text:  #FFF6E6 warm cream + rgba(255,214,150,0.55) halo + InterTight / InstrumentSerif italic
 *   - dark-funnel: #FFFFFF -> #BFC3C3 silver gradient + #D9DEDC line-work + ONE #22D34F live green dot
 */

export const HYBRID_FPS = 30;
export const HYBRID_W = 1920;
export const HYBRID_H = 1080;
export const HYBRID_CUT_SEC = 39.602;
export const HYBRID_END_SEC = 3.0;
export const HYBRID_TOTAL_SEC = HYBRID_CUT_SEC + HYBRID_END_SEC; // 42.602s
export const HYBRID_TOTAL_FRAMES = Math.round(HYBRID_TOTAL_SEC * HYBRID_FPS); // 1278

const CREAM = '#FFF6E6';
const HALO = '0 0 26px rgba(255,214,150,0.55), 0 0 4px rgba(255,240,210,0.6)';
const SILVER = 'linear-gradient(180deg, #FFFFFF 12%, #BFC3C3 90%)';
const LINE = '#D9DEDC';
const LIVE = '#22D34F';
const INK = '#0A0C0B';
const F = 1000; // 35mm-equivalent focal length on 1920px frame

/* ------------------------- Reusable template helpers ------------------------- */

const SilverWords: React.FC<{
  text: string;
  size: number;
  t: number;
  at: number;
  step?: number;
  dur?: number;
  weight?: number;
  tracking?: string;
  style?: React.CSSProperties;
}> = ({ text, size, t, at, step = 0.09, dur = 0.48, weight = 700, tracking = '-0.045em', style }) => {
  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text]);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'baseline',
        gap: '0.24em',
        fontFamily: KIT_FONTS.sans,
        fontSize: size,
        fontWeight: weight,
        letterSpacing: tracking,
        lineHeight: 0.96,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {words.map((w, i) => {
        const start = at + i * step;
        const p = move(t, start, dur);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              background: SILVER,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              opacity: t < start ? 0 : 0.4 + 0.6 * p,
              transform: `translateY(${(1 - p) * size * 0.36}px)`,
              filter: p < 0.99 ? `blur(${(1 - p) * 10}px)` : undefined,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** Exact `depth-text` 3D optical word: born close to lens, flies back, CoC blur by focal distance. */
const DepthWord: React.FC<{
  text: string;
  x: number;
  y: number;
  z: number;
  size: number;
  cam: number;
  focus: number;
  t: number;
  at: number;
  outAt?: number;
  serif?: boolean;
  rot?: number;
  aperture?: number;
}> = ({ text, x, y, z, size, cam, focus, t, at, outAt, serif, rot = 0, aperture = 32 }) => {
  if (t < at) return null;
  const p = move(t, at, 0.55, EASE_CAMERA_PULL);
  const out = outAt === undefined ? 0 : move(t, outAt, 0.32, EASE_IN_SNAP);
  const depth = mix(z * 0.35 - 120, z, p) + cam;
  const s = F / Math.max(120, depth);
  const coc = (aperture * Math.abs(depth - focus)) / Math.max(120, depth) + out * 14;
  return (
    <div
      style={{
        position: 'absolute',
        left: 960 + x * s,
        top: 540 + y * s,
        transform: `translate(-50%, -50%) scale(${s}) rotate(${rot}deg)`,
        fontFamily: serif ? KIT_FONTS.serif : KIT_FONTS.sans,
        fontStyle: serif ? 'italic' : 'normal',
        fontWeight: serif ? 400 : 700,
        letterSpacing: serif ? '-0.03em' : '-0.05em',
        fontSize: size,
        lineHeight: 1,
        whiteSpace: 'nowrap',
        color: CREAM,
        textShadow: HALO,
        opacity: (0.35 + 0.65 * p) * (1 - out),
        filter: coc > 0.6 ? `blur(${Math.min(18, coc / s)}px)` : undefined,
      }}
    >
      {text}
    </div>
  );
};

/** Exact `depth-text` ring word placement measured along ellipse arc length. */
const ringSlots = (words: string[], rx: number, ry: number, sweep: number): number[] => {
  const n = 720;
  const arc = [0];
  for (let i = 1; i <= n; i++) {
    const a = ((-78 + (sweep * i) / n - 90) * Math.PI) / 180;
    arc.push(arc[i - 1] + Math.hypot(rx * Math.sin(a), ry * Math.cos(a)));
  }
  const need = words.map((w) => w.length + 2.2);
  const total = need.reduce((x, y) => x + y, 0);
  let run = 0;
  return need.map((k) => {
    const goal = ((run + k / 2) / total) * arc[n];
    run += k;
    return (sweep * Math.max(0, arc.findIndex((v) => v >= goal))) / n;
  });
};

/** Exact `dark-funnel` trailing-digit counter that sharpens as it settles. */
const FunnelCounter: React.FC<{
  prefix?: string;
  from: number;
  to: number;
  t: number;
  at: number;
  dur: number;
  size: number;
  style?: React.CSSProperties;
}> = ({ prefix = '', from, to, t, at, dur, size, style }) => {
  const p = move(t, at, dur, (x) => 1 - Math.pow(1 - x, 2.8));
  const val = Math.round(mix(from, to, p));
  const digits = String(val).padStart(3, '0').split('');
  return (
    <div
      style={{
        display: 'inline-flex',
        fontFamily: KIT_FONTS.sans,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: '-0.04em',
        color: '#F1F3F2',
        fontVariantNumeric: 'tabular-nums',
        lineHeight: 0.96,
        textShadow: '0 0 40px rgba(255,255,255,0.18)',
        ...style,
      }}
    >
      {prefix && <span style={{ marginRight: '0.18em', color: '#9DA4A2', fontWeight: 600 }}>{prefix}</span>}
      {digits.map((ch, idx) => {
        const rightness = idx / Math.max(1, digits.length - 1);
        const blurPx = (1 - p) * (4 + rightness * 11);
        return (
          <span
            key={idx}
            style={{
              display: 'inline-block',
              filter: blurPx > 0.3 ? `blur(${blurPx}px)` : undefined,
              opacity: 0.65 + 0.35 * p,
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

/* ------------------------- Subtle Tenglish micro-captions ------------------------- */

interface MicroCap {
  s: number;
  e: number;
  text: string;
}

const MICRO_CAPS: MicroCap[] = [
  { s: 0.1, e: 1.9, text: 'Hi mama, myself *Mahesh*.' },
  { s: 2.0, e: 4.3, text: "I'm a 20 yr old average *B.Tech* student ni." },
  { s: 4.4, e: 6.45, text: 'First time na journey share cheskodaniki *camera* mundukochina.' },
  { s: 6.6, e: 8.5, text: 'Nijam cheppalante koncham *nervous* gaane undi kaani...' },
  { s: 8.55, e: 11.2, text: 'Kothaga start cheste chusevaallu *em anukuntaru*,' },
  { s: 11.25, e: 13.15, text: '*navvutara* ane thoughts chaala saarlu vachayi.' },
  { s: 13.25, e: 15.18, text: 'Kani inni rojulu just *aalochinchadame* chesanu.' },
  { s: 15.22, e: 16.78, text: 'Ippudu *implement* cheddam ani fix ayyanu.' },
  { s: 16.9, e: 20.1, text: 'Naaku eppudu oka dream — oka *AI company* build cheyalani.' },
  { s: 20.18, e: 22.9, text: 'Anduke India nunchi oka *AI startup* build cheyadaniki...' },
  { s: 23.02, e: 24.55, text: 'Ee journey lo chaala *ups and downs* choosanu.' },
  { s: 24.62, e: 26.25, text: 'Konthamandi naatho *travel* chesaru.' },
  { s: 26.3, e: 27.74, text: 'Konthamandi madhyalo *vadhilesi* vellipoyaru.' },
  { s: 27.8, e: 29.78, text: '*Failures*, money problems anni face chesanu.' },
  { s: 29.88, e: 32.18, text: 'Idhantha success story kaadhu — just *beginning*.' },
  { s: 32.26, e: 35.62, text: 'Experiences, failures, *progress* anni meetho share cheskuntaanu.' },
  { s: 35.68, e: 37.05, text: 'Mee *support* untadhani anukuntunnanu.' },
  { s: 37.14, e: 38.35, text: 'So, this is *Day 1*.' },
  { s: 38.38, e: 39.55, text: 'See you in the *next video*.' },
];

const BottomTenglishCaption: React.FC<{ t: number }> = ({ t }) => {
  const cap = MICRO_CAPS.find((c) => t >= c.s && t <= c.e);
  if (!cap) return null;
  const lt = t - cap.s;
  const rem = cap.e - t;
  const aIn = interpolate(lt, [0, 0.2], [0, 1], { easing: EASE_OUT_EXPO, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const aOut = interpolate(rem, [0, 0.14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const toks = parseAccent(cap.text);
  return (
    <div
      style={{
        position: 'absolute',
        left: 120,
        right: 120,
        bottom: 46,
        textAlign: 'center',
        opacity: Math.min(aIn, aOut),
        transform: `translateY(${(1 - aIn) * 10}px)`,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'baseline',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '0.26em',
          padding: '8px 22px',
          borderRadius: 99,
          backgroundColor: 'rgba(10,12,11,0.52)',
          border: '1px solid rgba(255,255,255,0.10)',
          backdropFilter: 'blur(8px)',
        }}
      >
        {toks.map(({ w, accent }, i) => (
          <span
            key={i}
            style={{
              fontFamily: accent ? KIT_FONTS.serif : KIT_FONTS.sans,
              fontStyle: accent ? 'italic' : 'normal',
              fontWeight: accent ? 400 : 600,
              fontSize: accent ? 34 : 26,
              color: accent ? CREAM : 'rgba(244,242,238,0.92)',
              textShadow: accent ? HALO : '0 2px 10px rgba(0,0,0,0.8)',
              letterSpacing: accent ? '-0.02em' : '-0.025em',
            }}
          >
            {w}
          </span>
        ))}
      </div>
    </div>
  );
};

/* ========================================================================== */
/*  COMPOSITION 1: BEHIND LAYER (REAL BACKGROUND VIDEO + Z1 GRAPHICS)         */
/* ========================================================================== */

export const MaheshHybridBehind: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Determine authentic template room grade — REAL room video always stays visible!
  const isEnd = t >= HYBRID_CUT_SEC;
  const isGrey =
    (t >= 2.45 && t < 4.45) ||
    (t >= 9.65 && t < 13.2) ||
    (t >= 16.83 && t < 29.84);
  const isIris = t >= 29.84 && t < 33.6;

  // Push real room 1.2–1.5 stops under Mahesh (matching templates' authentic look!)
  const bgFilter = isGrey
    ? 'brightness(0.46) saturate(0.20) contrast(1.08) blur(3px)'
    : isIris
      ? 'brightness(0.56) saturate(0.65) sepia(0.28) contrast(1.10) blur(2px)'
      : 'brightness(0.38) saturate(0.75) sepia(0.38) contrast(1.06) blur(3px)';

  // Scene 8 ridge chart path (seeded deterministic just like dark-funnel!)
  const chartPts = useMemo(() => {
    const r = seededRandom(23);
    return Array.from({ length: 46 }, (_, i) => {
      const x = i / 45;
      return [x * 1920, 760 - Math.pow(x, 1.15) * 520 + (r() - 0.5) * 65 * (0.4 + x)] as const;
    });
  }, []);
  const chartPath = 'M' + chartPts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L');

  // Iris spotlight radius on M6 Jersey drop
  const irisLt = t - 29.84;
  const irisR = isIris ? mix(76, 46, move(irisLt, 0, 1.5, EASE_CAMERA_PULL)) : 100;

  return (
    <AbsoluteFill style={{ backgroundColor: INK, overflow: 'hidden' }}>
      {/* REAL ORIGINAL BACKGROUND VIDEO (kept throughout — relit cleanly to match each template!) */}
      {!isEnd && (
        <AbsoluteFill
          style={
            isIris
              ? {
                  WebkitMaskImage: `radial-gradient(circle at 50% 45%, #000 ${irisR * 0.68}%, transparent ${irisR}%)`,
                  maskImage: `radial-gradient(circle at 50% 45%, #000 ${irisR * 0.68}%, transparent ${irisR}%)`,
                }
              : undefined
          }
        >
          <OffthreadVideo
            src={staticFile('m_edit/cut_video_bg.mp4')}
            muted
            style={{ width: '100%', height: '100%', objectFit: 'cover', filter: bgFilter }}
          />
          {/* Subtle template light tint */}
          <AbsoluteFill
            style={{
              background: isGrey
                ? 'radial-gradient(ellipse 65% 68% at 50% 42%, rgba(255,255,255,0.06), rgba(10,12,11,0.52) 82%)'
                : 'radial-gradient(ellipse 60% 60% at 15% 68%, rgba(255,196,110,0.22), transparent 68%)',
              mixBlendMode: 'screen',
            }}
          />
        </AbsoluteFill>
      )}

      {/* Subtle room vignette */}
      {!isEnd && <Vignette strength={isIris ? 0.5 : 0.62} bottom={0.65} />}

      {/* --- SHOT 1 (0.00-2.45): depth-text HOOK behind word "Hi" --- */}
      {t < 2.45 && (
        <DepthWord
          text="Hi"
          x={-480}
          y={-180}
          z={1060}
          size={210}
          cam={move(t, 0.2, 2.0, EASE_CAMERA_PULL) * 80}
          focus={1140}
          t={t}
          at={0.12}
          outAt={2.15}
        />
      )}

      {/* --- SHOT 4 (6.53-9.65): depth-text BIG-2 locked "FEAR" behind profile --- */}
      {t >= 6.53 && t < 9.65 && (() => {
        const lt = t - 6.53;
        const slam = move(lt, 0, 0.5, EASE_CAMERA_PULL);
        const out = move(t, 9.35, 0.28);
        return (
          <div
            style={{
              position: 'absolute',
              left: '48%',
              top: '36%',
              transform: `translate(-50%, -50%) scale(${mix(1.45, 1, slam) * (1 + lt * 0.01)})`,
              filter: `blur(${mix(22, 2.0, slam)}px)`,
              opacity: 1 - out,
              fontFamily: KIT_FONTS.sans,
              fontWeight: 800,
              fontSize: 470,
              letterSpacing: '-0.055em',
              lineHeight: 0.82,
              color: CREAM,
              textShadow: '0 0 70px rgba(255,214,150,0.52)',
              whiteSpace: 'nowrap',
            }}
          >
            FEAR
          </div>
        );
      })()}

      {/* --- SHOT 5 (9.65-13.20): dark-funnel ORBIT rings & people behind profile --- */}
      {t >= 9.65 && t < 13.2 && (() => {
        const lt = t - 9.65;
        const oIn = move(lt, 0, 0.6);
        const oOut = move(t, 12.9, 0.3);
        const ring = (n: number, r: number, sp: number, s: number, blur: number, op: number) =>
          Array.from({ length: n }).map((_, i) => {
            const a = (i / n) * Math.PI * 2 + sp * lt + 0.35;
            return (
              <div
                key={`${r}-${i}`}
                style={{
                  position: 'absolute',
                  left: 960 + Math.cos(a) * r * 1.12,
                  top: 520 + Math.sin(a) * r,
                  transform: 'translate(-50%, -50%)',
                  opacity: op * oIn * (1 - oOut),
                  filter: `blur(${blur}px)`,
                }}
              >
                <Users size={s} color="#fff" fill="#fff" />
              </div>
            );
          });
        return (
          <AbsoluteFill style={{ transform: `scale(${mix(1.22, 1, move(lt, 0, 0.85))})` }}>
            <div
              style={{
                position: 'absolute',
                left: 960,
                top: 520,
                width: 980,
                height: 980,
                transform: 'translate(-50%, -50%)',
                borderRadius: '50%',
                border: '2px solid rgba(217,222,220,0.22)',
                background: 'radial-gradient(circle, rgba(13,15,14,0.12) 45%, rgba(25,28,27,0.34))',
                opacity: oIn * (1 - oOut),
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: 960,
                top: 520,
                width: 600,
                height: 600,
                transform: 'translate(-50%, -50%)',
                borderRadius: '50%',
                border: '2px solid rgba(217,222,220,0.18)',
                opacity: oIn * (1 - oOut),
              }}
            />
            {ring(8, 630, 0.22, 86, 2.5, 0.56)}
            {ring(8, 395, -0.26, 52, 2.8, 0.28)}
            <div
              style={{
                position: 'absolute',
                left: 960,
                top: 155,
                width: 84,
                height: 84,
                transform: 'translate(-50%, -50%)',
                borderRadius: '50%',
                background: '#0a0b0b',
                border: '2.5px solid #4a504e',
                display: 'grid',
                placeItems: 'center',
                boxShadow: '0 0 36px rgba(255,255,255,0.16)',
                opacity: oIn * (1 - oOut),
              }}
            >
              <User size={40} color="#fff" fill="#fff" />
            </div>
          </AbsoluteFill>
        );
      })()}

      {/* --- SHOT 6 (13.20-16.83): depth-text BIG-1 giant "FIX" behind head --- */}
      {t >= 13.2 && t < 16.83 && (() => {
        const lt = t - 13.2;
        const slam = move(lt, 0.08, 0.52, EASE_CAMERA_PULL);
        const out = move(t, 16.52, 0.28);
        return (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '36%',
              transform: `translate(-50%, -50%) scale(${mix(1.5, 1, slam) * (1 + lt * 0.012)})`,
              filter: `blur(${mix(24, 1.8, slam)}px)`,
              opacity: 1 - out,
              fontFamily: KIT_FONTS.sans,
              fontWeight: 800,
              fontSize: 640,
              letterSpacing: '-0.055em',
              lineHeight: 0.8,
              color: CREAM,
              textShadow: '0 0 75px rgba(255,214,150,0.52)',
            }}
          >
            FIX
          </div>
        );
      })()}

      {/* --- SHOT 7 (16.83-22.97): dark-funnel SILVER RINGS & CONE behind Mahesh --- */}
      {t >= 16.83 && t < 22.97 && (() => {
        const lt = t - 16.83;
        const draw = move(lt, 0, 0.72, (x) => 1 - Math.pow(1 - x, 3));
        const dive = move(lt, 3.05, 0.85, EASE_CAMERA_PULL);
        const out = move(t, 22.66, 0.3);
        const rings = [
          [560, 128, 0],
          [410, 86, 200],
          [280, 62, 370],
          [170, 40, 520],
        ] as const;
        const Y = 290;
        const z = mix(1, 1.52, dive);
        return (
          <AbsoluteFill
            style={{
              transform: `translateY(${mix(0, 100, dive)}px) scale(${z})`,
              transformOrigin: `960px ${Y}px`,
              opacity: (1 - out) * 0.92,
              filter: dive > 0 && dive < 0.92 ? `blur(${Math.sin(dive * Math.PI) * 5}px)` : undefined,
            }}
          >
            <svg width="1920" height="1080" style={{ overflow: 'visible' }}>
              <defs>
                <linearGradient id="hdf-cone" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#fff" stopOpacity="0.03" />
                  <stop offset="1" stopColor="#fff" stopOpacity="0.18" />
                </linearGradient>
              </defs>
              <path
                d={`M${960 - 560},${Y} L${960 - 170},${Y + 520} A170,40 0 0 0 ${960 + 170},${Y + 520} L${960 + 560},${Y} A560,128 0 0 1 ${960 - 560},${Y} Z`}
                fill="url(#hdf-cone)"
                opacity={move(lt, 0.8, 0.55)}
              />
              {rings.map(([rx, ry, dy], i) => {
                const q = i === 0 ? 1 : move(lt, 0.65 + i * 0.08, 0.55);
                return (
                  <ellipse
                    key={i}
                    cx="960"
                    cy={Y + dy * q}
                    rx={mix(560, rx, q)}
                    ry={mix(128, ry, q)}
                    fill="none"
                    stroke={LINE}
                    strokeWidth={mix(8, 6 - i, q)}
                    pathLength={1}
                    strokeDasharray="1 1"
                    strokeDashoffset={i === 0 ? 1 - draw : 0}
                    opacity={i === 0 ? 1 : q * (1 - i * 0.14)}
                    style={{ filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.4))' }}
                  />
                );
              })}
            </svg>
          </AbsoluteFill>
        );
      })()}

      {/* --- SHOT 8 (22.97-26.40): dark-funnel SHADOW-TO-LIGHT RIDGE CHART behind Mahesh --- */}
      {t >= 22.97 && t < 26.4 && (() => {
        const lt = t - 22.97;
        const run = move(lt, 0.12, 1.85, (x) => 1 - Math.pow(1 - x, 2.1));
        const out = move(t, 26.1, 0.28);
        return (
          <AbsoluteFill style={{ opacity: 1 - out }}>
            <svg width="1920" height="1080">
              <defs>
                <linearGradient id="hdf-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#8c9492" stopOpacity="0.46" />
                  <stop offset="1" stopColor="#141716" stopOpacity="0.06" />
                </linearGradient>
                <pattern id="hdf-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M20 0H0V20" fill="none" stroke="#fff" strokeOpacity="0.05" />
                </pattern>
                <clipPath id="hdf-clip">
                  <rect x="0" y="0" width={1920 * run} height="1080" />
                </clipPath>
              </defs>
              {/* Full shadow visible immediately from frame 0 (exact dark-funnel rule!) */}
              <path d={`${chartPath} L1920,1040 L0,1040 Z`} fill="url(#hdf-area)" opacity={0.45} />
              <path d={`${chartPath} L1920,1040 L0,1040 Z`} fill="url(#hdf-grid)" />
              <g clipPath="url(#hdf-clip)">
                <path d={`${chartPath} L1920,1040 L0,1040 Z`} fill="url(#hdf-area)" opacity="0.42" />
                <path
                  d={chartPath}
                  fill="none"
                  stroke="#F0F2F1"
                  strokeWidth="5"
                  strokeLinejoin="round"
                  style={{ filter: 'drop-shadow(0 0 14px rgba(255,255,255,0.75))' }}
                />
              </g>
            </svg>
          </AbsoluteFill>
        );
      })()}

      {/* --- SHOT 10 (29.84-33.60): depth-text IRIS words behind head --- */}
      {isIris && (() => {
        const lt = t - 29.84;
        const p1 = move(lt, 0.08, 0.45);
        const p2 = move(lt, 0.25, 0.5);
        return (
          <div style={{ position: 'absolute', inset: 0, textAlign: 'center' }}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 96,
                fontFamily: KIT_FONTS.serif,
                fontStyle: 'italic',
                fontSize: 96,
                color: CREAM,
                textShadow: HALO,
                opacity: p1,
                transform: `translateY(${(1 - p1) * 32}px)`,
              }}
            >
              just the
            </div>
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 196,
                fontFamily: KIT_FONTS.sans,
                fontWeight: 800,
                fontSize: 238,
                letterSpacing: '-0.05em',
                color: CREAM,
                textShadow: '0 0 70px rgba(255,214,150,0.55)',
                opacity: p2,
                transform: `scale(${mix(1.18, 1, p2)})`,
                filter: `blur(${(1 - p2) * 14}px)`,
              }}
            >
              beginning
            </div>
          </div>
        );
      })()}

      {/* --- SHOT 12 (37.10-39.60): Monumental glowing DAY 01 + silver ring halo behind Mahesh --- */}
      {t >= 37.1 && !isEnd && (() => {
        const lt = t - 37.1;
        const p = move(lt, 0, 0.52, EASE_CAMERA_PULL);
        return (
          <>
            <svg width="1920" height="1080" style={{ position: 'absolute', inset: 0, opacity: 0.48 * p }}>
              <circle cx={960} cy={460} r={420} fill="none" stroke={LINE} strokeWidth={1.6} strokeDasharray="10 14" />
              <circle cx={960} cy={460} r={530} fill="none" stroke={LINE} strokeWidth={1} strokeOpacity={0.35} />
            </svg>
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '31%',
                transform: `translate(-50%, -50%) scale(${mix(1.42, 1, p)})`,
                filter: `blur(${mix(20, 1.5, p)}px)`,
                fontFamily: KIT_FONTS.sans,
                fontWeight: 800,
                fontSize: 430,
                letterSpacing: '-0.055em',
                lineHeight: 0.85,
                color: CREAM,
                textShadow: '0 0 85px rgba(255,214,150,0.58)',
                whiteSpace: 'nowrap',
              }}
            >
              DAY 01
            </div>
          </>
        );
      })()}

      {/* --- SHOT 13 (39.60-42.60): Seamless dark-funnel obsidian resolve --- */}
      {isEnd && (
        <AbsoluteFill
          style={{ background: `radial-gradient(ellipse 62% 70% at 50% 45%, #161918, ${INK} 84%)` }}
        >
          <svg width="1920" height="1080" style={{ position: 'absolute', inset: 0, opacity: 0.28 }}>
            <circle cx={960} cy={540} r={340 + Math.sin((t - 39.6) * 1.4) * 12} fill="none" stroke={LINE} strokeWidth={1.5} />
            <circle cx={960} cy={540} r={490} fill="none" stroke={LINE} strokeWidth={1} strokeDasharray="6 14" />
          </svg>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ========================================================================== */
/*  COMPOSITION 2: FRONT LAYER (TRANSPARENT VP9 yuva420p @ 1920x1080)         */
/* ========================================================================== */

export const MaheshHybridFront: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const isEnd = t >= HYBRID_CUT_SEC;
  const ringWords = useMemo(() => 'first time sharing my journey on camera'.split(' '), []);
  const ringAngs = useMemo(() => ringSlots(ringWords, 600, 390, 316), [ringWords]);
  const scatterToks = useMemo(() => parseAccent('sharing failures lessons progress with your *support*'), []);
  const scatterSpots: [number, number, number, number][] = [
    [-570, -250, 1140, 108],
    [520, -260, 1180, 106],
    [540, -40, 1040, 118],
    [-490, -10, 960, 128],
    [430, 155, 1100, 104],
    [-410, 175, 900, 122],
    [0, 255, 760, 200],
  ];

  // Brief shutter flash on Jersey Drop (29.84s) & DAY 01 (37.10s)
  const dropFlash = t >= 29.76 && t <= 30.08 ? Math.sin(((t - 29.76) / 0.32) * Math.PI) : 0;
  const dayFlash = t >= 37.04 && t <= 37.24 ? Math.sin(((t - 37.04) / 0.2) * Math.PI) : 0;
  const whipX = t < 0.6 ? (1 - move(t, 0, 0.6, EASE_CAMERA_PULL)) * 42 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: 'transparent', pointerEvents: 'none' }}>
      <style>{'html, body { background: transparent !important; }'}</style>

      {/* Subtle quiet top-left live indicator matching dark-funnel */}
      {!isEnd && (
        <div
          style={{
            position: 'absolute',
            top: 40,
            left: 56,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            opacity: 0.85,
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: LIVE,
              boxShadow: `0 0 18px 4px rgba(34,211,79,0.55)`,
              transform: `scale(${1 + Math.sin(t * 5.2) * 0.1})`,
            }}
          />
          <span
            style={{
              fontFamily: KIT_FONTS.sans,
              fontWeight: 600,
              fontSize: 15,
              letterSpacing: '0.18em',
              color: '#E7E9E8',
            }}
          >
            DAY 001 · MAHESH
          </span>
        </div>
      )}

      {/* --- SHOT 1 (0.00-2.45): depth-text foreground words flying back from lens --- */}
      {t < 2.45 && (
        <Smear x={whipX} style={{ position: 'absolute', inset: 0 }}>
          <DepthWord text="myself" x={450} y={-25} z={910} size={118} cam={move(t, 0.2, 2.0, EASE_CAMERA_PULL) * 80} focus={990} t={t} at={0.48} outAt={2.15} />
          <DepthWord text="Mahesh" x={-40} y={240} z={770} size={215} cam={move(t, 0.2, 2.0, EASE_CAMERA_PULL) * 80} focus={870} t={t} at={0.82} outAt={2.15} serif />
        </Smear>
      )}

      {/* --- SHOT 2 (2.45-4.45): dark-funnel PROMISE small over big left-aligned --- */}
      {t >= 2.45 && t < 4.45 && (() => {
        const lt = t - 2.45;
        const out = move(t, 4.18, 0.24);
        return (
          <div style={{ position: 'absolute', left: 108, bottom: 168, opacity: 1 - out }}>
            <SilverWords text="average B.Tech student" size={44} weight={600} t={lt} at={0.05} step={0.07} style={{ marginLeft: 4 }} />
            <div style={{ position: 'relative', display: 'inline-block', marginTop: 2 }}>
              <SilverWords text="20 years old" size={146} weight={700} t={lt} at={0.28} step={0.08} />
              <div
                style={{
                  position: 'absolute',
                  right: -30,
                  top: 22,
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  background: LIVE,
                  boxShadow: '0 0 28px 10px rgba(34,211,79,0.55)',
                  opacity: move(lt, 0.48, 0.35),
                }}
              />
            </div>
          </div>
        );
      })()}

      {/* --- SHOT 3 (4.45-6.53): depth-text orbiting RING --- */}
      {t >= 4.45 && t < 6.53 && (() => {
        const lt = t - 4.45;
        const cam = move(lt, 0, 2.0, EASE_CAMERA_PULL) * 190;
        const spin = -6 + lt * 5.2;
        return (
          <>
            {ringWords.map((w, i) => {
              const deg = -78 + ringAngs[i] + spin;
              const a = ((deg - 90) * Math.PI) / 180;
              return (
                <DepthWord
                  key={i}
                  text={w}
                  x={Math.cos(a) * 600 - 15}
                  y={Math.sin(a) * 390 + 18}
                  z={740 + i * 12}
                  size={102}
                  cam={cam}
                  focus={960 + i * 8}
                  t={lt}
                  at={0.06 + i * 0.14}
                  outAt={1.78 + i * 0.02}
                  rot={deg}
                  aperture={36}
                />
              );
            })}
          </>
        );
      })()}

      {/* --- SHOT 4 (6.53-9.65): depth-text swapping italic serif word on chest --- */}
      {t >= 6.53 && t < 9.65 && (() => {
        const lt = t - 6.53;
        const swaps = ['nervous', 'doubts', 'judged'];
        const each = 0.96;
        const idx = Math.min(swaps.length - 1, Math.max(0, Math.floor((lt - 0.18) / each)));
        const local = Math.max(0, (lt - 0.18) % each);
        const out = move(t, 9.35, 0.28);
        return (
          lt > 0.18 && (
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: 790,
                transform: `translate(-50%, -50%) scale(${mix(1.15, 1, move(local, 0, 0.34))})`,
                filter: `blur(${mix(8, 0, move(local, 0.02, 0.2))}px)`,
                fontFamily: KIT_FONTS.serif,
                fontStyle: 'italic',
                fontSize: 225,
                letterSpacing: '-0.03em',
                color: CREAM,
                textShadow: HALO,
                opacity: 1 - out,
                whiteSpace: 'nowrap',
              }}
            >
              {swaps[idx]}
            </div>
          )
        );
      })()}

      {/* --- SHOT 5 (9.65-13.20): dark-funnel ORBIT headline + live green dot --- */}
      {t >= 9.65 && t < 13.2 && (() => {
        const lt = t - 9.65;
        const on = move(lt, 0.55, 0.45);
        const out = move(t, 12.9, 0.28);
        return (
          <div style={{ position: 'absolute', right: 98, top: 430, opacity: 1 - out, textAlign: 'right' }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <SilverWords text="What will people say" size={38} weight={600} t={lt} at={0.12} step={0.1} />
            </div>
            <div style={{ position: 'relative', display: 'inline-block', marginTop: 4 }}>
              <SilverWords text="online." size={160} weight={700} t={lt} at={0.48} />
              <div
                style={{
                  position: 'absolute',
                  right: -30,
                  top: 24,
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: LIVE,
                  opacity: on,
                  boxShadow: `0 0 ${mix(120, 48, on)}px ${mix(40, 14, on)}px rgba(34,211,79,0.62)`,
                  transform: `scale(${1 + Math.sin(t * 6) * 0.08})`,
                }}
              />
            </div>
          </div>
        );
      })()}

      {/* --- SHOT 6 (13.20-16.83): depth-text BIG-1 chest finish line --- */}
      {t >= 13.2 && t < 16.83 && (() => {
        const lt = t - 13.2;
        const out = move(t, 16.52, 0.28);
        const line = lt < 1.85 ? parseAccent('stop just *thinking*') : parseAccent('*implement* for real');
        const baseAt = lt < 1.85 ? 0.24 : 1.9;
        return (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 760,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'baseline',
              gap: 64,
              opacity: 1 - out,
            }}
          >
            {line.map(({ w, accent }, i) => {
              const q = move(lt, baseAt + i * 0.14, 0.42);
              return (
                <span
                  key={`${lt < 1.85}-${i}`}
                  style={{
                    fontFamily: accent ? KIT_FONTS.serif : KIT_FONTS.sans,
                    fontStyle: accent ? 'italic' : 'normal',
                    fontWeight: accent ? 400 : 700,
                    fontSize: accent ? 116 : 86,
                    letterSpacing: '-0.04em',
                    color: CREAM,
                    textShadow: HALO,
                    opacity: lt < baseAt + i * 0.14 ? 0 : 0.4 + 0.6 * q,
                    transform: `translateY(${(1 - q) * 58}px)`,
                    filter: `blur(${(1 - q) * 8}px)`,
                  }}
                >
                  {w}
                </span>
              );
            })}
          </div>
        );
      })()}

      {/* --- SHOT 7 (16.83-22.97): dark-funnel FUNNEL text + dive into orbs --- */}
      {t >= 16.83 && t < 22.97 && (() => {
        const lt = t - 16.83;
        const out = move(t, 22.66, 0.28);
        const orbsIn = move(lt, 3.3, 0.55);
        return (
          <AbsoluteFill style={{ opacity: 1 - out }}>
            {lt < 3.1 && (
              <div style={{ position: 'absolute', left: 98, top: 280, opacity: 1 - move(lt, 2.8, 0.28) }}>
                <SilverWords text="The dream" size={44} weight={600} t={lt} at={0.45} />
                <SilverWords text="AI startup." size={118} weight={700} t={lt} at={0.7} />
              </div>
            )}
            {lt >= 3.25 && (
              <>
                {[
                  { dir: -1, label: 'BUILD', sub: 'FROM ZERO' },
                  { dir: 1, label: 'INDIA', sub: 'GLOBAL AI' },
                ].map((orb, i) => {
                  const q = move(lt, 3.32 + i * 0.14, 0.62);
                  const bob = sineFloat(frame, fps, 5, 3.4, i * 2.1);
                  return (
                    <React.Fragment key={orb.label}>
                      <div
                        style={{
                          position: 'absolute',
                          left: 960 + orb.dir * 520,
                          top: mix(300, 480, q) + bob,
                          transform: 'translate(-50%, -50%)',
                          width: 192,
                          height: 192,
                          borderRadius: '50%',
                          opacity: orbsIn,
                          background: 'radial-gradient(circle at 50% 12%, #B9BEBD, #4a4f4e 46%, #131615 92%)',
                          boxShadow: 'inset 0 -14px 34px rgba(0,0,0,0.6), 0 24px 40px rgba(0,0,0,0.5)',
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        <Presentation size={74} color="#0a0b0b" strokeWidth={2.4} />
                      </div>
                      <div
                        style={{
                          position: 'absolute',
                          left: 960 + orb.dir * 520,
                          top: 290,
                          transform: 'translate(-50%, -50%)',
                          textAlign: 'center',
                          opacity: orbsIn,
                        }}
                      >
                        <div style={{ fontFamily: KIT_FONTS.sans, fontWeight: 700, fontSize: 54, letterSpacing: '-0.04em', color: '#F2F4F3' }}>
                          {orb.label}
                        </div>
                        <div style={{ fontFamily: KIT_FONTS.sans, fontWeight: 600, fontSize: 16, letterSpacing: '0.26em', color: '#9DA4A2' }}>
                          {orb.sub}
                        </div>
                      </div>
                    </React.Fragment>
                  );
                })}
              </>
            )}
          </AbsoluteFill>
        );
      })()}

      {/* --- SHOT 8 (22.97-26.40): dark-funnel COUNTER + ticks bar --- */}
      {t >= 22.97 && t < 26.4 && (() => {
        const lt = t - 22.97;
        const out = move(t, 26.1, 0.28);
        return (
          <AbsoluteFill style={{ opacity: 1 - out }}>
            <div style={{ position: 'absolute', left: 96, top: 158 }}>
              <div style={{ fontFamily: KIT_FONTS.sans, fontWeight: 500, fontSize: 32, color: '#A4ABA9', marginBottom: 4 }}>
                Ups &amp; downs
              </div>
              <FunnelCounter prefix="DAY" from={1} to={365} t={lt} at={0.05} dur={1.8} size={134} />
            </div>
            <div style={{ position: 'absolute', left: 96, right: 96, bottom: 132, display: 'flex', justifyContent: 'space-between' }}>
              {['D1', 'W1', 'M1', 'M3', 'M6', 'Y1', 'ALL'].map((k, i) => (
                <div
                  key={k}
                  style={{
                    padding: '6px 18px',
                    borderRadius: 10,
                    background: i === 0 ? '#E9ECEB' : undefined,
                    fontFamily: KIT_FONTS.sans,
                    fontWeight: 700,
                    fontSize: 22,
                    color: i === 0 ? '#111' : '#8A918F',
                  }}
                >
                  {k}
                </div>
              ))}
            </div>
          </AbsoluteFill>
        );
      })()}

      {/* --- SHOT 9 (26.40-29.84): dark-funnel 3 ALTERNATING OBJECTION CARDS --- */}
      {t >= 26.4 && t < 29.84 && (() => {
        const lt = t - 26.4;
        const out = move(t, 29.55, 0.28);
        const cards = [
          { title: 'Left halfway', note: 'Some stopped walking.', side: -1, y: 310, at: 0.08 },
          { title: 'Failures', note: 'Every setback taught me.', side: 1, y: 500, at: 0.72 },
          { title: 'Money issues', note: 'Still refused to quit.', side: -1, y: 690, at: 1.32 },
        ];
        return (
          <AbsoluteFill style={{ opacity: 1 - out }}>
            {cards.map((k) => {
              const q = move(lt, k.at, 0.72);
              const o = move(lt, k.at, 0.26);
              const xBase = k.side < 0 ? 78 : 1362;
              return (
                <div
                  key={k.title}
                  style={{
                    position: 'absolute',
                    left: xBase + (1 - q) * k.side * 210,
                    top: k.y,
                    width: 480,
                    height: 118,
                    borderRadius: 24,
                    overflow: 'hidden',
                    display: 'flex',
                    opacity: o,
                    filter: `blur(${(1 - q) * 8}px)`,
                    background: 'linear-gradient(90deg, rgba(48,53,52,0.92), rgba(22,25,24,0.92))',
                    boxShadow: '0 24px 48px rgba(0,0,0,0.48), inset 0 1px 0 rgba(255,255,255,0.16)',
                  }}
                >
                  <div
                    style={{
                      width: 108,
                      display: 'grid',
                      placeItems: 'center',
                      background: 'linear-gradient(160deg, #C4C9C7, #7f8583)',
                    }}
                  >
                    <X size={54} color="#1a1d1c" strokeWidth={3.4} />
                  </div>
                  <div style={{ padding: '22px 24px' }}>
                    <div style={{ fontFamily: KIT_FONTS.sans, fontWeight: 700, fontSize: 38, color: '#F2F4F3', letterSpacing: '-0.03em', lineHeight: 1.05 }}>
                      {k.title}
                    </div>
                    <div style={{ fontFamily: KIT_FONTS.sans, fontWeight: 500, fontSize: 19, color: '#A4AAA8', marginTop: 6 }}>
                      {k.note}
                    </div>
                  </div>
                </div>
              );
            })}
          </AbsoluteFill>
        );
      })()}

      {/* --- SHOT 10 (29.84-33.60): depth-text IRIS bottom punchline --- */}
      {t >= 29.84 && t < 33.6 && (() => {
        const lt = t - 29.84;
        const p = move(lt, 0.55, 0.45);
        const out = move(t, 33.3, 0.28);
        return (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 148,
              textAlign: 'center',
              opacity: p * (1 - out),
              transform: `translateY(${(1 - p) * 28}px)`,
              fontFamily: KIT_FONTS.sans,
              fontWeight: 700,
              fontSize: 48,
              letterSpacing: '-0.03em',
              color: CREAM,
              textShadow: HALO,
            }}
          >
            Not a success story.
          </div>
        );
      })()}

      {/* --- SHOT 11 (33.60-37.10): depth-text SCATTER with optical rack focus --- */}
      {t >= 33.6 && t < 37.1 && (() => {
        const lt = t - 33.6;
        const cam = lt * 22;
        const focus = mix(1020, 810, move(lt, 1.3, 0.8));
        const out = move(t, 36.82, 0.26);
        return (
          <AbsoluteFill style={{ opacity: 1 - out }}>
            {scatterToks.map(({ w, accent }, i) => {
              const [x, y, z2, s] = scatterSpots[i % scatterSpots.length];
              return (
                <DepthWord
                  key={i}
                  text={w}
                  x={x}
                  y={y}
                  z={z2}
                  size={s}
                  cam={cam}
                  focus={focus}
                  t={lt}
                  at={0.04 + i * 0.16}
                  serif={accent}
                  aperture={15}
                />
              );
            })}
          </AbsoluteFill>
        );
      })()}

      {/* --- SHOT 12 (37.10-39.60): Finale lock pair + live green dot --- */}
      {t >= 37.1 && !isEnd && (() => {
        const lt = t - 37.1;
        return (
          <div style={{ position: 'absolute', right: 108, top: 430, textAlign: 'right' }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <SilverWords text="see you in" size={44} weight={600} t={lt} at={0.2} />
            </div>
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <SilverWords text="next video." size={104} weight={700} t={lt} at={0.4} />
              <div
                style={{
                  position: 'absolute',
                  right: -28,
                  top: 16,
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  background: LIVE,
                  boxShadow: '0 0 32px 12px rgba(34,211,79,0.62)',
                  opacity: move(lt, 0.55, 0.35),
                }}
              />
            </div>
          </div>
        );
      })()}

      {/* Subtle clean Tenglish micro-captions across all speech */}
      {!isEnd && <BottomTenglishCaption t={t} />}

      {/* Crisp template flashes on Jersey Drop & DAY 01 */}
      {dropFlash > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(255,244,214,${dropFlash * 0.72})` }} />}
      {dayFlash > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(255,255,255,${dayFlash * 0.65})` }} />}

      {/* --- SHOT 13 (39.60-42.60): dark-funnel resolve End Card --- */}
      {isEnd && (() => {
        const lt = t - HYBRID_CUT_SEC;
        const p = move(lt, 0, 0.65, EASE_CAMERA_PULL);
        const fadeOut = interpolate(lt, [2.45, 3.0], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        return (
          <AbsoluteFill
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              textAlign: 'center',
              opacity: p * fadeOut,
              transform: `scale(${mix(0.95, 1, p)})`,
            }}
          >
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <div
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    background: LIVE,
                    boxShadow: '0 0 24px 8px rgba(34,211,79,0.58)',
                  }}
                />
                <span style={{ fontFamily: KIT_FONTS.sans, fontWeight: 600, fontSize: 18, letterSpacing: '0.28em', color: '#9DA4A2' }}>
                  MAHESH · BUILDING AI IN INDIA
                </span>
              </div>
              <div
                style={{
                  fontFamily: KIT_FONTS.sans,
                  fontWeight: 800,
                  fontSize: 168,
                  letterSpacing: '-0.05em',
                  lineHeight: 0.9,
                  background: SILVER,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                DAY 001
              </div>
              <div
                style={{
                  fontFamily: KIT_FONTS.serif,
                  fontStyle: 'italic',
                  fontSize: 64,
                  color: CREAM,
                  textShadow: HALO,
                  marginTop: 8,
                }}
              >
                just the beginning.
              </div>
            </div>
          </AbsoluteFill>
        );
      })()}
    </AbsoluteFill>
  );
};
