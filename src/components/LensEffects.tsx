import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

interface LensEffectsProps {
  grainOpacity?: number;
  vignetteStrength?: number;
  isLight?: boolean;
}

/**
 * Optical Finishing Overlay:
 * - Animated 35mm film grain (2%–4% opacity) via SVG turbulence shifted per frame
 * - Subtle optical vignette to frame focal subject
 */
export const LensEffects: React.FC<LensEffectsProps> = ({
  grainOpacity = 0.032,
  vignetteStrength = 0.42,
  isLight = false,
}) => {
  const frame = useCurrentFrame();
  // Shift noise seed every 2 frames for organic film flicker
  const seed = Math.floor(frame / 2) % 60;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* Vignette */}
      <AbsoluteFill
        style={{
          background: isLight
            ? `radial-gradient(ellipse at center, transparent 58%, rgba(17, 24, 39, ${(vignetteStrength * 0.25).toFixed(3)}) 100%)`
            : `radial-gradient(ellipse at center, transparent 52%, rgba(0, 0, 0, ${vignetteStrength.toFixed(3)}) 100%)`,
        }}
      />

      {/* 35mm Grain */}
      {grainOpacity > 0 ? (
        <svg
          width="100%"
          height="100%"
          style={{
            position: 'absolute',
            inset: 0,
            opacity: grainOpacity,
            mixBlendMode: isLight ? 'multiply' : 'screen',
          }}
        >
          <filter id={`ag-grain-${seed}`}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.78"
              numOctaves="2"
              seed={seed}
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#ag-grain-${seed})`} />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};
