import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { FONT_FAMILIES } from '../design-system/fonts';
import { EASE_OUT_EXPO } from '../design-system/physics';

/**
 * BEYOND ONE — EDITORIAL COLLAGE REEL (1080x1920, 60fps, 38.60s = 2316 frames)
 * Exact 7-Layer Z-Space Architecture synced millisecond-accurate to ElevenLabs
 * `voiceover.mp3` (George, eleven_v4) + `scribe_v3` word timestamps.
 */

const C = {
  paperBase: '#F6F0E4',
  paperEdge: '#EAE0CE',
  ink: '#161514',
  gobo: 'rgba(38, 42, 46, 0.28)',
  gold: '#D4A84B',
  goldHi: '#F7E3A8',
  goldDeep: '#5C3D12',
  gradCss: 'linear-gradient(90deg, #E63EC6 0%, #F05E4A 50%, #E88424 100%)',
  terracotta: '#D96B38',
  scriptOrange: '#E67335',
  objShadow: 'rgba(28, 22, 14, 0.24)',
};

const SANS = FONT_FAMILIES.plusJakarta;
const SCRIPT = FONT_FAMILIES.pinyon;
const HAND = FONT_FAMILIES.caveat;
const MONO = FONT_FAMILIES.jetbrains;

const asset = (name: string) => staticFile(`beyond-one-collage/${name}`);

// Word-timestamp-locked timeline breakpoints (seconds)
const T = {
  s1End: 7.45,
  s2End: 15.25,
  s3End: 19.45,
  s4AEnd: 21.25,
  s4BEnd: 23.25,
  s4CEnd: 25.00,
  s4DEnd: 27.75,
  s5End: 33.60,
  total: 38.60,
};

