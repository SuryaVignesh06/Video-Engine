import React, { createContext, useContext, useId, useMemo } from 'react';
import { AbsoluteFill, Audio, Easing, getInputProps, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { EASE_IN_SNAP, EASE_OUT_EXPO, seededRandom } from '../design-system/physics';
import { KIT_FONTS } from './fonts';

/* ------------------------------------------------------------------ time -- */

/** Local time in seconds. Every kit component is a pure function of this. */
export const useT = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  return { t: frame / fps, frame, fps, width, height };
};

/** 0..1 progress of a move that starts at `at` and lasts `dur` seconds. */
export const move = (t: number, at: number, dur: number, ease: (n: number) => number = EASE_OUT_EXPO) =>
  interpolate(t, [at, at + dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });

export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/** Fast start, very long tail: the camera pull-out curve drawn on screen in the depth tutorial. */
export const EASE_CAMERA_PULL = Easing.bezier(0.08, 0.82, 0.17, 1);
/** Overshoot used for tags, bubbles and stickers (about 4%). */
export const EASE_POP = Easing.bezier(0.2, 1.25, 0.35, 1);

export const hold = (t: number, at: number, outAt: number, dIn = 0.18, dOut = 0.16) =>
  move(t, at, dIn) * (1 - move(t, outAt, dOut, EASE_IN_SNAP));

/* ------------------------------------------------------------------- sfx -- */

const SfxContext = createContext(true);
export const SfxProvider = SfxContext.Provider;

/** Seconds from file start to the loudest sample, so hits land ON the frame. */
const SFX = {
  impact: { file: 'ground_crack.wav', peak: 0.11, vol: 0.3 },
  thump: { file: 'ground_pulse.wav', peak: 0.26, vol: 0.28 },
  slide: { file: 'sand_shift.wav', peak: 0.16, vol: 0.26 },
  flick: { file: 'shield_flicker.wav', peak: 0.03, vol: 0.16 },
  whip: { file: 'storm_wall.wav', peak: 0.97, vol: 0.26 },
  rise: { file: 'worm_rise.wav', peak: 0.38, vol: 0.22 },
  click: { file: 'ui_click.wav', peak: 0, vol: 0.35 },
  pop: { file: 'ui_pop.wav', peak: 0, vol: 0.3 },
  tick: { file: 'data_tick.wav', peak: 0, vol: 0.22 },
  shutter: { file: 'shutter_snap.wav', peak: 0, vol: 0.32 },
  whoosh: { file: 'whoosh_soft.wav', peak: 0.18, vol: 0.26 },
} satisfies Record<string, { file: string; peak: number; vol: number }>;
export type SfxName = keyof typeof SFX;

/** Peak-aligned hit. `at` is the frame-accurate moment the viewer should feel it. */
export const Hit: React.FC<{ name: SfxName; at: number; vol?: number }> = ({ name, at, vol = 1 }) => {
  const on = useContext(SfxContext);
  const { fps } = useVideoConfig();
  const s = SFX[name];
  if (!on || !s) return null;
  const start = at - s.peak;
  return (
    <Sequence from={Math.max(0, Math.round(start * fps))} layout="none" name={`sfx:${name}`}>
      <Audio src={staticFile(`template-kit/sfx/${s.file}`)} startFrom={Math.round(Math.max(0, -start) * fps)} volume={s.vol * vol} />
    </Sequence>
  );
};

/* ------------------------------------------------------- directional blur -- */

/** True horizontal/vertical smear (CSS blur is round and looks cheap on whips). */
export const Smear: React.FC<{ x?: number; y?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x = 0,
  y = 0,
  style,
  children,
}) => {
  const id = `s${useId().replace(/:/g, '')}`;
  const on = x > 0.4 || y > 0.4;
  return (
    <div style={{ ...style, filter: on ? `url(#${id})` : style?.filter }}>
      {on && (
        <svg width="0" height="0" style={{ position: 'absolute' }}>
          <filter id={id} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={`${x} ${y}`} edgeMode="duplicate" />
          </filter>
        </svg>
      )}
      {children}
    </div>
  );
};

/* ---------------------------------------------------------------- scenes -- */

export type Seam = 'cut' | 'fade' | 'up' | 'down' | 'left' | 'right' | 'zoom' | 'blur';

