import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { DrawnPerson, isMissingSample } from './standin';

/**
 * Footage slot shared by every speaker template.
 * `bg` = the full clip, `fg` = the same clip with alpha (VP9 webm made with
 * `engine.cli matte`). Without `fg`, "behind" graphics simply sit on top.
 */
export const SpeakerSchema = z.object({
  bg: z.string().default('template-kit/speaker_bg.mp4'),
  fg: z.string().default('template-kit/speaker_fg.webm'),
  /** Seconds into the clip where the template starts reading. */
  startSec: z.number().default(6.3),
  /** Horizontal face centre as 0..1 of the frame, so text avoids the face. */
  faceX: z.number().default(0.49),
});
export type SpeakerProps = z.infer<typeof SpeakerSchema>;
export const DEFAULT_SPEAKER: SpeakerProps = {
  bg: 'template-kit/speaker_bg.mp4',
  fg: 'template-kit/speaker_fg.webm',
  startSec: 6.3,
  faceX: 0.49,
};

export interface Grade {
  bg: string;
  fg: string;
  tint?: string;
}
/** CSS relight presets. Background is pushed 1-2 stops under the subject. */
export const GRADES: Record<'warmNight' | 'violetNight' | 'greyRoom' | 'natural' | 'mono', Grade> = {
  warmNight: { bg: 'brightness(0.34) saturate(0.9) sepia(0.45) blur(3px)', fg: 'brightness(0.74) contrast(1.12) saturate(0.85) sepia(0.12)', tint: 'radial-gradient(ellipse 60% 60% at 12% 70%, rgba(255,196,110,0.22), transparent 70%)' },
  violetNight: { bg: 'brightness(0.36) saturate(1.5) hue-rotate(-14deg) blur(3px)', fg: 'brightness(0.86) contrast(1.1) saturate(0.95)', tint: 'linear-gradient(120deg, rgba(38,44,220,0.34), rgba(80,30,160,0.12) 60%)' },
  greyRoom: { bg: 'brightness(0.62) saturate(0.25) blur(2px)', fg: 'brightness(0.9) saturate(0.8) contrast(1.06)' },
  natural: { bg: 'brightness(0.86) saturate(0.85)', fg: 'brightness(0.97) contrast(1.04)' },
  mono: { bg: 'grayscale(1) brightness(0.5) contrast(1.1)', fg: 'grayscale(1) contrast(1.1)' },
};

const isImage = (s: string) => /\.(png|jpe?g|webp)$/i.test(s);
const url = (s: string) => (/^https?:/.test(s) ? s : staticFile(s));

const Clip: React.FC<{ src: string; startSec: number; transparent?: boolean; style: React.CSSProperties; faceX: number }> = ({ src, startSec, transparent, style, faceX }) => {
  const { fps } = useVideoConfig();
  const css: React.CSSProperties = { position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', ...style };
  if (isMissingSample(src)) return <div style={css}><DrawnPerson x={faceX} part={transparent ? 'fg' : 'both'} /></div>;
  if (isImage(src)) return <Img src={url(src)} style={css} />;
  return <OffthreadVideo src={url(src)} muted transparent={transparent} startFrom={Math.round(startSec * fps)} style={css} />;
};

/**
 * Three-layer sandwich: footage -> `behind` -> subject cut-out -> children.
 * `zoom` scales footage and subject together around the face.
 */
export const Speaker: React.FC<{
  speaker: SpeakerProps;
  grade?: Grade;
  zoom?: number;
  shiftX?: number;
  behind?: React.ReactNode;
  offsetSec?: number;
  children?: React.ReactNode;
}> = ({ speaker, grade = GRADES.natural, zoom = 1, shiftX = 0, behind, offsetSec = 0, children }) => {
  const start = speaker.startSec + offsetSec;
  // Reframing never uncovers the edge: a sideways shift buys the zoom it needs.
  const { width } = useVideoConfig();
  const room = shiftX < 0 ? 1 - speaker.faceX : speaker.faceX;
  const safeZoom = Math.max(zoom, 1 + (Math.abs(shiftX) + 2) / (room * width));
  const cam: React.CSSProperties = { transform: `translateX(${shiftX}px) scale(${shiftX ? safeZoom : zoom})`, transformOrigin: `${speaker.faceX * 100}% 42%` };
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#000' }}>
      {speaker.bg && <Clip src={speaker.bg} faceX={speaker.faceX} startSec={start} style={{ ...cam, filter: grade.bg }} />}
      {grade.tint && <AbsoluteFill style={{ background: grade.tint, mixBlendMode: 'screen' }} />}
      {behind && <AbsoluteFill>{behind}</AbsoluteFill>}
      {speaker.fg && (behind || grade !== GRADES.natural) && <Clip src={speaker.fg} faceX={speaker.faceX} startSec={start} transparent style={{ ...cam, filter: grade.fg }} />}
      {children}
    </AbsoluteFill>
  );
};
