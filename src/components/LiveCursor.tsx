import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { EASE_OUT_EXPO, clickScale } from '../design-system/physics';

interface LiveCursorProps {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  moveStartFrame: number;
  moveDurationFrames: number;
  clickFrame: number;
  accentColor?: string;
}

/**
 * Virtual Studio Cursor with silky ease-out trajectory,
 * click depression (0.94 -> 1.02 -> 1.0), and expanding ripple ring.
 */
export const LiveCursor: React.FC<LiveCursorProps> = ({
  fromX,
  fromY,
  toX,
  toY,
  moveStartFrame,
  moveDurationFrames,
  clickFrame,
  accentColor = '#2563EB',
}) => {
  const frame = useCurrentFrame();
  const moveProg = interpolate(
    frame,
    [moveStartFrame, moveStartFrame + moveDurationFrames],
    [0, 1],
    { easing: EASE_OUT_EXPO, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const x = interpolate(moveProg, [0, 1], [fromX, toX]);
  const y = interpolate(moveProg, [0, 1], [fromY, toY]);
  const scale = clickScale(frame, clickFrame);

  const rippleElapsed = frame - clickFrame;
  const showRipple = rippleElapsed >= 0 && rippleElapsed <= 28;
  const rippleProg = showRipple
    ? interpolate(rippleElapsed, [0, 28], [0, 1], { easing: EASE_OUT_EXPO, extrapolateRight: 'clamp' })
    : 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        pointerEvents: 'none',
        zIndex: 60,
      }}
    >
      {showRipple ? (
        <div
          style={{
            position: 'absolute',
            left: -24,
            top: -24,
            width: 48,
            height: 48,
            borderRadius: 9999,
            border: `2.5px solid ${accentColor}`,
            transform: `scale(${0.4 + rippleProg * 1.6})`,
            opacity: 1 - rippleProg,
          }}
        />
      ) : null}

      <svg
        width="30"
        height="34"
        viewBox="0 0 28 32"
        style={{
          transform: `scale(${scale})`,
          transformOrigin: '4px 4px',
          filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.28))',
        }}
      >
        <path
          d="M3 2L24 14.5L13.5 17.5L9.5 28L3 2Z"
          fill="#111827"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
