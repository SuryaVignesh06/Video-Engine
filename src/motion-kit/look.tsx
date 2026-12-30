import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

/**
 * Colour looks for real footage. A look has two halves: the room takes all of it, the person a gentle part, so skin
 * keeps its own colour. Nothing is baked into a file: change the word in film.json and the film changes.
 */
export const LOOK_NAMES = ['cinematic', 'warm', 'moody', 'clean', 'vintage', 'mono'] as const;
export type LookName = (typeof LOOK_NAMES)[number];
type RGB = [number, number, number];
interface Look {
  /** S-curve strength, black floor, white ceiling. */
  contrast: number; toe: number; top: number;
  /** Colour pushed into the shadows and the highlights. */
  low: RGB; high: RGB; sat: number;
  /** Light on the room and on the person, 1 = as filmed. */
  room: number; person: number;
  vignette: number; grain: number; glow: number;
}
export const LOOKS: Record<LookName, Look> = {
  cinematic: { contrast: 0.42, toe: 0.022, top: 0.965, low: [-0.03, 0.006, 0.034], high: [0.022, 0.006, -0.022], sat: 0.96, room: 0.58, person: 1, vignette: 0.42, grain: 0.07, glow: 0.12 },
  warm: { contrast: 0.26, toe: 0.026, top: 0.975, low: [0.012, 0, -0.012], high: [0.036, 0.012, -0.046], sat: 1, room: 0.82, person: 1.01, vignette: 0.3, grain: 0.07, glow: 0.16 },
  moody: { contrast: 0.5, toe: 0.016, top: 0.94, low: [-0.026, -0.002, 0.03], high: [0.006, 0.002, -0.004], sat: 0.72, room: 0.42, person: 0.95, vignette: 0.56, grain: 0.08, glow: 0.05 },
  clean: { contrast: 0.2, toe: 0.006, top: 1, low: [-0.004, 0, 0.008], high: [0.006, 0.002, -0.004], sat: 1.06, room: 0.92, person: 1.02, vignette: 0.14, grain: 0, glow: 0 },
  vintage: { contrast: 0.14, toe: 0.075, top: 0.92, low: [0.016, 0.002, 0.026], high: [0.032, 0.014, -0.06], sat: 0.8, room: 0.82, person: 1, vignette: 0.36, grain: 0.12, glow: 0.14 },
  mono: { contrast: 0.46, toe: 0.02, top: 0.97, low: [0, 0, 0], high: [0, 0, 0], sat: 0, room: 0.66, person: 1, vignette: 0.44, grain: 0.11, glow: 0.06 },
};
export const lookOf = (name?: string): Look | null => LOOKS[name as LookName] ?? null;

/** What lens and film add. A LUT brings its colours in the files, so only corners and grain are left to draw. */
export const lensOf = (s: { look?: string; light?: string }): Look | null => lookOf(s.look) ?? (s.look || s.light ? { ...LOOKS.cinematic, vignette: s.light ? 0.5 : 0.36, glow: 0, grain: /pastel|bleach/.test(s.look ?? '') ? 0.04 : 0.065 } : null);

/** [black, white, middle, red, green, blue], measured by engine/look.py. */
export type Tone = number[];
const N = 33;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const curve = (k: Look, tone: Tone | undefined, ch: 0 | 1 | 2, who: 'room' | 'person') => {
  const light = who === 'person' ? k.person : k.room;
  const [lo = 0, hi = 1, mid = 0.42] = tone ?? []; const cast = tone?.[3 + ch] ?? 1;
  // first bring the clip to a normal exposure, never by much: a dark room stays a dark room
  const a = Math.min(0.07, lo * 0.8); const b = Math.max(0.86, 1 - (1 - hi) * 0.6); const m = clamp((mid - a) / (b - a)); const gamma = Math.min(1.12, Math.max(0.86, Math.log(Math.max(0.05, m)) / Math.log(0.42))) ** -0.5;
  return Array.from({ length: N }, (_, i) => {
    const x = clamp(((i / (N - 1)) * cast - a) / (b - a)) ** gamma;
    const y0 = clamp(x + k.contrast * (who === 'person' ? 0.5 : 1) * x * (1 - x) * (2 * x - 0.86)); // S around a dark-ish middle, so faces do not sink
    // the room is lit less, not greyed: its middle falls most, its brightest spots keep some light
    const y = who === 'person' ? clamp(y0 * light) : y0 ** (1 + (1 - light) * 1.5) * lerp(1, light, 0.45);
    const tint = who === 'person' ? (k.low[ch] * (1 - y) ** 2 * Math.min(1, y * 9) + k.high[ch] * y * y) * 0.3 : k.low[ch] * 1.9 * (1 - y) ** 1.2 * Math.min(1, y * 6) + k.high[ch] * y ** 1.5;
    return clamp(k.toe + (k.top - k.toe) * clamp(y + tint)).toFixed(4);
  }).join(' ');
};

