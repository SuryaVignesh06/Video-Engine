import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { z } from 'zod';
import { FONT_FAMILIES } from '../design-system/fonts';
import { EASE_OUT_EXPO, SPRING_EDITORIAL, sineFloat, studioSpring } from '../design-system/physics';

export const MonochromeGrowthEditorialPropsSchema = z.object({
  brandName: z.string().default('BEYOND ONE'),
  leadLine: z.string().default('Most Growth Problems'),
  heroHeadline: z.string().default('Don’t live there.'),
  pillars: z.array(z.string()).default(['Demand Clarity', 'Conversion Systems', 'Customer Ownership']),
  endTagline: z.string().default('Systems-First Growth Agency'),
  footerUrl: z.string().default('www.beyondone.studio'),
  invertEndCard: z.boolean().default(false),
});

export type MonochromeGrowthEditorialProps = z.infer<typeof MonochromeGrowthEditorialPropsSchema>;

/**
 * Template 02: monochrome-growth-editorial (9:16, 1080x1920 @ 30fps)
 * Inspired by ref2 (35.63s Solution Wagon B&W agency manifesto):
 * - Warm studio alabaster radial gradient (#F4F2EE -> #CFCBC4) with millimeter grid
 * - Floating chrome metallic corner arcs + top-center authoritative brand wordmark
 * - Stark monochrome surrealist centerpiece graphic (geometric chess king / boardroom symmetry)
 * - Sharp high-contrast typography + bulleted system pillars
 * - Supports inverted jet-black (#111111) dramatic end-card reveal with concentric ripples
 */
