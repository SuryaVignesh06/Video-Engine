import React from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { z } from 'zod';
import { FONT_FAMILIES } from '../design-system/fonts';
import { EASE_OUT_EXPO, SPRING_UI, sineFloat, studioSpring } from '../design-system/physics';

export const FounderPaperCutoutPropsSchema = z.object({
  kickerTop: z.string().default('Most people think'),
  hookScript: z.string().default('great ideas'),
  activeStep: z.number().min(1).max(3).default(2),
  stepTitle: z.string().default('Market Edge'),
  stepLead: z.string().default('is'),
  cardTag: z.string().default('FOUNDER ESSAY · 01'),
  cardCaption: z.string().default('You see possibilities'),
  questionPrompt: z.string().default('Which Edge do I have?'),
  bgVideoFile: z.string().optional(),
  previewBeat: z.enum(['hero_collage', 'step_badge', 'ask_outro']).default('hero_collage'),
});

export type FounderPaperCutoutProps = z.infer<typeof FounderPaperCutoutPropsSchema>;

/**
 * Template 01: founder-paper-cutout (9:16, 1080x1920 @ 30fps)
 * Inspired by ref1 (80.11s documentary founder essay):
 * - Crisp gallery-white paper stage (#FAFAFA) with organic charcoal ink corner blobs
 * - Monochrome cutout portrait frame + rounded editorial photo card with soft studio shadow
 * - Numbered circular charcoal badges (1, 2, 3) with deep soft elevation
 * - Bold geometric sans paired with Playfair Display italic script accents
 * - Dashed curved connector arrow guiding the viewer's eye between ideas
 */
