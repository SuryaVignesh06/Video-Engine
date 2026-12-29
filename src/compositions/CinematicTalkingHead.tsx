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
import { CinematicMaskReveal } from '../components/CinematicMaskReveal';
import { FONT_FAMILIES } from '../design-system/fonts';
import { cinematicGlide, handheldMicroSway } from '../design-system/physics';

export const CinemaBeatSchema = z.object({
  id: z.string(),
  startSec: z.number(),
  endSec: z.number(),
  durationSec: z.number(),
  zoomScale: z.number(),
  captionTenglish: z.string(),
  captionEnglish: z.string(),
});

export const CinematicTalkingHeadPropsSchema = z.object({
  videoFile: z.string(),
  totalDurationSec: z.number(),
  beats: z.array(CinemaBeatSchema),
  chapterTag: z.string().default('COLLEGE CHRONICLES · VOL. 01'),
  chapterTitle: z.string().default('EXAM SEASON'),
});

export type CinematicTalkingHeadProps = z.infer<typeof CinematicTalkingHeadPropsSchema>;

/**
 * Theatrical 16:9 Cinema Edit with:
 * - Relit & color-graded A-roll (HDR10->BT.709, RVM bokeh BG drop, Rembrandt sculpt, LUT)
 * - Dynamic motivated emphasis punch-ins anchored at speaker's eyes (zero forehead crop)
 * - Subtle organic handheld micro-sway
 * - Minimalist opening chapter slate (fades gently after 3.2s)
 * - Bottom cinema gradient scrim + bilingual theatrical auto-captions:
 *     * Primary: warm off-white #F4EFE6 Romanized Tenglish w/ active tungsten amber #E8B87D word highlight
 *     * Sub-line: delicate italic Playfair Display English meaning
 */
