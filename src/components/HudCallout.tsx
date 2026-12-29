import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { cinematicGlide } from '../design-system/physics';

interface HudCalloutProps {
  label: string;
  value: string;
  meta?: string;
  startFrame?: number;
  lineLengthPx?: number;
  monoFont: string;
  bodyFont: string;
  accentColor?: string;
}

/**
 * Minimalist Technical Smoked-Glass HUD Callout (1px hairlines, subtle crosshair,
 * motivated warm tungsten accent). Zero bright SaaS clutter.
 */
export const HudCallout: React.FC<HudCalloutProps> = ({
  label,
  value,
  meta,
  startFrame = 0,
  lineLengthPx = 92,
  monoFont,
  bodyFont,
  accentColor = '#D6A76C',
}) => {
  const frame = useCurrentFrame();
  const lineProg = cinematicGlide(frame, startFrame, 38);
  const cardProg = cinematicGlide(frame, startFrame + 16, 46);
  const blur = interpolate(cardProg, [0, 1], [6, 0]);

  return (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      {/* Subtle target crosshair */}
      <div style={{ position: 'relative', width: 22, height: 22, flexShrink: 0, opacity: lineProg }}>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 0,
            bottom: 0,
            width: 1,
            background: accentColor,
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: 0,
            right: 0,
            height: 1,
            background: accentColor,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 8,
            top: 8,
            width: 6,
            height: 6,
            borderRadius: 9999,
            background: '#F4EFE6',
            boxShadow: `0 0 10px ${accentColor}`,
          }}
        />
      </div>

      {/* 1px hairline leader */}
      <div
        style={{
          height: 1,
          width: Math.round(lineLengthPx * lineProg),
          background: `linear-gradient(90deg, ${accentColor}, rgba(244,239,230,0.35))`,
        }}
      />

      {/* Smoked glass readout card */}
      <div
        style={{
          background: 'rgba(12, 12, 16, 0.65)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(244, 239, 230, 0.12)',
          borderLeft: `2px solid ${accentColor}`,
          padding: '14px 22px',
          opacity: cardProg,
          transform: `translateX(${interpolate(cardProg, [0, 1], [18, 0]).toFixed(1)}px)`,
          filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : undefined,
          boxShadow: '0 18px 40px -14px rgba(0,0,0,0.68)',
        }}
      >
        <div
          style={{
            fontFamily: monoFont,
            fontSize: 11,
            letterSpacing: '0.2em',
            color: accentColor,
            textTransform: 'uppercase',
            marginBottom: 4,
          }}
        >
          {label}
        </div>
        <div
          style={{
            fontFamily: bodyFont,
            fontSize: 22,
            fontWeight: 500,
            color: '#F4EFE6',
            letterSpacing: '0.01em',
          }}
        >
          {value}
        </div>
        {meta ? (
          <div
            style={{
              fontFamily: monoFont,
              fontSize: 10,
              letterSpacing: '0.16em',
              color: '#A6A095',
              marginTop: 5,
              textTransform: 'uppercase',
            }}
          >
            {meta}
          </div>
        ) : null}
      </div>
    </div>
  );
};
