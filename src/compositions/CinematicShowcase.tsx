import React from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CinemaLetterbox } from '../components/CinemaLetterbox';
import { CinematicMaskReveal } from '../components/CinematicMaskReveal';
import { GoboOverlay } from '../components/GoboOverlay';
import { HudCallout } from '../components/HudCallout';
import { LensEffects } from '../components/LensEffects';
import { FONT_FAMILIES } from '../design-system/fonts';
import { ambientDriftScale, handheldMicroSway } from '../design-system/physics';

/**
 * Reference showcase for `cinematic_lighting_editing_motion_graphics_rules.md`:
 * - Warm tungsten 3000K practical vs cool slate-teal 5200K ambient separation
 * - Negative fill vignette + lifted filmic black toe (#0D0D10, never #000000)
 * - Drifting Venetian blinds gobo texture + atmospheric dust motes
 * - Behind-subject low-opacity wide-tracked Montserrat title (`REMBRANDT`)
 * - Weighted zero-bounce mask reveals (blur 8px -> 0px) + warm halation bloom
 * - Smoked-glass 1px hairline crosshair HUD callouts
 * - 2.39:1 widescreen cinema scope bars + unified lens grain
 */
const CinematicSceneFrame: React.FC<{
  chapterLabel: string;
  behindWord: string;
  quote: string;
  hudLabel: string;
  hudValue: string;
  hudMeta: string;
  gobo: 'blinds' | 'foliage' | 'slash';
}> = ({ chapterLabel, behindWord, quote, hudLabel, hudValue, hudMeta, gobo }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const sway = handheldMicroSway(frame, fps, 0.5);
  const drift = ambientDriftScale(frame, durationInFrames, 1.0, 1.03);
  const fadeOut = interpolate(frame, [durationInFrames - 24, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0D0D10', overflow: 'hidden', opacity: fadeOut }}>
      <AbsoluteFill
        style={{
          transform: `translate3d(${sway.x.toFixed(2)}px, ${sway.y.toFixed(2)}px, 0) scale(${drift.toFixed(4)})`,
        }}
      >
        {/* Layer 0: Motivated Warm Tungsten 3000K / Cool Slate-Teal 5200K Studio */}
        <AbsoluteFill
          style={{
            background: `
              radial-gradient(760px circle at 78% 28%, rgba(214, 167, 108, 0.24), transparent 62%),
              radial-gradient(840px circle at 20% 74%, rgba(62, 98, 122, 0.30), transparent 66%),
              linear-gradient(155deg, #13161C 0%, #0D0D10 62%, #0F0E10 100%)
            `,
          }}
        />

        {/* Gobo shadow texture + volumetric beam + dust motes */}
        <GoboOverlay style={gobo} opacity={0.14} beamColor="rgba(214, 167, 108, 0.22)" dustMotes />

        {/* Layer 1: Giant low-opacity behind-subject title */}
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <CinematicMaskReveal direction="up" startFrame={8} durationFrames={68} blurStartPx={10} halationGlow={false}>
            <div
              style={{
                fontFamily: FONT_FAMILIES.montserrat,
                fontSize: 186,
                fontWeight: 700,
                letterSpacing: '0.18em',
                color: 'rgba(244, 239, 230, 0.16)',
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
              }}
            >
              {behindWord}
            </div>
          </CinematicMaskReveal>
        </AbsoluteFill>

        {/* Layer 3: Editorial Pull Quote + Smoked-Glass Crosshair HUD (inside 2.39:1 safe zone) */}
        <AbsoluteFill
          style={{
            justifyContent: 'space-between',
            padding: '156px 110px 156px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <CinematicMaskReveal direction="left" startFrame={6} durationFrames={46} blurStartPx={5}>
              <div
                style={{
                  fontFamily: FONT_FAMILIES.jetbrains,
                  fontSize: 13,
                  letterSpacing: '0.26em',
                  color: '#D6A76C',
                  textTransform: 'uppercase',
                }}
              >
                {chapterLabel}
              </div>
            </CinematicMaskReveal>

            <HudCallout
              label={hudLabel}
              value={hudValue}
              meta={hudMeta}
              startFrame={26}
              monoFont={FONT_FAMILIES.jetbrains}
              bodyFont={FONT_FAMILIES.inter}
            />
          </div>

          <div style={{ maxWidth: 860 }}>
            <CinematicMaskReveal direction="up" startFrame={18} durationFrames={60} blurStartPx={8} halationGlow>
              <div
                style={{
                  fontFamily: FONT_FAMILIES.playfair,
                  fontSize: 58,
                  fontWeight: 500,
                  fontStyle: 'italic',
                  color: '#F4EFE6',
                  lineHeight: 1.18,
                  letterSpacing: '-0.01em',
                }}
              >
                {quote}
              </div>
            </CinematicMaskReveal>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>

      {/* Unified negative fill vignette + subtle 35mm grain */}
      <LensEffects grainOpacity={0.03} vignetteStrength={0.46} />
      <CinemaLetterbox active barHeightPct={12.1} animateInFrames={42} />
    </AbsoluteFill>
  );
};

export const CinematicShowcase: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#0D0D10' }}>
      <Sequence from={0} durationInFrames={360} name="Act 01 — Shadow Architecture">
        <CinematicSceneFrame
          chapterLabel="CHAPTER 01 · SHADOW ARCHITECTURE"
          behindWord="REMBRANDT"
          quote="“Cinematic imagery is defined by where light is absent.”"
          hudLabel="LIGHTING RATIO"
          hudValue="4:1 Key to Fill"
          hudMeta="3000K PRACTICAL · 5200K AMBIENT · 62 IRE"
          gobo="blinds"
        />
      </Sequence>
      <Sequence from={360} durationInFrames={360} name="Act 02 — Atmospheric Depth">
        <CinematicSceneFrame
          chapterLabel="CHAPTER 02 · MOTIVATED ATMOSPHERE"
          behindWord="HALATION"
          quote="“Every graphic passes through the same lens as the camera.”"
          hudLabel="NEGATIVE FILL & GRADE"
          hudValue="0.03 Film Toe"
          hudMeta="-1.2 EV BG DROP · 35MM GRAIN · 2.39:1 SCOPE"
          gobo="slash"
        />
      </Sequence>
    </AbsoluteFill>
  );
};
