import React from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { AuraBackground } from '../components/AuraBackground';
import { CameraRig } from '../components/CameraRig';
import { CurvedCarousel3D } from '../components/CurvedCarousel3D';
import { DataTicker } from '../components/DataTicker';
import { GlassCard } from '../components/GlassCard';
import { KineticTitle } from '../components/KineticTitle';
import { LensEffects } from '../components/LensEffects';
import { LiveCursor } from '../components/LiveCursor';
import { SelectionFrame } from '../components/SelectionFrame';
import { SpecularButton } from '../components/SpecularButton';
import { VoiceWaveform } from '../components/VoiceWaveform';
import { FONT_FAMILIES } from '../design-system/fonts';
import { EASE_OUT_EXPO, SPRING_WHIP, studioSpring } from '../design-system/physics';

interface WordWallProps {
  words: Array<{ text: string; bg: string; fg: string }>;
  framesPerWord?: number;
}

export const WordWallBeat: React.FC<WordWallProps> = ({ words, framesPerWord = 8 }) => {
  const frame = useCurrentFrame();
  const idx = Math.min(words.length - 1, Math.floor(frame / framesPerWord));
  const current = words[idx];
  const localFrame = frame % framesPerWord;
  const popScale = interpolate(localFrame, [0, 3], [1.18, 1.0], {
    easing: EASE_OUT_EXPO,
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: current.bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          fontFamily: FONT_FAMILIES.syne,
          fontSize: 158,
          fontWeight: 800,
          letterSpacing: '-0.05em',
          color: current.fg,
          transform: `scale(${popScale.toFixed(4)})`,
          textTransform: 'uppercase',
        }}
      >
        {current.text}
      </div>
    </AbsoluteFill>
  );
};

export interface EngineShowcaseProps {
  brandName: string;
  metricStart: number;
  metricEnd: number;
  vertical?: boolean;
}

const SceneCleanSaas: React.FC<{ brandName: string; vertical: boolean }> = ({ brandName, vertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reactionPop = studioSpring(frame, fps, 92, SPRING_WHIP);
  const count = frame >= 92 ? 48 : 47;

  return (
    <AbsoluteFill>
      <AuraBackground archetype="clean_saas" />
      <CameraRig zoomFrom={1} zoomTo={vertical ? 1.12 : 1.18} zoomStartFrame={72} zoomDurationFrames={58} driftRange={[1, 1.02]}>
        <AbsoluteFill
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            padding: vertical ? '0 72px' : '0 140px',
          }}
        >
          <div style={{ width: '100%', maxWidth: vertical ? 860 : 980, display: 'flex', flexDirection: 'column', gap: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span
                style={{
                  fontFamily: FONT_FAMILIES.jetbrains,
                  fontSize: 14,
                  fontWeight: 500,
                  letterSpacing: '0.1em',
                  color: '#2563EB',
                  background: '#EFF6FF',
                  border: '1px solid #BFDBFE',
                  padding: '6px 14px',
                  borderRadius: 9999,
                }}
              >
                [01] {brandName} ENGINE · SAAS ARCHETYPE
              </span>
              <span style={{ fontFamily: FONT_FAMILIES.jetbrains, fontSize: 13, color: '#6B7280' }}>
                60 FPS · SPRING PHYSICS
              </span>
            </div>

            <KineticTitle
              text="Clean tactile motion storytelling"
              accentWord="tactile"
              accentColor="#2563EB"
              fontFamily={FONT_FAMILIES.plusJakarta}
              fontSize={vertical ? 72 : 84}
              color="#111827"
              align="left"
              startFrame={4}
              staggerFrames={3}
            />

            <GlassCard variant="light" startFrame={16} padding={vertical ? 28 : 34} borderRadius={24}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <span style={{ fontFamily: FONT_FAMILIES.inter, fontSize: 14, fontWeight: 600, color: '#6B7280' }}>
                    Live Voice Waveform
                  </span>
                  <VoiceWaveform barCount={vertical ? 18 : 26} accentColor="#2563EB" height={46} />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '10px 18px',
                      borderRadius: 9999,
                      background: '#F3F4F6',
                      border: '1px solid rgba(17,24,39,0.08)',
                      transform: `scale(${frame >= 92 ? interpolate(reactionPop, [0, 1], [0.85, 1]) : 1})`,
                    }}
                  >
                    <span style={{ fontSize: 18 }}>⚡</span>
                    <span className="tabular-nums" style={{ fontFamily: FONT_FAMILIES.inter, fontSize: 16, fontWeight: 700, color: '#111827' }}>
                      {count}
                    </span>
                  </div>
                  <div
                    style={{
                      padding: '14px 28px',
                      borderRadius: 9999,
                      background: frame >= 90 ? '#1D4ED8' : '#2563EB',
                      color: '#FFFFFF',
                      fontFamily: FONT_FAMILIES.inter,
                      fontSize: 16,
                      fontWeight: 600,
                      boxShadow: '0 10px 24px -8px rgba(37,99,235,0.55)',
                    }}
                  >
                    Render 4K60
                  </div>
                </div>
              </div>
            </GlassCard>
          </div>
        </AbsoluteFill>
      </CameraRig>

      <LiveCursor
        fromX={vertical ? 260 : 620}
        fromY={vertical ? 1350 : 840}
        toX={vertical ? 720 : 1405}
        toY={vertical ? 1165 : 694}
        moveStartFrame={44}
        moveDurationFrames={42}
        clickFrame={90}
        accentColor="#2563EB"
      />
      <LensEffects grainOpacity={0.024} vignetteStrength={0.25} isLight />
    </AbsoluteFill>
  );
};

