import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  SPRING_EDITORIAL,
  staggerDelay,
  studioSpring,
  type SpringProfile,
} from '../design-system/physics';

interface KineticTitleProps {
  text: string;
  accentWord?: string;
  accentFontFamily?: string;
  fontFamily: string;
  fontSize?: number;
  color?: string;
  accentColor?: string;
  tracking?: string;
  startFrame?: number;
  staggerFrames?: number;
  profile?: SpringProfile;
  chromaticAberration?: boolean;
  align?: 'left' | 'center' | 'right';
}

/**
 * Staggered word-by-word kinetic typography reveal with:
 * - Zero linear easing (spring physics per word)
 * - Optional editorial serif accent word mixing (Archetype B)
 * - Subtle RGB chromatic aberration split during fast initial reveal velocity
 */
export const KineticTitle: React.FC<KineticTitleProps> = ({
  text,
  accentWord,
  accentFontFamily,
  fontFamily,
  fontSize = 112,
  color = '#FAFAFA',
  accentColor = '#38BDF8',
  tracking = '-0.04em',
  startFrame = 0,
  staggerFrames = 3,
  profile = SPRING_EDITORIAL,
  chromaticAberration = false,
  align = 'center',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(' ');

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start',
        columnGap: Math.round(fontSize * 0.24),
        rowGap: Math.round(fontSize * 0.06),
        fontFamily,
        fontSize,
        fontWeight: 800,
        letterSpacing: tracking,
        lineHeight: 0.96,
        color,
      }}
    >
      {words.map((word, idx) => {
        const delay = startFrame + staggerDelay(idx, staggerFrames);
        const prog = studioSpring(frame, fps, delay, profile);
        const y = interpolate(prog, [0, 1], [68, 0]);
        const opacity = interpolate(prog, [0, 0.45, 1], [0, 0.9, 1]);
        const scale = interpolate(prog, [0, 1], [0.92, 1]);

        // Velocity-linked RGB split on first frames of reveal
        const prevProg = studioSpring(Math.max(0, frame - 1), fps, delay, profile);
        const velocity = Math.abs(prog - prevProg);
        const rgbSplit = chromaticAberration ? Math.min(8, velocity * 42) : 0;

        const normalizedWord = word.toLowerCase().replace(/[^a-z0-9]/g, '');
        const normalizedAccent = accentWord ? accentWord.toLowerCase().replace(/[^a-z0-9]/g, '') : '';
        const isAccent = Boolean(normalizedAccent && normalizedWord === normalizedAccent);

        return (
          <span
            key={`${word}-${idx}`}
            style={{
              display: 'inline-block',
              overflow: 'visible',
              transform: `translate3d(0, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
              opacity,
              color: isAccent ? accentColor : color,
              fontFamily: isAccent && accentFontFamily ? accentFontFamily : fontFamily,
              fontStyle: isAccent && accentFontFamily ? 'italic' : 'normal',
              fontWeight: isAccent && accentFontFamily ? 600 : 800,
              textShadow:
                rgbSplit > 0.35
                  ? `${rgbSplit.toFixed(2)}px 0 0 rgba(255,40,90,0.65), -${rgbSplit.toFixed(2)}px 0 0 rgba(40,210,255,0.65)`
                  : undefined,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};
