import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

interface VoiceWaveformProps {
  barCount?: number;
  accentColor?: string;
  height?: number;
  barWidth?: number;
  gap?: number;
}

/**
 * Pill-shaped animated voice waveform bars (Archetype A: Clean Tactile SaaS).
 */
export const VoiceWaveform: React.FC<VoiceWaveformProps> = ({
  barCount = 24,
  accentColor = '#2563EB',
  height = 48,
  barWidth = 6,
  gap = 5,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap,
        height,
      }}
    >
      {Array.from({ length: barCount }).map((_, i) => {
        const wave1 = Math.sin(t * 7.2 + i * 0.62);
        const wave2 = Math.cos(t * 4.1 - i * 0.95);
        const envelope = Math.sin((i / (barCount - 1)) * Math.PI);
        const norm = 0.2 + 0.8 * Math.abs(wave1 * 0.62 + wave2 * 0.38) * (0.35 + 0.65 * envelope);
        const h = Math.max(8, Math.round(height * norm));
        return (
          <div
            key={i}
            style={{
              width: barWidth,
              height: h,
              borderRadius: 9999,
              background: accentColor,
              opacity: 0.45 + norm * 0.55,
            }}
          />
        );
      })}
    </div>
  );
};
