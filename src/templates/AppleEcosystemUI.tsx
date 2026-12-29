import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { z } from 'zod';
import { FONT_FAMILIES } from '../design-system/fonts';
import { EASE_OUT_EXPO, SPRING_UI, sineFloat, studioSpring } from '../design-system/physics';

export const AppleEcosystemUIPropsSchema = z.object({
  searchQuery: z.string().default('What is ecosystem?'),
  chipTitle: z.string().default('M4'),
  statLeft: z.string().default('40%'),
  statRight: z.string().default('24GB'),
  bentoBadge: z.string().default('ProRes · Active Cooling'),
  statementLeft: z.string().default('Almost'),
  statementRight: z.string().default('Addictive.'),
  brandName: z.string().default('ECOSYSTEM'),
});

export type AppleEcosystemUIProps = z.infer<typeof AppleEcosystemUIPropsSchema>;

/**
 * Template 03: apple-ecosystem-ui (9:16, 1080x1920 @ 30fps)
 * Inspired by ref3/ref4 (32.41s Apple Ecosystem clean UI explainer):
 * - Airy luminous white canvas (#F8FAFC) with warm subtle golden sun-arc sweeps + sky-blue aura
 * - Interactive Google-style search bar pill + AI Overview snippet card
 * - Crisp blue/white Bento spec grid (ProRes / 40% faster / M-chip hero / 24GB RAM)
 * - 3D tilted dual floating phone glass cards with hand pointer cursor
 * - Clean split editorial statement ("Almost . Addictive.")
 */
