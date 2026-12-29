import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { SPRING_WHIP, studioSpring } from '../design-system/physics';

interface SelectionFrameProps {
  children: React.ReactNode;
  label?: string;
  accentColor?: string;
  startFrame?: number;
  monoFont?: string;
}

/**
 * Figma-style vector selection bounding box with corner anchor squares (Archetype D).
 */
export const SelectionFrame: React.FC<SelectionFrameProps> = ({
  children,
  label = 'HERO_LAYER',
  accentColor = '#38BDF8',
  startFrame = 0,
  monoFont = 'monospace',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = studioSpring(frame, fps, startFrame, SPRING_WHIP);
  const scale = interpolate(prog, [0, 1], [0.88, 1]);
  const opacity = interpolate(prog, [0, 0.3, 1], [0, 1, 1]);

  const anchorStyle: React.CSSProperties = {
    position: 'absolute',
    width: 11,
    height: 11,
    background: '#FFFFFF',
    border: `2.5px solid ${accentColor}`,
    borderRadius: 2,
  };

  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-block',
        padding: '16px 26px',
        transform: `scale(${scale.toFixed(4)})`,
        opacity,
        border: `2px solid ${accentColor}`,
        boxShadow: `0 0 0 1px rgba(0,0,0,0.35), 0 0 30px ${accentColor}30`,
      }}
    >
      {/* Top metadata pill */}
      <div
        style={{
          position: 'absolute',
          top: -28,
          left: -2,
          background: accentColor,
          color: '#050507',
          fontFamily: monoFont,
          fontSize: 12,
          fontWeight: 600,
          letterSpacing: '0.06em',
          padding: '2px 8px',
          borderRadius: '4px 4px 0 0',
          textTransform: 'uppercase',
        }}
      >
        {label}
      </div>

      {/* Corner anchors */}
      <span style={{ ...anchorStyle, top: -6, left: -6 }} />
      <span style={{ ...anchorStyle, top: -6, right: -6 }} />
      <span style={{ ...anchorStyle, bottom: -6, left: -6 }} />
      <span style={{ ...anchorStyle, bottom: -6, right: -6 }} />

      {children}
    </div>
  );
};
