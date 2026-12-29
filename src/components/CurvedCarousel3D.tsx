import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { EASE_OUT_EXPO } from '../design-system/physics';

export interface CarouselCardItem {
  id: string;
  tag: string;
  title: string;
  metric: string;
  accent: string;
}

interface CurvedCarousel3DProps {
  items: CarouselCardItem[];
  fontFamily: string;
  monoFont: string;
  radiusPx?: number;
}

/**
 * 3D Perspective Cylindrical Arc Carousel (Archetype C: Dark-Space Data).
 * Cards farther back in Z-space receive true Depth-of-Field blur (2px–6px)
 * and reduced opacity so the eye locks onto the hero focal card.
 */
export const CurvedCarousel3D: React.FC<CurvedCarousel3DProps> = ({
  items,
  fontFamily,
  monoFont,
  radiusPx = 460,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const spin = interpolate(frame, [0, durationInFrames], [-32, 8], {
    easing: EASE_OUT_EXPO,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const count = items.length;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: 360,
        perspective: 1200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: 310,
          height: 200,
          transformStyle: 'preserve-3d',
          transform: `rotateX(-6deg) rotateY(${spin.toFixed(2)}deg)`,
        }}
      >
        {items.map((item, i) => {
          const baseAngle = (i / count) * 360;
          const worldAngleRad = ((baseAngle + spin) * Math.PI) / 180;
          // Depth factor: +1 = front hero, -1 = far back
          const zNorm = Math.cos(worldAngleRad);
          const blurPx = Math.max(0, (1 - Math.max(0, zNorm)) * 5.2);
          const opacity = 0.28 + Math.max(0, (zNorm + 1) / 2) * 0.72;
          const floatY = Math.sin((frame / fps) * 1.8 + i * 1.1) * 7;

          return (
            <div
              key={item.id}
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 20,
                padding: 24,
                background: 'rgba(22, 14, 48, 0.84)',
                backdropFilter: 'blur(20px)',
                border: `1px solid ${item.accent}55`,
                boxShadow: `0 20px 44px -12px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.18), 0 0 28px ${item.accent}22`,
                transform: `rotateY(${baseAngle}deg) translateZ(${radiusPx}px) translateY(${floatY.toFixed(2)}px)`,
                opacity: zNorm < -0.15 ? 0 : opacity,
                filter: blurPx > 0.3 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                backfaceVisibility: 'hidden',
              }}
            >
              <div
                style={{
                  fontFamily: monoFont,
                  fontSize: 12,
                  letterSpacing: '0.08em',
                  color: item.accent,
                  textTransform: 'uppercase',
                }}
              >
                {item.tag}
              </div>
              <div>
                <div style={{ fontFamily, fontSize: 20, fontWeight: 600, color: '#CBD5E1', marginBottom: 4 }}>
                  {item.title}
                </div>
                <div
                  className="tabular-nums"
                  style={{ fontFamily, fontSize: 38, fontWeight: 800, color: '#F8FAFC', letterSpacing: '-0.03em' }}
                >
                  {item.metric}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
