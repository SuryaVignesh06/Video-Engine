import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { sineFloat, studioSpring, SPRING_UI } from '../design-system/physics';

interface GlassCardProps {
  children: React.ReactNode;
  variant?: 'dark' | 'light';
  borderRadius?: number;
  padding?: number | string;
  width?: number | string;
  startFrame?: number;
  floatAmplitude?: number;
  floatPhase?: number;
  depthBlurPx?: number;
  style?: React.CSSProperties;
}

/**
 * Tactile Glassmorphic Surface Card (dark obsidian glass or crisp SaaS light).
 * Includes continuous gentle sine-wave float so frames never freeze.
 */
export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  variant = 'dark',
  borderRadius = 22,
  padding = 28,
  width,
  startFrame = 0,
  floatAmplitude = 5,
  floatPhase = 0,
  depthBlurPx = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = studioSpring(frame, fps, startFrame, SPRING_UI);
  const floatY = sineFloat(frame, fps, floatAmplitude, 4.4, floatPhase);
  const translateY = interpolate(enter, [0, 1], [44, 0]) + floatY;
  const scale = interpolate(enter, [0, 1], [0.92, 1]);
  const opacity = interpolate(enter, [0, 0.35, 1], [0, 0.85, 1]);

  return (
    <div
      className={variant === 'dark' ? 'glass-dark' : 'glass-light'}
      style={{
        borderRadius,
        padding,
        width,
        transform: `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
        opacity,
        filter: depthBlurPx > 0 ? `blur(${depthBlurPx}px)` : undefined,
        willChange: 'transform',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
