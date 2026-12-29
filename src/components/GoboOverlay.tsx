import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

interface GoboOverlayProps {
  style?: 'blinds' | 'foliage' | 'slash';
  opacity?: number; // 0.08 - 0.18 recommended
  beamColor?: string;
  dustMotes?: boolean;
}

/**
 * Motivated Cinematic Gobo Shadow Texture & Atmospheric Haze Layer.
 * Drifts slowly with camera parallax to break up flat Layer 0 walls.
 */
export const GoboOverlay: React.FC<GoboOverlayProps> = ({
  style = 'blinds',
  opacity = 0.14,
  beamColor = 'rgba(214, 167, 108, 0.24)',
  dustMotes = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const driftX = Math.sin(t * 0.22) * 18;
  const driftY = Math.cos(t * 0.18) * 10;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {/* Soft blurred gobo shadow mask */}
      <AbsoluteFill
        style={{
          opacity,
          filter: 'blur(26px)',
          transform: `translate3d(${driftX.toFixed(1)}px, ${driftY.toFixed(1)}px, 0) scale(1.12)`,
          background:
            style === 'blinds'
              ? `repeating-linear-gradient(
                  -18deg,
                  rgba(244, 239, 230, 0.9) 0px,
                  rgba(244, 239, 230, 0.9) 46px,
                  transparent 46px,
                  transparent 118px
                )`
              : style === 'slash'
                ? `linear-gradient(
                    118deg,
                    transparent 22%,
                    rgba(244, 239, 230, 0.95) 38%,
                    rgba(244, 239, 230, 0.85) 54%,
                    transparent 72%
                  )`
                : `radial-gradient(280px circle at 24% 34%, rgba(244,239,230,0.8), transparent 62%),
                   radial-gradient(340px circle at 68% 52%, rgba(244,239,230,0.7), transparent 64%),
                   radial-gradient(220px circle at 48% 18%, rgba(244,239,230,0.65), transparent 60%)`,
        }}
      />

      {/* Motivated volumetric light beam */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 55% 85% at 78% 18%, ${beamColor} 0%, transparent 66%)`,
          filter: 'blur(52px)',
          opacity: 0.72,
        }}
      />

      {/* Subtle atmospheric dust motes drifting in beam */}
      {dustMotes ? (
        <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, opacity: 0.34 }}>
          {Array.from({ length: 18 }).map((_, i) => {
            const baseX = ((i * 197) % 100) / 100;
            const baseY = ((i * 311) % 100) / 100;
            const x = baseX * 1920 + Math.sin(t * (0.28 + (i % 5) * 0.06) + i) * 26;
            const y = baseY * 1080 + Math.cos(t * (0.22 + (i % 4) * 0.05) + i * 1.4) * 18;
            const r = 1.4 + (i % 3) * 0.9;
            return (
              <circle
                key={i}
                cx={x.toFixed(1)}
                cy={y.toFixed(1)}
                r={r}
                fill="#F4EFE6"
                opacity={(0.22 + (i % 4) * 0.14).toFixed(2)}
              />
            );
          })}
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};