const SceneEditorialAura: React.FC<{ brandName: string; vertical: boolean }> = ({ brandName, vertical }) => {
  return (
    <AbsoluteFill>
      <AuraBackground archetype="editorial_aura" />
      <CameraRig zoomFrom={1.06} zoomTo={1.0} zoomStartFrame={0} zoomDurationFrames={48} driftRange={[1, 1.03]}>
        <AbsoluteFill
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            padding: vertical ? '0 72px' : '0 120px',
            gap: 32,
          }}
        >
          <div
            style={{
              fontFamily: FONT_FAMILIES.jetbrains,
              fontSize: 13,
              letterSpacing: '0.18em',
              color: 'rgba(255,255,255,0.68)',
              textTransform: 'uppercase',
            }}
          >
            [02] &nbsp;/&nbsp; EDITORIAL AURA &nbsp;/&nbsp; EST. 2026
          </div>

          <KineticTitle
            text="Crafted cinema, not generic AI."
            accentWord="cinema"
            accentFontFamily={FONT_FAMILIES.playfair}
            accentColor="#FFFFFF"
            fontFamily={FONT_FAMILIES.syne}
            fontSize={vertical ? 88 : 118}
            color="#FAFAFA"
            tracking="-0.04em"
            startFrame={4}
            staggerFrames={3}
            chromaticAberration
          />

          <GlassCard variant="dark" startFrame={22} padding="20px 30px" borderRadius={20}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 9999,
                  background: '#EC4899',
                  boxShadow: '0 0 18px #EC4899',
                }}
              />
              <span style={{ fontFamily: FONT_FAMILIES.inter, fontSize: 19, color: '#E4E4E7', fontWeight: 500 }}>
                {brandName} · 3-Layer Depth Stack · 35mm Grain · Optical LUT
              </span>
            </div>
          </GlassCard>
        </AbsoluteFill>
      </CameraRig>
      <LensEffects grainOpacity={0.036} vignetteStrength={0.48} />
    </AbsoluteFill>
  );
};