/** Put once on the page; then use `filter: url(#<id>-room)` and `url(#<id>-person)`. The person's edge is tightened a little, so no old background shows in the hair. */
export const LookFilters: React.FC<{ id: string; look: Look; tone?: Tone }> = ({ id, look, tone }) => (
  <svg width={0} height={0} style={{ position: 'absolute' }}>
    {(['room', 'person'] as const).map((who) => (
      <filter key={who} id={`${id}-${who}`} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
        <feComponentTransfer>
          <feFuncR type="table" tableValues={curve(look, tone, 0, who)} /><feFuncG type="table" tableValues={curve(look, tone, 1, who)} /><feFuncB type="table" tableValues={curve(look, tone, 2, who)} />
          {who === 'person' && <feFuncA type="table" tableValues={EDGE} />}
        </feComponentTransfer>
        <feColorMatrix type="saturate" values={String(who === 'person' && look.sat > 0 ? (1 - (1 - Math.min(1, look.sat)) * 0.5) * (1 - look.contrast * 0.34 - 0.06) : look.sat)} />
      </filter>
    ))}
  </svg>
);
export const EDGE = '0 0.02 0.12 0.32 0.58 0.82 0.96 1 1';
/** Only the tighter edge, for blur without a colour look. */
export const EdgeFilter: React.FC<{ id: string }> = ({ id }) => <svg width={0} height={0} style={{ position: 'absolute' }}><filter id={`${id}-person`} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%"><feComponentTransfer><feFuncA type="table" tableValues={EDGE} /></feComponentTransfer></filter></svg>;

const NOISE = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320"><filter id="m" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values=".33 .33 .33 0 0  .33 .33 .33 0 0  .33 .33 .33 0 0  0 0 0 0 1"/><feComponentTransfer><feFuncR type="linear" slope="2.6" intercept="-.8"/><feFuncG type="linear" slope="2.6" intercept="-.8"/><feFuncB type="linear" slope="2.6" intercept="-.8"/></feComponentTransfer></filter><rect width="320" height="320" filter="url(#m)"/></svg>')}")`;
/** What the lens and the film add, over room and person together: darker corners around the face and moving grain. */
export const LensAndFilm: React.FC<{ look: Look; x?: number; y?: number }> = ({ look, x = 0.5, y = 0.4 }) => {
  const f = useCurrentFrame(); const { width, height } = useVideoConfig(); const s = Math.min(width, height) / 1080; const n = Math.floor((f * 24) / 30) * 97;
  return <>
    {look.glow > 0 && <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 55% at ${x * 100}% ${y * 100}%,rgba(255,196,140,${look.sat === 0 ? 0 : look.glow}),transparent)`, mixBlendMode: 'soft-light' }} />}
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 78% 86% at ${x * 100}% ${y * 100 + 6}%,transparent 42%,rgba(0,0,0,${look.vignette}) 118%)` }} />
    {look.grain > 0 && <AbsoluteFill style={{ backgroundImage: NOISE, backgroundSize: `${320 * s}px`, backgroundPosition: `${(n * 13) % 320}px ${(n * 29) % 320}px`, mixBlendMode: 'overlay', opacity: look.grain }} />}
  </>;
};