export const MonochromeGrowthEditorial: React.FC<MonochromeGrowthEditorialProps> = ({
  brandName,
  leadLine,
  heroHeadline,
  pillars,
  endTagline,
  footerUrl,
  invertEndCard,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p1 = studioSpring(frame, fps, 0, SPRING_EDITORIAL);
  const p2 = studioSpring(frame, fps, 8, SPRING_EDITORIAL);
  const p3 = studioSpring(frame, fps, 14, SPRING_EDITORIAL);
  const breathe = sineFloat(frame, fps, 8, 5.2);

  const isDark = invertEndCard || frame >= 180;

  return (
    <AbsoluteFill
      style={{
        background: isDark
          ? 'radial-gradient(circle at 50% 48%, #1C1C1F 0%, #0D0D0F 65%, #070708 100%)'
          : 'radial-gradient(circle at 50% 42%, #F6F4F0 0%, #E7E4DE 58%, #CFCBC3 100%)',
        overflow: 'hidden',
        color: isDark ? '#F5F4F0' : '#141414',
      }}
    >
      {/* Subtle millimeter square grid (matches ref2 middle scenes) */}
      <AbsoluteFill
        style={{
          backgroundImage: isDark
            ? 'radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(20,20,20,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,20,20,0.06) 1px, transparent 1px)',
          backgroundSize: isDark ? '52px 52px' : '84px 84px',
        }}
      />

      {/* Metallic sculpted chrome corner ribbons */}
      {!isDark && (
        <>
          <svg
            width="360"
            height="280"
            viewBox="0 0 360 280"
            style={{ position: 'absolute', top: -18, left: -24 }}
          >
            <defs>
              <linearGradient id="chrome1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#18181B" />
                <stop offset="45%" stopColor="#D4D4D8" />
                <stop offset="75%" stopColor="#3F3F46" />
                <stop offset="100%" stopColor="#F4F4F5" />
              </linearGradient>
            </defs>
            <path
              d="M-20,0 C110,12 220,78 245,148 C192,118 96,112 -20,175 Z"
              fill="url(#chrome1)"
              opacity="0.92"
            />
          </svg>
          <svg
            width="360"
            height="280"
            viewBox="0 0 360 280"
            style={{ position: 'absolute', bottom: -18, right: -24, transform: 'rotate(180deg)' }}
          >
            <path
              d="M-20,0 C110,12 220,78 245,148 C192,118 96,112 -20,175 Z"
              fill="url(#chrome1)"
              opacity="0.88"
            />
          </svg>
        </>
      )}

      {/* Concentric whisper ripple rings on dark end-card */}
      {isDark &&
        [360, 560, 780, 1020].map((size, i) => (
          <div
            key={size}
            style={{
              position: 'absolute',
              left: '50%',
              top: '48%',
              width: size,
              height: size,
              marginLeft: -size / 2,
              marginTop: -size / 2,
              borderRadius: '50%',
              border: `1px solid rgba(255,255,255,${0.12 - i * 0.024})`,
            }}
          />
        ))}

      {/* Top-center brand lockup */}
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: p1,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILIES.syne,
            fontSize: 38,
            fontWeight: 800,
            letterSpacing: '0.12em',
          }}
        >
          {brandName}
        </div>
        <div
          style={{
            marginTop: 6,
            fontFamily: FONT_FAMILIES.jetbrains,
            fontSize: 16,
            letterSpacing: '0.26em',
            opacity: 0.55,
            textTransform: 'uppercase',
          }}
        >
          {endTagline}
        </div>
      </div>

      {/* Main editorial headline */}
      <div
        style={{
          position: 'absolute',
          top: isDark ? 760 : 280,
          left: 88,
          right: 88,
          textAlign: isDark ? 'center' : 'left',
          opacity: p1,
          transform: `translateY(${interpolate(p1, [0, 1], [34, 0])}px)`,
        }}
      >
        {!isDark && (
          <div
            style={{
              fontFamily: FONT_FAMILIES.inter,
              fontSize: 40,
              fontWeight: 500,
              color: '#52525B',
              marginBottom: 8,
            }}
          >
            {leadLine}
          </div>
        )}
        <div
          style={{
            fontFamily: FONT_FAMILIES.plusJakarta,
            fontSize: isDark ? 104 : 96,
            fontWeight: 800,
            letterSpacing: '-0.045em',
            lineHeight: 0.96,
          }}
        >
          {isDark ? brandName : heroHeadline}
        </div>
      </div>

      {/* Stark Monochrome Surrealist Centerpiece (Perspective Chessboard + Sculpted King) */}
      {!isDark && (
        <div
          style={{
            position: 'absolute',
            top: 635,
            left: 88,
            right: 88,
            height: 620,
            borderRadius: 28,
            overflow: 'hidden',
            background: 'linear-gradient(180deg, #E5E2DC 0%, #D4D0C8 50%, #171717 100%)',
            boxShadow: '0 44px 90px -28px rgba(0,0,0,0.34)',
            opacity: p2,
            transform: `translateY(${breathe}px)`,
          }}
        >
          {/* Perspective checkered board floor */}
          <svg width="904" height="620" viewBox="0 0 904 620">
            <defs>
              <linearGradient id="kingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#09090B" />
                <stop offset="40%" stopColor="#3F3F46" />
                <stop offset="70%" stopColor="#18181B" />
                <stop offset="100%" stopColor="#09090B" />
              </linearGradient>
              <radialGradient id="spot" cx="50%" cy="35%" r="55%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#A1A1AA" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="904" height="620" fill="#EBE8E2" />
            <ellipse cx="452" cy="210" rx="400" ry="220" fill="url(#spot)" />
            {/* Perspective grid rows */}
            {[0, 1, 2, 3, 4].map((row) => {
              const y0 = 330 + row * 58;
              const y1 = y0 + 58;
              return [0, 1, 2, 3, 4, 5, 6, 7].map((col) => {
                if ((row + col) % 2 !== 0) return null;
                const spread0 = 70 + row * 28;
                const spread1 = 70 + (row + 1) * 28;
                const x0L = 452 + (col - 4) * spread0;
                const x0R = x0L + spread0;
                const x1L = 452 + (col - 4) * spread1;
                const x1R = x1L + spread1;
                return (
                  <polygon
                    key={`${row}-${col}`}
                    points={`${x0L},${y0} ${x0R},${y0} ${x1R},${y1} ${x1L},${y1}`}
                    fill="#18181B"
                    opacity={0.78 + row * 0.04}
                  />
                );
              });
            })}
            {/* Sculpted monochrome chess king silhouette */}
            <g transform="translate(360, 74)">
              <rect x="82" y="0" width="20" height="72" rx="4" fill="url(#kingGrad)" />
              <rect x="56" y="20" width="72" height="18" rx="4" fill="url(#kingGrad)" />
              <path
                d="M52,92 C52,70 132,70 132,92 L148,144 C118,162 66,162 36,144 Z"
                fill="url(#kingGrad)"
              />
              <ellipse cx="92" cy="148" rx="64" ry="16" fill="#27272A" />
              <path
                d="M46,158 C48,260 28,330 16,386 L168,386 C156,330 136,260 138,158 Z"
                fill="url(#kingGrad)"
              />
              <ellipse cx="92" cy="390" rx="86" ry="20" fill="#09090B" />
              <ellipse cx="92" cy="404" rx="94" ry="18" fill="#18181B" />
            </g>
            {/* Distant pawn */}
            <g transform="translate(155, 225) scale(0.55)" opacity="0.72">
              <circle cx="92" cy="42" r="34" fill="#27272A" />
              <path d="M52,188 C62,130 68,86 92,86 C116,86 122,130 132,188 Z" fill="#18181B" />
              <ellipse cx="92" cy="192" rx="54" ry="14" fill="#09090B" />
            </g>
          </svg>
        </div>
      )}

      {/* System Pillars List */}
      <div
        style={{
          position: 'absolute',
          top: isDark ? 980 : 1340,
          left: 88,
          right: 88,
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
          opacity: p3,
        }}
      >
        {!isDark &&
          pillars.map((pillar, i) => (
            <div
              key={pillar}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '24px 32px',
                borderRadius: 16,
                backgroundColor: 'rgba(255,255,255,0.68)',
                border: '1px solid rgba(20,20,20,0.12)',
                backdropFilter: 'blur(12px)',
                transform: `translateX(${interpolate(p3, [0, 1], [-24 - i * 14, 0], {
                  easing: EASE_OUT_EXPO,
                })}px)`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <span
                  style={{
                    fontFamily: FONT_FAMILIES.jetbrains,
                    fontSize: 20,
                    color: '#71717A',
                  }}
                >
                  {`0${i + 1}`}
                </span>
                <span
                  style={{
                    fontFamily: FONT_FAMILIES.plusJakarta,
                    fontSize: 36,
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                    color: '#111111',
                  }}
                >
                  {pillar}
                </span>
              </div>
              <span style={{ fontSize: 28, color: '#18181B' }}>↗</span>
            </div>
          ))}
        {isDark && (
          <div
            style={{
              textAlign: 'center',
              fontFamily: FONT_FAMILIES.inter,
              fontSize: 34,
              color: 'rgba(245,244,240,0.68)',
            }}
          >
            {footerUrl}
          </div>
        )}
      </div>

      {/* Footer identifier */}
      <div
        style={{
          position: 'absolute',
          bottom: 52,
          left: 88,
          right: 88,
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: FONT_FAMILIES.jetbrains,
          fontSize: 16,
          letterSpacing: '0.18em',
          color: isDark ? 'rgba(255,255,255,0.45)' : '#71717A',
        }}
      >
        <span>TEMPLATE · MONOCHROME-GROWTH-EDITORIAL</span>
        <span>9:16 JS</span>
      </div>
    </AbsoluteFill>
  );
};
