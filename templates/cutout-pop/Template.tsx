import React from 'react';
import { AbsoluteFill, Easing, Img, getStaticFiles, staticFile } from 'remotion';
import { Search } from 'lucide-react';
import { z } from 'zod';
import { clamp01 } from '../design-system/physics';
import { Hit, SfxProvider } from '../motion-kit';
import { DrawnSticker } from '../motion-kit/stickers';
import { FONT_FAMILIES } from '../design-system/fonts';
import { At, type Brand, type FilmScene, GLIDE, Logo, P, Reel, Say, type SayProps, filmSchema, fitLines, lerp, pulse, sc, spring, src, textEm, useFrame } from '../motion-kit/film';

/** cutout-pop: loud flat colour, paper cut-outs, giant words, and a camera that flies through the hole of an O. */
const KINDS = ['word', 'burst', 'dark', 'tape', 'panels', 'grid', 'circles', 'search', 'end'] as const;
export const CutoutPopSchema = filmSchema([...KINDS]);
export type CutoutPopProps = z.infer<typeof CutoutPopSchema>;
export const cutoutPopDefaults: CutoutPopProps = {
  brand: { name: 'YOUR BRAND', tagline: 'Let’s make it *loud.*', url: 'yourbrand.com', cta: 'DM “START”', logo: '', accent: '#F47722', accent2: '#FFD21C', ink: '#141414' },
  scenes: [
    sc('word', 2.4, 'Your idea is *good.*', { mood: 'yellow' }),
    sc('burst', 2.2, 'Really *good.*', { mood: 'orange' }),
    sc('dark', 2.6, 'But nobody can *see* it.', { items: ['cloud'] }),
    sc('tape', 2.6, 'And the website?', { items: ['Still coming soon'] }),
    sc('panels', 3, 'So we do', { items: ['Branding', 'Websites', 'Marketing'] }),
    sc('grid', 2.6, 'Everywhere at *once*', { mood: 'green' }),
    sc('search', 2.8, 'Easy to *find*', { sub: 'your brand near me', mood: 'blue' }),
    sc('circles', 2.6, 'One *team.*', { items: ['Look', 'Site', 'Reach'] }),
    sc('end', 3.4, '', { items: ['Branding', 'Websites', 'Marketing'] }),
  ],
  sfx: true,
};
type SP = { s: FilmScene; b: Brand; i: number };
const INK = { yellow: '#FFD21C', orange: '#F47722', green: '#07513F', blue: '#1D1DFF', pink: '#FF6FB5', red: '#E0231B', cream: '#F6E3C8', dusk: '#25282D', night: '#0E0E0E' } as const;
const CYCLE = ['yellow', 'orange', 'green', 'pink', 'blue', 'cream', 'red'] as const;
const STICK = { balls: 1059 / 413, car: 489 / 1041, cards: 550 / 856, cloud: 557 / 987, eye: 827 / 1102, hibiscus: 1092 / 1090, horse: 959 / 422, lemon: 1062 / 859, lily: 937 / 1077, poppy: 1055 / 994, statue: 1098 / 784, wheel: 1075 / 1096, milk_plain: 1053 / 828, milk_grey: 1053 / 828 } as const;
let kit: Set<string> | null = null;
/** The photo cut-outs are not in the repository; without them the drawn ones play. */
const photo = (name: string) => (kit ??= new Set(getStaticFiles().map((f) => f.name))).has(`cutout-kit/${name}.png`);
const SET = ['lemon', 'poppy', 'car', 'hibiscus', 'balls', 'wheel', 'statue', 'cards', 'lily', 'horse'] as const;
/** mood = a colour name or #hex. brand.accent and accent2 take over orange and yellow. */
const ground = (s: FilmScene, b: Brand, i: number) => { const k = (s.mood || CYCLE[i % CYCLE.length]) as keyof typeof INK; return k === 'orange' ? b.accent : k === 'yellow' ? b.accent2 : INK[k] ?? s.mood; };
const lum = (h: string) => { const c = [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255); return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; };
const on = (bg: string, b: Brand) => (lum(bg) > 0.48 ? b.ink : '#ffffff');
const pop = (bg: string, b: Brand) => { const l = lum(bg); return l > 0.72 ? (bg === b.accent ? '#fff' : INK.red) : l > 0.48 ? '#ffffff' : b.accent2; };
const wob = (t: number, seed: number, amp = 1.4) => Math.sin(Math.floor(t * 8) * 2.399 + seed * 7.13) * amp;
const Big: React.FC<Omit<SayProps, 'accent'>> = (p) => <Say accent="none" serif={false} font={FONT_FAMILIES.dmSans} weight={800} tracking="-0.05em" lead={0.98} {...p} />;

