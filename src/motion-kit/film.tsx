/**
 * Scene-list films: the shared engine of glass-launch, cutout-pop and pixel-story.
 * A film is brand + scenes[]. Length, line breaks, type size and wide/reel layout are worked out from the words,
 * so a short prompt is enough to fill one in. `times` (seconds from scene start, one per word) locks words to a voice.
 */
import React from 'react';
import { AbsoluteFill, Easing, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { EASE_OUT_EXPO, clamp01, swiftSpring } from '../design-system/physics';
import { KIT_FONTS } from './fonts';
import { parseAccent } from './core';

export const FILM_FPS = 30;
export const BrandSchema = z.object({
  name: z.string(),
  tagline: z.string(),
  url: z.string(),
  cta: z.string(),
  /** File in public/, or "" to show the first letter of the name. */
  logo: z.string(),
  accent: z.string(),
  accent2: z.string(),
  ink: z.string(),
});
export const sceneSchema = <K extends [string, ...string[]]>(kinds: K) =>
  z.object({
    /** One of this template's kinds, or "template/kind" to borrow a scene from another scene-list template. */
    kind: z.union([z.enum(kinds), z.string().regex(/^[a-z-]+\/[a-z]+$/)]) as unknown as z.ZodEnum<{ [k in K[number]]: k }>,
    /** On-screen words. *Stars* mark the accent word. */
    text: z.string().default(''),
    sub: z.string().default(''),
    items: z.array(z.string()).max(9).default([]),
    /** Files in public/. Empty = the template draws its own art. */
    images: z.array(z.string()).max(12).default([]),
    value: z.number().optional(),
    prefix: z.string().default(''),
    suffix: z.string().default(''),
    mood: z.string().default(''),
    sec: z.number().min(1).max(900),
    times: z.array(z.number()).optional(),
    /** Second of the speaker's clip (or recorded voice) this scene plays. Without it the scene has no speaker sound. */
    clip: z.number().optional(),
  });
export const filmSchema = <K extends [string, ...string[]]>(kinds: K) => z.object({ brand: BrandSchema, scenes: z.array(sceneSchema(kinds)).min(1).max(60), sfx: z.boolean() });
export type FilmScene = z.infer<ReturnType<typeof sceneSchema>>;
export type Brand = z.infer<typeof BrandSchema>;
/** Scene literal with the optional fields filled in. */
export const sc = <K extends string>(kind: K, sec: number, text: string, more: Partial<Omit<FilmScene, 'kind' | 'sec' | 'text'>> = {}) => ({ kind, sec, text, sub: '', items: [], images: [], prefix: '', suffix: '', mood: '', ...more });

export const filmFrames = (scenes: Array<{ sec: number }>) => Math.max(30, scenes.reduce((n, s) => n + Math.round(s.sec * FILM_FPS), 0));

/* ------------------------------------------------------------------ time -- */
export const IN = Easing.bezier(0.6, 0, 0.9, 0.35);
export const WHIP = Easing.bezier(0.78, 0, 0.16, 1);
export const GLIDE = Easing.bezier(0.16, 1, 0.3, 1);
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const P = (t: number, at: number, dur: number, ease: (n: number) => number = EASE_OUT_EXPO) => ease(clamp01((t - at) / dur));
export const spring = (t: number, at: number, duration = 0.5, bounce = 0.28) => (t <= at ? 0 : swiftSpring(t - at, { duration, bounce }));
export const pulse = (t: number, at: number, k = 9) => (t >= at ? Math.exp(-(t - at) * k) : 0);

/** Frame facts: `v` = vertical, `u` = size unit (1 at 1080 px), safe text width. */
export const useFrame = () => {
  const { width: W, height: H, fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const v = H > W;
  return { t, W, H, v, u: Math.min(W, H) / 1080, safe: W * (v ? 0.86 : 0.8), cx: W / 2, cy: H / 2 };
};

/* ------------------------------------------------------------------ type -- */
const em = (c: string) => (/[iljtfr.,'’!|:;()]/.test(c) ? 0.3 : /[mwMW@%]/.test(c) ? 0.86 : /[A-Z0-9&?$€₹]/.test(c) ? 0.66 : c === ' ' ? 0.25 : 0.55);
export const textEm = (s: string) => s.split('').reduce((n, c) => n + em(c), 0);
/** Balanced lines and the largest size that fits the box. */
export const fitLines = (words: string[], maxW: number, maxH: number, maxSize: number, lead = 1.08, maxLines = 5) => {
  let best = { size: 0, lines: [words.map((_, i) => i)] };
  for (let n = 1; n <= Math.min(maxLines, words.length); n++) {
    // smallest line width that still packs the words into n lines
    let lo = Math.max(...words.map(textEm));
    let hi = textEm(words.join(' '));
    const pack = (w: number) => {
      const out: number[][] = [[]];
      let x = 0;
      words.forEach((word, i) => {
        const e = textEm(word);
        if (out[out.length - 1].length && x + 0.25 + e > w) { out.push([]); x = 0; }
        x += (out[out.length - 1].length ? 0.25 : 0) + e;
        out[out.length - 1].push(i);
      });
      return out;
    };
    for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; if (pack(m).length <= n) hi = m; else lo = m; }
    const lines = pack(hi + 0.01);
    const w = Math.max(...lines.map((l) => textEm(l.map((i) => words[i]).join(' '))));
    const size = Math.min(maxSize, maxW / (w * 1.04), maxH / (lines.length * lead));
    if (size > best.size * 1.06) best = { size, lines };
  }
  return best;
};
/** When each word lands: the voice if there is one, else spread over the first part of the scene. */
export const wordTimes = (n: number, sec: number, times?: number[], at = 0.05) => {
  if (times && times.length === n) return times;
  const step = Math.min(0.17, Math.max(0.06, (sec * 0.42) / Math.max(1, n)));
  return Array.from({ length: n }, (_, i) => at + i * step);
};

export interface SayProps {
  text: string; sec: number; times?: number[]; at?: number;
  x: number; y: number; w: number; h: number; max: number;
  color: string; accent: string; accentColor?: string;
  mode?: 'blur' | 'slam' | 'rise' | 'stretch';
  serif?: boolean; font?: string; weight?: number; tracking?: string; align?: 'center' | 'left'; shadow?: string; lead?: number; out?: number;
}
/** The words of a scene, centred on x,y inside w x h. Accent words take the gradient, or a flat colour. */
export const Say: React.FC<SayProps> = ({ text, sec, times, at, x, y, w, h, max, color, accent, accentColor, mode = 'blur', serif = true, font = KIT_FONTS.sans, weight = 700, tracking = '-0.045em', align = 'center', shadow, lead = 1.08, out = 1e9 }) => {
  const { t } = useFrame();
  const toks = parseAccent(text);
  if (!toks.length) return null;
  const { size, lines } = fitLines(toks.map((k) => k.w), w, h, max, lead);
  const when = wordTimes(toks.length, sec, times, at);
  const q = P(t, out, 0.24, IN);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: align === 'center' ? 'center' : 'flex-start', opacity: 1 - q, filter: shadow }}>
      {lines.map((ln, li) => (
        <div key={li} style={{ display: 'flex', alignItems: 'baseline', height: size * lead, gap: size * 0.23, whiteSpace: 'nowrap' }}>
          {ln.map((i) => {
            const { w: word, accent: hot } = toks[i];
            const it = hot && serif;
            const base: React.CSSProperties = { fontFamily: it ? KIT_FONTS.serif : font, fontStyle: it ? 'italic' : undefined, fontWeight: it ? 400 : weight, fontSize: size * (it ? 1.12 : 1), letterSpacing: it ? '-0.03em' : tracking, lineHeight: lead, display: 'inline-block', padding: '0.05em 0.06em 0.14em', margin: '-0.05em -0.06em -0.14em' };
            const p = P(t, when[i], mode === 'blur' ? 0.6 : mode === 'slam' ? 0.28 : 0.45, mode === 'blur' ? GLIDE : EASE_OUT_EXPO);
            const s = spring(t, when[i], 0.5, 0.3);
            const tr = mode === 'slam' ? `scale(${lerp(2.6, 1, p)}) rotate(${(1 - p) * (i % 2 ? 9 : -9)}deg)` : mode === 'stretch' ? `scaleY(${lerp(2.4, 1, s)}) scaleX(${lerp(0.6, 1, s)})` : `translateY(${(1 - p) * (mode === 'rise' ? 0.75 : 0.32)}em) scale(${mode === 'blur' ? lerp(1.14, 1, p) : 1})`;
            const b = mode === 'rise' || mode === 'stretch' ? 0 : (1 - p) * size * 0.15;
            const warm = accentColor ? 0 : hot ? 1 : mode === 'blur' ? 1 - P(t, when[i] + 0.12, 0.5) : 0;
            return (
              <span key={i} style={{ position: 'relative', display: 'inline-block', opacity: t < when[i] ? 0 : clamp01(p * 1.6), transform: tr, transformOrigin: '50% 75%', filter: b > 0.5 ? `blur(${b}px)` : undefined }}>
                <span style={{ ...base, color: hot && accentColor ? accentColor : color, opacity: 1 - warm }}>{word}</span>
                {warm > 0.01 && <span style={{ ...base, position: 'absolute', left: 0, top: 0, opacity: warm, backgroundImage: accent, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>{word}</span>}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
/** One short label that never overflows its box. */
export const Fit: React.FC<{ text: string; w: number; max: number; color: string; weight?: number; style?: React.CSSProperties }> = ({ text, w, max, color, weight = 700, style }) => (
  <div style={{ fontFamily: KIT_FONTS.sans, fontWeight: weight, letterSpacing: '-0.04em', lineHeight: 1.1, whiteSpace: 'nowrap', color, fontSize: Math.min(max, w / (textEm(text) * 1.03 || 1)), ...style }}>{text}</div>
);

/* ---------------------------------------------------------------- objects -- */
export const At: React.FC<{ x: number; y: number; s?: number; o?: number; rot?: number; blur?: number; z?: number; children: React.ReactNode }> = ({ x, y, s = 1, o = 1, rot = 0, blur = 0, z, children }) =>
  o <= 0.004 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: 0, height: 0, opacity: o, zIndex: z, transform: `rotate(${rot}deg) scale(${s})`, filter: blur > 0.5 ? `blur(${blur}px)` : undefined }}>
      <div style={{ position: 'absolute', transform: 'translate(-50%,-50%)' }}>{children}</div>
    </div>
  );
export const src = (s: string) => (/^https?:/.test(s) ? s : staticFile(s));
/** Logo file, or the first letter of the name. */
export const Logo: React.FC<{ brand: Brand; d: number; color?: string }> = ({ brand, d, color }) =>
  brand.logo ? (
    <Img src={src(brand.logo)} style={{ width: d, height: d, objectFit: 'contain' }} />
  ) : (
    <div style={{ width: d, height: d, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: KIT_FONTS.sans, fontWeight: 800, fontSize: d * 0.92, lineHeight: 1, letterSpacing: '-0.06em', color: color ?? brand.ink }}>{brand.name.slice(0, 1)}</div>
  );

const ARROW = 'M8 6 Q5 2 11 4 L88 34 Q95 37 88 41 L56 54 L43 87 Q40 94 36 87 Z';
/** The cursor that acts in the film. (x,y) is its tip. */
export const Pointer: React.FC<{ x: number; y: number; d: number; color: string; press?: number; id?: string }> = ({ x, y, d, color, press = 0, id = 'p' }) => (
  <svg width={d} height={d} viewBox="0 0 100 100" style={{ position: 'absolute', left: x, top: y, overflow: 'visible', transform: `scale(${1 - press * 0.2})`, transformOrigin: '8% 6%', zIndex: 60 }}>
    <defs><linearGradient id={`ptr${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" /><stop offset=".45" stopColor={color} /><stop offset="1" stopColor={color} /></linearGradient></defs>
    <path d={ARROW} transform="translate(12 20)" fill="#162e3d" opacity=".12" />
    {[9, 7, 5, 3].map((k) => <path key={k} d={ARROW} transform={`translate(${k * 0.9} ${k * 1.15})`} fill={color} stroke={color} strokeWidth="5" strokeLinejoin="round" style={{ filter: 'brightness(.62)' }} />)}
    <path d={ARROW} fill={`url(#ptr${id})`} stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
  </svg>
);
/** Path through [time, x, y] points with a small hand-drawn bow. */
export const walk = (t: number, pts: Array<[number, number, number]>): [number, number] => {
  if (t <= pts[0][0]) return [pts[0][1], pts[0][2]];
  for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) {
    const [a, b] = [pts[i - 1], pts[i]]; const p = WHIP((t - a[0]) / (b[0] - a[0])); const bow = Math.sin(p * Math.PI) * 0.09;
    return [lerp(a[1], b[1], p) + (b[2] - a[2]) * bow, lerp(a[2], b[2], p) - (b[1] - a[1]) * bow];
  }
  const l = pts[pts.length - 1]; return [l[1], l[2]];
};

/* ----------------------------------------------------------------- scenes -- */
/** The first scene is already this far in on frame 0, so the film never opens on an empty frame. */
const HEAD = 0.5;
/** Plays scenes back to back. `over` keeps the outgoing scene alive under the next one for its transition. */
export const Reel = <S extends FilmScene>({ scenes, over = 0, render }: { scenes: S[]; over?: number; render: (s: S, i: number) => React.ReactNode }) => {
  let f = 0;
  return (
    <AbsoluteFill>
      {scenes.map((s, i) => {
        const len = Math.round(s.sec * FILM_FPS); const head = i ? 0 : Math.round(HEAD * FILM_FPS); const from = f - head; f += len;
        const shot = head ? { ...s, sec: s.sec + HEAD, times: s.times?.map((x) => x + HEAD), clip: s.clip === undefined ? undefined : s.clip - HEAD } : s;
        const extra = i < scenes.length - 1 ? Math.round(over * FILM_FPS) : 0;
        return <Sequence key={i} from={from} durationInFrames={head + len + extra} name={`${i + 1} ${s.kind}`} style={{ zIndex: i }}>{render(shot, i)}</Sequence>;
      })}
    </AbsoluteFill>
  );
};
