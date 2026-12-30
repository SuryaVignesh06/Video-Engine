import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { ArrowUpRight, Check } from 'lucide-react';
import { z } from 'zod';
import { clamp01, seededRandom } from '../design-system/physics';
import { Hit, KIT_FONTS, SfxProvider, parseAccent } from '../motion-kit';
import { EdgeFilter, LensAndFilm, LookFilters, lensOf, lookOf } from '../motion-kit/look';
import { At, type Brand, BrandSchema, FILM_FPS, type FilmScene, Fit, GLIDE, IN, Logo, P, Reel, WHIP, fitLines, lerp, pulse, sc, sceneSchema, spring, src, textEm, useFrame, wordTimes } from '../motion-kit/film';

/**
 * speaker-launch: a real person talks, and the graphics talk with them.
 * On-camera scenes put words beside, over and behind the person. Cutaway scenes fill the screen while the voice goes on.
 */
export const SPEAKER_ON = ['clip', 'person', 'side', 'behind', 'chips', 'rows', 'alert', 'frames'] as const;
export const SPEAKER_OFF = ['title', 'cards', 'globe', 'tile', 'screen', 'docs', 'number', 'end'] as const;
const KINDS = [...SPEAKER_ON, ...SPEAKER_OFF] as const;
type Kind = (typeof KINDS)[number];
const SpeakerSchema = z.object({
  /** Files in public/. Empty video = a drawn stand-in, so the template also previews without footage. */
  video: z.string(), cutout: z.string(), ratio: z.number(),
  /** Head position as 0..1 of the clip: centre, top, chin, width. */
  x: z.number(), top: z.number(), chin: z.number(), w: z.number(),
  /** Colour look: cinematic, warm, moody, clean, vintage, mono, or the name of a LUT that is worked into room and person. Empty = as filmed. */
  look: z.string().optional(),
  /** The room without the person, blurred like a lens does (engine/look.py). Empty = as filmed. */
  backdrop: z.string().optional(),
  /** The room and the person with a LUT or a face light worked in (engine/look.py). */
  room: z.string().optional(),
  person: z.string().optional(),
  light: z.string().optional(),
  side: z.string().optional(),
  /** Where the clip sits: black, white, middle, colour cast. */
  tone: z.array(z.number()).optional(),
});
export const SpeakerLaunchSchema = z.object({
  brand: BrandSchema, speaker: SpeakerSchema, scenes: z.array(sceneSchema([...KINDS])).min(1).max(60),
  /** Spoken words for captions: [word, start, end] in clip seconds. */
  words: z.array(z.tuple([z.string(), z.number(), z.number()])),
  /** "auto" captions scenes without words of their own, "all" every on-camera scene, "off" none. */
  captions: z.enum(['auto', 'all', 'off']), sfx: z.boolean(),
  /** Size of the video when it should follow the clip instead of 16:9 or 9:16. */
  frame: z.array(z.number()).optional(),
});
export type SpeakerLaunchProps = z.infer<typeof SpeakerLaunchSchema>;
export const speakerLaunchDefaults: SpeakerLaunchProps = {
  brand: { name: 'Your Brand', tagline: 'Let us show you.', url: 'yourbrand.com', cta: 'Book a call', logo: '', accent: '#7A2BF5', accent2: '#FF6A2B', ink: '#17102E' },
  speaker: { video: '', cutout: '', ratio: 16 / 9, x: 0.5, top: 0.12, chin: 0.62, w: 0.22 },
  scenes: [
    sc('title', 2.2, 'Introducing *Your Brand*'),
    sc('chips', 2.6, 'Building a *great product*', { items: ['Design', 'Code', 'Launch', 'Support'], mood: 'right' }),
    sc('side', 2.6, 'It takes real *time*, focus and *dedication*', { mood: 'both' }),
    sc('globe', 2.8, 'The hardest part is *distribution*', { items: ['Search', 'Social', 'Email', 'Friends', 'Events'] }),
    sc('behind', 2.4, 'ATTENTION'),
    sc('alert', 2.6, 'You are losing *customers*', { sub: 'people left', value: 12, mood: 'left' }),
    sc('cards', 3, 'What it looks like', { items: ['Watch time|34%|less than half stay', 'Weekly reach|4.1k|12,10,8,6,4.1', 'Cost per lead|482|180,240,310,390,482'] }),
    sc('rows', 2.8, 'Your *video* is the weak link', { items: ['Ad click', 'Landing page', 'Watched the video|biggest leak', 'Signed up', 'Paid'], value: 3, mood: 'left' }),
    sc('tile', 2.8, 'Make people / *understand it*', { items: ['Chat', 'Search', 'Mail', 'Calendar'] }),
    sc('docs', 2.8, 'Script *first*', { items: ['The hook|One line about them, not you.', 'The turn|What changes when they use it.', 'The proof|One true thing you can show.', 'The ask|One next step.'] }),
    sc('person', 2.2, ''),
    sc('end', 3.4, ''),
  ],
  words: [], captions: 'auto', sfx: true,
};

type SP = { s: FilmScene; p: SpeakerLaunchProps; i: number };
const r = (n: number) => seededRandom(n * 71 + 5)();
const light = (b: Brand, o = 0.5) => `color-mix(in srgb, ${b.accent} ${o * 100}%, #fff)`;
const inkA = (b: Brand) => `linear-gradient(95deg,${b.accent},color-mix(in srgb,${b.accent} 45%,#d46bd0))`;
const glowA = (b: Brand) => `linear-gradient(180deg,#fff 25%,${light(b, 0.42)})`;