const editorialGlide = (t: number, t0: number, dur = 0.72) =>
  interpolate(t, [t0, t0 + dur], [0, 1], {
    easing: EASE_OUT_EXPO,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

const gradientTextStyle: React.CSSProperties = {
  backgroundImage: C.gradCss,
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  backgroundClip: 'text',
};

// ---------------------------------------------------------------------------
// Z1: Botanical Palm-Leaf Gobo Shadows (organic ±2.5deg sway over 8s)
// ---------------------------------------------------------------------------
const PalmGobo: React.FC<{
  t: number;
  corner: 'top-left' | 'bottom-right';
  brightnessBoost?: number;
}> = ({ t, corner, brightnessBoost = 0 }) => {
  const sway = Math.sin((t / 8) * Math.PI * 2 + (corner === 'bottom-right' ? 1.8 : 0)) * 2.5;
  const opacity = Math.max(0.18, 0.28 - brightnessBoost * 0.06);
  const isTL = corner === 'top-left';
  return (
    <div
      style={{
        position: 'absolute',
        top: isTL ? -110 : undefined,
        left: isTL ? -110 : undefined,
        bottom: isTL ? undefined : -120,
        right: isTL ? undefined : -110,
        width: 640,
        height: 640,
        transformOrigin: isTL ? '0% 0%' : '100% 100%',
        transform: `rotate(${sway.toFixed(2)}deg)`,
        filter: 'blur(18px)',
        opacity,
        pointerEvents: 'none',
      }}
    >
      <svg
        viewBox="0 0 640 640"
        width="640"
        height="640"
        fill="#262A2E"
        style={{ transform: isTL ? undefined : 'scale(-1, -1)' }}
      >
        {/* Main curved palm stem */}
        <path d="M-20 -10 Q220 150 470 430" stroke="#262A2E" strokeWidth="18" fill="none" strokeLinecap="round" />
        {/* Organic palm frond leaflets radiating cleanly */}
        {[
          { cx: 110, cy: 70, rx: 190, ry: 22, r: 8 },
          { cx: 155, cy: 115, rx: 210, ry: 24, r: 22 },
          { cx: 195, cy: 170, rx: 215, ry: 22, r: 36 },
          { cx: 235, cy: 230, rx: 195, ry: 21, r: 52 },
          { cx: 270, cy: 295, rx: 175, ry: 18, r: 66 },
          { cx: 70, cy: 130, rx: 170, ry: 20, r: 68 },
          { cx: 115, cy: 190, rx: 190, ry: 22, r: 80 },
          { cx: 160, cy: 260, rx: 175, ry: 19, r: 92 },
          { cx: 210, cy: 330, rx: 165, ry: 18, r: 102 },
        ].map((f, i) => (
          <ellipse
            key={i}
            cx={f.cx + Math.cos((f.r * Math.PI) / 180) * 110}
            cy={f.cy + Math.sin((f.r * Math.PI) / 180) * 110}
            rx={f.rx}
            ry={f.ry}
            transform={`rotate(${f.r} ${f.cx + Math.cos((f.r * Math.PI) / 180) * 110} ${f.cy + Math.sin((f.r * Math.PI) / 180) * 110})`}
          />
        ))}
      </svg>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Z2: Camera Viewfinder & Caliper Ruler HUD
// ---------------------------------------------------------------------------
const ViewfinderHUD: React.FC<{ t: number; rulerScroll: number; apertureBlink: number }> = ({
  t,
  rulerScroll,
  apertureBlink,
}) => {
  const ticksTop = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const ticksBot = [1, 2, 3, 4, 5, 6];
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 20 }}>
      {/* Left vertical ruler strip */}
      <div
        style={{
          position: 'absolute',
          left: 34,
          top: 0,
          bottom: 0,
          width: 48,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'center',
          opacity: 0.78,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 28,
            transform: `translateY(${rulerScroll.toFixed(1)}px)`,
          }}
        >
          {ticksTop.map((n) => (
            <div key={`t-${n}`} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: n % 3 === 0 ? 22 : 13, height: 1.5, backgroundColor: C.ink }} />
              <span style={{ fontFamily: MONO, fontSize: 12, color: C.ink }}>{n}</span>
            </div>
          ))}
          {/* Centered crosshair —○— */}
          <div style={{ display: 'flex', alignItems: 'center', margin: '10px 0' }}>
            <div style={{ width: 12, height: 1.5, backgroundColor: C.ink }} />
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: '50%',
                border: `1.5px solid ${C.ink}`,
              }}
            />
            <div style={{ width: 12, height: 1.5, backgroundColor: C.ink }} />
          </div>
          {ticksBot.map((n) => (
            <div key={`b-${n}`} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: n % 3 === 0 ? 22 : 13, height: 1.5, backgroundColor: C.ink }} />
              <span style={{ fontFamily: MONO, fontSize: 12, color: C.ink }}>{n}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom-right aperture telemetry + barcode + bottom ticks */}
      <div
        style={{
          position: 'absolute',
          right: 48,
          bottom: 44,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 8,
          opacity: 0.75 + apertureBlink * 0.25,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 14,
              fontWeight: 600,
              color: apertureBlink > 0.2 ? C.terracotta : C.ink,
              letterSpacing: '0.06em',
            }}
          >
            f/1.8
          </span>
          {/* Micro barcode */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 3, height: 16 }}>
            {[2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2].map((w, i) => (
              <div key={i} style={{ width: w, height: 14, backgroundColor: C.ink }} />
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          {['15', '12', '11'].map((num) => (
            <span key={num} style={{ fontFamily: MONO, fontSize: 12, color: C.ink, opacity: 0.78 }}>
              {num}
            </span>
          ))}
        </div>
      </div>

      {/* Top-left subtle frame counter (clear of top-right pocket watch!) */}
      <div
        style={{
          position: 'absolute',
          left: 48,
          top: 46,
          fontFamily: MONO,
          fontSize: 12,
          color: C.ink,
          opacity: 0.62,
          letterSpacing: '0.14em',
        }}
      >
        {`B1 · 00:${Math.floor(t).toString().padStart(2, '0')}:${Math.floor((t % 1) * 24)
          .toString()
          .padStart(2, '0')}`}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Z4 Prop: Antique Brass Pocket Watch w/ ticking mechanical hands & visible gears
// ---------------------------------------------------------------------------
const PocketWatch: React.FC<{
  size: number;
  t: number;
  fastSpin?: boolean;
  style?: React.CSSProperties;
}> = ({ size, t, fastSpin = false, style }) => {
  // Crisp 60ms mechanical stepping feel (watch tick at 120 BPM = 2 ticks/sec)
  const steppedT = Math.floor(t * 2) * 0.5;
  const secDeg = fastSpin ? t * 290 : steppedT * 12;
  const minDeg = fastSpin ? t * 48 : 302 + steppedT * 0.5;
  const gearDeg = fastSpin ? t * 140 : steppedT * 18;

  return (
    <div
      style={{
        width: size,
        height: size,
        filter: `drop-shadow(0 18px 34px ${C.objShadow})`,
        pointerEvents: 'none',
        ...style,
      }}
    >
      <svg viewBox="0 0 320 320" width={size} height={size}>
        <defs>
          <radialGradient id="brassRim" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#F7E3A8" />
            <stop offset="45%" stopColor="#D4A84B" />
            <stop offset="82%" stopColor="#8B6321" />
            <stop offset="100%" stopColor="#5C3D12" />
          </radialGradient>
          <radialGradient id="watchFace" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FAF4E6" />
            <stop offset="70%" stopColor="#E6DAC2" />
            <stop offset="100%" stopColor="#CBBBA0" />
          </radialGradient>
        </defs>
        {/* Top crown loop */}
        <circle cx="160" cy="24" r="18" fill="none" stroke="url(#brassRim)" strokeWidth="8" />
        <rect x="148" y="34" width="24" height="20" rx="5" fill="url(#brassRim)" />
        {/* Outer ornate brass case */}
        <circle cx="160" cy="176" r="126" fill="url(#brassRim)" />
        <circle cx="160" cy="176" r="110" fill="#5C3D12" />
        <circle cx="160" cy="176" r="104" fill="url(#watchFace)" />

        {/* Visible antique gears peeking in skeleton center */}
        <g transform={`translate(160 198) rotate(${gearDeg})`} opacity="0.72">
          <circle r="30" fill="none" stroke="#9C7129" strokeWidth="7" strokeDasharray="6 6" />
          <circle r="18" fill="none" stroke="#B68B38" strokeWidth="3" />
          <line x1="-24" y1="0" x2="24" y2="0" stroke="#8B6321" strokeWidth="3" />
          <line x1="0" y1="-24" x2="0" y2="24" stroke="#8B6321" strokeWidth="3" />
        </g>
        <g transform={`translate(128 158) rotate(${-gearDeg * 1.4})`} opacity="0.58">
          <circle r="18" fill="none" stroke="#8B6321" strokeWidth="5" strokeDasharray="4 4" />
        </g>

        {/* Hour tick marks */}
        {Array.from({ length: 12 }).map((_, i) => (
          <line
            key={i}
            x1="160"
            y1="82"
            x2="160"
            y2={i % 3 === 0 ? '100' : '92'}
            stroke="#161514"
            strokeWidth={i % 3 === 0 ? 4 : 2}
            strokeLinecap="round"
            transform={`rotate(${i * 30} 160 176)`}
          />
        ))}
        {/* Minute & hour hands */}
        <line
          x1="160"
          y1="176"
          x2="160"
          y2="112"
          stroke="#161514"
          strokeWidth="5"
          strokeLinecap="round"
          transform={`rotate(${minDeg} 160 176)`}
        />
        <line
          x1="160"
          y1="176"
          x2="160"
          y2="128"
          stroke="#161514"
          strokeWidth="7"
          strokeLinecap="round"
          transform={`rotate(${minDeg * 0.25 + 300} 160 176)`}
        />
        {/* Sweeping terracotta second hand */}
        <line
          x1="160"
          y1="196"
          x2="160"
          y2="92"
          stroke="#C85227"
          strokeWidth="2.5"
          strokeLinecap="round"
          transform={`rotate(${secDeg} 160 176)`}
        />
        <circle cx="160" cy="176" r="8" fill="url(#brassRim)" />
        <circle cx="160" cy="176" r="3" fill="#161514" />
      </svg>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Z4 HERO: Sculptural Antique Gold 3D Brain + Pixel-to-Sharp Mosaic Sweep
// ---------------------------------------------------------------------------
const BrainShapeSvg: React.FC = () => (
  <svg viewBox="0 0 640 500" width="640" height="500">
    <defs>
      <radialGradient id="goldMain" cx="62%" cy="28%" r="68%">
        <stop offset="0%" stopColor="#FBEAB7" />
        <stop offset="28%" stopColor="#E4BA5B" />
        <stop offset="65%" stopColor="#B8862D" />
        <stop offset="100%" stopColor="#5C3D12" />
      </radialGradient>
      <radialGradient id="goldLobeHi" cx="40%" cy="25%" r="70%">
        <stop offset="0%" stopColor="#FFF0C6" stopOpacity="0.92" />
        <stop offset="55%" stopColor="#D4A84B" stopOpacity="0.25" />
        <stop offset="100%" stopColor="#5C3D12" stopOpacity="0" />
      </radialGradient>
    </defs>
    {/* Overall sculpted cerebral cortex silhouette */}
    <path
      d="M122 288 C74 268 58 214 82 168 C90 120 132 76 184 72 C214 38 272 28 318 46 C362 24 426 30 462 66 C522 68 564 114 568 168 C596 208 586 270 538 294 C530 338 492 368 446 364 C418 394 378 398 348 386 C340 422 338 442 326 458 L286 452 C292 422 292 396 286 376 C242 384 198 368 176 340 C138 338 118 318 122 288 Z"
      fill="url(#goldMain)"
    />
    {/* Cerebellum (lower back golden ridged mass) */}
    <path
      d="M366 368 C396 344 456 342 478 370 C486 402 456 426 410 426 C378 424 358 398 366 368 Z"
      fill="#8C621D"
      stroke="#5C3D12"
      strokeWidth="3"
    />
    {[378, 392, 406].map((yy) => (
      <path
        key={yy}
        d={`M378 ${yy} Q422 ${yy - 6} 466 ${yy + 2}`}
        fill="none"
        stroke="#D4A84B"
        strokeWidth="3"
        opacity="0.58"
      />
    ))}
    {/* Sculpted deep bronze sulci folds / ridges */}
    <g fill="none" stroke="#5C3D12" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" opacity="0.72">
      <path d="M138 214 C166 178 228 192 248 158 C272 118 334 128 358 98" />
      <path d="M116 268 C154 242 204 268 232 232 C266 188 332 214 378 182 C424 148 486 178 524 152" />
      <path d="M190 120 C214 148 192 178 214 204" />
      <path d="M294 64 C288 102 328 122 308 164 C290 202 324 238 298 282" />
      <path d="M398 70 C380 118 426 142 406 184" />
      <path d="M466 108 C452 146 492 162 478 212" />
      <path d="M168 318 C206 286 254 316 296 288 C338 260 398 282 436 244 C478 202 522 236 538 218" />
      <path d="M254 342 C284 322 328 342 356 312 C398 268 456 318 492 276" />
      <path d="M432 252 C438 292 468 308 458 340" />
    </g>
    {/* Specular antique-gold highlights catching softbox on top ridges */}
    <g fill="none" stroke="#F7E3A8" strokeWidth="5" strokeLinecap="round" opacity="0.62">
      <path d="M150 206 C174 176 226 186 244 156" />
      <path d="M306 58 C346 40 398 44 434 68" />
      <path d="M376 172 C416 144 470 166 508 144" />
      <path d="M268 202 C310 184 346 196 364 182" />
      <path d="M204 294 C242 278 272 296 298 278" />
      <path d="M402 104 C432 94 456 106 474 128" />
    </g>
    <ellipse cx="380" cy="145" rx="145" ry="72" fill="url(#goldLobeHi)" opacity="0.45" />
    <ellipse cx="215" cy="155" rx="95" ry="52" fill="url(#goldLobeHi)" opacity="0.32" />
  </svg>
);

const GoldenBrainHero: React.FC<{
  t: number;
  pixelCoverage: number; // 0 = sharp, 0.45 = left 45% pixelated, 1.0 = full sweep
  blurPx: number;
  sweepX: number; // 0..1 diagonal light sweep during Scene 3 turn
  size?: number;
}> = ({ t, pixelCoverage, blurPx, sweepX, size = 610 }) => {
  const driftY = Math.sin(t * 1.15) * 6;
  const driftRot = Math.sin(t * 0.72) * 1.2;

  // Crisp blocky golden pixel mosaic covering left side of brain (real pixel-to-sharp feel!)
  const mosaicCols = 11;
  const mosaicRows = 14;
  const blockPx = 30;
  const palette = ['#F7E3A8', '#E5B958', '#D4A84B', '#B8862D', '#8C621D', '#5C3D12'];

  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size * 0.78,
        transform: `translateY(${driftY.toFixed(1)}px) rotate(${driftRot.toFixed(2)}deg)`,
        filter: `blur(${blurPx.toFixed(1)}px) drop-shadow(0 28px 42px ${C.objShadow})`,
      }}
    >
      {/* Clean sharp golden sculpture */}
      <div style={{ width: '100%', height: '100%' }}>
        <BrainShapeSvg />
      </div>

      {/* Left-side pixelation mosaic dissolve overlay */}
      {pixelCoverage > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'hidden',
            clipPath: `inset(0 ${(100 - pixelCoverage * 100).toFixed(1)}% 0 0)`,
            pointerEvents: 'none',
          }}
        >
          <div style={{ position: 'absolute', left: 32, top: 28, width: 340, height: 420 }}>
            {Array.from({ length: mosaicRows }).map((_, r) =>
              Array.from({ length: mosaicCols }).map((_, c) => {
                // Organic brain-shaped mask so pixel blocks sit strictly inside brain contour!
                const nx = (c + 0.5) / mosaicCols;
                const ny = (r + 0.5) / mosaicRows;
                const dist = ((nx - 0.85) / 0.82) ** 2 + ((ny - 0.5) / 0.48) ** 2;
                if (dist > 1.02) return null;
                const pulse = Math.sin(t * 3.4 + r * 0.7 + c * 1.1) > 0.45;
                const col = palette[(r * 3 + c * 5 + (pulse ? 1 : 0)) % palette.length];
                return (
                  <div
                    key={`${r}-${c}`}
                    style={{
                      position: 'absolute',
                      left: c * blockPx,
                      top: r * blockPx,
                      width: blockPx - 2,
                      height: blockPx - 2,
                      backgroundColor: col,
                      opacity: pulse ? 0.94 : 0.82,
                      boxShadow: 'inset 0 0 0 1px rgba(255,245,214,0.22)',
                    }}
                  />
                );
              }),
            )}
          </div>
        </div>
      )}

      {/* Golden diagonal light sweep illuminating the pixel->sharp transformation */}
      {sweepX > 0.02 && sweepX < 0.98 && (
        <div
          style={{
            position: 'absolute',
            inset: -40,
            pointerEvents: 'none',
            background: `linear-gradient(112deg, transparent ${(sweepX * 100 - 16).toFixed(1)}%, rgba(255,244,200,0.85) ${(sweepX * 100).toFixed(1)}%, transparent ${(sweepX * 100 + 16).toFixed(1)}%)`,
            mixBlendMode: 'screen',
          }}
        />
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// MAIN COMPOSITION
// ---------------------------------------------------------------------------
export const BeyondOneCollageReel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // 24fps filmic stop-motion time quantifier for collage prop wobble
  const t24 = Math.floor(t * 24) / 24;

  // Camera ruler scroll synced smoothly with scene pans
  const rulerScroll =
    t < T.s1End
      ? interpolate(t, [0, T.s1End], [0, -28])
      : t < T.s2End
        ? interpolate(t, [T.s1End, T.s1End + 0.55], [-28, -220], {
            easing: EASE_OUT_EXPO,
            extrapolateRight: 'clamp',
          })
        : t < T.s3End
          ? interpolate(t, [T.s2End, T.s2End + 0.5], [-220, -60], {
              easing: EASE_OUT_EXPO,
              extrapolateRight: 'clamp',
            })
          : interpolate(t, [T.s3End, T.total], [-60, 12], { extrapolateRight: 'clamp' });

  // Brief DSLR shutter snap exposure flash at Scene 3 (15.25s) & Scene 4C (23.25s)
  const shutterFlash =
    (t >= 15.23 && t <= 15.32 ? (1 - (t - 15.23) / 0.09) * 0.42 : 0) +
    (t >= 23.23 && t <= 23.31 ? (1 - (t - 23.23) / 0.08) * 0.28 : 0);

  // Palm gobo brightens gently on Scene 3 turning point ("until the world can feel it")
  const sunLift = t >= 17.4 ? editorialGlide(t, 17.4, 1.4) : 0;

  // Determine active scene
  const isS1 = t < T.s1End;
  const isS2 = t >= T.s1End && t < T.s2End;
  const isS3 = t >= T.s2End && t < T.s3End;
  const isS4A = t >= T.s3End && t < T.s4AEnd;
  const isS4B = t >= T.s4AEnd && t < T.s4BEnd;
  const isS4C = t >= T.s4BEnd && t < T.s4CEnd;
  const isS4D = t >= T.s4CEnd && t < T.s4DEnd;
  const isS5 = t >= T.s4DEnd && t < T.s5End;
  const isS6 = t >= T.s5End;

  // Fade out on last 0.65s
  const endFade = interpolate(t, [T.total - 0.65, T.total], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Scene 1 blurry pulse on "Half-formed. Blurry." (3.42 -> 5.5s)
  const s1PixelCov =
    t < 3.4 ? 0.45 : t < 5.4 ? interpolate(t, [3.4, 4.7, 5.4], [0.45, 0.58, 0.48]) : 0.48;
  const s1Blur = t >= 4.55 && t <= 5.55 ? Math.sin(((t - 4.55) / 1.0) * Math.PI) * 3.8 : 0;

  // Scene 3 pixel-to-sharp sweep on "until the world can feel it" (17.44 -> 19.10)
  const s3Sweep = editorialGlide(t, 17.25, 1.55);
  const s3PixelCov = Math.max(0, 0.5 * (1 - s3Sweep * 1.15));

  return (
    <AbsoluteFill style={{ backgroundColor: C.paperBase, overflow: 'hidden' }}>
      {/* ========== Z0: CREAM PARCHMENT CANVAS + FIBER TEXTURE (0.1x parallax) ========== */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 44%, ${C.paperBase} 0%, #F1E8D8 58%, ${C.paperEdge} 100%)`,
          transform: `translateY(${(rulerScroll * 0.1).toFixed(1)}px) scale(1.04)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            'radial-gradient(rgba(92,61,18,0.055) 1px, transparent 1px), radial-gradient(rgba(22,21,20,0.03) 1px, transparent 1px)',
          backgroundSize: '26px 26px, 19px 19px',
          backgroundPosition: '0 0, 9px 13px',
          pointerEvents: 'none',
        }}
      />

      {/* ========== Z1: BOTANICAL PALM-LEAF GOBO SHADOWS ========== */}
      <PalmGobo t={t} corner="top-left" brightnessBoost={sunLift} />
      <PalmGobo t={t} corner="bottom-right" brightnessBoost={sunLift} />

      {/* ========== SCENE 1 — THE HOOK (0.00 -> 7.45s) ========== */}
      {isS1 && (
        <AbsoluteFill>
          {/* Peeking antique brass pocket watches (top-right & bottom-left corners) */}
          <PocketWatch size={340} t={t} style={{ position: 'absolute', top: -85, right: -95, opacity: 0.96 }} />
          <PocketWatch size={310} t={t} style={{ position: 'absolute', bottom: -85, left: -70, opacity: 0.92 }} />

          {/* Z3: Back-layer Typography (partially occluded behind golden brain top ridge!) */}
          <div
            style={{
              position: 'absolute',
              top: 470,
              left: 0,
              right: 0,
              textAlign: 'center',
              zIndex: 4,
              transform: `translateY(${interpolate(editorialGlide(t, 0.08, 0.78), [0, 1], [68, 0])}px)`,
              opacity: editorialGlide(t, 0.05, 0.5),
            }}
          >
            <div
              style={{
                fontFamily: SANS,
                fontSize: 98,
                fontWeight: 600,
                letterSpacing: '-0.035em',
                lineHeight: 0.95,
                ...gradientTextStyle,
              }}
            >
              Most great
            </div>
            <div
              style={{
                fontFamily: SCRIPT,
                fontSize: 185,
                color: C.scriptOrange,
                transform: 'rotate(-4deg)',
                lineHeight: 0.85,
                marginTop: 14,
              }}
            >
              ideas
            </div>
          </div>

          {/* Z4: Sculptural Golden 3D Brain (occludes bottom curve of Z3 "ideas"!) */}
          <div
            style={{
              position: 'absolute',
              top: 720,
              left: '50%',
              marginLeft: -305,
              zIndex: 8,
              opacity: editorialGlide(t, 0.0, 0.6),
              transform: `scale(${interpolate(editorialGlide(t, 0.0, 0.9), [0, 1], [0.95, 1.0])})`,
            }}
          >
            <GoldenBrainHero t={t} pixelCoverage={s1PixelCov} blurPx={s1Blur} sweepX={0} size={610} />
          </div>

          {/* Die right here accent above bottom watch */}
          {t >= 1.75 && (
            <div
              style={{
                position: 'absolute',
                top: 1218,
                left: 0,
                right: 0,
                textAlign: 'center',
                zIndex: 12,
                opacity: editorialGlide(t, 1.75, 0.45),
                fontFamily: SANS,
                fontSize: 40,
                fontWeight: 500,
                color: C.ink,
                letterSpacing: '-0.02em',
              }}
            >
              die right here.
            </div>
          )}

          {/* Z5: Front-layer Handwritten Ink ("stuck inside your head") */}
          <div
            style={{
              position: 'absolute',
              top: 1288,
              left: 0,
              right: 0,
              textAlign: 'center',
              zIndex: 14,
              opacity: t >= 3.35 ? 1 : 0,
            }}
          >
            {t >= 3.35 && t < 5.75 && (
              <div
                style={{
                  fontFamily: HAND,
                  fontSize: 66,
                  color: C.terracotta,
                  letterSpacing: '0.02em',
                  opacity: editorialGlide(t, 3.35, 0.35),
                }}
              >
                {t >= 4.6 ? 'half-formed. blurry.' : 'half-formed...'}
              </div>
            )}
            {t >= 5.75 && (
              <div
                style={{
                  display: 'inline-block',
                  overflow: 'hidden',
                  clipPath: `inset(0 ${(100 - editorialGlide(t, 5.75, 0.95) * 100).toFixed(1)}% 0 0)`,
                  fontFamily: HAND,
                  fontSize: 78,
                  color: C.ink,
                }}
              >
                stuck inside your head.
              </div>
            )}
          </div>
        </AbsoluteFill>
      )}

      {/* ========== SCENE 2 — FRICTION & LOST TIME (7.45 -> 15.25s) ========== */}
      {isS2 && (
        <AbsoluteFill>
          {/* Fast-spinning pocket watch sweeping across top edge */}
          <PocketWatch
            size={360}
            t={t}
            fastSpin
            style={{
              position: 'absolute',
              top: -90,
              left: `${interpolate(t, [T.s1End, T.s2End], [68, -8])}%`,
              opacity: 0.95,
            }}
          />

          {/* Z3: "months wasted" behind collage cards */}
          <div
            style={{
              position: 'absolute',
              top: 320,
              left: 0,
              right: 0,
              textAlign: 'center',
              zIndex: 4,
              opacity: editorialGlide(t, 7.6, 0.55),
              transform: `translateY(${interpolate(editorialGlide(t, 7.6, 0.7), [0, 1], [44, 0])}px)`,
            }}
          >
            <div style={{ fontFamily: SANS, fontSize: 108, fontWeight: 600, letterSpacing: '-0.035em', ...gradientTextStyle }}>
              months
            </div>
            <div
              style={{
                fontFamily: SCRIPT,
                fontSize: 162,
                color: C.terracotta,
                transform: 'rotate(-5deg)',
                marginTop: -24,
              }}
            >
              wasted
            </div>
          </div>

          {/* 24fps stop-motion overlapping collage cards */}
          {/* Card 1: Chasing logos (8.55s) */}
          {t >= 8.5 && (
            <div
              style={{
                position: 'absolute',
                top: 660,
                left: 112,
                width: 490,
                padding: 28,
                borderRadius: 12,
                backgroundColor: '#FBF6EB',
                border: '1.5px solid rgba(22,21,20,0.14)',
                boxShadow: `0 26px 48px ${C.objShadow}`,
                zIndex: 7,
                transform: `rotate(-6deg) translateY(${interpolate(editorialGlide(t24, 8.5, 0.5), [0, 1], [90, 0])}px)`,
                opacity: editorialGlide(t24, 8.5, 0.3),
              }}
            >
              <div style={{ fontFamily: MONO, fontSize: 13, color: C.ink, opacity: 0.6 }}>SKETCH · V14_FINAL_FINAL</div>
              <svg width="430" height="190" viewBox="0 0 430 190" style={{ marginTop: 12 }}>
                <path d="M25 140 C80 20, 180 180, 230 70 C280 0, 350 160, 405 90" fill="none" stroke="#161514" strokeWidth="3.5" strokeDasharray="8 6" />
                <circle cx="145" cy="95" r="46" fill="none" stroke={C.terracotta} strokeWidth="2.5" />
                <rect x="240" y="55" width="90" height="90" fill="none" stroke="#161514" strokeWidth="2" transform="rotate(14 285 100)" />
              </svg>
              <div style={{ fontFamily: HAND, fontSize: 44, color: C.ink }}>chasing logos...</div>
            </div>
          )}

          {/* Card 2: Fighting algorithms Polaroid (9.95s) */}
          {t >= 9.95 && (
            <div
              style={{
                position: 'absolute',
                top: 860,
                right: 92,
                width: 470,
                padding: '24px 24px 40px',
                borderRadius: 6,
                backgroundColor: '#FAF4E8',
                border: '1.5px solid rgba(22,21,20,0.16)',
                boxShadow: `0 28px 52px ${C.objShadow}`,
                zIndex: 9,
                transform: `rotate(5.5deg) translateX(${interpolate(editorialGlide(t24, 9.95, 0.5), [0, 1], [120, 0])}px)`,
                opacity: editorialGlide(t24, 9.95, 0.3),
              }}
            >
              <div style={{ height: 195, borderRadius: 4, backgroundColor: '#EFE6D5', padding: 20 }}>
                <div style={{ fontFamily: MONO, fontSize: 12, color: C.ink, opacity: 0.55 }}>REACH · FLATLINE</div>
                <svg width="380" height="125" viewBox="0 0 380 125">
                  <path d="M10 30 L85 52 L140 88 L210 92 L290 95 L370 98" fill="none" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
                  <circle cx="370" cy="98" r="6" fill="#DC2626" />
                </svg>
              </div>
              <div style={{ fontFamily: HAND, fontSize: 44, color: C.ink, marginTop: 14 }}>fighting algorithms...</div>
            </div>
          )}

          {/* Card 3: Stitching mismatched websites (11.55s) */}
          {t >= 11.55 && (
            <div
              style={{
                position: 'absolute',
                top: 1180,
                left: 160,
                width: 560,
                padding: 24,
                borderRadius: 10,
                backgroundColor: '#ECE2CF',
                border: '1.5px solid rgba(22,21,20,0.2)',
                boxShadow: `0 30px 58px ${C.objShadow}`,
                zIndex: 11,
                transform: `rotate(-2.5deg) translateY(${interpolate(editorialGlide(t24, 11.55, 0.5), [0, 1], [100, 0])}px)`,
                opacity: editorialGlide(t24, 11.55, 0.3),
              }}
            >
              <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                {['#D4A84B', '#161514', '#D96B38'].map((dot) => (
                  <div key={dot} style={{ width: 10, height: 10, borderRadius: 99, backgroundColor: dot }} />
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 0.6fr 0.9fr', gap: 10 }}>
                <div style={{ height: 84, background: '#161514', opacity: 0.78 }} />
                <div style={{ height: 64, background: '#D96B38', opacity: 0.68, marginTop: 18 }} />
                <div style={{ height: 92, background: '#D4A84B', opacity: 0.72, marginTop: -8 }} />
              </div>
              <div style={{ fontFamily: HAND, fontSize: 44, color: C.ink, marginTop: 14 }}>
                websites that don’t feel like you.
              </div>
            </div>
          )}

          {/* Z5: Soft hand-drawn charcoal pen circle framing the outer perimeter of the mess */}
          {t >= 13.0 && (
            <svg
              viewBox="0 0 980 960"
              width="980"
              height="960"
              style={{ position: 'absolute', top: 575, left: 50, zIndex: 15, pointerEvents: 'none' }}
            >
              <path
                d="M110 190 C40 30, 890 10, 940 360 C975 680, 650 915, 290 890 C30 870, 20 440, 125 210"
                fill="none"
                stroke="#161514"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray="2800"
                strokeDashoffset={2800 * (1 - editorialGlide(t, 13.0, 1.0))}
                opacity="0.42"
              />
            </svg>
          )}
        </AbsoluteFill>
      )}

      {/* ========== SCENE 3 — THE TURNING POINT (15.25 -> 19.45s) ========== */}
      {isS3 && (
        <AbsoluteFill>
          {/* Z3: "Make them Feel it" */}
          <div
            style={{
              position: 'absolute',
              top: 440,
              left: 0,
              right: 0,
              textAlign: 'center',
              zIndex: 4,
            }}
          >
            <div
              style={{
                fontFamily: SANS,
                fontSize: t < 17.3 ? 52 : 84,
                fontWeight: 600,
                color: C.ink,
                letterSpacing: '-0.03em',
                opacity: editorialGlide(t, 15.3, 0.5),
              }}
            >
              {t < 17.3 ? "An idea isn't a brand..." : 'Make them'}
            </div>
            {t >= 17.3 && (
              <div
                style={{
                  fontFamily: SCRIPT,
                  fontSize: 225,
                  lineHeight: 0.85,
                  transform: 'rotate(-4deg)',
                  marginTop: -6,
                  filter: 'drop-shadow(0 0 28px rgba(230,62,198,0.28))',
                  opacity: editorialGlide(t, 17.3, 0.55),
                  ...gradientTextStyle,
                }}
              >
                Feel it
              </div>
            )}
          </div>

          {/* Z4: Sculptural golden brain resolving pixel -> ultra sharp! */}
          <div
            style={{
              position: 'absolute',
              top: 760,
              left: '50%',
              marginLeft: -315,
              zIndex: 8,
            }}
          >
            <GoldenBrainHero t={t} pixelCoverage={s3PixelCov} blurPx={0} sweepX={s3Sweep} size={630} />
          </div>
        </AbsoluteFill>
      )}

      {/* ========== SCENE 4A — VISUAL IDENTITY (19.45 -> 21.25s) ========== */}
      {isS4A && (
        <AbsoluteFill>
          <div style={{ position: 'absolute', top: 340, left: 0, right: 0, textAlign: 'center', zIndex: 4 }}>
            <div style={{ fontFamily: SANS, fontSize: 96, fontWeight: 600, color: C.ink, letterSpacing: '-0.035em' }}>
              Visual
            </div>
            <div style={{ fontFamily: SCRIPT, fontSize: 180, color: C.terracotta, transform: 'rotate(-3deg)', marginTop: -24 }}>
              Identity
            </div>
          </div>

          {/* Pantone-style tactile color swatch fan */}
          <div style={{ position: 'absolute', top: 760, left: '50%', width: 0, zIndex: 8 }}>
            {[
              { hex: '#161514', label: 'INK CHARCOAL', rot: -26 },
              { hex: '#D4A84B', label: 'ANTIQUE GOLD', rot: -10 },
              { hex: '#D96B38', label: 'TERRACOTTA', rot: 7 },
              { hex: '#E63EC6', label: 'BRAND PULSE', rot: 22 },
            ].map((sw, i) => {
              const p = editorialGlide(t, 19.48 + i * 0.08, 0.55);
              return (
                <div
                  key={sw.label}
                  style={{
                    position: 'absolute',
                    left: -135,
                    top: 0,
                    width: 270,
                    height: 410,
                    borderRadius: 14,
                    backgroundColor: '#FBF6EC',
                    padding: 16,
                    boxShadow: `0 26px 52px ${C.objShadow}`,
                    transformOrigin: '50% 95%',
                    transform: `rotate(${(sw.rot * p).toFixed(1)}deg)`,
                  }}
                >
                  <div style={{ width: '100%', height: 295, borderRadius: 8, backgroundColor: sw.hex }} />
                  <div style={{ fontFamily: MONO, fontSize: 13, color: C.ink, marginTop: 18 }}>{sw.label}</div>
                  <div style={{ fontFamily: MONO, fontSize: 11, color: '#6B655D' }}>{sw.hex}</div>
                </div>
              );
            })}
          </div>
          {/* Real coral editorial swatch card */}
          <div
            style={{
              position: 'absolute',
              bottom: 290,
              left: '50%',
              marginLeft: -220,
              width: 440,
              height: 220,
              borderRadius: 14,
              overflow: 'hidden',
              boxShadow: `0 26px 56px ${C.objShadow}`,
              transform: `rotate(-1.5deg) translateY(${interpolate(editorialGlide(t, 19.8, 0.5), [0, 1], [60, 0])}px)`,
            }}
          >
            <Img src={asset('coral.webp')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        </AbsoluteFill>
      )}

      {/* ========== SCENE 4B — WEBSITES THAT CONVERT (21.25 -> 23.25s) ========== */}
      {isS4B && (
        <AbsoluteFill>
          <div style={{ position: 'absolute', top: 340, left: 0, right: 0, textAlign: 'center', zIndex: 4 }}>
            <div style={{ fontFamily: SANS, fontSize: 108, fontWeight: 600, letterSpacing: '-0.035em', ...gradientTextStyle }}>
              Websites
            </div>
          </div>

          {/* Sleek dark-mode editorial website card on parchment */}
          <div
            style={{
              position: 'absolute',
              top: 560,
              left: 110,
              right: 110,
              borderRadius: 22,
              backgroundColor: '#161514',
              padding: 20,
              boxShadow: `0 36px 72px ${C.objShadow}`,
              zIndex: 8,
              transform: `translateX(${interpolate(editorialGlide(t, 21.25, 0.55), [0, 1], [220, 0])}px)`,
            }}
          >
            <div style={{ borderRadius: 14, overflow: 'hidden', height: 520 }}>
              <Img src={asset('site_preview.webp')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '22px 10px 6px' }}>
              <span style={{ fontFamily: MONO, fontSize: 14, color: '#EAE0CE', opacity: 0.72 }}>
                CONVERSION-READY BUILD
              </span>
              <div
                style={{
                  padding: '14px 32px',
                  borderRadius: 9999,
                  backgroundColor: C.gold,
                  color: C.ink,
                  fontFamily: SANS,
                  fontSize: 22,
                  fontWeight: 600,
                  transform: `scale(${t >= 22.35 && t <= 22.5 ? 0.94 : 1})`,
                  boxShadow: t >= 22.4 ? '0 0 0 18px rgba(212,168,75,0.22)' : undefined,
                }}
              >
                Start a project ↗
              </div>
            </div>
          </div>

          {/* Z5 Handwritten ink */}
          <div
            style={{
              position: 'absolute',
              top: 1265,
              left: 0,
              right: 0,
              textAlign: 'center',
              fontFamily: HAND,
              fontSize: 82,
              color: C.ink,
              zIndex: 14,
              opacity: editorialGlide(t, 22.15, 0.45),
            }}
          >
            that convert.
          </div>
        </AbsoluteFill>
      )}

      {/* ========== SCENE 4C — INSTAGRAM PRESENCE (23.25 -> 25.00s) ========== */}
      {isS4C && (
        <AbsoluteFill>
          <div style={{ position: 'absolute', top: 310, left: 0, right: 0, textAlign: 'center', zIndex: 4 }}>
            <div style={{ fontFamily: SANS, fontSize: 92, fontWeight: 600, color: C.ink, letterSpacing: '-0.035em' }}>
              Instagram
            </div>
            <div style={{ fontFamily: SCRIPT, fontSize: 168, color: C.scriptOrange, transform: 'rotate(-3deg)', marginTop: -22 }}>
              Presence
            </div>
          </div>

          {/* 3-Column real Instagram Reel Grid with 1px charcoal crop marks */}
          <div
            style={{
              position: 'absolute',
              top: 720,
              left: 102,
              right: 102,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              gap: 24,
              padding: 20,
              border: '1px solid rgba(22,21,20,0.3)',
              zIndex: 8,
            }}
          >
            {['reel_0.webp', 'reel_1.webp', 'reel_2.webp'].map((f, i) => {
              const p = editorialGlide(t, 23.3 + i * 0.1, 0.45);
              return (
                <div
                  key={f}
                  style={{
                    height: 450,
                    borderRadius: 14,
                    overflow: 'hidden',
                    boxShadow: `0 22px 42px ${C.objShadow}`,
                    transform: `translateY(${interpolate(p, [0, 1], [60, 0])}px)`,
                    opacity: p,
                  }}
                >
                  <Img src={asset(f)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      )}

      {/* ========== SCENE 4D — MARKETING THAT MOVES PEOPLE (25.00 -> 27.75s) ========== */}
      {isS4D && (
        <AbsoluteFill
          style={{
            transform: `scale(${interpolate(t, [T.s4CEnd, T.s4DEnd], [1.0, 1.07]).toFixed(4)})`,
          }}
        >
          <PocketWatch size={290} t={t} style={{ position: 'absolute', top: 120, right: -80, opacity: 0.9 }} />
          <div style={{ position: 'absolute', top: 410, left: 102, zIndex: 4 }}>
            <div style={{ fontFamily: SANS, fontSize: 92, fontWeight: 600, color: C.ink, letterSpacing: '-0.035em' }}>
              Marketing
            </div>
            <div style={{ fontFamily: HAND, fontSize: 82, color: C.terracotta, marginTop: -8 }}>
              moves people.
            </div>
          </div>

          {/* Editorial ink -> glowing magenta-to-orange growth curve */}
          <svg
            viewBox="0 0 920 560"
            width="920"
            height="560"
            style={{ position: 'absolute', top: 760, left: 80, zIndex: 8 }}
          >
            <defs>
              <linearGradient id="growthGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#E63EC6" />
                <stop offset="50%" stopColor="#F05E4A" />
                <stop offset="100%" stopColor="#E88424" />
              </linearGradient>
            </defs>
            <line x1="40" y1="480" x2="880" y2="480" stroke={C.ink} strokeWidth="2" opacity="0.28" />
            <line x1="40" y1="60" x2="40" y2="480" stroke={C.ink} strokeWidth="2" opacity="0.28" />
            <path
              d="M 50 450 C 200 440, 290 360, 420 330 C 560 296, 650 180, 865 80"
              fill="none"
              stroke="url(#growthGrad)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray="1100"
              strokeDashoffset={1100 * (1 - editorialGlide(t, 25.15, 1.35))}
              style={{ filter: 'drop-shadow(0 0 18px rgba(240,94,74,0.45))' }}
            />
            <circle cx="865" cy="80" r="14" fill="#E88424" opacity={editorialGlide(t, 26.35, 0.35)} />
          </svg>
        </AbsoluteFill>
      )}

      {/* ========== SCENE 5 — THE CORE PROMISE (27.75 -> 33.60s) ========== */}
      {isS5 && (
        <AbsoluteFill>
          {/* Left rotating faceted golden prism emblem */}
          <div
            style={{
              position: 'absolute',
              top: 520,
              left: 112,
              width: 140,
              height: 140,
              transform: `rotate(${(t * 28).toFixed(1)}deg)`,
              filter: `drop-shadow(0 18px 28px ${C.objShadow})`,
            }}
          >
            <svg viewBox="0 0 140 140" width="140" height="140">
              <polygon points="70,10 124,70 70,130 16,70" fill={C.gold} stroke={C.goldDeep} strokeWidth="2" />
              <polygon points="70,10 124,70 70,70" fill={C.goldHi} opacity="0.72" />
              <polygon points="70,130 16,70 70,70" fill={C.goldDeep} opacity="0.45" />
            </svg>
          </div>

          <div style={{ position: 'absolute', top: 730, left: 108, right: 108, zIndex: 8 }}>
            <div
              style={{
                fontFamily: SANS,
                fontSize: 64,
                fontWeight: 500,
                color: C.ink,
                letterSpacing: '-0.025em',
                lineHeight: 1.15,
                opacity: t < 30.0 ? editorialGlide(t, 27.8, 0.65) : interpolate(t, [30.0, 30.6], [1, 0.42], { extrapolateRight: 'clamp' }),
              }}
            >
              You bring the raw idea.
            </div>
            {t >= 29.95 && (
              <div
                style={{
                  marginTop: 28,
                  fontFamily: SANS,
                  fontSize: 58,
                  fontWeight: 500,
                  color: C.ink,
                  letterSpacing: '-0.02em',
                  opacity: editorialGlide(t, 29.95, 0.65),
                }}
              >
                We build everything it takes
              </div>
            )}
            {t >= 31.8 && (
              <div
                style={{
                  marginTop: 6,
                  fontFamily: SCRIPT,
                  fontSize: 162,
                  lineHeight: 0.9,
                  transform: 'rotate(-3deg)',
                  filter: 'drop-shadow(0 0 28px rgba(232,132,36,0.34))',
                  opacity: editorialGlide(t, 31.8, 0.65),
                  ...gradientTextStyle,
                }}
              >
                unforgettable.
              </div>
            )}
          </div>
        </AbsoluteFill>
      )}

      {/* ========== SCENE 6 — BEYOND ONE LOGO REVEAL (33.60 -> 38.60s) ========== */}
      {isS6 && (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          {/* Delicate viewfinder corner brackets locking around logo */}
          <div
            style={{
              position: 'relative',
              width: 760,
              padding: '74px 64px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {[
              { top: 0, left: 0, borderTop: `2px solid ${C.ink}`, borderLeft: `2px solid ${C.ink}` },
              { top: 0, right: 0, borderTop: `2px solid ${C.ink}`, borderRight: `2px solid ${C.ink}` },
              { bottom: 0, left: 0, borderBottom: `2px solid ${C.ink}`, borderLeft: `2px solid ${C.ink}` },
              { bottom: 0, right: 0, borderBottom: `2px solid ${C.ink}`, borderRight: `2px solid ${C.ink}` },
            ].map((st, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  width: 34,
                  height: 34,
                  opacity: editorialGlide(t, 33.8, 0.6) * 0.72,
                  ...st,
                }}
              />
            ))}

            {/* Official Beyond One logo physically integrated onto cream parchment */}
            <div
              style={{
                position: 'relative',
                overflow: 'hidden',
                padding: '12px 18px',
                opacity: editorialGlide(t, 33.65, 0.72),
                transform: `scale(${interpolate(editorialGlide(t, 33.65, 0.75), [0, 1], [0.94, 1.0])})`,
                filter: `blur(${interpolate(editorialGlide(t, 33.65, 0.65), [0, 1], [6, 0]).toFixed(1)}px) drop-shadow(0 10px 22px rgba(28,22,14,0.22))`,
              }}
            >
              <Img
                src={asset('beyond_one_logo.png')}
                style={{ width: 610, height: 'auto', display: 'block' }}
              />
              {/* Subtle warm diagonal specular sheen sweeping 0.3s after landing */}
              {t >= 34.4 && t <= 35.6 && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: `linear-gradient(110deg, transparent ${(interpolate(t, [34.4, 35.6], [-20, 120]) - 14).toFixed(1)}%, rgba(255,243,205,0.52) ${interpolate(t, [34.4, 35.6], [-20, 120]).toFixed(1)}%, transparent ${(interpolate(t, [34.4, 35.6], [-20, 120]) + 14).toFixed(1)}%)`,
                    mixBlendMode: 'screen',
                    pointerEvents: 'none',
                  }}
                />
              )}
            </div>

            {/* Z5 Handwritten ink tagline + organic single underline */}
            <div style={{ marginTop: 42, textAlign: 'center' }}>
              <div
                style={{
                  fontFamily: HAND,
                  fontSize: 78,
                  color: C.ink,
                  clipPath: `inset(0 ${(100 - editorialGlide(t, 35.0, 0.85) * 100).toFixed(1)}% 0 0)`,
                }}
              >
                We make it a brand.
              </div>
              <svg width="560" height="24" viewBox="0 0 560 24" style={{ marginTop: -6, display: 'block', marginLeft: 'auto', marginRight: 'auto' }}>
                <path
                  d="M16 15 Q280 2 544 14"
                  fill="none"
                  stroke={C.terracotta}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray="560"
                  strokeDashoffset={560 * (1 - editorialGlide(t, 35.65, 0.65))}
                />
              </svg>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* ========== Z2: PERSISTENT CAMERA VIEWFINDER HUD ========== */}
      <ViewfinderHUD t={t} rulerScroll={rulerScroll} apertureBlink={shutterFlash} />

      {/* ========== Z6: SHUTTER FLASH, WARM HALATION & EDGE VIGNETTE ========== */}
      {shutterFlash > 0.01 && (
        <AbsoluteFill style={{ backgroundColor: '#FFF5E0', opacity: shutterFlash, pointerEvents: 'none', zIndex: 40 }} />
      )}
      {/* Warm film edge vignette (-12%) */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          zIndex: 42,
          background: 'radial-gradient(ellipse at 50% 48%, transparent 56%, rgba(44, 34, 20, 0.16) 100%)',
        }}
      />
      {/* Gentle parchment fade-out tail */}
      {endFade > 0 && (
        <AbsoluteFill style={{ backgroundColor: C.paperEdge, opacity: endFade, pointerEvents: 'none', zIndex: 50 }} />
      )}
    </AbsoluteFill>
  );
};