export const FounderPaperCutout: React.FC<FounderPaperCutoutProps> = ({
  kickerTop,
  hookScript,
  activeStep,
  stepTitle,
  stepLead,
  cardTag,
  cardCaption,
  questionPrompt,
  bgVideoFile,
  previewBeat,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter1 = studioSpring(frame, fps, 0, SPRING_UI);
  const enter2 = studioSpring(frame, fps, 6, SPRING_UI);
  const enter3 = studioSpring(frame, fps, 12, SPRING_UI);
  const floatY = sineFloat(frame, fps, 10, 4.4);
  const arrowDraw = interpolate(frame, [0, 36], [260, 0], {
    easing: EASE_OUT_EXPO,
    extrapolateRight: 'clamp',
  });

  // In full timeline playback, step through the 3 beats automatically; in still preview, respect previewBeat
  const beatMode =
    frame > 0
      ? frame < 90
        ? 'hero_collage'
        : frame < 180
          ? 'step_badge'
          : 'ask_outro'
      : previewBeat;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#FBFBFB',
        overflow: 'hidden',
        color: '#111827',
      }}
    >
      {/* Subtle paper grain texture dot pattern (lightweight CSS, zero SVG turbulence) */}
      <AbsoluteFill
        style={{
          backgroundImage:
            'radial-gradient(rgba(17,24,39,0.035) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Organic dark ink corner blobs matching ref1 collage language */}
      <svg
        width="360"
        height="360"
        viewBox="0 0 360 360"
        style={{ position: 'absolute', top: -70, right: -80, opacity: 0.92 }}
      >
        <path
          d="M210,10 C275,20 340,70 330,150 C320,210 270,220 250,250 C225,288 180,270 165,220 C145,155 120,160 80,145 C40,130 50,65 110,45 C150,30 165,2 210,10 Z"
          fill="#4B5563"
        />
      </svg>
      <svg
        width="260"
        height="260"
        viewBox="0 0 260 260"
        style={{ position: 'absolute', bottom: -110, left: -120, opacity: 0.75 }}
      >
        <path
          d="M120,20 C175,30 225,95 200,155 C175,215 110,235 60,195 C15,158 25,90 65,45 C82,25 98,16 120,20 Z"
          fill="#374151"
        />
      </svg>

      {/* Top minimal kicker + script pairing */}
      <div
        style={{
          position: 'absolute',
          top: 120,
          left: 86,
          right: 86,
          opacity: enter1,
          transform: `translateY(${interpolate(enter1, [0, 1], [32, 0])}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILIES.jetbrains,
            fontSize: 20,
            letterSpacing: '0.18em',
            color: '#6B7280',
            marginBottom: 18,
            textTransform: 'uppercase',
          }}
        >
          {cardTag}
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILIES.plusJakarta,
            fontSize: 58,
            fontWeight: 700,
            letterSpacing: '-0.03em',
            color: '#111827',
            lineHeight: 1.08,
          }}
        >
          {kickerTop}
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILIES.playfair,
            fontStyle: 'italic',
            fontSize: 94,
            fontWeight: 600,
            color: '#18181B',
            letterSpacing: '-0.02em',
            lineHeight: 0.98,
            marginTop: 4,
          }}
        >
          {hookScript}
        </div>
      </div>

      {/* Center: Numbered Circular Badges (1, 2, 3) */}
      <div
        style={{
          position: 'absolute',
          top: 470,
          left: 86,
          display: 'flex',
          alignItems: 'center',
          gap: 34,
          opacity: enter2,
        }}
      >
        {[1, 2, 3].map((n) => {
          const isActive = n === activeStep;
          return (
            <div
              key={n}
              style={{
                width: isActive ? 114 : 92,
                height: isActive ? 114 : 92,
                borderRadius: '50%',
                background: isActive
                  ? 'linear-gradient(145deg, #374151, #111827)'
                  : 'linear-gradient(145deg, #9CA3AF, #6B7280)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_FAMILIES.plusJakarta,
                fontSize: isActive ? 54 : 42,
                fontWeight: 800,
                color: '#FFFFFF',
                boxShadow: isActive
                  ? '0 26px 48px -12px rgba(17,24,39,0.42)'
                  : '0 16px 32px -12px rgba(17,24,39,0.22)',
                transform: `scale(${isActive ? 1.04 : 0.96})`,
              }}
            >
              {n}
            </div>
          );
        })}
      </div>

      {/* Dashed curved connector arc */}
      <svg
        width="540"
        height="260"
        viewBox="0 0 540 260"
        style={{ position: 'absolute', top: 615, left: 260, pointerEvents: 'none' }}
      >
        <path
          d="M 20 10 C 120 150, 320 60, 470 215"
          fill="none"
          stroke="#4B5563"
          strokeWidth="3.5"
          strokeDasharray="10 10"
          strokeDashoffset={arrowDraw}
          strokeLinecap="round"
        />
        <polygon points="468,218 450,204 468,195" fill="#4B5563" />
      </svg>

      {/* Hero Editorial Photo Card (video slot or crisp monochrome studio placeholder) */}
      <div
        style={{
          position: 'absolute',
          top: 760,
          left: 86,
          width: 600,
          height: 680,
          borderRadius: 28,
          overflow: 'hidden',
          background: 'linear-gradient(160deg, #27272A, #09090B)',
          boxShadow: '0 40px 80px -24px rgba(17,24,39,0.42)',
          opacity: enter2,
          transform: `translateY(${floatY}px) rotate(-2deg)`,
        }}
      >
        {bgVideoFile ? (
          <OffthreadVideo
            src={staticFile(bgVideoFile)}
            muted
            style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(1.12)' }}
          />
        ) : (
          <AbsoluteFill
            style={{
              background:
                'radial-gradient(circle at 50% 34%, #52525B 0%, #27272A 45%, #09090B 100%)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Monochrome cutout silhouette placeholder */}
            <svg width="340" height="440" viewBox="0 0 340 440" fill="none" style={{ marginTop: 90 }}>
              <circle cx="170" cy="112" r="68" fill="#D4D4D8" fillOpacity="0.26" />
              <path
                d="M42 440 C42 290, 98 225, 170 225 C242 225, 298 290, 298 440 Z"
                fill="#E4E4E7"
                fillOpacity="0.2"
              />
              <rect x="85" y="12" width="170" height="42" rx="21" fill="#FAFAFA" fillOpacity="0.14" />
              <text
                x="170"
                y="40"
                textAnchor="middle"
                fill="#F4F4F5"
                fontSize="16"
                fontFamily="monospace"
                letterSpacing="2"
              >
                B-ROLL / CUTOUT
              </text>
            </svg>
          </AbsoluteFill>
        )}
        {/* Dark vignette scrim + script overlay inside card */}
        <AbsoluteFill
          style={{
            background: 'linear-gradient(to top, rgba(9,9,11,0.88) 0%, transparent 55%)',
            justifyContent: 'flex-end',
            padding: 40,
          }}
        >
          <div
            style={{
              fontFamily: FONT_FAMILIES.plusJakarta,
              fontSize: 32,
              fontWeight: 500,
              color: 'rgba(255,255,255,0.82)',
            }}
          >
            {beatMode === 'step_badge' ? stepLead : 'You see'}
          </div>
          <div
            style={{
              fontFamily: FONT_FAMILIES.playfair,
              fontStyle: 'italic',
              fontSize: 72,
              fontWeight: 600,
              color: '#FFFFFF',
              lineHeight: 0.96,
            }}
          >
            {beatMode === 'step_badge' ? stepTitle : cardCaption.replace(/^You see\s+/i, '')}
          </div>
        </AbsoluteFill>
      </div>

      {/* Right floating monochrome thinker cutout badge */}
      <div
        style={{
          position: 'absolute',
          top: 900,
          right: 72,
          width: 340,
          padding: '28px 30px',
          borderRadius: 24,
          backgroundColor: '#FFFFFF',
          border: '1.5px solid #E5E7EB',
          boxShadow: '0 28px 60px -18px rgba(17,24,39,0.18)',
          opacity: enter3,
          transform: `translateY(${-floatY * 0.6}px) rotate(2deg)`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILIES.jetbrains,
            fontSize: 15,
            letterSpacing: '0.16em',
            color: '#6B7280',
            marginBottom: 10,
          }}
        >
          {`EDGE #0${activeStep}`}
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILIES.plusJakarta,
            fontSize: 38,
            fontWeight: 800,
            color: '#111827',
            lineHeight: 1.05,
            marginBottom: 12,
          }}
        >
          {stepTitle}
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILIES.inter,
            fontSize: 22,
            color: '#4B5563',
            lineHeight: 1.35,
          }}
        >
          Clean gallery collage + numbered pillars.
        </div>
      </div>

      {/* Bottom Ask: Question Prompt */}
      <div
        style={{
          position: 'absolute',
          bottom: 130,
          left: 86,
          right: 86,
          paddingTop: 34,
          borderTop: '2px solid #E5E7EB',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: enter3,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: FONT_FAMILIES.plusJakarta,
              fontSize: 26,
              fontWeight: 800,
              color: '#111827',
              letterSpacing: '0.02em',
            }}
          >
            Ask:
          </div>
          <div
            style={{
              fontFamily: FONT_FAMILIES.playfair,
              fontStyle: 'italic',
              fontSize: 44,
              fontWeight: 600,
              color: '#374151',
            }}
          >
            {questionPrompt}
          </div>
        </div>
        <div
          style={{
            width: 84,
            height: 84,
            borderRadius: '50%',
            backgroundColor: '#111827',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONT_FAMILIES.plusJakarta,
            fontSize: 38,
            fontWeight: 700,
          }}
        >
          →
        </div>
      </div>

      {/* Template canvas pill label */}
      <div
        style={{
          position: 'absolute',
          bottom: 46,
          left: 86,
          fontFamily: FONT_FAMILIES.jetbrains,
          fontSize: 16,
          letterSpacing: '0.18em',
          color: '#9CA3AF',
        }}
      >
        TEMPLATE · FOUNDER-PAPER-CUTOUT · 9:16 JS/REMOTION
      </div>
    </AbsoluteFill>
  );
};
