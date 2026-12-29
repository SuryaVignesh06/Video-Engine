import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { cinematicGlide } from '../design-system/physics';

interface CinemaLetterboxProps {
  active?: boolean;
  barHeightPct?: number; // ~12.1% each yields exact 2.39:1 scope inside 16:9
  animateInFrames?: number;
}

/**
 * Widescreen 2.39:1 Cinema Scope Letterbox Matte Bars.
 */
export const CinemaLetterbox: React.FC<CinemaLetterboxProps> = ({
  active = true,
  barHeightPct = 12.1,
  animateInFrames = 36,
}) => {
  const frame = useCurrentFrame();
  if (!active) return null;
  const p = cinematicGlide(frame, 0, animateInFrames);
  const h = interpolate(p, [0, 1], [0, barHeightPct]);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 50 }}>
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: `${h.toFixed(2)}%`,
          backgroundColor: '#050506',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: `${h.toFixed(2)}%`,
          backgroundColor: '#050506',
        }}
      />
    </AbsoluteFill>
  );
};
