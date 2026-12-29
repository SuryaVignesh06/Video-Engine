import React from 'react';
import { AbsoluteFill, OffthreadVideo } from 'remotion';

interface LayerStackProps {
  background: React.ReactNode;
  midground?: React.ReactNode;
  subjectVideoSrc?: string | null;
  subjectMatteSrc?: string | null;
  subjectScale?: number;
  subjectRimGlowColor?: string;
  foreground?: React.ReactNode;
  lensEffects?: React.ReactNode;
}

/**
 * 3-Layer Depth Compositing Stack:
 *   Layer 0: Background (original graded/blurred OR studio/gradient/grid canvas)
 *   Layer 1: Midground (BEHIND Subject — giant kinetic typography, glowing mesh, 3D cards)
 *   Layer 2: Subject (cleanly matted speaker with subtle rim-light separation)
 *   Layer 3: Foreground (floating glassmorphic UI, cursors, data callouts, captions)
 *   Overlay: Lens FX (vignette, film grain, chromatic aberration)
 */
export const LayerStack: React.FC<LayerStackProps> = ({
  background,
  midground,
  subjectVideoSrc,
  subjectMatteSrc,
  subjectScale = 1,
  subjectRimGlowColor = 'rgba(56, 189, 248, 0.28)',
  foreground,
  lensEffects,
}) => {
  const hasMatte = Boolean(subjectVideoSrc && subjectMatteSrc);

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {/* Layer 0: Background */}
      <AbsoluteFill style={{ zIndex: 0 }}>{background}</AbsoluteFill>

      {/* Layer 1: Midground — behind the speaker */}
      {midground ? <AbsoluteFill style={{ zIndex: 10 }}>{midground}</AbsoluteFill> : null}

      {/* Layer 2: Matted Subject (if A-roll + alpha matte supplied) */}
      {subjectVideoSrc ? (
        <AbsoluteFill
          style={{
            zIndex: 20,
            transform: `scale(${subjectScale})`,
            transformOrigin: 'center 35%',
            filter: hasMatte ? `drop-shadow(0 0 28px ${subjectRimGlowColor})` : undefined,
          }}
        >
          {hasMatte && subjectMatteSrc ? (
            <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
              <defs>
                <mask id="ag-subject-matte" maskUnits="userSpaceOnUse">
                  <foreignObject width="100%" height="100%">
                    <OffthreadVideo
                      src={subjectMatteSrc}
                      muted
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </foreignObject>
                </mask>
              </defs>
              <foreignObject width="100%" height="100%" mask="url(#ag-subject-matte)">
                <OffthreadVideo
                  src={subjectVideoSrc}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </foreignObject>
            </svg>
          ) : (
            <OffthreadVideo
              src={subjectVideoSrc}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          )}
        </AbsoluteFill>
      ) : null}

      {/* Layer 3: Foreground UI & Captions */}
      {foreground ? <AbsoluteFill style={{ zIndex: 30 }}>{foreground}</AbsoluteFill> : null}

      {/* Optical Lens Pass */}
      {lensEffects ? <AbsoluteFill style={{ zIndex: 40, pointerEvents: 'none' }}>{lensEffects}</AbsoluteFill> : null}
    </AbsoluteFill>
  );
};
