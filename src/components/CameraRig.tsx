import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { EASE_OUT_EXPO, ambientDriftScale, velocityBlurPx } from '../design-system/physics';

interface CameraRigProps {
  children: React.ReactNode;
  zoomFrom?: number;
  zoomTo?: number;
  zoomStartFrame?: number;
  zoomDurationFrames?: number;
  panX?: number;
  panY?: number;
  enableAmbientDrift?: boolean;
  driftRange?: [number, number];
  transformOrigin?: string;
}

/**
 * Virtual Cinema Camera supporting:
 * - Macro UI Zooms (1.0x -> 2.2x) with exponential out curve
 * - Dynamic A-roll punch-ins (1.0x -> 1.15x)
 * - Continuous subtle ambient drift (zero dead frames)
 * - Directional blur approximation on rapid pushes
 */
export const CameraRig: React.FC<CameraRigProps> = ({
  children,
  zoomFrom = 1,
  zoomTo = 1,
  zoomStartFrame = 0,
  zoomDurationFrames = 36,
  panX = 0,
  panY = 0,
  enableAmbientDrift = true,
  driftRange = [1.0, 1.035],
  transformOrigin = '50% 50%',
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const zoom = interpolate(
    frame,
    [zoomStartFrame, zoomStartFrame + Math.max(1, zoomDurationFrames)],
    [zoomFrom, zoomTo],
    {
      easing: EASE_OUT_EXPO,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );
  const prevZoom = interpolate(
    Math.max(0, frame - 1),
    [zoomStartFrame, zoomStartFrame + Math.max(1, zoomDurationFrames)],
    [zoomFrom, zoomTo],
    {
      easing: EASE_OUT_EXPO,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );

  const tx = interpolate(
    frame,
    [zoomStartFrame, zoomStartFrame + Math.max(1, zoomDurationFrames)],
    [0, panX],
    { easing: EASE_OUT_EXPO, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const ty = interpolate(
    frame,
    [zoomStartFrame, zoomStartFrame + Math.max(1, zoomDurationFrames)],
    [0, panY],
    { easing: EASE_OUT_EXPO, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const drift = enableAmbientDrift ? ambientDriftScale(frame, durationInFrames, driftRange[0], driftRange[1]) : 1;
  const speed = Math.abs(zoom - prevZoom) * 1920;
  const blur = velocityBlurPx(speed, 45);

  return (
    <AbsoluteFill
      style={{
        transform: `translate3d(${tx}px, ${ty}px, 0) scale(${zoom * drift})`,
        transformOrigin,
        filter: blur > 0.25 ? `blur(${blur.toFixed(2)}px)` : undefined,
        willChange: 'transform',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
