import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { clickScale } from '../design-system/physics';

interface SpecularButtonProps {
  label: string;
  fontFamily: string;
  clickFrame?: number;
  accentColor?: string;
}

/**
 * Dark glassmorphic pill CTA with sweeping white specular border sheen (Archetype D).
 */
export const SpecularButton: React.FC<SpecularButtonProps> = ({
  label,
  fontFamily,
  clickFrame = -999,
  accentColor = '#FFFFFF',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = clickScale(frame, clickFrame);
  const sheenPos = interpolate((frame / fps) % 2.4, [0, 2.4], [-140, 260]);

  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '18px 42px',
        borderRadius: 9999,
        background: 'rgba(18, 18, 24, 0.85)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.22)',
        boxShadow: '0 18px 48px -12px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.2)',
        overflow: 'hidden',
        transform: `scale(${scale})`,
      }}
    >
      {/* Sweeping specular reflection */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(108deg, transparent ${sheenPos - 28}%, rgba(255,255,255,0.34) ${sheenPos}%, transparent ${sheenPos + 28}%)`,
          pointerEvents: 'none',
        }}
      />
      <span
        style={{
          position: 'relative',
          fontFamily,
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: '-0.01em',
          color: accentColor,
        }}
      >
        {label}
      </span>
    </div>
  );
};