/**
 * One shot. Enter and exit are mirrored: the outgoing shot leaves in the same
 * direction the incoming one arrives, so the eye never resets.
 */
export const Scene: React.FC<{
  from: number;
  to: number;
  enter?: Seam;
  exit?: Seam;
  dur?: number;
  name?: string;
  children: React.ReactNode;
}> = ({ from, to, enter = 'cut', exit = 'cut', dur = 0.3, name, children }) => {
  const { fps } = useVideoConfig();
  const f0 = Math.round(from * fps);
  return (
    <Sequence from={f0} durationInFrames={Math.round(to * fps) - f0} name={name}>
      <SceneBody len={to - from} enter={enter} exit={exit} dur={dur}>
        {children}
      </SceneBody>
    </Sequence>
  );
};

const SceneBody: React.FC<{ len: number; enter: Seam; exit: Seam; dur: number; children: React.ReactNode }> = ({
  len,
  enter,
  exit,
  dur,
  children,
}) => {
  const { t, width: W, height: H } = useT();
  const a = 1 - move(t, 0, dur);
  const outDur = Math.min(dur, 0.22);
  const b = move(t, len - outDur, outDur, EASE_IN_SNAP);
  let x = 0;
  let y = 0;
  let s = 1;
  let o = 1;
  let bl = 0;
  const add = (seam: Seam, k: number, sign: 1 | -1) => {
    if (k <= 0) return;
    if (seam === 'fade') o *= 1 - k;
    if (seam === 'blur') {
      bl += k * 26;
      o *= 1 - k;
    }
    if (seam === 'zoom') {
      s *= sign === 1 ? 1 + k * 0.35 : 1 + k * 0.6;
      bl += k * 14;
      o *= 1 - k * 0.9;
    }
    const d = k * 0.55;
    if (seam === 'up') y += sign * d * H;
    if (seam === 'down') y -= sign * d * H;
    if (seam === 'left') x += sign * d * W;
    if (seam === 'right') x -= sign * d * W;
    if (['up', 'down', 'left', 'right'].includes(seam)) o *= 1 - k * 0.7;
  };
  add(enter, a, 1);
  add(exit, b, -1);
  const smearX = x !== 0 ? Math.min(46, Math.abs(x) * 0.09) : 0;
  const smearY = y !== 0 ? Math.min(46, Math.abs(y) * 0.09) : 0;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Smear x={smearX} y={smearY} style={{ position: 'absolute', inset: 0 }}>
        <AbsoluteFill
          style={{
            transform: x || y || s !== 1 ? `translate(${x}px, ${y}px) scale(${s})` : undefined,
            filter: bl > 0.3 ? `blur(${bl}px)` : undefined,
          }}
        >
          {children}
        </AbsoluteFill>
      </Smear>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ type -- */

export interface TypeStyle {
  size?: number;
  color?: string;
  font?: string;
  weight?: number;
  tracking?: string;
  italic?: boolean;
}

const typeCss = (s: TypeStyle): React.CSSProperties => ({
  fontFamily: s.font ?? KIT_FONTS.sans,
  fontSize: s.size ?? 64,
  color: s.color ?? '#fff',
  fontWeight: s.weight ?? 700,
  letterSpacing: s.tracking ?? '-0.045em',
  fontStyle: s.italic ? 'italic' : undefined,
  lineHeight: 1,
});

export const Txt: React.FC<TypeStyle & { style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children, ...s }) => (
  <div style={{ ...typeCss(s), whiteSpace: 'nowrap', ...style }}>{children}</div>
);

/** `plain *accent* plain` -> tokens. Lets a JSON prop choose the accent word. */
export const parseAccent = (text: string) => {
  const out: { w: string; accent: boolean }[] = [];
  let accent = false;
  let glued = false; // "*time*, focus": the comma belongs to the word before it
  text.split(/(\*)/).forEach((part) => {
    if (part === '*') accent = !accent;
    else if (part) {
      const words = part.split(/\s+/).filter(Boolean);
      if (glued && words.length && out.length && !/^\s/.test(part)) out[out.length - 1].w += words.shift();
      words.forEach((w) => out.push({ w, accent }));
      glued = !/\s$/.test(part);
    }
  });
  return out;
};