const SceneDark3DData: React.FC<{ metricStart: number; metricEnd: number; vertical: boolean }> = ({
  metricStart,
  metricEnd,
  vertical,
}) => {
  const items = [
    { id: 'c1', tag: 'LAYER 01', title: 'Watch Retention', metric: '92.4%', accent: '#7C3AED' },
    { id: 'c2', tag: 'LAYER 02', title: 'Render Cadence', metric: '60 FPS', accent: '#38BDF8' },
    { id: 'c3', tag: 'LAYER 03', title: 'Audio Loudness', metric: '-14 LUFS', accent: '#10B981' },
    { id: 'c4', tag: 'LAYER 04', title: 'Visual Reset', metric: '3.0 SEC', accent: '#F472B6' },
    { id: 'c5', tag: 'LAYER 05', title: 'Matte Engine', metric: 'RVM ONNX', accent: '#F59E0B' },
  ];

  return (
    <AbsoluteFill>
      <AuraBackground archetype="dark_3d_data" />
      <CameraRig zoomFrom={1} zoomTo={1.06} zoomStartFrame={0} zoomDurationFrames={180} driftRange={[1, 1.02]}>
        <AbsoluteFill
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            padding: vertical ? '0 64px' : '0 100px',
            gap: 28,
          }}
        >
          <span
            style={{
              fontFamily: FONT_FAMILIES.jetbrains,
              fontSize: 13,
              letterSpacing: '0.16em',
              color: '#A78BFA',
              textTransform: 'uppercase',
            }}
          >
            [03] · 3D DARK-SPACE DATA &amp; GLASSMORPHISM
          </span>

          <DataTicker
            from={metricStart}
            to={metricEnd}
            startFrame={10}
            durationFrames={115}
            prefix="$"
            fontFamily={FONT_FAMILIES.plusJakarta}
            fontSize={vertical ? 72 : 92}
            badgeText="+760%"
            badgeColor="#10B981"
          />

          <CurvedCarousel3D
            items={items}
            fontFamily={FONT_FAMILIES.plusJakarta}
            monoFont={FONT_FAMILIES.jetbrains}
            radiusPx={vertical ? 320 : 460}
          />
        </AbsoluteFill>
      </CameraRig>
      <LensEffects grainOpacity={0.03} vignetteStrength={0.44} />
    </AbsoluteFill>
  );
};

const SceneKineticAgency: React.FC<{ brandName: string; vertical: boolean }> = ({ brandName, vertical }) => {
  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={36}>
        <WordWallBeat
          framesPerWord={9}
          words={[
            { text: 'BUILD', bg: '#22C55E', fg: '#050507' },
            { text: 'MOVE', bg: '#F97316', fg: '#050507' },
            { text: 'SHIP', bg: '#38BDF8', fg: '#050507' },
            { text: 'FAST', bg: '#FAFAFA', fg: '#050507' },
          ]}
        />
      </Sequence>

      <Sequence from={36} durationInFrames={144}>
        <AuraBackground archetype="kinetic_agency" />
        <CameraRig zoomFrom={1.08} zoomTo={1.0} zoomStartFrame={0} zoomDurationFrames={28} driftRange={[1, 1.03]}>
          <AbsoluteFill
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              gap: 44,
              padding: vertical ? '0 72px' : '0 120px',
            }}
          >
            <SelectionFrame label="COMPOSITION · 60FPS" accentColor="#38BDF8" startFrame={4} monoFont={FONT_FAMILIES.jetbrains}>
              <div
                style={{
                  fontFamily: FONT_FAMILIES.syne,
                  fontSize: vertical ? 72 : 106,
                  fontWeight: 800,
                  letterSpacing: '-0.04em',
                  color: '#FFFFFF',
                  lineHeight: 0.96,
                  textAlign: 'center',
                }}
              >
                {brandName}
              </div>
            </SelectionFrame>

            <SpecularButton label="Ready for Production" fontFamily={FONT_FAMILIES.plusJakarta} clickFrame={74} />
          </AbsoluteFill>
        </CameraRig>
        <LensEffects grainOpacity={0.032} vignetteStrength={0.4} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const EngineShowcase: React.FC<EngineShowcaseProps> = ({
  brandName,
  metricStart,
  metricEnd,
  vertical = false,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#050507' }}>
      <Sequence from={0} durationInFrames={180} name="Archetype A — Clean SaaS">
        <SceneCleanSaas brandName={brandName} vertical={vertical} />
      </Sequence>
      <Sequence from={180} durationInFrames={180} name="Archetype B — Editorial Aura">
        <SceneEditorialAura brandName={brandName} vertical={vertical} />
      </Sequence>
      <Sequence from={360} durationInFrames={180} name="Archetype C — 3D Dark Data">
        <SceneDark3DData metricStart={metricStart} metricEnd={metricEnd} vertical={vertical} />
      </Sequence>
      <Sequence from={540} durationInFrames={180} name="Archetype D — Kinetic Agency">
        <SceneKineticAgency brandName={brandName} vertical={vertical} />
      </Sequence>
    </AbsoluteFill>
  );
};