export const AppleEcosystemUI: React.FC<AppleEcosystemUIProps> = ({
  searchQuery,
  chipTitle,
  statLeft,
  statRight,
  bentoBadge,
  statementLeft,
  statementRight,
  brandName,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p1 = studioSpring(frame, fps, 0, SPRING_UI);
  const p2 = studioSpring(frame, fps, 5, SPRING_UI);
  const p3 = studioSpring(frame, fps, 11, SPRING_UI);
  const floatY = sineFloat(frame, fps, 9, 4.0);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#F8FAFC',
        overflow: 'hidden',
        color: '#0F172A',
      }}
    >
      {/* Warm golden sun-arc sweeps matching ref3 opening */}
      <div
        style={{
          position: 'absolute',
          top: -220,
          left: -180,
          width: 980,
          height: 980,
          borderRadius: '50%',
          border: '92px solid rgba(251,191,36,0.14)',
          filter: 'blur(38px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: -180,
          right: -200,
          width: 920,
          height: 920,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 66%)',
          filter: 'blur(42px)',
        }}
      />

      {/* Top search bar pill (macro UI hook) */}
      <div
        style={{
          position: 'absolute',
          top: 112,
          left: 86,
          right: 86,
          opacity: p1,
          transform: `translateY(${interpolate(p1, [0, 1], [24, 0])}px)`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            padding: '28px 36px',
            borderRadius: 9999,
            backgroundColor: '#FFFFFF',
            border: '1.5px solid rgba(15,23,42,0.08)',
            boxShadow: '0 26px 56px -18px rgba(37,99,235,0.18), 0 8px 20px -8px rgba(15,23,42,0.06)',
          }}
        >
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="7" stroke="#2563EB" strokeWidth="2.4" />
            <path d="M16.5 16.5L21 21" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          <span
            style={{
              fontFamily: FONT_FAMILIES.inter,
              fontSize: 38,
              fontWeight: 500,
              color: '#0F172A',
              letterSpacing: '-0.02em',
            }}
          >
            {searchQuery}
          </span>
          <div style={{ width: 3, height: 38, backgroundColor: '#2563EB', borderRadius: 2 }} />
        </div>
      </div>

      {/* Bento Spec Grid (blue/white Apple Silicon inspired) */}
      <div
        style={{
          position: 'absolute',
          top: 280,
          left: 86,
          right: 86,
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
          opacity: p2,
          transform: `translateY(${interpolate(p2, [0, 1], [32, 0])}px)`,
        }}
      >
        {/* Top row badges */}
        <div style={{ display: 'flex', gap: 24 }}>
          <div
            style={{
              flex: 1.25,
              padding: '28px 30px',
              borderRadius: 26,
              backgroundColor: '#FFFFFF',
              border: '1.5px solid rgba(37,99,235,0.2)',
              boxShadow: '0 22px 44px -18px rgba(37,99,235,0.16)',
            }}
          >
            <div
              style={{
                fontFamily: FONT_FAMILIES.plusJakarta,
                fontSize: 30,
                fontWeight: 800,
                color: '#2563EB',
                marginBottom: 8,
              }}
            >
              {bentoBadge.split('·')[0].trim()}
            </div>
            <div
              style={{
                display: 'inline-block',
                padding: '8px 16px',
                borderRadius: 10,
                backgroundColor: '#EFF6FF',
                fontFamily: FONT_FAMILIES.inter,
                fontSize: 20,
                fontWeight: 600,
                color: '#1D4ED8',
              }}
            >
              {bentoBadge.split('·')[1]?.trim() || 'Active Cooling'}
            </div>
          </div>

          <div
            style={{
              flex: 0.9,
              padding: '28px 30px',
              borderRadius: 26,
              background: 'linear-gradient(135deg, #22C55E, #16A34A)',
              color: '#FFFFFF',
              boxShadow: '0 24px 48px -18px rgba(22,163,74,0.38)',
            }}
          >
            <div
              style={{
                fontFamily: FONT_FAMILIES.plusJakarta,
                fontSize: 58,
                fontWeight: 800,
                lineHeight: 1,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {statLeft}
            </div>
            <div style={{ fontFamily: FONT_FAMILIES.inter, fontSize: 22, opacity: 0.9, marginTop: 6 }}>
              faster workflow
            </div>
          </div>
        </div>

        {/* Center Hero Card: Chip + 3D Floating Dual Phones */}
        <div
          style={{
            height: 620,
            borderRadius: 36,
            backgroundColor: '#FFFFFF',
            border: '1.5px solid rgba(15,23,42,0.06)',
            boxShadow:
              '0 44px 90px -28px rgba(37,99,235,0.22), 0 12px 28px -12px rgba(15,23,42,0.08)',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(circle at 50% 50%, rgba(96,165,250,0.16) 0%, transparent 65%)',
            }}
          />

          {/* 3D Tilted Dual Glass Panels */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 36,
              transform: `perspective(1100px) rotateY(-18deg) rotateX(6deg) translateY(${floatY}px)`,
            }}
          >
            {/* Dark Silicon Chip Card */}
            <div
              style={{
                width: 260,
                height: 360,
                borderRadius: 34,
                background: 'linear-gradient(145deg, #18181B, #09090B)',
                border: '2px solid rgba(255,255,255,0.16)',
                boxShadow: '26px 34px 60px -16px rgba(15,23,42,0.38)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
              }}
            >
              <div
                style={{
                  fontFamily: FONT_FAMILIES.jetbrains,
                  fontSize: 16,
                  letterSpacing: '0.2em',
                  color: '#93C5FD',
                  marginBottom: 14,
                }}
              >
                {brandName}
              </div>
              <div
                style={{
                  fontFamily: FONT_FAMILIES.plusJakarta,
                  fontSize: 82,
                  fontWeight: 800,
                  letterSpacing: '-0.04em',
                }}
              >
                {chipTitle}
              </div>
            </div>

            {/* Secondary Translucent UI Card */}
            <div
              style={{
                width: 240,
                height: 330,
                borderRadius: 30,
                background: 'linear-gradient(180deg, #EFF6FF 0%, #FFFFFF 100%)',
                border: '1.5px solid rgba(37,99,235,0.22)',
                boxShadow: '24px 32px 54px -18px rgba(37,99,235,0.26)',
                padding: 26,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ width: 12, height: 12, borderRadius: 99, background: '#60A5FA' }} />
                <div style={{ width: 12, height: 12, borderRadius: 99, background: '#93C5FD' }} />
                <div style={{ width: 12, height: 12, borderRadius: 99, background: '#DBEAFE' }} />
              </div>
              <div>
                <div
                  style={{
                    height: 16,
                    width: '85%',
                    borderRadius: 8,
                    background: '#2563EB',
                    opacity: 0.22,
                    marginBottom: 12,
                  }}
                />
                <div
                  style={{
                    height: 16,
                    width: '65%',
                    borderRadius: 8,
                    background: '#2563EB',
                    opacity: 0.14,
                    marginBottom: 24,
                  }}
                />
                <div
                  style={{
                    fontFamily: FONT_FAMILIES.plusJakarta,
                    fontSize: 48,
                    fontWeight: 800,
                    color: '#2563EB',
                  }}
                >
                  {statRight}
                </div>
                <div style={{ fontFamily: FONT_FAMILIES.inter, fontSize: 18, color: '#475569' }}>
                  unified memory
                </div>
              </div>
            </div>
          </div>

          {/* Floating crisp vector pointer cursor */}
          <svg
            width="64"
            height="64"
            viewBox="0 0 24 24"
            style={{
              position: 'absolute',
              top: 118,
              left: 110,
              transform: `translate(${interpolate(p2, [0, 1], [60, 0], {
                easing: EASE_OUT_EXPO,
              })}px, ${floatY * -0.5}px) rotate(-12deg)`,
              filter: 'drop-shadow(0 10px 18px rgba(15,23,42,0.2))',
            }}
          >
            <path
              d="M5 3L19 11L12.5 13L10 20L5 3Z"
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Bottom row metrics */}
        <div style={{ display: 'flex', gap: 24 }}>
          <div
            style={{
              flex: 1,
              padding: '32px 30px',
              borderRadius: 26,
              background: 'linear-gradient(135deg, #2563EB, #1D4ED8)',
              color: '#FFFFFF',
              boxShadow: '0 24px 50px -18px rgba(37,99,235,0.42)',
            }}
          >
            <div style={{ fontFamily: FONT_FAMILIES.jetbrains, fontSize: 18, opacity: 0.8 }}>
              SYNC ENGINE
            </div>
            <div
              style={{
                fontFamily: FONT_FAMILIES.plusJakarta,
                fontSize: 44,
                fontWeight: 800,
                marginTop: 6,
              }}
            >
              Everything works.
            </div>
          </div>
          <div
            style={{
              width: 280,
              padding: '32px 26px',
              borderRadius: 26,
              backgroundColor: '#FFFFFF',
              border: '1.5px solid rgba(15,23,42,0.08)',
              textAlign: 'center',
            }}
          >
            <div style={{ fontFamily: FONT_FAMILIES.jetbrains, fontSize: 16, color: '#64748B' }}>
              UP TO
            </div>
            <div
              style={{
                fontFamily: FONT_FAMILIES.plusJakarta,
                fontSize: 54,
                fontWeight: 800,
                color: '#2563EB',
                lineHeight: 1.08,
              }}
            >
              {statRight}
            </div>
          </div>
        </div>
      </div>

      {/* Signature Split Statement Footer */}
      <div
        style={{
          position: 'absolute',
          bottom: 180,
          left: 86,
          right: 86,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
          opacity: p3,
        }}
      >
        <span
          style={{
            fontFamily: FONT_FAMILIES.plusJakarta,
            fontSize: 64,
            fontWeight: 700,
            color: '#0F172A',
            letterSpacing: '-0.03em',
          }}
        >
          {statementLeft}
        </span>
        <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#2563EB' }} />
        <span
          style={{
            fontFamily: FONT_FAMILIES.plusJakarta,
            fontSize: 64,
            fontWeight: 500,
            color: '#94A3B8',
            letterSpacing: '-0.03em',
          }}
        >
          {statementRight}
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 52,
          left: 86,
          right: 86,
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: FONT_FAMILIES.jetbrains,
          fontSize: 16,
          letterSpacing: '0.18em',
          color: '#94A3B8',
        }}
      >
        <span>TEMPLATE · APPLE-ECOSYSTEM-UI</span>
        <span>9:16 JS/TS</span>
      </div>
    </AbsoluteFill>
  );
};
