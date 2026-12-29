import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { cinematicDriftPx, cinematicGlide } from '../design-system/physics';

interface CinematicMaskRevealProps {
  children: React.ReactNode;
  direction?: 'up' | 'left' | 'down';
  startFrame?: number;
  durationFrames?: number; // 0.6s-1.2s => 36-72 frames @ 60fps
  blurStartPx?: number;
  halationGlow?: boolean;
  driftPxPerSec?: number;
  style?: React.CSSProperties;
}

/**
 * Weighted, deliberate cinematic mask wipe + optical focus reveal (blur 8px -> 0px).
 * ZERO bounce — slow deceleration (cubic-bezier 0.16, 1, 0.3, 1) + continuous drift.
 */
export const CinematicMaskReveal: React.FC<CinematicMaskRevealProps> = ({
  children,
  direction = 'up',
  startFrame = 0,
  durationFrames = 56,
  blurStartPx = 8,
  halationGlow = true,
  driftPxPerSec = 2.0,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p = cinematicGlide(frame, startFrame, durationFrames);
  const blur = interpolate(p, [0, 1], [blurStartPx, 0]);
  const opacity = interpolate(p, [0, 0.35, 1], [0, 0.85, 1]);
  const drift = cinematicDriftPx(Math.max(0, frame - startFrame), fps, driftPxPerSec);

  const tx = direction === 'left' ? interpolate(p, [0, 1], [44, 0]) - drift * 0.45 : 0;
  const ty =
    direction === 'up'
      ? interpolate(p, [0, 1], [34, 0]) - drift * 0.35
      : direction === 'down'
        ? interpolate(p, [0, 1], [-34, 0]) + drift * 0.35
        : 0;

  const clip =
    direction === 'up'
      ? `inset(${((1 - p) * 100).toFixed(2)}% 0% 0% 0%)`
      : direction === 'down'
        ? `inset(0% 0% ${((1 - p) * 100).toFixed(2)}% 0%)`
        : `inset(0% ${((1 - p) * 100).toFixed(2)}% 0% 0%)`;

  return (
    <div style={{ overflow: 'hidden', display: 'inline-block', ...style }}>
      <div
        style={{
          clipPath: clip,
          opacity,
          transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`,
          filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : undefined,
          textShadow: halationGlow
            ? '0 0 28px rgba(214, 167, 108, 0.24), 0 0 12px rgba(244, 239, 230, 0.12)'
            : undefined,
        }}
      >
        {children}
      </div>
    </div>
  );
};
