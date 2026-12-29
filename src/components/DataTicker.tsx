import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { EASE_OUT_EXPO } from '../design-system/physics';

interface DataTickerProps {
  from: number;
  to: number;
  startFrame?: number;
  durationFrames?: number;
  prefix?: string;
  suffix?: string;
  fontFamily: string;
  fontSize?: number;
  color?: string;
  badgeText?: string;
  badgeColor?: string;
}

/**
 * Smooth rolling tabular-numeral metric ticker paired with glowing upward trend badge.
 */
export const DataTicker: React.FC<DataTickerProps> = ({
  from,
  to,
  startFrame = 0,
  durationFrames = 90,
  prefix = '$',
  suffix = '',
  fontFamily,
  fontSize = 68,
  color = '#F8FAFC',
  badgeText = '+760%',
  badgeColor = '#10B981',
}) => {
  const frame = useCurrentFrame();
  const prog = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    easing: EASE_OUT_EXPO,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const value = Math.round(from + (to - from) * prog);
  const formatted = value.toLocaleString('en-US');

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <span
        className="tabular-nums"
        style={{
          fontFamily,
          fontSize,
          fontWeight: 800,
          letterSpacing: '-0.03em',
          color,
          lineHeight: 1,
        }}
      >
        {prefix}
        {formatted}
        {suffix}
      </span>
      {badgeText ? (
        <span
          className="tabular-nums"
          style={{
            fontFamily,
            fontSize: Math.max(14, Math.round(fontSize * 0.25)),
            fontWeight: 700,
            color: badgeColor,
            background: `${badgeColor}22`,
            border: `1px solid ${badgeColor}55`,
            boxShadow: `0 0 24px ${badgeColor}38`,
            padding: '6px 14px',
            borderRadius: 9999,
          }}
        >
          {badgeText}
        </span>
      ) : null}
    </div>
  );
};
