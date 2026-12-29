import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import type { ArchetypeId } from '../schemas/projectSchema';
import { ARCHETYPES } from '../design-system/tokens';

interface AuraBackgroundProps {
  archetype: ArchetypeId;
  overrideColor?: string;
}

/**
 * Archetype-aware animated canvas:
 * - clean_saas: High-key #FAFAFA studio with soft floating radial tints + faint dot grid
 * - editorial_aura: Obsidian #050507 + breathing cobalt/magenta/sunset radial mesh orbs
 * - dark_3d_data: Deep midnight indigo #0B0719→#160E30 + dot-grid + violet/cyan ambient glow
 * - kinetic_agency: Charcoal #09090B or saturated beat-cut color override
 */
export const AuraBackground: React.FC<AuraBackgroundProps> = ({ archetype, overrideColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = ARCHETYPES[archetype];
  const t = frame / fps;

  if (overrideColor) {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: overrideColor,
        }}
      />
    );
  }

  if (archetype === 'clean_saas') {
    const x1 = 22 + Math.sin(t * 0.45) * 6;
    const y1 = 28 + Math.cos(t * 0.35) * 5;
    const x2 = 80 + Math.cos(t * 0.4) * 5;
    const y2 = 72 + Math.sin(t * 0.5) * 6;
    return (
      <AbsoluteFill style={{ backgroundColor: tokens.colors.background }}>
        <AbsoluteFill
          style={{
            background: `
              radial-gradient(650px circle at ${x1}% ${y1}%, rgba(37, 99, 235, 0.10), transparent 68%),
              radial-gradient(620px circle at ${x2}% ${y2}%, rgba(255, 90, 31, 0.08), transparent 68%),
              radial-gradient(500px circle at 52% 85%, rgba(16, 185, 129, 0.07), transparent 70%)
            `,
          }}
        />
        <AbsoluteFill className="dot-grid-light" style={{ opacity: 0.7 }} />
      </AbsoluteFill>
    );
  }

  if (archetype === 'editorial_aura') {
    const o1x = 26 + Math.sin(t * 0.55) * 11;
    const o1y = 32 + Math.cos(t * 0.42) * 10;
    const o2x = 74 + Math.cos(t * 0.48) * 10;
    const o2y = 64 + Math.sin(t * 0.6) * 10;
    const o3x = 50 + Math.sin(t * 0.38) * 14;
    const o3y = 22 + Math.cos(t * 0.52) * 8;
    const breathe = 0.88 + Math.sin(t * 1.1) * 0.12;
    return (
      <AbsoluteFill style={{ backgroundColor: tokens.colors.background }}>
        <AbsoluteFill
          style={{
            opacity: breathe,
            filter: 'blur(90px)',
            background: `
              radial-gradient(560px circle at ${o1x}% ${o1y}%, rgba(37, 99, 235, 0.78), transparent 64%),
              radial-gradient(540px circle at ${o2x}% ${o2y}%, rgba(236, 72, 153, 0.72), transparent 64%),
              radial-gradient(460px circle at ${o3x}% ${o3y}%, rgba(249, 115, 22, 0.55), transparent 65%),
              radial-gradient(520px circle at 48% 82%, rgba(167, 139, 250, 0.48), transparent 65%)
            `,
          }}
        />
      </AbsoluteFill>
    );
  }

  if (archetype === 'dark_3d_data') {
    const gx = 50 + Math.sin(t * 0.35) * 8;
    const gy = 48 + Math.cos(t * 0.4) * 6;
    return (
      <AbsoluteFill
        style={{
          background: 'linear-gradient(155deg, #0B0719 0%, #160E30 58%, #0E0922 100%)',
        }}
      >
        <AbsoluteFill
          style={{
            background: `
              radial-gradient(720px circle at ${gx}% ${gy}%, rgba(124, 58, 237, 0.34), transparent 62%),
              radial-gradient(520px circle at 82% 20%, rgba(56, 189, 248, 0.22), transparent 65%),
              radial-gradient(520px circle at 18% 85%, rgba(16, 185, 129, 0.16), transparent 66%)
            `,
          }}
        />
        <AbsoluteFill className="dot-grid-dark" />
      </AbsoluteFill>
    );
  }

  if (archetype === 'cinematic_film') {
    const wx = 78 + Math.sin(t * 0.25) * 4;
    const wy = 28 + Math.cos(t * 0.22) * 3;
    return (
      <AbsoluteFill
        style={{
          background: `
            radial-gradient(760px circle at ${wx}% ${wy}%, rgba(214, 167, 108, 0.22), transparent 62%),
            radial-gradient(840px circle at 20% 74%, rgba(62, 98, 122, 0.28), transparent 66%),
            linear-gradient(155deg, #13161C 0%, #0D0D10 62%, #0F0E10 100%)
          `,
        }}
      />
    );
  }

  // kinetic_agency
  return (
    <AbsoluteFill style={{ backgroundColor: '#09090B' }}>
      <AbsoluteFill
        style={{
          background: `
            radial-gradient(640px circle at ${30 + Math.sin(t * 0.9) * 14}% 35%, rgba(34, 197, 94, 0.18), transparent 62%),
            radial-gradient(640px circle at ${72 + Math.cos(t * 0.85) * 14}% 68%, rgba(249, 115, 22, 0.18), transparent 62%)
          `,
        }}
      />
      <AbsoluteFill className="dot-grid-dark" style={{ opacity: 0.55 }} />
    </AbsoluteFill>
  );
};
