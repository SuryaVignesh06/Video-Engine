import React from 'react';
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AuraBackground } from '../components/AuraBackground';
import { CameraRig } from '../components/CameraRig';
import { GlassCard } from '../components/GlassCard';
import { KineticTitle } from '../components/KineticTitle';
import { LayerStack } from '../components/LayerStack';
import { LensEffects } from '../components/LensEffects';
import { SpecularButton } from '../components/SpecularButton';
import { VoiceWaveform } from '../components/VoiceWaveform';
import { FONT_FAMILIES } from '../design-system/fonts';
import { EASE_OUT_EXPO } from '../design-system/physics';
import { ARCHETYPES } from '../design-system/tokens';
import type { BeatSheet, StoryboardBeat } from '../schemas/projectSchema';

function resolveMediaSrc(p?: string | null): string | null {
  if (!p) return null;
  if (p.startsWith('http://') || p.startsWith('https://') || p.startsWith('data:')) return p;
  return staticFile(p.replace(/^\/+/, ''));
}

const BeatView: React.FC<{ beat: StoryboardBeat; sheet: BeatSheet; isVertical: boolean }> = ({
  beat,
  sheet,
  isVertical,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = ARCHETYPES[sheet.archetype];
  const durFrames = Math.max(1, Math.round((beat.endSec - beat.startSec) * fps));

  const aRollSrc = resolveMediaSrc(sheet.aRollPath);
  const matteSrc = resolveMediaSrc(sheet.mattePath);

  const whipOffset =
    beat.transition === 'whip_pan'
      ? interpolate(frame, [0, 12], [isVertical ? 140 : 220, 0], {
          easing: EASE_OUT_EXPO,
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  return (
    <AbsoluteFill style={{ transform: `translateX(${whipOffset.toFixed(1)}px)` }}>
      <CameraRig
        zoomFrom={beat.transition === 'macro_zoom' ? 1.0 : beat.zoomScale * 0.98}
        zoomTo={beat.zoomScale}
        zoomStartFrame={0}
        zoomDurationFrames={Math.min(28, durFrames)}
        driftRange={[1.0, 1.03]}
      >
        <LayerStack
          background={<AuraBackground archetype={sheet.archetype} />}
          midground={
            beat.behindSubjectTitle ? (
              <AbsoluteFill
                style={{
                  alignItems: 'center',
                  justifyContent: isVertical ? 'flex-start' : 'center',
                  paddingTop: isVertical ? '18%' : 0,
                  paddingBottom: isVertical ? 0 : '14%',
                  paddingLeft: '8%',
                  paddingRight: '8%',
                }}
              >
                <div style={{ textAlign: 'center', maxWidth: '88%' }}>
                  {beat.behindSubjectSubtitle ? (
                    <div
                      style={{
                        fontFamily: FONT_FAMILIES.jetbrains,
                        fontSize: 16,
                        letterSpacing: '0.18em',
                        color: tokens.colors.accentPrimary,
                        marginBottom: 14,
                      }}
                    >
                      {beat.behindSubjectSubtitle}
                    </div>
                  ) : null}
                  <KineticTitle
                    text={beat.behindSubjectTitle}
                    fontFamily={
                      tokens.typography.displayFont === 'Syne'
                        ? FONT_FAMILIES.syne
                        : FONT_FAMILIES.plusJakarta
                    }
                    fontSize={isVertical ? 96 : 152}
                    color={tokens.colors.textPrimary}
                    tracking={tokens.typography.trackingDisplay}
                    chromaticAberration={sheet.archetype === 'editorial_aura'}
                  />
                </div>
              </AbsoluteFill>
            ) : null
          }
          subjectVideoSrc={beat.aRollState === 'hidden' ? null : aRollSrc}
          subjectMatteSrc={matteSrc}
          subjectScale={beat.aRollState === 'punch_in' ? 1.15 : 1.0}
          subjectRimGlowColor={`${tokens.colors.accentPrimary}44`}
          foreground={
            <AbsoluteFill
              style={{
                justifyContent: 'space-between',
                padding: isVertical ? '120px 64px 160px' : '72px 110px 88px',
              }}
            >
              {/* Top-right floating UI badge when applicable */}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                {beat.foregroundUi === 'glass_stat' && beat.metricValue ? (
                  <GlassCard variant={tokens.isDark ? 'dark' : 'light'} startFrame={4} padding="18px 26px">
                    <div
                      style={{
                        fontFamily: FONT_FAMILIES.jetbrains,
                        fontSize: 12,
                        color: tokens.colors.textMuted,
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                      }}
                    >
                      {beat.metricLabel ?? 'METRIC'}
                    </div>
                    <div
                      className="tabular-nums"
                      style={{
                        fontFamily: FONT_FAMILIES.plusJakarta,
                        fontSize: 38,
                        fontWeight: 800,
                        color: tokens.colors.textPrimary,
                      }}
                    >
                      {beat.metricValue}
                    </div>
                  </GlassCard>
                ) : null}

                {beat.foregroundUi === 'waveform' ? (
                  <GlassCard variant={tokens.isDark ? 'dark' : 'light'} startFrame={4} padding="16px 24px">
                    <VoiceWaveform barCount={16} accentColor={tokens.colors.accentPrimary} height={36} />
                  </GlassCard>
                ) : null}

                {beat.foregroundUi === 'cursor_cta' ? (
                  <SpecularButton label="Key Takeaway" fontFamily={FONT_FAMILIES.plusJakarta} clickFrame={24} />
                ) : null}
              </div>

              {/* Lower-third caption pill inside central 80% safe zone */}
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <GlassCard
                  variant={tokens.isDark ? 'dark' : 'light'}
                  startFrame={2}
                  floatAmplitude={2.5}
                  padding="16px 28px"
                  borderRadius={9999}
                  style={{ maxWidth: isVertical ? '92%' : '76%' }}
                >
                  <span
                    style={{
                      fontFamily: FONT_FAMILIES.inter,
                      fontSize: isVertical ? 30 : 28,
                      fontWeight: 600,
                      color: tokens.colors.textPrimary,
                      lineHeight: 1.3,
                      textAlign: 'center',
                      display: 'block',
                    }}
                  >
                    {beat.captionText}
                  </span>
                </GlassCard>
              </div>
            </AbsoluteFill>
          }
          lensEffects={
            <LensEffects
              grainOpacity={tokens.surface.grainOpacity}
              vignetteStrength={tokens.isDark ? 0.42 : 0.22}
              isLight={!tokens.isDark}
            />
          }
        />
      </CameraRig>
    </AbsoluteFill>
  );
};

export const TalkingHeadTemplate: React.FC<{ beatSheet: BeatSheet; isVertical?: boolean }> = ({
  beatSheet,
  isVertical = false,
}) => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: ARCHETYPES[beatSheet.archetype].colors.background }}>
      {beatSheet.beats.map((beat) => {
        const from = Math.max(0, Math.round(beat.startSec * fps));
        const durationInFrames = Math.max(1, Math.round((beat.endSec - beat.startSec) * fps));
        return (
          <Sequence key={beat.id} from={from} durationInFrames={durationInFrames} name={beat.id}>
            <BeatView beat={beat} sheet={beatSheet} isVertical={isVertical} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