/**
 * Word-by-word caption. Each word rises 0.42em out of a soft blur and is only
 * 45% visible for its first frames, exactly like the references.
 * Pass `times` (seconds, one per word) to lock to a voice-over.
 */
export const Words: React.FC<
  TypeStyle & {
    text: string;
    at?: number;
    step?: number;
    times?: number[];
    outAt?: number;
    accent?: TypeStyle;
    rise?: number;
    blur?: number;
    gap?: string;
    glow?: string;
    dur?: number;
    style?: React.CSSProperties;
    /** Gradient text fill, e.g. white to transparent for behind-the-head titles. */
    fill?: string;
  }
> = ({ text, at = 0, step = 0.13, times, outAt, accent, rise = 0.42, blur = 9, gap = '0.26em', glow, dur = 0.42, style, fill, ...base }) => {
  const { t } = useT();
  const tokens = useMemo(() => parseAccent(text), [text]);
  const out = outAt === undefined ? 0 : move(t, outAt, 0.22, EASE_IN_SNAP);
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', whiteSpace: 'nowrap', gap, ...typeCss(base), opacity: 1 - out, filter: out > 0 ? `blur(${out * 6}px)` : undefined, ...style }}>
      {tokens.map(({ w, accent: isAccent }, i) => {
        const start = times?.[i] ?? at + i * step;
        const p = move(t, start, dur);
        const css = isAccent && accent ? typeCss({ ...base, ...accent }) : {};
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              ...css,
              opacity: t < start ? 0 : 0.45 + 0.55 * move(t, start, dur * 0.55),
              transform: `translateY(${(1 - p) * rise}em)`,
              filter: p < 0.98 ? `blur(${(1 - p) * blur}px)` : undefined,
              textShadow: glow,
              ...(fill ? { backgroundImage: fill, WebkitBackgroundClip: 'text', color: 'transparent', padding: '0.06em 0.05em 0', margin: '-0.06em -0.05em 0' } : {}),
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** Typewriter whose last three glyphs are still fading in, so it never looks like a terminal. */
export const TypeOn: React.FC<TypeStyle & { text: string; at?: number; cps?: number; style?: React.CSSProperties; caret?: boolean }> = ({
  text,
  at = 0,
  cps = 26,
  style,
  caret,
  ...base
}) => {
  const { t } = useT();
  const n = (t - at) * cps;
  return (
    <div style={{ ...typeCss(base), whiteSpace: 'pre', ...style }}>
      {text.split('').map((c, i) => (
        <span key={i} style={{ opacity: Math.max(0, Math.min(1, (n - i) / 3)) }}>
          {c}
        </span>
      ))}
      {caret && n > 0 && (
        <span style={{ opacity: Math.floor(t * 2.4) % 2 ? 0 : 1, borderLeft: `${Math.max(2, (base.size ?? 64) * 0.05)}px solid currentColor`, marginLeft: 3 }} />
      )}
    </div>
  );
};

/** Digits that fall in as a wave: last glyph is smallest, lowest and most tilted. */
export const DigitWave: React.FC<TypeStyle & { text: string; at?: number; step?: number; glow?: string; style?: React.CSSProperties }> = ({
  text,
  at = 0,
  step = 0.055,
  glow,
  style,
  ...base
}) => {
  const { t } = useT();
  return (
    <div style={{ ...typeCss(base), display: 'flex', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', ...style }}>
      {text.split('').map((c, i) => {
        const p = move(t, at + i * step, 0.62);
        const o = move(t, at + i * step, 0.2);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: o,
              transform: `translateY(${(1 - p) * 0.62}em) rotate(${(1 - p) * 24}deg) scale(${mix(0.35, 1, p)})`,
              transformOrigin: '50% 80%',
              textShadow: glow,
            }}
          >
            {c}
          </span>
        );
      })}
    </div>
  );
};

/** Counter whose trailing digits smear while it is moving and snap sharp on landing. */
export const Counter: React.FC<
  TypeStyle & { from?: number; to: number; at?: number; dur?: number; prefix?: string; suffix?: string; glow?: string; style?: React.CSSProperties }
> = ({ from = 0, to, at = 0, dur = 1.6, prefix = '', suffix = '', glow, style, ...base }) => {
  const { t, fps } = useT();
  const ease = Easing.bezier(0.3, 0.1, 0.2, 1);
  const val = (x: number) => mix(from, to, move(x, at, dur, ease));
  const v = Math.round(val(t));
  const speed = Math.abs(val(t) - val(t - 1 / fps)) / Math.max(1, Math.abs(to - from));
  const s = prefix + v.toLocaleString('en-US') + suffix;
  const chars = s.split('');
  return (
    <div style={{ ...typeCss(base), display: 'flex', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', ...style }}>
      {chars.map((c, i) => {
        const place = i / Math.max(1, chars.length - 1);
        const b = Math.min(1, speed * 60) * Math.max(0, place - 0.35) * 0.11 * (base.size ?? 64);
        return (
          <span key={i} style={{ display: 'inline-block', filter: b > 0.4 ? `blur(${b}px)` : undefined, opacity: b > 0.4 ? 1 - place * 0.25 : 1, textShadow: glow }}>
            {c}
          </span>
        );
      })}
    </div>
  );
};

/** A block leads each word by ~0.12s, then the word replaces it. */
export const Redacted: React.FC<TypeStyle & { text: string; at?: number; step?: number; block?: string; gap?: string; style?: React.CSSProperties }> = ({
  text,
  at = 0,
  step = 0.16,
  block = '#0b0b0b',
  gap = '0.7em',
  style,
  ...base
}) => {
  const { t } = useT();
  return (
    <div style={{ ...typeCss(base), display: 'flex', gap, whiteSpace: 'nowrap', ...style }}>
      {parseAccent(text).map(({ w }, i) => {
        const s = at + i * step;
        const showBlock = t >= s && t < s + 0.13;
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block' }}>
            <span style={{ opacity: t < s + 0.13 ? 0 : 0.4 + 0.6 * move(t, s + 0.13, 0.2) }}>{w}</span>
            {showBlock && <span style={{ position: 'absolute', inset: '-0.02em -0.08em', background: block }} />}
          </span>
        );
      })}
    </div>
  );
};

/** Sweeping marker bar. The bar leads, the words are already there or typed behind it. */
export const Marker: React.FC<{ at?: number; dur?: number; color: string; radius?: number; pad?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  at = 0,
  dur = 0.4,
  color,
  radius = 0,
  pad = '0.12em 0.28em',
  children,
  style,
}) => {
  const { t } = useT();
  const p = move(t, at, dur);
  return (
    <div style={{ position: 'relative', display: 'inline-block', padding: pad, ...style }}>
      <div style={{ position: 'absolute', inset: 0, background: color, borderRadius: radius, transform: `scaleX(${p})`, transformOrigin: '0 50%' }} />
      <div style={{ position: 'relative' }}>{children}</div>
    </div>
  );
};

/* ----------------------------------------------------------- pen strokes -- */

/** Hand-drawn stroke that draws itself. Path must be authored for the viewBox. */
export const Pen: React.FC<{ d: string; box: [number, number]; at?: number; dur?: number; color?: string; width?: number; style?: React.CSSProperties; dash?: string }> = ({
  d,
  box,
  at = 0,
  dur = 0.6,
  color = '#fff',
  width = 5,
  style,
}) => {
  const { t } = useT();
  const id = `pen${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const p = move(t, at, dur, Easing.bezier(0.45, 0.05, 0.25, 1));
  if (p <= 0) return null;
  // The ink never scales with the box, so its dash length is unknown. A fat
  // mask stroke that does scale is what draws on.
  const [bw, bh] = box;
  return (
    <svg viewBox={`0 0 ${box[0]} ${box[1]}`} preserveAspectRatio="none" style={{ position: 'absolute', overflow: 'visible', ...style }}>
      {p < 1 && (
        <mask id={id} maskUnits="userSpaceOnUse" x={-bw} y={-bh} width={bw * 3} height={bh * 3}>
          <path d={d} fill="none" stroke="#fff" strokeWidth={Math.max(width * 2.4, Math.min(bw, bh) * 0.16)} strokeLinecap="butt" pathLength={1} strokeDasharray="1 1.2" strokeDashoffset={1 - p} />
        </mask>
      )}
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" mask={p < 1 ? `url(#${id})` : undefined} />
    </svg>
  );
};

/** Loose circle around a word; the end overshoots the start like a real pen. */
export const PenCircle: React.FC<{ at?: number; color?: string; width?: number; children: React.ReactNode; pad?: string }> = ({ at = 0, color, width = 5, children, pad = '-0.22em -0.3em' }) => (
  <span style={{ position: 'relative', display: 'inline-block' }}>
    {children}
    <span style={{ position: 'absolute', inset: pad }}>
      <Pen box={[200, 100]} d="M150,10 C90,-6 6,14 5,52 C4,92 84,102 128,94 C184,84 204,52 186,28 C170,6 120,2 82,8" at={at} color={color} width={width} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
    </span>
  </span>
);

/** The looped "pigtail" connector that links a headline to a pen note. */
export const Squiggle: React.FC<{ at?: number; color?: string; width?: number; style?: React.CSSProperties }> = ({ at = 0, color, width = 3, style }) => (
  <Pen box={[120, 90]} d="M118,4 C112,30 96,44 78,44 C58,44 54,20 70,18 C88,16 86,50 62,64 C44,74 22,72 6,70 M20,58 L5,70 L22,82" at={at} dur={0.7} color={color} width={width} style={{ width: 120, height: 90, ...style }} />
);

/* ------------------------------------------------------------------ misc -- */

export const Flash: React.FC<{ at: number; dur?: number; color?: string; strength?: number }> = ({ at, dur = 0.28, color = '#fff', strength = 1 }) => {
  const { t } = useT();
  if (t < at || t > at + dur) return null;
  return <AbsoluteFill style={{ background: color, opacity: strength * (1 - move(t, at, dur)) }} />;
};

/** Off-white studio wall with a corner falloff: the light ground in 6 of the references. */
export const StudioWall: React.FC<{ from?: string; to?: string; children?: React.ReactNode }> = ({ from = '#F6F7F6', to = '#CFD1D1', children }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 85% at 50% 45%, ${from} 45%, ${to} 130%)` }}>{children}</AbsoluteFill>
);

/** Two-corner dark field. `glow` is the lit corner, `base` the rest. */
export const DarkField: React.FC<{ base: string; glow: string; at?: string; children?: React.ReactNode }> = ({ base, glow, at = '18% 12%', children }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 95% at ${at}, ${glow} 0%, ${base} 72%)` }}>{children}</AbsoluteFill>
);