/* ------------------------------------------------------------------ type -- */
type Voice = 'light' | 'serif' | 'plain';
const face = (v: Voice): React.CSSProperties => (v === 'serif' ? { fontFamily: KIT_FONTS.serif, fontStyle: 'italic', fontWeight: 400, letterSpacing: '-0.035em' } : v === 'light' ? { fontFamily: KIT_FONTS.sans, fontWeight: 300, letterSpacing: '-0.06em', fontStyle: 'oblique 11deg' } : { fontFamily: KIT_FONTS.sans, fontWeight: 400, letterSpacing: '-0.055em' });
interface Line { words: string[]; from: number; hot: boolean }
/** "/" breaks a line. Otherwise accent words stand alone and plain words travel in twos and threes. */
const linesOf = (text: string): Line[] => {
  const out: Line[] = []; let n = 0;
  for (const part of text.split(/\s+\/\s+/)) {
    let cur: Line | null = null;
    for (const k of parseAccent(part)) {
      if (!cur || cur.hot !== k.accent || cur.words.length >= 3 || (cur.words.length >= 2 && textEm([...cur.words, k.w].join(' ')) > 7.5)) out.push((cur = { words: [], from: n, hot: k.accent }));
      cur.words.push(k.w); n++;
    }
  }
  return out;
};
/** A staircase of short lines that slide in from the nearest edge, each on its own spoken word. */
const Stairs: React.FC<{ s: FilmScene; lines: Line[]; total: number; x: number; y: number; w: number; max: number; side: -1 | 1; b: Brand; h?: number; box?: boolean; out?: boolean }> = ({ s, lines, total, x, y, w, max, side, b, h = 1e9, box, out = true }) => {
  const { t, u, W } = useFrame(); const when = wordTimes(total, s.sec, s.times);
  const raw = lines.map((l) => Math.min(max * (l.hot ? 1.28 : l.words.join('').length < 6 ? 1.1 : 0.92), w / (textEm(l.words.join(' ')) * (l.hot ? 0.86 : 0.94) || 1)));
  const tallAs = (z: number, i: number) => z * (box && (lines[i].hot || lines[i + 1]?.hot) ? 1.2 : 0.98); const sum = raw.reduce((a, z, i) => a + tallAs(z, i), 0); const size = raw.map((z) => z * Math.min(1, h / sum)); const hs = size.map(tallAs); const H = hs.reduce((a, c) => a + c, 0); let top = y - H / 2;
  return <>{lines.map((l, i) => {
    const y0 = top; top += hs[i]; const wide = textEm(l.words.join(' ')) * size[i] * (l.hot ? 0.8 : 0.92); const stair = Math.min(Math.max(0, w - wide), w * [0, 0.16, 0.06, 0.2][i % 4]); const q = out ? P(t, s.sec - 0.2 + i * 0.025, 0.2, IN) : 0;
    return <div key={i} style={{ position: 'absolute', left: x - w / 2 + stair + side * q * W * 0.5, top: y0, height: hs[i], display: 'flex', gap: size[i] * (box && l.hot ? 0 : 0.2), alignItems: 'baseline', whiteSpace: 'nowrap', filter: q > 0.05 ? `blur(${q * 14 * u}px)` : undefined, zIndex: 20 + (box && l.hot ? 0 : i + 1) }}>
      {l.words.map((word, k) => { const at = when[l.from + k]; const p = P(t, at, 0.42); const shown = t >= at; return <span key={k} style={{ ...face(l.hot ? 'serif' : i % 2 && !l.hot ? 'plain' : 'light'), fontSize: size[i], lineHeight: 1, padding: box && l.hot ? `0.04em ${k === l.words.length - 1 ? 0.16 : 0.1}em 0.16em ${k ? 0.1 : 0.14}em` : '0.04em 0.05em 0.16em', color: '#fff', opacity: shown ? clamp01(p * 2.2) : 0, transform: `translateX(${side * (1 - p) * 190 * u}px)`, filter: p < 0.94 ? `blur(${(1 - p) * 13 * u}px)` : 'drop-shadow(0 4px 22px rgba(0,0,0,.35))', background: box && l.hot ? b.accent : undefined, marginLeft: box && l.hot && k ? -1 : undefined }}>{word}</span>; })}
    </div>;
  })}</>;
};
/** Full-screen words: they start far too big, then the camera pulls back as the line completes. */
const Big: React.FC<{ s: FilmScene; b: Brand; y: number; w: number; h: number; max: number; dark: boolean; pull?: number }> = ({ s, b, y, w, h, max, dark, pull = 1.9 }) => {
  const { t, cx } = useFrame(); const toks = parseAccent(s.text.replace(/\s\/\s/g, ' ')); if (!toks.length) return null;
  const { size, lines } = fitLines(toks.map((k) => k.w), w, h, max, 1.04, 3); const when = wordTimes(toks.length, s.sec, s.times); const z = lerp(pull, 1, P(t, 0.18, 0.75, WHIP)) * (1 + t * 0.012);
  return <div style={{ position: 'absolute', left: cx - w / 2, top: y - h / 2, width: w, height: h, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', transform: `scale(${z})`, transformOrigin: '22% 50%' }}>
    {lines.map((ln, li) => <div key={li} style={{ display: 'flex', gap: size * 0.2, height: size * 1.04, alignItems: 'baseline', whiteSpace: 'nowrap' }}>{ln.map((i) => { const p = P(t, when[i], 0.5, GLIDE); const hot = toks[i].accent; return <span key={i} style={{ ...face(hot ? 'serif' : 'plain'), fontSize: size * (hot ? 1.1 : 1), lineHeight: 1.04, padding: '0.04em 0.07em 0.18em', margin: '0 -0.05em', opacity: t < when[i] ? 0 : clamp01(p * 1.7), filter: p < 0.95 ? `blur(${(1 - p) * size * 0.14}px)` : undefined, transform: `translateX(${(1 - p) * size * 0.5}px)`, backgroundImage: dark ? glowA(b) : inkA(b), WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>{toks[i].w}</span>; })}</div>)}
  </div>;
};

/* ----------------------------------------------------------------- stages -- */
/** Slow coloured light along the floor. Dark for statements, light for data. */
const Glow: React.FC<{ b: Brand; dark?: boolean; children: React.ReactNode }> = ({ b, dark = true, children }) => {
  const { t, W, H, v } = useFrame(); const m = v ? H * 0.7 : W; const a = t * 1.1;
  const blob = (x: number, y: number, d: number, c: string, o: number) => <div style={{ position: 'absolute', left: W * x - (d * m) / 2, top: H * y - (d * m) / 2.8, width: d * m, height: (d * m) / 1.4, opacity: o, background: `radial-gradient(closest-side,${c},transparent)` }} />;
  return <AbsoluteFill style={{ background: dark ? '#030208' : '#FBFAFF', overflow: 'hidden' }}>
    {blob(0.72 + Math.sin(a) * 0.2, dark ? 1.0 : 0.98, 1.05, b.accent, dark ? 0.62 : 0.4)}
    {blob(0.2 + Math.sin(a * 0.8 + 1) * 0.16, 1.1, 0.9, b.accent2, dark ? 0.55 + Math.sin(a * 1.3) * 0.2 : 0.36)}
    {blob(0.45 + Math.cos(a * 0.7) * 0.25, 1.05, 0.7, '#c14bd8', dark ? 0.4 : 0.22)}
    {children}
  </AbsoluteFill>;
};
/** Hairlines that frame whatever is being shown. */
const Guides: React.FC<{ xs: number[]; ys: number[]; dark?: boolean }> = ({ xs, ys, dark }) => { const { t, W, H } = useFrame(); const p = P(t, 0.02, 0.7); const c = dark ? 'rgba(255,255,255,.13)' : 'rgba(40,20,90,.14)'; return <>{xs.map((x, i) => <div key={`x${i}`} style={{ position: 'absolute', left: x, top: i % 2 ? H * (1 - p) : 0, width: 2, height: H * p, background: c }} />)}{ys.map((y, i) => <div key={`y${i}`} style={{ position: 'absolute', top: y, left: i % 2 ? W * (1 - p) : 0, height: 2, width: W * p, background: c }} />)}</>; };

/** Where the picture sits. The camera leans away from the words and never shows an edge. */
const useCam = (p: SpeakerLaunchProps, lean: number, z0 = 1) => {
  const { t, W, H, v } = useFrame(); const sp = p.speaker; const tall = v && sp.ratio > 1;
  const h0 = tall ? H * 0.74 : Math.max(H, W / sp.ratio); const zoom = (tall ? 1 : z0) * (1.035 + t * 0.008); const h = h0 * zoom; const w = h * sp.ratio;
  const wantX = W * (0.5 + (v ? 0 : lean * 0.13)); const left = Math.min(0, Math.max(W - w, wantX - sp.x * w));
  const top = tall ? H - h : Math.min(0, Math.max(H - h, H * (v ? 0.2 : 0.11) - sp.top * h));
  return { tall, left, top, w, h, hx: left + sp.x * w, hTop: top + sp.top * h, chin: top + sp.chin * h, hw: sp.w * w };
};
type Cam = ReturnType<typeof useCam>;
/** Drawn person for previews without footage. */
const StandIn: React.FC<{ p: SpeakerLaunchProps; bg: boolean }> = ({ p, bg }) => { const { t } = useFrame(); const { x, top, chin, w } = p.speaker; const X = x * 1600; const T = top * 900; const C = chin * 900; const R = w * 800; const id = bg ? 'a' : 'b'; return (
  <svg viewBox="0 0 1600 900" preserveAspectRatio="none" style={{ width: '100%', height: '100%', display: 'block' }}>
    <defs><linearGradient id={`w${id}`} x1="0" x2="1"><stop offset="0" stopColor="#3b4a35" /><stop offset=".5" stopColor="#857a68" /><stop offset="1" stopColor="#4a2f7c" /></linearGradient><linearGradient id={`k${id}`} x1="0" x2="1"><stop offset="0" stopColor="#d59a78" /><stop offset="1" stopColor="#a5674f" /></linearGradient><linearGradient id={`s${id}`} x1="0" x2="1"><stop offset="0" stopColor="#cfd8c6" /><stop offset="1" stopColor="#8b9a72" /></linearGradient></defs>
    {bg && <><rect width="1600" height="900" fill={`url(#w${id})`} />{[0, 1, 2].map((k) => <rect key={k} x="1180" y={150 + k * 230} width="420" height="16" fill="#120c22" />)}{Array.from({ length: 15 }, (_, k) => <rect key={k} x={1200 + (k % 8) * 42} y={(k < 8 ? 60 : 292) + (k % 3) * 8} width="28" height="88" fill={['#d8c7a2', '#7d5bd6', '#a33f4b', '#e5e0d8'][k % 4]} opacity=".8" />)}<path d="M0 620C120 420 150 260 90 90C260 220 280 460 180 700Z" fill="#4e7a37" /><path d="M150 760C260 560 380 420 520 380C480 560 360 700 220 800Z" fill="#5d8a3e" /></>}
    <g transform={`translate(${Math.sin(t * 1.7) * 5} ${Math.sin(t * 2.6) * 3})`}><path d={`M${X - R * 2.6} 920C${X - R * 2.5} ${C + 110} ${X - R * 1.2} ${C + 90} ${X - R * 0.5} ${C + 30}L${X + R * 0.5} ${C + 30}C${X + R * 1.2} ${C + 90} ${X + R * 2.5} ${C + 110} ${X + R * 2.6} 920Z`} fill={`url(#s${id})`} /><rect x={X - R * 0.42} y={C - 60} width={R * 0.84} height="130" rx="50" fill="#a5674f" /><ellipse cx={X} cy={(T + C) / 2 + 20} rx={R * 0.82} ry={(C - T) / 2} fill={`url(#k${id})`} /><path d={`M${X - R * 0.95} ${T + 190}C${X - R * 1.15} ${T - 10} ${X - R * 0.3} ${T - 40} ${X} ${T - 10}C${X + R * 0.6} ${T - 45} ${X + R * 1.15} ${T + 20} ${X + R * 0.93} ${T + 190}C${X + R * 0.8} ${T + 100} ${X + R * 0.3} ${T + 120} ${X} ${T + 100}C${X - R * 0.5} ${T + 130} ${X - R * 0.85} ${T + 110} ${X - R * 0.95} ${T + 190}Z`} fill="#1c1716" /></g>
  </svg>); };
/** `fg` = the cut-out person alone. `plate` = the room alone, when the person is drawn later on top. */
const Shot: React.FC<{ p: SpeakerLaunchProps; s: FilmScene; fg?: boolean; plate?: boolean; style: React.CSSProperties }> = ({ p, s, fg, plate, style }) => {
  const sp = p.speaker; const styled = !!(sp.look || sp.backdrop || sp.room || sp.person); const cut = styled && !!sp.cutout; const man = sp.person || sp.cutout; const file = fg ? man : sp.room || (sp.backdrop && cut ? sp.backdrop : sp.video); if (!file) return fg && p.speaker.video ? null : <div style={{ position: 'absolute', ...style }}><StandIn p={p} bg={!fg} /></div>;
  // a sequence that started `clip` seconds ago, so any scene can begin anywhere in the clip
  const paint = styled && (fg || lookOf(sp.look)) ? `url(#look-${fg || !cut ? 'person' : 'room'})` : undefined;
  const one = (f: string, clear: boolean | undefined, filter?: string) => <OffthreadVideo src={staticFile(f)} muted transparent={clear} style={{ position: 'absolute', maxWidth: 'none', ...style, filter }} />;
  return <Sequence layout="none" from={-Math.round((s.clip ?? 0) * FILM_FPS)}>{one(file, fg, paint)}{cut && !fg && !plate && one(man, true, 'url(#look-person)')}</Sequence>;
};
const leanOf = (s: FilmScene, i: number) => (/left/.test(s.mood) ? 1 : /right/.test(s.mood) ? -1 : /both|center|low/.test(s.mood) ? 0 : i % 2 ? 1 : -1);

/** The person: footage, graphics behind, cut-out, floor shade, graphics in front. */
const Person: React.FC<SP & { lean?: number; behind?: (c: Cam) => React.ReactNode; children?: (c: Cam) => React.ReactNode; dim?: number }> = ({ p, s, i, lean = 0, behind, children, dim = 0 }) => {
  const { t, W, H, u } = useFrame(); const c = useCam(p, lean, [1, 1.09, 1.03, 1.13][i % 4]); const box: React.CSSProperties = { left: c.left, top: c.top, width: c.w, height: c.h }; const fade = `linear-gradient(180deg,transparent,#000 ${((c.hTop - c.top) / c.h) * 100 + 17}%)`; const back: React.CSSProperties = c.tall ? { ...box, WebkitMaskImage: fade, maskImage: fade } : box;
  const lens = lensOf(p.speaker); const soft = P(t, 0, 0.22); const jump = i ? (1 - soft) * 10 * u : 0;
  return <AbsoluteFill style={{ background: '#0b0a10', overflow: 'hidden' }}>
    <AbsoluteFill style={{ filter: jump > 0.5 ? `blur(${jump}px)` : undefined, transform: `scale(${1 + (i ? (1 - soft) * 0.05 : 0)})` }}>
      {c.tall && <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 34% at 70% 16%,color-mix(in srgb,${p.brand.accent} 50%,transparent),transparent),radial-gradient(ellipse 80% 26% at 14% 6%,color-mix(in srgb,${p.brand.accent2} 34%,transparent),transparent),#07040f` }} />}
      <Shot p={p} s={s} plate={c.tall || !!behind} style={back} />
      {c.tall && !behind && <Shot p={p} s={s} fg style={box} />}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 90% at ${(c.hx / W) * 100}% 42%,transparent 30%,rgba(6,3,16,.5) 100%)`, opacity: lens ? 0 : 0.9 }} />
      {lens && <LensAndFilm look={lens} x={c.hx / W} />}
      {behind && <><AbsoluteFill style={{ background: `rgba(6,3,16,${lens ? 0.12 : 0.34})` }} />{behind(c)}<Shot p={p} s={s} fg style={box} /></>}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: H * 0.5, background: 'linear-gradient(0deg,rgba(3,2,8,.92),rgba(3,2,8,.55) 32%,transparent)', opacity: lens ? 0.72 : 1 }} />
      {dim > 0 && <AbsoluteFill style={{ background: '#030208', opacity: dim }} />}
    </AbsoluteFill>
    {children?.(c)}
    <Captions p={p} s={s} c={c} />
  </AbsoluteFill>;
};
/** Two to four words at a time, exactly when they are said. */
const Captions: React.FC<{ p: SpeakerLaunchProps; s: FilmScene; c: Cam }> = ({ p, s, c }) => {
  const { t, W, H, u, v } = useFrame(); if (p.captions === 'off' || s.clip === undefined || !p.words.length || (p.captions === 'auto' && s.kind !== 'person')) return null;
  const now = s.clip + t; const groups: Array<Array<[string, number, number]>> = [];
  for (const w of p.words) { const g = groups[groups.length - 1]; const l = g?.[g.length - 1]; if (!g || g.length >= (v ? 3 : 5) || w[1] - l![2] > 0.45 || /[.?!,]$/.test(l![0]) || g.map((x) => x[0]).join(' ').length > (v ? 16 : 28)) groups.push([w]); else g.push(w); }
  const k = groups.findIndex((g, n) => now >= g[0][1] - 0.04 && now < Math.min(groups[n + 1]?.[0][1] ?? 1e9, g[g.length - 1][2] + 0.5) - 0.04); if (k < 0 || t > s.sec) return null;
  const g = groups[k]; const long = g.reduce((a, x, n) => (x[0].length > g[a][0].length ? n : a), 0); const size = Math.min(92 * u, (W * 0.84) / (textEm(g.map((x) => x[0]).join(' ')) * 0.95));
  return <div style={{ position: 'absolute', left: 0, right: 0, top: H * (v ? (c.tall ? 0.8 : 0.72) : 0.8), display: 'flex', justifyContent: 'center', gap: size * 0.22, alignItems: 'baseline', whiteSpace: 'nowrap', zIndex: 40 }}>{g.map(([w, a], n) => { const q = P(now, a - 0.05, 0.25); const hot = n === long && w.length > 4; return <span key={n} style={{ ...face(hot ? 'serif' : 'plain'), fontWeight: hot ? 400 : 500, fontSize: size * (hot ? 1.14 : 1), lineHeight: 1.1, color: '#fff', opacity: now < a - 0.05 ? 0 : clamp01(q * 2), filter: q < 0.9 ? `blur(${(1 - q) * 9 * u}px)` : 'drop-shadow(0 3px 16px rgba(0,0,0,.6))', transform: `translateY(${(1 - q) * 16 * u}px)` }}>{w.replace(/[.,]$/, '')}</span>; })}</div>;
};
/** The free area for words: beside the head when wide, under the chin when tall. */
const useSlot = (c: Cam, lean: number) => { const { W, H, v, u } = useFrame(); if (v) { const under = Math.min(H * 0.74, Math.max(H * 0.62, c.chin + H * 0.12)); return { x: W / 2, y: c.tall ? H * 0.172 : under, w: W * 0.84, max: 160 * u, h: H * (c.tall ? 0.17 : 0.22), low: c.tall ? H * 0.87 : H * 0.13 }; } const pad = W * 0.045; const l = lean > 0; const edge = l ? c.hx - c.hw * 0.52 : c.hx + c.hw * 0.52; const w = Math.min(W * 0.42, Math.max(W * 0.27, l ? edge - pad : W - pad - edge)); return { x: l ? pad + w / 2 : W - pad - w / 2, y: H * 0.5, w, max: 134 * u, h: H * 0.6, low: H * 0.72 }; };

/* ------------------------------------------------------------- on camera -- */
const Side: React.FC<SP> = (a) => {
  const { s, i, p } = a; const lines = linesOf(s.text); const total = lines.reduce((n, l) => n + l.words.length, 0); const two = /both/.test(s.mood) || (lines.length >= 4 && !/left|right/.test(s.mood)); const lean = two ? 0 : leanOf(s, i);
  const Inner: React.FC<{ c: Cam }> = ({ c }) => { const { v, H, W, u } = useFrame(); const one = useSlot(c, lean || 1); const L = useSlot(c, 1); const R = useSlot(c, -1); if (!two) return <Stairs s={s} lines={lines} total={total} x={one.x} y={v ? one.y : H * 0.56} w={one.w} h={one.h} max={one.max} side={lean > 0 || v ? -1 : 1} b={p.brand} />; const cut = Math.ceil(lines.length / 2);
    if (v) return <><Stairs s={s} lines={lines.slice(0, cut)} total={total} x={W / 2} y={c.tall ? H * 0.185 : Math.max(H * 0.13, c.hTop * 0.55)} w={W * 0.84} h={H * 0.18} max={150 * u} side={-1} b={p.brand} /><Stairs s={s} lines={lines.slice(cut)} total={total} x={W / 2} y={c.tall ? H * 0.86 : Math.max(H * 0.72, c.chin + H * 0.1)} w={W * 0.84} h={H * 0.17} max={150 * u} side={1} b={p.brand} /></>;
    return <><Stairs s={s} lines={lines.slice(0, cut)} total={total} x={L.x} y={H * 0.64} w={L.w} max={L.max} side={-1} b={p.brand} /><Stairs s={s} lines={lines.slice(cut)} total={total} x={R.x} y={H * 0.4} w={R.w} max={R.max} side={1} b={p.brand} /></>; };
  return <Person {...a} lean={lean}>{(c) => <><Inner c={c} />{lines.slice(0, 3).map((l, k) => <Hit key={k} name="whoosh" at={Math.max(0, wordTimes(total, s.sec, s.times)[l.from] - 0.05)} vol={0.32} />)}</>}</Person>;
};
/** The clip and nothing else, edge to edge: for grading a video without graphics. */
const Clip: React.FC<SP> = ({ p, s }) => { const { W, H } = useFrame(); const r0 = p.speaker.ratio; const h = Math.max(H, W / r0); const w = h * r0; const k = lensOf(p.speaker); return <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}><Shot p={p} s={s} style={{ left: (W - w) / 2, top: (H - h) / 2, width: w, height: h }} />{k && <LensAndFilm look={k} x={p.speaker.x} y={(p.speaker.top + p.speaker.chin) / 2} />}</AbsoluteFill>; };
const Behind: React.FC<SP> = (a) => {
  const { s, p } = a; const word = parseAccent(s.text).map((k) => k.w); const B: React.FC<{ c: Cam }> = ({ c }) => { const { t, W, H, v, u } = useFrame(); const f = fitLines(word, W * (v ? 0.94 : 0.96), v ? H * 0.24 : H * 0.62, v ? 520 * u : 560 * u, 0.86, v ? 3 : 2); const when = wordTimes(word.length, s.sec, s.times); const h = f.lines.length * f.size * 0.86; const y = v ? Math.max(H * 0.06 + h / 2, c.hTop - h * 0.5 + f.size * 0.3) : Math.max(h / 2 + H * 0.03, c.hTop + f.size * 0.2);
    return <div style={{ position: 'absolute', left: 0, right: 0, top: y - h / 2, transform: `scale(${1 + t * 0.02})` }}>{f.lines.map((ln, li) => <div key={li} style={{ display: 'flex', justifyContent: 'center', gap: f.size * 0.2, height: f.size * 0.86, whiteSpace: 'nowrap' }}>{ln.map((k) => { const q = P(t, when[k], 0.5, GLIDE); return <span key={k} style={{ fontFamily: KIT_FONTS.sans, fontWeight: 700, letterSpacing: '-0.06em', fontSize: f.size, lineHeight: 0.86, color: '#fff', opacity: t < when[k] ? 0 : clamp01(q * 1.6), transform: `translateY(${(1 - q) * f.size * 0.55}px)`, filter: q < 0.95 ? `blur(${(1 - q) * 24 * u}px)` : `drop-shadow(0 0 ${46 * u}px ${p.brand.accent})` }}>{word[k]}</span>; })}</div>)}</div>; };
  const Sub: React.FC = () => { const { W, H, u, t, v } = useFrame(); if (!s.sub) return null; const q = P(t, 0.55, 0.5); return <At x={W / 2} y={H * (v ? 0.84 : 0.86)} o={q}><div style={{ ...face('serif'), fontSize: Math.min(96 * u, (W * 0.84) / (textEm(s.sub) * 0.8)), color: '#fff', whiteSpace: 'nowrap', transform: `translateY(${(1 - q) * 30 * u}px)` }}>{s.sub}</div></At>; };
  return <Person {...a} behind={(c) => <B c={c} />}>{() => <><Sub /><Hit name="whoosh" at={0} vol={0.7} /><Hit name="thump" at={0.12} vol={0.5} /></>}</Person>;
};
const Chips: React.FC<SP> = (a) => {
  const { s, i, p } = a; const lean = leanOf(s, i); const lines = linesOf(s.text); const total = lines.reduce((n, l) => n + l.words.length, 0);
  const C: React.FC<{ c: Cam }> = ({ c }) => { const { t, H, v, u } = useFrame(); const z = useSlot(c, lean); const n = Math.max(1, Math.max(s.items.length, s.images.length)); const g = 12 * u; const d = Math.min(150 * u, (z.w - g * (n + 1)) / n); const w = d * n + g * (n + 1); const y = v ? (c.tall ? H * 0.86 : z.y + H * 0.16) : H * 0.62; const at = Math.min(s.sec * 0.4, (wordTimes(total, s.sec, s.times).at(-1) ?? 0) * 0.5 + 0.1); const o = P(t, at, 0.5); const q = P(t, s.sec - 0.18, 0.18, IN);
    return <><Stairs s={s} lines={lines} total={total} x={z.x} y={v ? z.y : y - d * 0.75 - 165 * u} w={z.w} h={v ? z.h : H * 0.4} max={z.max * (v ? 1 : 0.82)} side={lean > 0 ? -1 : 1} b={p.brand} />
      <div style={{ position: 'absolute', left: z.x - w / 2, top: y - d / 2 - g, width: w * o, height: d + g * 2, background: `color-mix(in srgb,${p.brand.accent} 62%,transparent)`, border: `${1.5 * u}px solid rgba(255,255,255,.35)`, overflow: 'hidden', opacity: 1 - q }}>{Array.from({ length: n }, (_, k) => { const e = P(t, at + 0.12 + k * 0.09, 0.4); return <div key={k} style={{ position: 'absolute', left: g + k * (d + g) + (1 - e) * 120 * u, top: g, width: d, height: d, opacity: e, background: k % 3 === 1 ? p.brand.ink : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>{s.images[k] ? <Img src={src(s.images[k])} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Fit text={s.items[k] ?? ''} w={d * 0.84} max={44 * u} weight={600} color={k % 3 === 1 ? '#fff' : p.brand.ink} />}</div>; })}</div>
      {Array.from({ length: n }, (_, k) => <Hit key={k} name="pop" at={at + 0.12 + k * 0.09} vol={0.35} />)}</>; };
  return <Person {...a} lean={lean}>{(c) => <C c={c} />}</Person>;
};
const Rows: React.FC<SP> = (a) => {
  const { s, i, p } = a; const lean = leanOf(s, i); const lines = linesOf(s.text); const total = lines.reduce((n, l) => n + l.words.length, 0); const hit = (s.value ?? 0) - 1;
  const C: React.FC<{ c: Cam }> = ({ c }) => { const { t, H, W, v, u } = useFrame(); const z = useSlot(c, lean); const n = s.items.length; const w = Math.min(z.w, v ? W * 0.74 : W * 0.33); const rh = (v ? 84 : 82) * u; const gap = 16 * u; const other = useSlot(c, -lean); const y0 = v ? (c.tall ? H * 0.075 : Math.min(H * 0.95 - n * (rh + gap), Math.max(H * 0.6, c.chin + H * 0.03))) : H * 0.5 - (n * (rh + gap)) / 2; const big = P(t, s.sec * 0.42, 0.5, WHIP);
    return <>{s.items.map((it, k) => { const [name, note] = it.split('|'); const e = P(t, 0.06 + k * 0.07, 0.42); const q = P(t, s.sec - 0.22 + k * 0.02, 0.18, IN); const on = k === hit ? big : 0; return <div key={k} style={{ position: 'absolute', left: z.x - w / 2 + (lean > 0 ? -1 : 1) * ((1 - e) * 500 + q * 700) * u, top: y0 + k * (rh + gap) + (hit >= 0 ? (k > hit ? big * 26 * u : k < hit ? -big * 10 * u : 0) : 0), width: w, height: rh, opacity: clamp01(e * 2), background: '#fff', transform: `scale(${1 + on * 0.13})`, boxShadow: on ? `0 ${20 * on * u}px ${50 * u}px rgba(0,0,0,.4), 0 0 0 ${3 * on * u}px ${p.brand.accent2}` : '0 10px 26px rgba(0,0,0,.22)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${26 * u}px`, boxSizing: 'border-box', zIndex: on ? 30 : 10, filter: e < 0.9 ? `blur(${(1 - e) * 10 * u}px)` : undefined }}><Fit text={name} w={w * (note ? 0.55 : 0.88)} max={40 * u} weight={600} color={p.brand.ink} />{note && <Fit text={note} w={w * 0.32} max={27 * u} weight={500} color={k === hit ? p.brand.accent2 : '#8a86a0'} />}</div>; })}
      <Stairs s={s} lines={lines} total={total} x={other.x} y={v ? (c.tall ? H * 0.86 : H * 0.14) : H * 0.62} w={other.w} h={v ? H * 0.17 : H * 0.5} max={(v ? 140 : 118) * u} side={lean > 0 ? 1 : -1} b={p.brand} />{s.items.map((_, k) => <Hit key={k} name="click" at={0.06 + k * 0.07} vol={0.3} />)}{hit >= 0 && <Hit name="pop" at={s.sec * 0.42} vol={0.6} />}</>; };
  return <Person {...a} lean={0}>{(c) => <C c={c} />}</Person>;
};
const Alert: React.FC<SP> = (a) => {
  const { s, i, p } = a; const lean = leanOf(s, i); const lines = linesOf(s.text); const total = lines.reduce((n, l) => n + l.words.length, 0);
  const C: React.FC<{ c: Cam }> = ({ c }) => { const { t, H, W, v, u } = useFrame(); const z = useSlot(c, lean); const e = P(t, 0.2, 0.45); const q = P(t, s.sec - 0.2, 0.2, IN); const val = Math.round((s.value ?? 0) * P(t, 0.3, s.sec * 0.6, (n) => n)); const tw = Math.min(W * (v ? 0.84 : 0.4), 760 * u); const tx = v ? W / 2 : c.hx + (lean > 0 ? 1 : -1) * W * 0.17; const ty = v ? (c.tall ? H * 0.86 : z.y + H * 0.16) : H * 0.73; const gx = tx + (lean > 0 ? 1 : -1) * tw * 0.36; const gy = H * 0.12; const g = P(t, 0.05, 0.6);
    return <><Stairs s={s} lines={lines} total={total} x={z.x} y={v ? z.y : H * 0.33} w={z.w} h={v ? z.h : H * 0.3} max={z.max * (v ? 1 : 0.86)} side={lean > 0 ? -1 : 1} b={p.brand} box />
      {!v && (s.value !== undefined || s.sub) && <><div style={{ position: 'absolute', left: Math.min(z.x, gx), top: gy, width: Math.abs(gx - z.x) * g, height: 2, background: 'rgba(255,255,255,.4)', opacity: 1 - q }} /><div style={{ position: 'absolute', left: gx, top: gy, width: 2, height: (ty - gy) * P(t, 0.3, 0.5), background: 'rgba(255,255,255,.4)', opacity: 1 - q }} /><div style={{ position: 'absolute', left: gx - 9 * u, top: gy - 9 * u, width: 18 * u, height: 18 * u, background: p.brand.accent, opacity: g * (1 - q) }} /></>}
      {(s.value !== undefined || s.sub) && <At x={tx + (1 - e) * 260 * u} y={ty} o={e * (1 - q)} z={30}><div style={{ width: tw, height: 104 * u, background: '#fff', display: 'flex', alignItems: 'center', gap: 20 * u, padding: `0 ${28 * u}px`, boxSizing: 'border-box', boxShadow: '0 24px 60px rgba(0,0,0,.45)' }}><div style={{ display: 'flex' }}>{[0, 1, 2, 3].map((k) => <div key={k} style={{ width: 50 * u, height: 50 * u, borderRadius: '50%', marginLeft: k ? -16 * u : 0, border: `${3 * u}px solid #fff`, background: `linear-gradient(140deg,${[light(p.brand), p.brand.accent2, p.brand.accent, '#c9c5da'][k]},${p.brand.ink})` }} />)}</div><Fit text={`${s.prefix}${s.value === undefined ? '' : val.toLocaleString('en-US')}${s.suffix} ${s.sub}`.trim()} w={tw * 0.52} max={42 * u} weight={600} color={p.brand.ink} /><div style={{ marginLeft: 'auto', width: 46 * u, height: 46 * u, borderRadius: '50%', background: '#e23b3b', display: 'grid', placeItems: 'center' }}><div style={{ width: 20 * u, height: 5 * u, background: '#fff' }} /></div></div></At>}
      <Hit name="pop" at={0.2} vol={0.6} /><Hit name="tick" at={0.35} vol={0.35} /></>; };
  return <Person {...a} lean={lean}>{(c) => <C c={c} />}</Person>;
};
const Frames: React.FC<SP> = (a) => {
  const { s, i, p } = a; const lean = leanOf(s, i); const lines = linesOf(s.text); const total = lines.reduce((n, l) => n + l.words.length, 0);
  const C: React.FC<{ c: Cam }> = ({ c }) => { const { t, H, W, v, u } = useFrame(); const z = useSlot(c, lean); const dir = lean > 0 ? -1 : 1; const pic = (k: number, x: number, y: number, w: number, zi: number) => { const f = s.images[k]; if (!f) return null; const e = P(t, 0.05 + k * 0.16, 0.55); const q = P(t, s.sec - 0.22, 0.22, IN); return <div key={k} style={{ position: 'absolute', left: x - w / 2 + dir * ((1 - e) * 700 + q * 900) * u, top: y - w * 0.3 + Math.sin(t * 1.2 + k) * 8 * u, width: w, height: w * 0.6, background: '#fff', padding: 16 * u, boxSizing: 'border-box', zIndex: zi, boxShadow: '0 30px 70px rgba(0,0,0,.4)', filter: k ? `blur(${(1 - e) * 10 * u}px)` : undefined }}><Img src={src(f)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.06 - t * 0.012})` }} /></div>; };
    return <>{pic(0, z.x + (v ? -W * 0.1 : 0), v ? (c.tall ? H * 0.175 : H * 0.6) : H * 0.3, v ? W * 0.66 : z.w, 5)}{pic(1, z.x + (v ? W * 0.2 : z.w * 0.24), v ? H * 0.9 : H * 0.79, v ? W * 0.4 : z.w * 0.62, 30)}<Stairs s={s} lines={lines} total={total} x={z.x} y={v ? H * 0.76 : H * 0.57} w={z.w} h={H * 0.17} max={z.max * 0.82} side={lean > 0 ? -1 : 1} b={p.brand} />{s.images.slice(0, 2).map((_, k) => <Hit key={k} name="shutter" at={0.1 + k * 0.16} vol={0.35} />)}</>; };
  return <Person {...a} lean={lean}>{(c) => <C c={c} />}</Person>;
};
const Plain: React.FC<SP> = (a) => <Person {...a} lean={0} />;

/* --------------------------------------------------------------- cutaway -- */
const Title: React.FC<SP> = ({ s, p }) => { const { W, H, cy, u, v } = useFrame(); const dark = !/light/.test(s.mood); return <Glow b={p.brand} dark={dark}><Big s={s} b={p.brand} y={cy * 0.98} w={W * (v ? 0.88 : 0.84)} h={H * 0.5} max={230 * u} dark={dark} /><Hit name="whoosh" at={0.1} vol={0.6} /><Hit name="thump" at={0} vol={0.35} /></Glow>; };
const NumberCut: React.FC<SP> = ({ s, p }) => { const { t, W, H, cx, u, v } = useFrame(); const dark = !/light/.test(s.mood); const n = (s.value ?? 0) * P(t, 0.05, Math.min(1.3, s.sec * 0.5), GLIDE); const dec = Number.isInteger(s.value ?? 0) ? 0 : 1; const full = `${s.prefix}${(s.value ?? 0).toLocaleString('en-US', { minimumFractionDigits: dec })}${s.suffix}`; const z = Math.min(560 * u, (W * 0.88) / (textEm(full) * 0.98)); return <Glow b={p.brand} dark={dark}><At x={cx} y={H * 0.42} s={lerp(1.5, 1, P(t, 0, 0.7, WHIP))}><div style={{ fontFamily: KIT_FONTS.sans, fontWeight: 500, letterSpacing: '-0.07em', fontSize: z, lineHeight: 1.1, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', backgroundImage: dark ? glowA(p.brand) : inkA(p.brand), WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', padding: '0 0.08em' }}>{s.prefix}{n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })}{s.suffix}</div></At><Big s={s} b={p.brand} y={H * 0.42 + z * 0.72} w={W * (v ? 0.86 : 0.7)} h={H * 0.2} max={96 * u} dark={dark} pull={1.1} /><Hit name="tick" at={0.1} vol={0.6} /></Glow>; };
/** items: "Label|34%|note" or "Label|4.1k|12,10,8,4.1". A chart is drawn only from numbers that were given. */
const Cards: React.FC<SP> = ({ s, p }) => {
  const { t, W, H, cx, u, v } = useFrame(); const b = p.brand; const n = Math.min(3, s.items.length) || 1; const w = v ? W * 0.72 : Math.min(W * 0.27, (W * 0.88) / n - 40 * u); const h = v ? Math.min(H * 0.22, w * 0.62)  : w * 0.74; const gap = (v ? 40 : 46) * u; const seen = s.items.slice(0, 3).map((_, k) => P(t, 0.05 + (k * s.sec * 0.5) / n, 0.7, WHIP)); const live = seen.reduce((x, y) => x + y, 0); const mid = v ? H * 0.58 : H * (s.text ? 0.58 : 0.5); const spot = (k: number) => (k - (Math.max(1, live) - 1) / 2) * ((v ? h : w) + gap);
  return <Glow b={b} dark={false}><Guides xs={v ? [cx - w / 2 - 26 * u, cx + w / 2 + 26 * u] : s.items.slice(0, 3).flatMap((_, k) => [cx + spot(k) - w / 2 - 22 * u, cx + spot(k) + w / 2 + 22 * u])} ys={v ? [] : [mid - h / 2 - 22 * u, mid + h / 2 + 22 * u]} />
    {s.text && <Big s={s} b={b} y={H * (v ? 0.15 : 0.15)} w={W * 0.86} h={H * 0.16} max={118 * u} dark={false} pull={1.15} />}
    {s.items.slice(0, 3).map((it, k) => { const [label = '', val = '', extra = ''] = it.split('|'); const e = seen[k]; const nums = extra.split(',').map(Number); const chart = nums.length > 2 && nums.every((q) => Number.isFinite(q)); const pct = !chart && /^\d+(\.\d+)?%$/.test(val) ? parseFloat(val) : null; const g = P(t, 0.35 + (k * s.sec * 0.5) / n, 0.9); const mx = Math.max(...nums, 1); const cw = w - 72 * u; const ch = h * (chart ? 0.34 : 0.14); const x = v ? cx : cx + spot(k); const y = v ? mid + spot(k) : mid; return <At key={k} x={x + (v ? 0 : (1 - e) * W * 0.3)} y={y + (v ? (1 - e) * H * 0.2 : 0)} o={clamp01(e * 1.6)} blur={(1 - e) * 18 * u}><div style={{ width: w, height: h, background: 'rgba(255,255,255,.94)', borderRadius: 8 * u, boxShadow: `0 30px 80px ${b.accent}2e`, padding: 36 * u, boxSizing: 'border-box', position: 'relative' }}>
      <Fit text={label} w={cw} max={34 * u} weight={500} color={b.ink} /><div style={{ fontFamily: KIT_FONTS.sans, fontWeight: 600, letterSpacing: '-0.05em', fontSize: Math.min(110 * u, cw / (textEm(val) || 1)), lineHeight: 1.25, color: b.accent }}>{val}</div>
      {chart ? (k % 2 ? <svg width={cw} height={ch} style={{ overflow: 'visible' }}><path d={nums.map((q, j) => `${j ? 'L' : 'M'}${(j / (nums.length - 1)) * cw},${ch - (q / mx) * ch}`).join(' ')} fill="none" stroke={b.accent} strokeWidth={6 * u} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - g} /></svg> : <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 * u, height: ch }}>{nums.map((q, j) => <div key={j} style={{ flex: 1, height: (q / mx) * ch * P(t, 0.35 + (k * s.sec * 0.5) / n + j * 0.07, 0.5), background: light(b, 0.25 + (0.75 * (j + 1)) / nums.length), borderRadius: 4 * u }} />)}</div>) : pct !== null ? <div style={{ height: 30 * u, background: light(b, 0.14), borderRadius: 6 * u, overflow: 'hidden', margin: `${10 * u}px 0 ${22 * u}px` }}><div style={{ width: `${pct * g}%`, height: '100%', background: `linear-gradient(90deg,${b.accent},${light(b, 0.6)})` }} /></div> : null}
      {!chart && extra && <Fit text={extra} w={cw} max={30 * u} weight={500} color="#7a7590" />}
      {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([X, Y]) => <div key={`${X}${Y}`} style={{ position: 'absolute', [X ? 'right' : 'left']: -8 * u, [Y ? 'bottom' : 'top']: -8 * u, width: 26 * u, height: 26 * u, [X ? 'borderRight' : 'borderLeft']: `${4 * u}px solid ${b.accent}`, [Y ? 'borderBottom' : 'borderTop']: `${4 * u}px solid ${b.accent}` }} />)}</div></At>; })}
    {s.items.slice(0, 3).map((_, k) => <Hit key={k} name="whoosh" at={0.05 + (k * s.sec * 0.5) / n} vol={0.45} />)}</Glow>;
};
const Globe: React.FC<SP> = ({ s, p }) => {
  const { t, W, H, cx, u, v } = useFrame(); const b = p.brand; const rise = P(t, 0.3, 1.1, WHIP); const R = lerp(v ? 330 : 300, v ? 620 : 760, rise) * u; const gy = lerp(H * 0.56, v ? H * 0.78 : H * 1.12, rise); const dots: React.ReactNode[] = []; const spin = t * 0.42;
  for (let la = -78; la <= 78; la += 6) { const c = Math.cos((la * Math.PI) / 180); const n = Math.max(4, Math.round(60 * c)); for (let j = 0; j < n; j++) { const lo = (j / n) * Math.PI * 2 + spin; const z = c * Math.cos(lo); if (z < 0.02) continue; const land = Math.sin(j * 6.283 / n * 3 + la * 0.05) + Math.sin(la * 0.09 + (j * 6.283 / n) * 2) + Math.cos((j * 6.283) / n * 5 - la * 0.07) * 0.6 > 0.1; dots.push(<circle key={`${la}-${j}`} cx={c * Math.sin(lo)} cy={-Math.sin((la * Math.PI) / 180)} r={land ? 0.02 : 0.007} opacity={(land ? 0.95 : 0.5) * (0.25 + z * 0.75)} />); } }
  return <Glow b={b} dark={false}><svg viewBox="-1 -1 2 2" style={{ position: 'absolute', left: cx - R, top: gy - R, width: R * 2, height: R * 2, overflow: 'visible' }}><defs><radialGradient id="gl"><stop offset=".55" stopColor={light(b, 0.12)} /><stop offset="1" stopColor={light(b, 0.4)} /></radialGradient></defs><circle r="1" fill="url(#gl)" opacity=".75" /><g fill={`color-mix(in srgb,${b.accent} 60%,#ee6fc4)`}>{dots}</g></svg>
    <Big s={s} b={b} y={H * (v ? 0.17 : 0.17)} w={W * (v ? 0.86 : 0.8)} h={H * (v ? 0.2 : 0.26)} max={150 * u} dark={false} pull={1.25} />
    {s.items.slice(0, 6).map((it, k) => { const a = -Math.PI * (0.16 + (0.68 * (k + 0.5)) / Math.max(1, Math.min(6, s.items.length))); const d = 0.62 + (k % 2) * 0.24; const e = spring(t, 1 + k * 0.09, 0.5, 0.35); const w = Math.min(W * 0.36, (textEm(it) * 38 + 104) * u); return <At key={k} x={cx + Math.cos(a) * R * d * (v ? 0.85 : 1)} y={gy + Math.sin(a) * R * d} s={e} o={clamp01(e * 2)}><div style={{ height: 72 * u, width: w, borderRadius: 40 * u, background: '#fff', boxShadow: `0 16px 40px ${b.accent}40`, display: 'flex', alignItems: 'center', gap: 14 * u, padding: `0 ${22 * u}px 0 ${12 * u}px`, boxSizing: 'border-box' }}><div style={{ width: 48 * u, height: 48 * u, flex: 'none', borderRadius: '50%', background: `linear-gradient(140deg,${light(b)},${k % 2 ? b.accent2 : b.accent})` }} /><Fit text={it} w={w - 100 * u} max={36 * u} weight={600} color={b.ink} /></div></At>; })}
    <Hit name="whoosh" at={0.2} vol={0.6} />{s.items.slice(0, 6).map((_, k) => <Hit key={k} name="pop" at={1 + k * 0.09} vol={0.35} />)}</Glow>;
};
/** The person shrinks to a live tile inside the graphics. */
const Tile: React.FC<SP> = ({ s, p }) => {
  const { t, W, H, cx, cy, u, v } = useFrame(); const b = p.brand; const n = Math.min(4, Math.max(s.items.length, s.images.length)); const d = (v ? 330 : 330) * u; const m = (v ? 190 : 190) * u; const gap = 34 * u; const row = d + n * (m + gap); const cols = v ? (n === 3 ? 3 : 2) : n; const wv = m * (cols === 3 ? 1.12 : 1.35); const e = P(t, 0, 0.6, WHIP); const vh = (d / (p.speaker.w * 1.9)) / p.speaker.ratio; const vw = vh * p.speaker.ratio; const [up, down] = s.text.includes(' / ') ? s.text.split(' / ') : [s.text, '']; const nUp = parseAccent(up).length; const y = v ? H * 0.42 : cy; const half = (z: string, from: number): FilmScene => ({ ...s, text: z, times: s.times?.slice(from) });
  const px = v ? cx : cx - row / 2 + d / 2;
  return <Glow b={b} dark={false}><Guides xs={[px - d / 2 - 14 * u, px + d / 2 + 14 * u]} ys={[y - d / 2 - 14 * u, y + d / 2 + 14 * u]} />
    <div style={{ position: 'absolute', left: px - d / 2, top: y - d / 2, width: d, height: d, overflow: 'hidden', transform: `scale(${lerp(2.6, 1, e)})`, border: `${6 * u}px solid #fff`, boxSizing: 'border-box', boxShadow: `0 30px 70px ${b.accent}40`, zIndex: 5 }}><Shot p={p} s={s} style={{ left: d / 2 - p.speaker.x * vw, top: d * 0.1 - p.speaker.top * vh, width: vw, height: vh }} /></div>
    {Array.from({ length: n }, (_, k) => { const q = P(t, 0.35 + k * 0.13, 0.6); const x = v ? cx + ((k % cols) - (Math.min(cols, n) - 1) / 2) * (wv + gap) : px + d / 2 + gap + m / 2 + k * (m + gap); const yy = v ? y + d / 2 + m * 0.75 + 50 * u + Math.floor(k / cols) * (m * 0.95 + gap) : y; const w = v ? wv : m; return <At key={k} x={x + (1 - q) * 260 * u} y={yy} o={q} blur={(1 - q) * 12 * u}><div style={{ width: w, height: v ? m * 0.9 : m, background: '#fff', border: `${2 * u}px solid ${light(b, 0.35)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>{s.images[k] ? <Img src={src(s.images[k])} style={{ width: '78%', height: '78%', objectFit: 'contain' }} /> : <Fit text={s.items[k] ?? ''} w={w * 0.8} max={48 * u} weight={600} color={b.ink} />}</div></At>; })}
    <Big s={half(up, 0)} b={b} y={H * (v ? 0.15 : 0.17)} w={W * 0.86} h={H * 0.2} max={170 * u} dark={false} pull={1.12} />{down && <Big s={half(down, nUp)} b={b} y={H * (v ? 0.87 : 0.84)} w={W * 0.86} h={H * 0.2} max={170 * u} dark={false} pull={1.12} />}
    <Hit name="whoosh" at={0} vol={0.6} />{Array.from({ length: n }, (_, k) => <Hit key={k} name="pop" at={0.35 + k * 0.13} vol={0.35} />)}</Glow>;
};
/** A monitor that plays pictures, or the words in items as slides. */
const Screen: React.FC<SP> = ({ s, p }) => {
  const { t, W, H, cx, u, v } = useFrame(); const b = p.brand; const list = s.images.length ? s.images : s.items; const n = Math.max(1, list.length); const k = Math.min(n - 1, Math.floor((t / s.sec) * n)); const since = t - (k * s.sec) / n; const w = v ? W * 0.9 : W * 0.6; const h = w * 0.58; const y = H * (v ? 0.5 : 0.46); const z = 1 + t * 0.018; const words = s.images.length ? '' : list[k] ?? ''; const fit = fitLines(words.split(' '), w * 0.8, h * 0.6, 170 * u, 1.02, 3); const flip = P(t, (k * s.sec) / n, 0.35);
  return <Glow b={b} dark={false}><AbsoluteFill style={{ transform: `scale(${z})` }}>{s.text && <Big s={s} b={b} y={v ? H * 0.2 : H * 0.075} w={W * 0.86} h={H * 0.14} max={(v ? 130 : 84) * u} dark={false} pull={1.1} />}
    <div style={{ position: 'absolute', left: cx - w * 0.09, top: y + h / 2, width: w * 0.18, height: h * 0.24, background: 'linear-gradient(90deg,#b9b7c4,#ecebf2 45%,#a9a6b6)' }} /><div style={{ position: 'absolute', left: cx - w * 0.18, top: y + h * 0.73, width: w * 0.36, height: 16 * u, borderRadius: 8 * u, background: 'linear-gradient(180deg,#f3f2f7,#a19eb0)', boxShadow: '0 26px 40px rgba(30,16,70,.28)' }} />
    <div style={{ position: 'absolute', left: cx - w / 2, top: y - h / 2 + (s.text && !v ? 34 * u : 0), width: w, height: h, borderRadius: 22 * u, background: '#0a0a0e', padding: 14 * u, boxSizing: 'border-box', boxShadow: `0 50px 120px ${b.accent}40, 0 20px 40px rgba(20,10,50,.3)` }}><div style={{ width: '100%', height: '100%', borderRadius: 10 * u, overflow: 'hidden', position: 'relative', background: [b.ink, '#fff', b.accent, '#0c0b12'][k % 4] }}>{s.images.length ? <Img src={src(list[k])} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${lerp(1.18, 1.02, flip) + since * 0.02})` }} /> : <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `translateY(${(1 - flip) * 80 * u}px)`, opacity: flip }}>{fit.lines.map((l, q) => <div key={q} style={{ ...face(k % 2 ? 'serif' : 'plain'), fontWeight: k % 2 ? 400 : 700, fontSize: fit.size, lineHeight: 1.02, color: k % 4 === 1 ? b.ink : '#fff', whiteSpace: 'nowrap' }}>{l.map((j) => words.split(' ')[j]).join(' ')}</div>)}</div>}<AbsoluteFill style={{ background: 'linear-gradient(115deg,rgba(255,255,255,.14),transparent 34%)' }} /></div></div></AbsoluteFill>
    {list.map((_, j) => <Hit key={j} name="shutter" at={(j * s.sec) / n} vol={0.35} />)}</Glow>;
};
/** items: "Title|one line". A stack of pages the camera slides past. */
const Docs: React.FC<SP> = ({ s, p }) => {
  const { t, W, H, cx, u, v } = useFrame(); const b = p.brand; const n = Math.min(5, s.items.length); const w = v ? W * 0.8 : W * 0.4; const h = (v ? 190 : 158) * u; const g = 20 * u; const x = v ? cx : W * 0.7; const total = n * (h + g); const slide = lerp(90, -40, P(t, 0, s.sec, (q) => q)) * u; const y0 = (v ? H * 0.6 : H * 0.5) - total / 2 + slide;
  return <Glow b={b}><Guides dark xs={[x - w / 2 - 24 * u, x + w / 2 + 24 * u]} ys={[H * 0.1, H * 0.9]} />
    <div style={{ position: 'absolute', left: v ? W * 0.07 : W * 0.06, top: 0, width: v ? W * 0.86 : W * 0.38, height: H }}><BigLeft s={s} b={b} y={v ? H * 0.17 : H * 0.5} /></div>
    {s.items.slice(0, 5).map((it, k) => { const [a, c = ''] = it.split('|'); const e = P(t, 0.08 + k * 0.13, 0.55); return <div key={k} style={{ position: 'absolute', left: x - w / 2, top: y0 + k * (h + g) + (1 - e) * 200 * u, width: w, height: h, opacity: e, filter: e < 0.95 ? `blur(${(1 - e) * 14 * u}px)` : undefined, borderRadius: 6 * u, background: `linear-gradient(165deg,#fff,${light(b, 0.1 + k * 0.08)})`, padding: `${28 * u}px ${34 * u}px`, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 10 * u }}><Fit text={a} w={w * 0.86} max={46 * u} weight={600} color={b.ink} />{c && <Fit text={c} w={w * 0.86} max={32 * u} weight={400} color="#5b5570" />}</div>; })}
    {s.items.slice(0, 5).map((_, k) => <Hit key={k} name="click" at={0.08 + k * 0.13} vol={0.4} />)}</Glow>;
};
const BigLeft: React.FC<{ s: FilmScene; b: Brand; y: number }> = ({ s, b, y }) => { const { t, W, H, v, u } = useFrame(); const toks = parseAccent(s.text.replace(/\s\/\s/g, ' ')); if (!toks.length) return null; const f = fitLines(toks.map((k) => k.w), v ? W * 0.86 : W * 0.38, H * (v ? 0.22 : 0.6), 190 * u, 0.98, 4); const when = wordTimes(toks.length, s.sec, s.times); const h = f.lines.length * f.size * 0.98; return <div style={{ position: 'absolute', left: 0, top: y - h / 2, width: '100%', display: 'flex', flexDirection: 'column', alignItems: v ? 'center' : 'flex-start' }}>{f.lines.map((l, li) => <div key={li} style={{ display: 'flex', gap: f.size * 0.18, height: f.size * 0.98, alignItems: 'baseline', whiteSpace: 'nowrap' }}>{l.map((k) => { const q = P(t, when[k], 0.5, GLIDE); return <span key={k} style={{ ...face(toks[k].accent ? 'serif' : 'light'), fontSize: f.size * (toks[k].accent ? 1.12 : 1), lineHeight: 0.98, padding: '0.03em 0.05em 0.15em', backgroundImage: glowA(b), WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', opacity: t < when[k] ? 0 : clamp01(q * 1.7), filter: q < 0.95 ? `blur(${(1 - q) * 18 * u}px)` : undefined, transform: `translateX(${(q - 1) * 120 * u}px)` }}>{toks[k].w}</span>; })}</div>)}</div>; };
/** The button grows from a dot, is pressed, and the name lands above it. */
const End: React.FC<SP> = ({ s, p }) => {
  const { t, W, H, cx, cy, u, v } = useFrame(); const b = p.brand; const label = b.cta || b.url; const grow = spring(t, 0.1, 0.55, 0.3); const up = P(t, 0.85, 0.7, WHIP); const press = pulse(t, 0.78, 9); const lw = Math.min(W * 0.76, (textEm(b.name) * 180 + (b.logo ? 230 : 0)) * u); const ns = Math.min(180 * u, (W * 0.8 - (b.logo ? 220 * u : 0)) / textEm(b.name)); const line = s.text || b.tagline; const url = b.cta ? b.url : ''; const bw = (textEm(label) * 58 + 130) * u;
  return <Glow b={b}><At x={cx} y={lerp(cy, cy - 150 * u, up)} o={up} s={lerp(0.8, 1, up)} blur={(1 - up) * 14 * u}><div style={{ display: 'flex', alignItems: 'center', gap: 34 * u, width: 'max-content', maxWidth: lw * 2 }}>{b.logo && <Logo brand={b} d={180 * u} />}<span style={{ fontFamily: KIT_FONTS.sans, fontWeight: 700, letterSpacing: '-0.055em', fontSize: ns, lineHeight: 1.1, color: '#fff', whiteSpace: 'nowrap' }}>{b.name}</span></div></At>
    {line && <At x={cx} y={cy - 12 * u} o={P(t, 1.15, 0.5)}><div style={{ ...face('serif'), fontSize: Math.min(76 * u, (W * 0.84) / (textEm(line) * 0.8)), color: 'rgba(255,255,255,.86)', whiteSpace: 'nowrap' }}>{parseAccent(line).map((k) => k.w).join(' ')}</div></At>}
    <At x={cx} y={lerp(cy, cy + 128 * u, up)} s={grow * (1 - press * 0.08)}><div style={{ position: 'relative' }}><div style={{ position: 'absolute', inset: `${-34 * u - pulse(t, 0.78, 4) * 40 * u}px`, borderRadius: 50 * u, background: b.accent, opacity: 0.22 }} /><div style={{ position: 'relative', width: bw, height: 118 * u, borderRadius: 24 * u, background: `linear-gradient(165deg,${light(b, 0.45)},${b.accent} 45%,color-mix(in srgb,${b.accent} 78%,#000))`, boxShadow: `inset 0 ${3 * u}px 0 rgba(255,255,255,.5),0 30px 80px ${b.accent}88`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 * u }}><Fit text={label} w={bw * 0.76} max={62 * u} weight={500} color="#fff" style={{ fontStyle: 'oblique 10deg' }} />{v ? null : <ArrowUpRight size={48 * u} color="#fff" />}</div></div></At>
    {url && <At x={cx} y={cy + (v ? 280 : 262) * u} o={P(t, 1.3, 0.5)}><div style={{ fontFamily: KIT_FONTS.sans, fontWeight: 500, letterSpacing: '-0.02em', fontSize: 44 * u, color: 'rgba(255,255,255,.72)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12 * u }}><Check size={36 * u} />{url}</div></At>}
    <Hit name="pop" at={0.1} vol={0.7} /><Hit name="click" at={0.76} vol={0.9} /><Hit name="whoosh" at={0.85} vol={0.6} /><div style={{ display: 'none' }}>{H}</div></Glow>;
};

/* ------------------------------------------------------------- hand-overs -- */
/** The person appears out of a field of dots. */
const Dots: React.FC<{ b: Brand }> = ({ b }) => { const { t, W, H } = useFrame(); if (t > 0.5) return null; const d = Math.min(W, H) / 27; const nx = Math.ceil(W / d); const ny = Math.ceil(H / d); return <svg width={W} height={H} style={{ position: 'absolute', inset: 0, zIndex: 60 }}>{t < 0.1 && <rect width={W} height={H} fill={b.ink} opacity={(1 - t / 0.1) * 0.9} />}{Array.from({ length: nx * ny }, (_, k) => { const x = k % nx; const y = Math.floor(k / nx); const gone = 0.06 + r(Math.floor(x / 3) * 31 + Math.floor(y / 3) * 7) * 0.34 + r(k) * 0.06; return t > gone ? null : <circle key={k} cx={(x + 0.5) * d} cy={(y + 0.5) * d} r={d * 0.42} fill={r(k + 9) > 0.45 ? light(b, 0.55) : b.accent} opacity={0.85} />; })}</svg>; };
/** A horn of colour closes one shot and opens the next. */
const Horn: React.FC<{ b: Brand; at: number; flip?: boolean }> = ({ b, at, flip }) => { const { t, W, H } = useFrame(); const p = clamp01((t - at) / 0.36); if (t < at || p >= 1) return null; const k = flip ? 1 - p : p; const m = H * (0.5 * k ** 1.6); const tip = W * (0.25 + 0.95 * k); return <svg width={W} height={H} style={{ position: 'absolute', inset: 0, zIndex: 60, transform: flip ? 'scaleX(-1)' : undefined }}><defs><linearGradient id={`hn${flip ? 1 : 0}`}><stop offset="0" stopColor={flip ? b.accent2 : b.accent} /><stop offset="1" stopColor={flip ? '#e65ab0' : light(b, 0.75)} /></linearGradient></defs><path d={`M0 ${H / 2 - m * 1.9}C${W * 0.16} ${H / 2 - m * 0.5} ${tip * 0.5} ${H / 2 - m * 0.16} ${tip} ${H / 2}C${tip * 0.5} ${H / 2 + m * 0.16} ${W * 0.16} ${H / 2 + m * 0.5} 0 ${H / 2 + m * 1.9}Z`} fill={`url(#hn${flip ? 1 : 0})`} /></svg>; };

const VIEW: Record<Kind, React.FC<SP>> = { clip: Clip, person: Plain, side: Side, behind: Behind, chips: Chips, rows: Rows, alert: Alert, frames: Frames, title: Title, cards: Cards, globe: Globe, tile: Tile, screen: Screen, docs: Docs, number: NumberCut, end: End };
const onCam = (s?: FilmScene) => !!s && (SPEAKER_ON as readonly string[]).includes(s.kind);
export const SpeakerLaunch: React.FC<SpeakerLaunchProps> = (p) => {
  const scenes = p.scenes as FilmScene[]; const firstOn = scenes.findIndex(onCam); const look = lookOf(p.speaker.look);
  return <SfxProvider value={p.sfx}><AbsoluteFill style={{ background: '#030208' }}>{look ? <LookFilters id="look" look={look} tone={p.speaker.tone} /> : p.speaker.backdrop || p.speaker.room || p.speaker.person ? <EdgeFilter id="look" /> : null}<Reel scenes={scenes} render={(s, i) => { const V = VIEW[s.kind as Kind]; const on = onCam(s); const horn = i % 3 === 1; return <AbsoluteFill><V s={s} p={p} i={i} />{on && i > 0 && i === firstOn && <Dots b={p.brand} />}{on && onCam(scenes[i + 1]) && horn && <Horn b={p.brand} at={s.sec - 0.3} />}{on && onCam(scenes[i - 1]) && (i - 1) % 3 === 1 && <Horn b={p.brand} at={0} flip />}</AbsoluteFill>; }} /></AbsoluteFill></SfxProvider>;
};