export const CinematicTalkingHead: React.FC<CinematicTalkingHeadProps> = ({
  videoFile,
  totalDurationSec,
  beats,
  chapterTag,
  chapterTitle,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const nowSec = frame / fps;

  // Find active beat for motivated punch-in & cinema subtitle
  const activeBeat =
    beats.find((b) => nowSec >= b.startSec && nowSec < b.endSec) ??
    beats[beats.length - 1];

  const beatStartFrame = Math.round(activeBeat.startSec * fps);
  const beatLocalFrame = Math.max(0, frame - beatStartFrame);
  const beatDurFrames = Math.max(1, Math.round(activeBeat.durationSec * fps));

  // Weighted smooth subtle zoom settle toward beat's target punch-in (zero bounce)
  const zSettle = cinematicGlide(beatLocalFrame, 0, Math.min(20, beatDurFrames));
  const slowDrift = interpolate(beatLocalFrame, [0, beatDurFrames], [0, 0.015], {
    extrapolateRight: 'clamp',
  });
  const targetZoom = activeBeat.zoomScale;
  const startZoom = Math.max(1.0, targetZoom - 0.025);
  const scale = startZoom + (targetZoom - startZoom) * zSettle + slowDrift;
  const sway = handheldMicroSway(frame, fps, 0.45);

  // Word-by-word active illumination across primary cinema subtitle line
  const words = activeBeat.captionTenglish.split(' ');
  const activeWordIdx = Math.min(
    words.length - 1,
    Math.floor((beatLocalFrame / Math.max(1, beatDurFrames * 0.92)) * words.length),
  );

  // Subtitle gentle cross-fade inside each beat
  const subIn = cinematicGlide(beatLocalFrame, 0, 10);
  const subOut = interpolate(
    beatLocalFrame,
    [Math.max(1, beatDurFrames - 7), beatDurFrames],
    [1, 0.15],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const subOpacity = Math.min(subIn, subOut);

  // Opening title slate (fades gently between 0.0 -> 3.0s)
  const titleVisible = nowSec < 3.4;
  const titleOut = interpolate(nowSec, [2.4, 3.25], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Clean fade-to-black tail on final 0.8s
  const endFade = interpolate(
    frame,
    [Math.max(0, durationInFrames - Math.round(fps * 0.75)), durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const totalCheck = Math.max(1, totalDurationSec);
  const progressPct = Math.min(100, (nowSec / totalCheck) * 100);

  return (
    <AbsoluteFill style={{ backgroundColor: '#050506', overflow: 'hidden', opacity: endFade }}>
      {/* Relit graded A-roll video */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${sway.x.toFixed(2)}px, ${sway.y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
          transformOrigin: '50% 24%',
        }}
      >
        <OffthreadVideo
          src={staticFile(videoFile)}
          muted
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </AbsoluteFill>

      {/* Subtle negative-fill edge vignette + bottom cinema subtitle scrim */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background: `
            radial-gradient(ellipse 84% 78% at 50% 42%, transparent 50%, rgba(5, 5, 7, 0.44) 100%),
            linear-gradient(180deg, rgba(5,5,7,0.22) 0%, transparent 18%, transparent 66%, rgba(5,5,7,0.82) 100%)
          `,
        }}
      />

      {/* Minimalist opening chapter slate */}
      {titleVisible ? (
        <div
          style={{
            position: 'absolute',
            top: 64,
            left: 78,
            opacity: titleOut,
            pointerEvents: 'none',
          }}
        >
          <CinematicMaskReveal direction="left" startFrame={4} durationFrames={26} blurStartPx={5}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span
                style={{
                  width: 34,
                  height: 1,
                  background: '#D6A76C',
                  display: 'inline-block',
                }}
              />
              <span
                style={{
                  fontFamily: FONT_FAMILIES.jetbrains,
                  fontSize: 13,
                  letterSpacing: '0.24em',
                  color: '#D6A76C',
                  textTransform: 'uppercase',
                }}
              >
                {chapterTag}
              </span>
            </div>
            <div
              style={{
                fontFamily: FONT_FAMILIES.montserrat,
                fontSize: 38,
                fontWeight: 700,
                letterSpacing: '0.2em',
                color: '#F4EFE6',
                marginTop: 8,
                textShadow: '0 4px 24px rgba(0,0,0,0.65)',
              }}
            >
              {chapterTitle}
            </div>
          </CinematicMaskReveal>
        </div>
      ) : null}

      {/* Theatrical bottom auto-captions (pure frameless cinema look) */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          right: 110,
          bottom: 58,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
          opacity: subOpacity,
          transform: `translateY(${interpolate(subIn, [0, 1], [12, 0]).toFixed(1)}px)`,
          pointerEvents: 'none',
        }}
      >
        {/* Primary spoken line (Romanized Tenglish, word-by-word warm tungsten highlight) */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            columnGap: 12,
            rowGap: 2,
            fontFamily: FONT_FAMILIES.poppins,
            fontSize: 42,
            fontWeight: 600,
            letterSpacing: '-0.01em',
            lineHeight: 1.24,
            textAlign: 'center',
            maxWidth: 1460,
            textShadow: '0 3px 16px rgba(0,0,0,0.95), 0 1px 4px rgba(0,0,0,0.95)',
          }}
        >
          {words.map((word, idx) => {
            const isActive = idx === activeWordIdx;
            const isPast = idx < activeWordIdx;
            return (
              <span
                key={`${activeBeat.id}-${idx}`}
                style={{
                  color: isActive ? '#E8B87D' : isPast ? '#F4EFE6' : 'rgba(244,239,230,0.82)',
                  textShadow: isActive
                    ? '0 0 22px rgba(232,184,125,0.45), 0 3px 14px rgba(0,0,0,0.95)'
                    : '0 3px 16px rgba(0,0,0,0.95), 0 1px 4px rgba(0,0,0,0.95)',
                }}
              >
                {word}
              </span>
            );
          })}
        </div>

        {/* Subtle italic English cinema subtitle underneath */}
        <div
          style={{
            fontFamily: FONT_FAMILIES.playfair,
            fontSize: 25,
            fontWeight: 500,
            fontStyle: 'italic',
            color: 'rgba(220, 212, 198, 0.88)',
            letterSpacing: '0.01em',
            textAlign: 'center',
            textShadow: '0 2px 12px rgba(0,0,0,0.95)',
          }}
        >
          {activeBeat.captionEnglish}
        </div>
      </div>

      {/* Ultra-minimal 2px film progress hairline at very bottom edge */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          height: 3,
          width: `${progressPct.toFixed(2)}%`,
          background: 'linear-gradient(90deg, rgba(214,167,108,0.45), rgba(232,184,125,0.95))',
        }}
      />
    </AbsoluteFill>
  );
};