/** 3x3 shutters that blink in a scattered order. `mode="out"` covers, `"in"` clears. */
export const TileFlash: React.FC<{ at: number; dur?: number; color?: string; seed?: number; density?: number }> = ({ at, dur = 0.6, color = '#F4F4F4', seed = 4, density = 1 }) => {
  const { t } = useT();
  const cells = useMemo(() => {
    const r = seededRandom(seed);
    return Array.from({ length: 9 }, () => ({ s: r(), a: 0.45 + r() * 0.55, on: r() < density }));
  }, [seed, density]);
  if (t < at || t > at + dur) return null;
  return (
    <AbsoluteFill style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gridTemplateRows: 'repeat(3,1fr)' }}>
      {cells.map((c, i) => {
        const s = at + c.s * (dur - 0.16);
        return <div key={i} style={{ background: color, opacity: c.on && t >= s && t < s + 0.16 ? c.a * (1 - move(t, s, 0.18, (x) => x * x)) : 0 }} />;
      })}
    </AbsoluteFill>
  );
};

/** Film-style corner darkening; keeps white type readable on any footage. */
export const Vignette: React.FC<{ strength?: number; bottom?: number }> = ({ strength = 0.7, bottom = 0 }) => (
  <>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 75% at 50% 45%, transparent 40%, rgba(0,0,0,${strength}) 130%)` }} />
    {bottom > 0 && <AbsoluteFill style={{ background: `linear-gradient(to top, rgba(0,0,0,${bottom}) 0%, transparent 42%)` }} />}
  </>
);

export const at = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
  position: 'absolute',
  left: x,
  top: y,
  transform: 'translate(-50%,-50%)',
  ...extra,
});

/** Sign in front of every amount. Set "currency" in the input props: "₹", "€", or "" when the number is not money. */
export const cur = (): string => { const c = (getInputProps() as { currency?: unknown }).currency; return typeof c === 'string' ? c : '$'; };
/** The same sign on coins and notes, which are never left blank. */
export const coin = () => cur() || '★';