const Ground: React.FC<{ c: string; rays?: string; spin?: number; y?: number; children?: React.ReactNode }> = ({ c, rays, spin = 0, y, children }) => {
  const { W, H } = useFrame(); const R = Math.hypot(W, H); const dots = lum(c) > 0.3 ? 'rgba(0,0,0,.14)' : 'rgba(255,255,255,.09)'; const m = 'linear-gradient(200deg,#000,transparent 46%)';
  return (
    <AbsoluteFill style={{ background: c, overflow: 'hidden' }}>
      {rays && <div style={{ position: 'absolute', left: W / 2 - R, top: (y ?? H / 2) - R, width: R * 2, height: R * 2, transform: `rotate(${spin}deg)`, background: `repeating-conic-gradient(${rays} 0deg 10deg,transparent 10deg 20deg)` }} />}
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(circle,${dots} 0 4.6px,transparent 5.2px)`, backgroundSize: '17px 17px', WebkitMaskImage: m, maskImage: m }} />
      {children}
    </AbsoluteFill>
  );
};
/** A sticker, by name or by the k-th picture the user gave. Wobbles at 8 fps like handled paper. */
const Cut: React.FC<{ s: FilmScene; k: number; n?: string; x: number; y: number; d: number; rot?: number; at?: number; from?: [number, number]; z?: number }> = ({ s, k, n, x, y, d, rot = 0, at = 0, from = [0, 0], z }) => {
  const { t } = useFrame(); const p = spring(t, at, 0.5, 0.34); const name = (n && n in STICK ? n : SET[k % SET.length]) as keyof typeof STICK; const own = s.images.length ? s.images[k % s.images.length] : '';
  const ratio = own ? 1 : STICK[name]; const w = ratio > 1 ? d / ratio : d;
  return <At x={x + from[0] * (1 - p)} y={y + from[1] * (1 - p)} rot={rot + wob(t, k) + (1 - p) * 40} s={lerp(0.15, 1, p)} o={t < at ? 0 : 1} z={z}>{!own && !photo(name) ? <DrawnSticker name={name} d={d * 0.92} /> : <Img src={own ? src(own) : staticFile(`cutout-kit/${name}.png`)} style={{ display: 'block', width: own ? d : w, height: own ? d : w * ratio, objectFit: 'contain', maxWidth: 'none', filter: 'drop-shadow(0 12px 9px rgba(0,0,0,.27))' }} />}</At>;
};
const rays = (c: string) => (lum(c) > 0.6 ? '#ffbd00' : lum(c) > 0.35 ? 'rgba(255,255,255,.17)' : 'rgba(255,255,255,.07)');

const Word: React.FC<SP> = ({ s, b, i }) => {
  const { t, W, H, v, u, cx } = useFrame(); const c = ground(s, b, i); const cam = lerp(1.1, 1, P(t, 0, 0.9)) + t * 0.014;
  return <Ground c={c}><AbsoluteFill style={{ transform: `scale(${cam})` }}>
    <Big text={s.text} sec={s.sec} times={s.times} at={0.02} mode="stretch" x={cx} y={v ? H * 0.33 : H * 0.32} w={W * 0.9} h={H * (v ? 0.44 : 0.56)} max={(v ? 330 : 380) * u} color={on(c, b)} accentColor={pop(c, b)} />
    <Cut s={s} k={i} n={s.items[0] ?? 'milk_plain'} x={cx} y={v ? H * 0.76 : H * 0.9} d={(v ? 760 : 560) * u} at={0.12} from={[0, 500 * u]} z={4} />
    {s.sub ? <Big text={s.sub} sec={s.sec} at={0.7} mode="rise" x={v ? cx : W * 0.8} y={v ? H * 0.95 : H * 0.86} w={W * (v ? 0.86 : 0.3)} h={H * 0.08} max={70 * u} color={on(c, b)} /> : null}
  </AbsoluteFill><Hit name="impact" at={0.1} /><Hit name="pop" at={0.32} /></Ground>;
};
const Burst: React.FC<SP> = ({ s, b, i }) => {
  const { t, W, H, v, u, cx, cy } = useFrame(); const c = ground(s, b, i);
  const spots: Array<[number, number, number, number]> = v ? [[0.17, 0.14, 330, -14], [0.82, 0.13, 350, 12], [0.79, 0.86, 480, -6], [0.14, 0.82, 340, 9], [0.47, 0.94, 300, 16], [0.5, 0.06, 280, 0]] : [[0.12, 0.26, 330, -14], [0.88, 0.25, 360, 12], [0.86, 0.82, 520, -6], [0.08, 0.76, 380, 9], [0.66, 0.05, 260, 0]];
  return <Ground c={c} rays={rays(c)} spin={t * 14}><AbsoluteFill style={{ transform: `scale(${1 + t * 0.02 + 0.05 * pulse(t, 0.3)})` }}>
    {spots.map(([x, y, d, r], k) => <Cut key={k} s={s} k={k} x={W * x} y={H * y} d={d * u} rot={r} at={0.05 + k * 0.06} from={[(cx - W * x) * 0.8, (cy - H * y) * 0.8]} z={2} />)}
    <div style={{ position: 'absolute', inset: 0, zIndex: 5 }}><Big text={s.text} sec={s.sec} times={s.times} mode="slam" x={cx} y={cy} w={W * (v ? 0.9 : 0.74)} h={H * (v ? 0.5 : 0.72)} max={(v ? 330 : 370) * u} color="#fff" accentColor="#fff" shadow={`drop-shadow(0 ${10 * u}px 0 ${b.ink}) drop-shadow(0 18px 20px rgba(0,0,0,.28))`} /></div>
  </AbsoluteFill>{spots.map((_, k) => <Hit key={k} name="pop" at={0.08 + k * 0.06} vol={0.5} />)}<Hit name="impact" at={0.2} /></Ground>;
};
const Dark: React.FC<SP> = ({ s, b, i }) => {
  const { t, W, H, v, u, cx } = useFrame();
  return <Ground c={INK.dusk}><AbsoluteFill style={{ transform: `scale(${1 + t * 0.02})` }}>
    <Big text={s.text} sec={s.sec} times={s.times} mode="rise" x={cx} y={v ? H * 0.27 : H * 0.23} w={W * 0.86} h={H * (v ? 0.3 : 0.3)} max={190 * u} color="#fff" accentColor={b.accent2} />
    <Cut s={s} k={i} n="milk_grey" x={cx} y={v ? H * 0.68 : H * 0.7} d={(v ? 620 : 500) * u} at={0.1} from={[0, 200]} />
    <Cut s={{ ...s, images: [] }} k={i + 1} n={s.items[0] ?? 'cloud'} x={cx + lerp(W * 0.7, 30 * u, P(t, 0.35, 1.3, GLIDE))} y={v ? H * 0.57 : H * 0.55} d={(v ? 780 : 660) * u} at={0.2} z={4} />
  </AbsoluteFill><Hit name="slide" at={0.4} /></Ground>;
};
const Tape: React.FC<SP> = ({ s, b, i }) => {
  const { t, W, H, v, u, cx } = useFrame(); const [w, h] = v ? [W * 0.84, H * 0.46] : [W * 0.56, H * 0.56]; const y = v ? H * 0.6 : H * 0.62; const line = (s.items[0] ?? 'Coming soon').toUpperCase(); const L = Array.from({ length: Math.ceil((W * 2.4) / (textEm(line) * 84 * u + 130 * u)) }, () => line).join('  ×  ');
  return <Ground c={INK.dusk}>
    <Big text={s.text} sec={s.sec} times={s.times} mode="rise" x={cx} y={v ? H * 0.2 : H * 0.17} w={W * 0.86} h={H * 0.2} max={170 * u} color="#fff" accentColor={b.accent2} />
    <At x={cx} y={y} s={spring(t, 0.12, 0.5)} rot={wob(t, i, 0.6)}><div style={{ width: w, height: h, borderRadius: 22 * u, overflow: 'hidden', background: '#E9E8E1', boxShadow: '0 40px 80px rgba(0,0,0,.4)' }}><div style={{ height: 60 * u, background: '#fff', display: 'flex', alignItems: 'center', gap: 12 * u, paddingLeft: 26 * u }}>{[0, 1, 2].map((k) => <div key={k} style={{ width: 18 * u, height: 18 * u, borderRadius: 20, background: '#c9c8c2' }} />)}</div>{s.images[0] ? <Img src={src(s.images[0])} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ margin: `${h * 0.55}px auto 0`, width: w * 0.5, height: 20 * u, borderRadius: 20, background: '#cfcdc4' }}><div style={{ width: `${88 * P(t, 0.4, s.sec, GLIDE)}%`, height: '100%', borderRadius: 20, background: '#77756d' }} /></div>}</div></At>
    {[[-9, 0.86, 1], [7, 1.02, -1]].map(([r, at, dir], k) => <div key={k} style={{ position: 'absolute', left: -W * 0.7, width: W * 2.4, top: y - 60 * u + (k ? 90 : -70) * u, height: 124 * u, background: b.accent2, transform: `rotate(${r}deg) translateX(${dir * (W * 2.4 * (1 - P(t, at, 0.4)) + t * 60 * u)}px)`, display: 'flex', alignItems: 'center', whiteSpace: 'pre', fontFamily: FONT_FAMILIES.dmSans, fontWeight: 800, letterSpacing: '-0.02em', fontSize: 84 * u, color: b.ink, boxShadow: '0 14px 26px rgba(0,0,0,.35)' }}>{L}</div>)}
    <Hit name="whip" at={0.9} /><Hit name="thump" at={1.1} />
  </Ground>;
};
const Panels: React.FC<SP> = ({ s, b, i }) => {
  const { t, W, H, v, u, cx } = useFrame(); const it = s.items.slice(0, 4); const n = it.length || 1; const top = s.text ? (v ? H * 0.17 : H * 0.24) : 0; const cs = [INK.green, b.accent, INK.blue, INK.pink]; const step = Math.min(0.45, (s.sec * 0.5) / n);
  return <Ground c={INK.cream}>
    {s.text ? <Big text={s.text} sec={s.sec} times={s.times} mode="rise" x={cx} y={top / 2} w={W * 0.86} h={top * 0.7} max={150 * u} color={b.ink} accentColor={INK.red} /> : null}
    {it.map((name, k) => { const p = P(t, 0.35 + k * step, 0.45); const [w, h] = v ? [W, (H - top) / n] : [W / n, H - top]; const [x, y] = v ? [0, top + k * h] : [k * w, top]; const fg = on(cs[k], b); const fs = Math.min(v ? h * 0.3 : 130 * u, (v ? w * 0.52 : w * 0.84) / textEm(name)); return (
      <div key={k} style={{ position: 'absolute', left: x, top: y, width: w + 1, height: h + 1, background: cs[k], overflow: 'hidden', transform: v ? `translateX(${(1 - p) * (k % 2 ? W : -W)}px)` : `translateY(${(1 - p) * H}px)` }}>
        <div style={{ position: 'absolute', left: v ? w * 0.06 : 0, width: v ? w * 0.55 : w, top: v ? 0 : h * 0.09, height: v ? h : undefined, display: 'flex', alignItems: 'center', justifyContent: v ? 'flex-start' : 'center', fontFamily: FONT_FAMILIES.dmSans, fontWeight: 800, letterSpacing: '-0.05em', fontSize: fs, color: fg }}>{name}</div>
        <Cut s={s} k={k + i} x={v ? w * 0.79 : w / 2} y={v ? h * 0.52 : h * 0.62} d={v ? h * 0.82 : Math.min(w * 0.8, h * 0.62)} at={0.5 + k * step} from={[0, 200]} rot={k % 2 ? 6 : -6} />
      </div>); })}
    {it.map((_, k) => <Hit key={k} name="thump" at={0.4 + k * step} />)}
  </Ground>;
};
const Grid: React.FC<SP> = ({ s, b, i }) => {
  const { t, W, H, v, u, cx, cy } = useFrame(); const c = ground(s, b, i); const d = (v ? 330 : 310) * u; const cs = [b.accent2, INK.red, INK.pink, INK.cream, INK.blue, b.accent, '#7FC4F0', INK.green];
  const words = s.text.replace(/\*/g, '').split(' '); const f = fitLines(words, W * 0.86, H * 0.3, 260 * u, 1.05, 3); const band = Math.max(300 * u, f.lines.length * f.size * 1.15 + 70 * u);
  return <Ground c={c}>
    <div style={{ position: 'absolute', left: cx, top: cy, transform: `rotate(-8deg) scale(${lerp(1.35, 1.06, P(t, 0, 0.9))})` }}>{Array.from({ length: 63 }, (_, k) => { const [x, y] = [(k % 9) - 4, Math.floor(k / 9) - 3]; const p = spring(t, 0.02 + (Math.abs(x) + Math.abs(y)) * 0.045, 0.4); return Math.abs(x * d) > W * 0.85 || Math.abs(y * d) > H * 0.8 ? null : <div key={k} style={{ position: 'absolute', left: x * d * 1.06 - d / 2 + (y % 2 ? -1 : 1) * t * 70 * u, top: y * d * 1.06 - d / 2, width: d, height: d, borderRadius: 30 * u, background: cs[(k * 5 + 3) % 8], transform: `scale(${p})`, overflow: 'hidden' }}><Cut s={s} k={k * 3 + 1} x={d / 2} y={d / 2} d={d * 0.8} at={-1} rot={(k % 5) * 5 - 10} /></div>; })}</div>
    <div style={{ position: 'absolute', left: -W * 0.2, width: W * 1.4, top: cy - band / 2, height: band, transform: 'rotate(-8deg)' }}><div style={{ width: '100%', height: '100%', background: b.ink, transform: `scaleX(${P(t, 0.2, 0.4)})`, transformOrigin: '0 50%' }} /></div>
    <div style={{ position: 'absolute', inset: 0, transform: 'rotate(-8deg)' }}><Big text={s.text} sec={s.sec} times={s.times} at={0.4} mode="rise" lead={1.05} x={cx} y={cy} w={W * 0.86} h={H * 0.3} max={260 * u} color="#fff" accentColor={b.accent2} /></div>
    <Hit name="whip" at={0.3} /><Hit name="flick" at={0.05} />
  </Ground>;
};
const Circles: React.FC<SP> = ({ s, b }) => {
  const { t, W, H, v, u, cx } = useFrame(); const R = (v ? 330 : 280) * u; const cy = v ? H * 0.5 : H * 0.56; const p = spring(t, 0.05, 0.9, 0.2); const cs = [INK.blue, INK.green, b.accent]; const tw = R * 2.05;
  return <Ground c={INK.cream}>{[0, 1, 2].map((k) => { const a = -Math.PI / 2 + (k * Math.PI * 2) / 3 + t * 0.05; const d = lerp(W * 0.8, R * 0.62, p); const [x, y] = [cx + Math.cos(a) * d, cy + Math.sin(a) * d]; return <React.Fragment key={k}><div style={{ position: 'absolute', left: x - R, top: y - R, width: R * 2, height: R * 2, borderRadius: '50%', background: cs[k], mixBlendMode: 'multiply' }} />{s.items[k] ? <At x={cx + Math.cos(a) * R * (v ? 0.9 : 1.62)} y={cy + Math.sin(a) * R * (v ? (k ? 2.3 : 1.86) : k ? 1.1 : 1.62)} o={P(t, 0.7 + k * 0.1, 0.3)} z={5}><div style={{ background: '#fff', color: b.ink, boxShadow: '0 10px 24px rgba(0,0,0,.22)', borderRadius: 60, padding: `${10 * u}px ${30 * u}px ${15 * u}px`, fontFamily: FONT_FAMILIES.dmSans, fontWeight: 800, letterSpacing: '-0.04em', fontSize: 58 * u, whiteSpace: 'nowrap' }}>{s.items[k]}</div></At> : null}</React.Fragment>; })}
    <div style={{ position: 'absolute', inset: 0, zIndex: 6 }}><Big text={s.text} sec={s.sec} times={s.times} at={0.45} mode="slam" x={cx} y={cy} w={tw} h={R * 1.3} max={230 * u} color="#fff" accentColor="#fff" shadow={`drop-shadow(0 6px 14px rgba(0,0,0,.4))`} /></div><Hit name="slide" at={0.2} /><Hit name="impact" at={0.5} /></Ground>;
};
const SearchScene: React.FC<SP> = ({ s, b, i }) => {
  const { t, W, H, v, u, cx } = useFrame(); const c = ground(s, b, i); const q = s.sub || b.name.toLowerCase(); const w = v ? W * 0.88 : W * 0.62; const n = Math.floor(clamp01((t - 0.5) / Math.min(1.2, s.sec * 0.4)) * q.length); const y = v ? H * 0.52 : H * 0.6; const hit = 0.65 + Math.min(1.2, s.sec * 0.4);
  return <Ground c={c}><Big text={s.text} sec={s.sec} times={s.times} mode="stretch" x={cx} y={v ? H * 0.28 : H * 0.27} w={W * 0.88} h={H * 0.3} max={260 * u} color={on(c, b)} accentColor={pop(c, b)} />
    <At x={cx} y={y} s={spring(t, 0.2, 0.5) + 0.05 * pulse(t, hit)} rot={-2}><div style={{ width: w, height: 170 * u, borderRadius: 100 * u, background: '#fff', boxShadow: '0 24px 50px rgba(0,0,0,.28)', display: 'flex', alignItems: 'center', gap: 28 * u, padding: `0 ${54 * u}px`, boxSizing: 'border-box', fontFamily: FONT_FAMILIES.dmSans, fontWeight: 700, letterSpacing: '-0.04em', fontSize: Math.min(84 * u, (w - 240 * u) / textEm(q)), color: INK.night, whiteSpace: 'pre' }}><Search size={82 * u} strokeWidth={3} color={INK.night} />{q.slice(0, n)}<span style={{ borderLeft: `${6 * u}px solid ${INK.blue}`, height: 84 * u, opacity: Math.floor(t * 3) % 2 ? 0 : 1 }} /></div></At>
    {[0, 1, 2].map((k) => <Cut key={k} s={s} k={i + k * 3} x={W * [0.2, 0.52, 0.82][k]} y={v ? H * [0.74, 0.86, 0.72][k] : H * [0.86, 0.9, 0.85][k]} d={(v ? 370 : 300) * u} at={hit + k * 0.08} from={[0, 400]} rot={[-8, 5, 9][k]} />)}
    {Array.from({ length: 6 }, (_, k) => <Hit key={k} name="tick" at={0.55 + k * 0.17} vol={0.7} />)}<Hit name="pop" at={hit} /></Ground>;
};
const End: React.FC<SP> = ({ s, b, i }) => {
  const { t, W, H, v, u, cx, cy } = useFrame(); const c = b.accent; const top = v ? H * 0.34 : H * 0.3; const bw = v ? W * 0.84 : W * 0.5; const spots: Array<[number, number, number, number]> = v ? [[0.14, 0.12, 330, -12], [0.86, 0.13, 340, 10], [0.14, 0.86, 380, 6], [0.84, 0.87, 420, -8], [0.5, 0.95, 280, 4]] : [[0.09, 0.2, 320, -12], [0.91, 0.2, 340, 10], [0.09, 0.8, 380, 6], [0.9, 0.82, 440, -8]]; const fs = Math.min(230 * u, (bw - 90 * u) / textEm(b.name)); const ctaAt = 1.1; const pw = s.items.slice(0, 3);
  return <Ground c={c} rays="rgba(255,255,255,.16)" spin={t * 7} y={top}>
    {spots.map(([x, y, d, r], k) => <Cut key={k} s={s} k={k + i} x={W * x} y={H * y} d={d * u} rot={r} at={0.15 + k * 0.07} from={[(cx - W * x) * 0.7, (cy - H * y) * 0.7]} />)}
    <At x={cx} y={top} s={lerp(2.4, 1, P(t, 0, 0.4)) + 0.04 * pulse(t, 0.35)} rot={wob(t, 2, 0.5) - 1.5} z={5}>{b.logo ? <div style={{ width: bw, height: 330 * u, borderRadius: 40 * u, background: b.ink, border: `${9 * u}px solid #fff`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 24px 40px rgba(0,0,0,.3)' }}><Logo brand={b} d={280 * u} /></div> : <div style={{ borderRadius: 40 * u, background: b.ink, color: '#fff', border: `${9 * u}px solid #fff`, padding: `${24 * u}px ${44 * u}px ${40 * u}px`, fontFamily: FONT_FAMILIES.dmSans, fontWeight: 800, letterSpacing: '-0.055em', fontSize: fs, lineHeight: 1, whiteSpace: 'nowrap', boxShadow: '0 24px 40px rgba(0,0,0,.3)' }}>{b.name}</div>}</At>
    <div style={{ position: 'absolute', left: 0, width: W, top: top + 190 * u, display: 'flex', justifyContent: 'center', gap: 16 * u, zIndex: 5 }}>{pw.map((n, k) => <div key={k} style={{ transform: `scale(${spring(t, 0.5 + k * 0.1, 0.4)})`, background: [INK.green, INK.blue, b.ink][k], color: '#fff', borderRadius: 60, padding: `${9 * u}px ${26 * u}px ${13 * u}px`, fontFamily: FONT_FAMILIES.dmSans, fontWeight: 700, letterSpacing: '-0.03em', fontSize: Math.min(46 * u, (W * 0.86) / (textEm(pw.join('')) + pw.length * 1.6)), whiteSpace: 'nowrap' }}>{n}</div>)}</div>
    <At x={cx} y={top + 385 * u} s={spring(t, ctaAt, 0.5) + 0.04 * pulse(t, s.sec * 0.62)} z={6}><div style={{ background: '#fff', borderRadius: 100, padding: `${26 * u}px ${70 * u}px ${34 * u}px`, fontFamily: FONT_FAMILIES.dmSans, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1, fontSize: Math.min(104 * u, (W * 0.7) / textEm(b.cta || b.url)), color: b.ink, whiteSpace: 'nowrap', boxShadow: '0 20px 40px rgba(0,0,0,.25)' }}>{b.cta || b.url}</div></At>
    <div style={{ position: 'absolute', inset: 0, zIndex: 6 }}><Big text={s.text || b.tagline} sec={s.sec} times={s.times} at={ctaAt + 0.25} mode="rise" x={cx} y={top + 530 * u} w={W * (v ? 0.86 : 0.56)} h={110 * u} max={78 * u} color={b.ink} accentColor="#fff" />{b.url && b.cta ? <At x={cx} y={top + 625 * u} o={P(t, ctaAt + 0.6, 0.3)}><div style={{ fontFamily: FONT_FAMILIES.dmSans, fontWeight: 700, letterSpacing: '-0.03em', fontSize: 48 * u, color: b.ink, whiteSpace: 'nowrap' }}>{b.url}</div></At> : null}</div>
    <Hit name="impact" at={0.25} /><Hit name="pop" at={ctaAt} /><Hit name="click" at={s.sec * 0.62} />
  </Ground>;
};
const VIEW: Record<(typeof KINDS)[number], React.FC<SP>> = { word: Word, burst: Burst, dark: Dark, tape: Tape, panels: Panels, grid: Grid, circles: Circles, search: SearchScene, end: End };

/** The O: a paper ring drops in at the end of a shot and the camera flies through its hole into the next one. */
const FLY = 0.5; const EASE = Easing.bezier(0.7, 0, 0.55, 1);
const Shot: React.FC<{ s: FilmScene; i: number; last: boolean; b: Brand; children: React.ReactNode }> = ({ s, i, last, b, children }) => {
  const { t, W, H, u, cx, cy } = useFrame(); const D = 250 * u; const hole = D * 0.27; const big = Math.hypot(W, H) / 2 / hole + 0.4; const zoom = (p: number) => Math.exp(Math.log(big) * p); const viaO = (k: number) => k % 2 === 1;
  const out = s.sec; let style: React.CSSProperties = {};
  if (i > 0 && t < FLY) { // arriving
    if (viaO(i)) style = { clipPath: `circle(${hole * zoom(P(t, 0, FLY, EASE))}px at 50% 50%)`, transform: undefined };
    else { const p = P(t, 0, 0.36); style = { transform: `translateX(${(1 - p) * W * (i % 4 ? 1 : -1)}px)`, filter: p < 0.9 ? `blur(${(1 - p) * 12}px)` : undefined }; }
  }
  const leaving = !last && viaO(i + 1); const z = leaving && t >= out ? zoom(P(t, out, FLY, EASE)) : 1; const slide = !last && !viaO(i + 1) ? P(t, out, 0.36) : 0; const drop = spring(t, out - 0.42, 0.36, 0.3);
  const inner = i > 0 && viaO(i) ? lerp(0.72, 1, P(t, 0, FLY + 0.2, GLIDE)) : 1;
  return <AbsoluteFill style={style}><AbsoluteFill style={{ transform: `translateX(${-slide * W * ((i + 1) % 4 ? 1 : -1)}px) scale(${z * inner})` }}>{children}
    {leaving && t > out - 0.42 ? <div style={{ position: 'absolute', zIndex: 80, left: cx - D / 2, top: cy - D / 2, width: D, height: D, borderRadius: '50%', boxSizing: 'border-box', border: `${D / 2 - hole}px solid ${i % 4 ? b.accent2 : '#fff'}`, transform: `translateY(${(1 - drop) * -H * 0.7}px) rotate(${(1 - drop) * 90}deg)`, boxShadow: '0 20px 40px rgba(0,0,0,.35)' }} /> : null}
  </AbsoluteFill>{leaving ? <Hit name="whip" at={out + 0.2} /> : null}{!leaving && !last ? <Hit name="whoosh" at={out + 0.1} /> : null}</AbsoluteFill>;
};
export const CutoutPop: React.FC<CutoutPopProps> = ({ brand, scenes, sfx }) => (
  <SfxProvider value={sfx}><AbsoluteFill style={{ background: brand.ink }}><Reel scenes={scenes as FilmScene[]} over={FLY} render={(s, i) => { const V = VIEW[s.kind as (typeof KINDS)[number]]; return <Shot s={s} i={i} last={i === scenes.length - 1} b={brand}><V s={s} b={brand} i={i} /></Shot>; }} /></AbsoluteFill></SfxProvider>
);
