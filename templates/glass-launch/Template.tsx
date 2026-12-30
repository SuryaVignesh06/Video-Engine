import React from 'react';
import { AbsoluteFill, Img } from 'remotion';
import { ArrowUp, CalendarDays, ChartNoAxesColumn, Check, Clapperboard, Clock, FileText, Folder, Globe, Image as Pic, type LucideIcon, Mail, Megaphone, MessageSquare, Palette, Search, ShoppingBag, Smartphone, Sparkles, TriangleAlert, Users, Wallet } from 'lucide-react';
import { z } from 'zod';
import { clamp01, seededRandom } from '../design-system/physics';
import { Hit, KIT_FONTS, SfxProvider } from '../motion-kit';
import { At, type Brand, type FilmScene, Fit, GLIDE, IN, Logo, P, Pointer, Reel, Say, WHIP, filmSchema, lerp, pulse, sc, spring, src, useFrame, walk } from '../motion-kit/film';

/** glass-launch: white space, warm light, glass tiles with a glowing rim, and one cursor that does the acting. */
const KINDS = ['words', 'list', 'alerts', 'number', 'reveal', 'grid', 'phone', 'prompt', 'end'] as const;
export const GlassLaunchSchema = filmSchema([...KINDS]);
export type GlassLaunchProps = z.infer<typeof GlassLaunchSchema>;
export const glassLaunchDefaults: GlassLaunchProps = {
  brand: { name: 'Your Brand', tagline: 'Work that *feels* lighter.', url: 'yourbrand.com', cta: 'Try it today', logo: '', accent: '#E8683C', accent2: '#F6B95A', ink: '#162E3D' },
  scenes: [
    sc('words', 2.6, 'Your work lives *everywhere.*', { items: ['Email', 'Files', 'Calendar', 'Chats', 'Photos', 'Notes'] }),
    sc('list', 3.2, 'And it all feels', { items: ['Scattered', 'Too slow', 'Hard to find', 'Out of date'] }),
    sc('alerts', 2.8, 'So things get *missed.*', { items: ['Reply overdue', 'File not found', 'Meeting moved', 'Draft not sent', 'Link expired'] }),
    sc('reveal', 3, 'Meet *Your Brand*'),
    sc('grid', 2.8, 'One *calm* place for all of it', { items: ['Email', 'Files', 'Calendar', 'Chats', 'Photos', 'Notes'] }),
    sc('prompt', 3.8, 'Just *ask*', { sub: 'What needs me today?', items: ['Two replies are waiting', 'The 3 pm call moved to 4', 'Your draft is ready to send'] }),
    sc('phone', 3.2, 'You stay in *control*', { items: ['Reply to Maya', 'Send the draft', 'Book the room'], sub: 'Approve' }),
    sc('number', 2.8, 'things in one place', { value: 6, items: ['Email', 'Files', 'Calendar', 'Chats', 'Photos', 'Notes'] }),
    sc('end', 3.6, ''),
  ],
  sfx: true,
};

type SP = { s: FilmScene; b: Brand };
/** An icon only when the word really means it; otherwise the card shows the word itself. */
const ICONS: Array<[RegExp, LucideIcon]> = [[/mail|inbox|reply/i, Mail], [/file|folder|drive|document/i, Folder], [/calendar|meeting|booking|event|date/i, CalendarDays], [/chat|message|talk|support|comment|dm/i, MessageSquare], [/photo|image|picture|gallery|design/i, Pic], [/note|invoice|report|paper|content|blog|script|form/i, FileText], [/web|site|online|global/i, Globe], [/search|seo|find/i, Search], [/video|reel|film|edit/i, Clapperboard], [/market|ads|campaign|promo/i, Megaphone], [/brand|logo|art|style|colou?r/i, Palette], [/pay|money|price|sale|billing|finance|bank/i, Wallet], [/people|team|client|customer|user|lead/i, Users], [/phone|call|app|mobile/i, Smartphone], [/shop|store|order|cart|product/i, ShoppingBag], [/data|growth|analytic|chart|stat/i, ChartNoAxesColumn], [/ai|magic|auto/i, Sparkles], [/time|clock|schedule/i, Clock]];
const PLAIN = [Mail, Folder, CalendarDays, MessageSquare, Pic, FileText];
const iconFor = (s: string) => ICONS.find(([re]) => re.test(s))?.[1];
const hot = (b: Brand) => `linear-gradient(95deg,${b.accent},${b.accent2})`;
const rim = (b: Brand) => `linear-gradient(100deg,${b.accent} 0%,${b.accent2} 45%,#fff0c4 62%,${b.accent2} 78%,${b.accent} 100%)`;
const r = (n: number) => seededRandom(n * 97 + 13)();

/** Warm paper-white light that never sits still. */
const Air: React.FC<{ b: Brand; k?: number; children: React.ReactNode }> = ({ b, k = 1, children }) => {
  const { t, W, H } = useFrame();
  const blob = (x: number, y: number, c: string, o: number, d: number) => <div style={{ position: 'absolute', left: W * x - (d * W) / 2, top: H * y - (d * W) / 2, width: d * W, height: d * W, opacity: o * k, background: `radial-gradient(closest-side,${c},transparent)` }} />;
  return (
    <AbsoluteFill style={{ background: '#FDFCF9', overflow: 'hidden' }}>
      {blob(0.12 + Math.sin(t * 0.5) * 0.04, 0.16, b.accent2, 0.3, 0.9)}
      {blob(0.9, 0.84 + Math.cos(t * 0.4) * 0.03, b.accent, 0.17, 0.95)}
      {blob(0.82, 0.08, '#cfe3f3', 0.5, 0.7)}
      {children}
    </AbsoluteFill>
  );
};
/** Slab with real edges: stacked layers in 3D. */
const Slab: React.FC<{ w: number; h: number; rad: number; b: Brand; depth?: number; rx?: number; ry?: number; rz?: number; glow?: number; face?: string; children?: React.ReactNode }> = ({ w, h, rad, b, depth = 30, rx = 0, ry = 0, rz = 0, glow = 0, face = 'linear-gradient(150deg,#fff,#f5f3ee)', children }) => {
  const n = Math.max(5, Math.round(depth / 3));
  return (
    <div style={{ position: 'relative', width: w, height: h }}>
      {glow > 0 && <div style={{ position: 'absolute', inset: -Math.max(w, h) * 0.5, opacity: glow, background: `radial-gradient(closest-side,${b.accent}99,${b.accent2}55 48%,transparent)` }} />}
      <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `perspective(2200px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)` }}>
        {Array.from({ length: n }, (_, i) => <div key={i} style={{ position: 'absolute', inset: 0, borderRadius: rad, background: rim(b), filter: `brightness(${lerp(0.84, 1.06, i / n)})`, transform: `translateZ(${(i / n - 1) * depth}px)` }} />)}
        <div style={{ position: 'absolute', inset: 0, borderRadius: rad, background: face, overflow: 'hidden', boxShadow: `inset 0 0 0 2px rgba(255,255,255,.9), inset 0 -14px 40px ${b.accent2}2e`, transform: 'translateZ(.5px)' }}>{children}</div>
      </div>
    </div>
  );
};
/** A picture, or drawn art with an icon when no picture was given. */
const Card: React.FC<{ i: number; s: FilmScene; b: Brand; w: number; h: number; rad?: number; label?: boolean }> = ({ i, s, b, w, h, rad = 26, label }) => {
  const pic = s.images.length ? s.images[i % s.images.length] : '';
  const name = s.items.length ? s.items[i % s.items.length] : '';
  const I = name ? iconFor(name) : PLAIN[i % PLAIN.length];
  const tone = [[b.accent2, '#fff3d9'], ['#a9cdec', '#eef6fd'], [b.accent, '#ffe3d3'], ['#b9d9a9', '#f1f8ea'], ['#c9c3ea', '#f3f1fd']][i % 5];
  return (
    <div style={{ width: w, height: h, borderRadius: rad, overflow: 'hidden', position: 'relative', background: `linear-gradient(145deg,${tone[1]},${tone[0]})`, boxShadow: '0 24px 60px rgba(22,46,61,.16), inset 0 0 0 1.5px rgba(255,255,255,.8)' }}>
      {pic ? <Img src={src(pic)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: h * 0.08 }}>
          {I ? <I size={Math.min(w, h) * 0.34} color={b.ink} strokeWidth={1.7} /> : null}
          {(label || !I) && name ? <Fit text={name} w={w * 0.84} max={h * (I ? 0.17 : 0.24)} color={b.ink} weight={600} /> : null}
        </div>
      )}
    </div>
  );
};

const Words: React.FC<SP> = ({ s, b }) => {
  const { t, W, H, v, u, safe, cx, cy } = useFrame();
  const n = s.items.length || s.images.length ? (v ? 8 : 9) : 0;
  const c = walk(t, [[0, W * 1.05, H * 0.9], [0.9, W * 0.72, H * (v ? 0.66 : 0.72)], [s.sec, W * 0.6, H * (v ? 0.7 : 0.78)]]);
  return (
    <Air b={b}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + 0.35; const z = 0.7 + r(i) * 0.6; const p = P(t, 0.05 + i * 0.05, 1.1, GLIDE); const far = lerp(1.5, 1, p) + t * 0.035 * z;
        const w = 230 * u * z * (v ? 0.95 : 1.05);
        return <At key={i} x={cx + Math.cos(a) * W * (v ? 0.4 : 0.41) * far} y={cy + Math.sin(a) * H * (v ? 0.385 : 0.4) * far} o={p} blur={(1 - p) * 14 + (z < 0.85 ? 2.5 : 0)} rot={(r(i + 5) - 0.5) * 7}><Card i={i} s={s} b={b} w={w} h={w * (0.7 + r(i + 9) * 0.35)} label /></At>;
      })}
      {n > 0 && <div style={{ position: 'absolute', left: cx - safe * 0.6, top: cy - 300 * u, width: safe * 1.2, height: 600 * u, background: 'radial-gradient(closest-side,rgba(253,252,249,.96) 45%,rgba(253,252,249,0))' }} />}
      <Say text={s.text} sec={s.sec} times={s.times} x={cx} y={cy} w={n && !v ? safe * 0.62 : safe} h={H * (n ? 0.34 : 0.5)} max={(n ? (v ? 150 : 128) : 168) * u} color={b.ink} accent={hot(b)} />
      <Pointer x={c[0]} y={c[1]} d={74 * u} color={b.accent} />
      <Hit name="whoosh" at={0.15} />
    </Air>
  );
};
const List: React.FC<SP> = ({ s, b }) => {
  const { t, W, H, v, u, cx, cy } = useFrame();
  const n = Math.max(1, s.items.length); const t0 = 0.55; const step = Math.max(0.4, (s.sec - t0 - 0.35) / n);
  const k = Math.min(n - 1, Math.max(0, Math.floor((t - t0) / step))); const kp = k + P(t, t0 + k * step, 0.32, WHIP) - 1;
  const [px, py] = v ? [cx, H * 0.42] : [W * 0.33, cy + 30 * u]; const [lx, ly] = v ? [cx, H * 0.755] : [W * 0.72, cy + 30 * u];
  const row = 118 * u; const lw = v ? W * 0.74 : W * 0.32;
  return (
    <Air b={b}>
      <Say text={s.text} sec={s.sec} times={s.times} x={cx} y={v ? H * 0.14 : H * 0.13} w={W * 0.86} h={H * 0.13} max={104 * u} color={b.ink} accent={hot(b)} />
      <At x={px} y={py} s={lerp(0.7, 1, spring(t, 0.1, 0.6))} o={P(t, 0.1, 0.3)}>
        <Slab w={(v ? 800 : 720) * u} h={(v ? 640 : 480) * u} rad={54 * u} b={b} depth={34 * u} rx={9} ry={(v ? -10 : -17) + Math.sin(t) * 4} rz={2} glow={0.7}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20 * u, padding: 34 * u, height: '100%', boxSizing: 'border-box' }}>
            {s.images.length === 1 ? <Img src={src(s.images[0])} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} /> : Array.from({ length: 6 }, (_, i) => <div key={i} style={{ transform: `rotate(${(r(i + k * 3) - 0.5) * 9}deg) translateY(${(r(i + k * 7) - 0.5) * 18 * u}px)`, display: 'flex' }}><Card i={i + k} s={{ ...s, items: [] }} b={b} w={(v ? 230 : 204) * u} h={(v ? 268 : 188) * u} rad={24 * u} /></div>)}
          </div>
        </Slab>
      </At>
      <div style={{ position: 'absolute', left: lx - W, width: W * 2, top: ly - row * 1.9, height: row * 3.8, WebkitMaskImage: 'linear-gradient(transparent,#000 32%,#000 68%,transparent)', maskImage: 'linear-gradient(transparent,#000 32%,#000 68%,transparent)' }}>
        {s.items.map((it, i) => <At key={i} x={W} y={row * 1.9 + (i - kp) * row} o={P(t, 0.3, 0.3) * (Math.abs(i - kp) < 0.5 ? 1 : 0.3)} s={1 - Math.min(1, Math.abs(i - kp)) * 0.2}>
          <div style={{ padding: `${14 * u}px ${34 * u}px ${18 * u}px`, borderRadius: 26 * u, border: `${3 * u}px solid ${Math.abs(i - kp) < 0.5 ? b.accent : 'transparent'}`, background: Math.abs(i - kp) < 0.5 ? '#fff' : 'transparent', boxShadow: Math.abs(i - kp) < 0.5 ? `0 18px 50px ${b.accent}33` : undefined }}><Fit text={it} w={lw - 70 * u} max={66 * u} color={Math.abs(i - kp) < 0.5 ? b.accent : b.ink} /></div>
        </At>)}
      </div>
      <Pointer x={lx + lw * 0.34 + Math.sin(t * 2) * 8} y={ly + 34 * u + pulse(t, t0 + k * step, 10) * 14} d={70 * u} color={b.accent} press={pulse(t, t0 + k * step, 12)} />
      {s.items.map((_, i) => <Hit key={i} name="click" at={t0 + i * step} vol={0.7} />)}
    </Air>
  );
};
const Alerts: React.FC<SP> = ({ s, b }) => {
  const { t, W, H, v, u, cx } = useFrame();
  const spots = v ? [[0.35, 0.36], [0.66, 0.47], [0.36, 0.59], [0.65, 0.7], [0.4, 0.81], [0.62, 0.29]] : [[0.2, 0.42], [0.79, 0.4], [0.33, 0.7], [0.66, 0.73], [0.5, 0.52], [0.14, 0.78]];
  const step = Math.min(0.22, (s.sec * 0.5) / Math.max(1, s.items.length)); const shake = s.items.reduce((n, _, i) => n + pulse(t, 0.55 + i * step, 16), 0);
  return (
    <Air b={{ ...b, accent2: b.accent }} k={1.1}>
      <AbsoluteFill style={{ transform: `translate(${Math.sin(t * 90) * 5 * shake}px,${Math.cos(t * 77) * 4 * shake}px)` }}>
        {s.items.slice(0, 6).map((it, i) => { const p = spring(t, 0.55 + i * step, 0.45, 0.34); const w = (v ? 500 : 480) * u; return (
          <At key={i} x={W * spots[i][0]} y={H * (v ? 0.37 + (0.44 * i) / Math.max(1, Math.min(6, s.items.length) - 1) : spots[i][1])} s={p * (v ? 1.15 : 1)} rot={(r(i) - 0.5) * 8} o={clamp01(p * 2)} z={i + 2}>
            <div style={{ width: w, boxSizing: 'border-box', padding: 30 * u, borderRadius: 30 * u, background: 'rgba(255,255,255,.95)', boxShadow: '0 30px 70px rgba(60,20,10,.17), inset 0 0 0 1.5px rgba(120,60,40,.1)', display: 'flex', alignItems: 'center', gap: 22 * u }}>
              <TriangleAlert size={58 * u} color={b.accent} strokeWidth={2.1} style={{ flexShrink: 0 }} />
              <div><Fit text={it} w={w - 150 * u} max={42 * u} color={b.ink} /><div style={{ marginTop: 14 * u, height: 11 * u, width: 230 * u, borderRadius: 9, background: '#e9e4dd' }} /></div>
            </div>
          </At>); })}
      </AbsoluteFill>
      <Say text={s.text} sec={s.sec} times={s.times} x={cx} y={v ? H * 0.15 : H * 0.16} w={W * 0.86} h={H * (v ? 0.16 : 0.2)} max={124 * u} color={b.ink} accent={hot(b)} />
      {s.items.slice(0, 6).map((_, i) => <Hit key={i} name={i % 2 ? 'pop' : 'thump'} at={0.55 + i * step} vol={0.8} />)}
    </Air>
  );
};
const NumberScene: React.FC<SP> = ({ s, b }) => {
  const { t, W, H, v, u, cx, cy } = useFrame();
  const p = P(t, 0.15, Math.min(1.5, s.sec * 0.5), GLIDE); const val = Math.round((s.value ?? 0) * p); const str = `${s.prefix}${(s.value ?? 0).toLocaleString('en-US')}${s.suffix}`;
  const size = Math.min(430 * u, (W * 0.84) / ((str.length * 0.62) || 1));
  return (
    <Air b={b}>
      {Array.from({ length: 14 }, (_, i) => { const z = ((r(i) + t * 0.32) % 1); const a = r(i + 30) * 6.28; const d = 0.24 + z * z * 0.75; return <At key={i} x={cx + Math.cos(a) * W * d * (v ? 0.9 : 0.75)} y={cy + Math.sin(a) * H * d * 0.75} s={0.25 + z * 1.1} o={clamp01(z * 4) * clamp01((1 - z) * 5)} blur={z > 0.8 ? (z - 0.8) * 40 : 0} rot={(r(i + 7) - 0.5) * 24}><Card i={i} s={s} b={b} w={230 * u} h={170 * u} /></At>; })}
      <div style={{ position: 'absolute', left: cx - W * 0.42, top: cy - 330 * u, width: W * 0.84, height: 660 * u, background: 'radial-gradient(closest-side,rgba(253,252,249,.97) 50%,rgba(253,252,249,0))' }} />
      <At x={cx} y={cy - 60 * u} s={lerp(1.3, 1, P(t, 0.1, 0.7))}><div style={{ fontFamily: KIT_FONTS.sans, fontWeight: 800, letterSpacing: '-0.06em', lineHeight: 1, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', fontSize: size, padding: '0 .06em .06em', backgroundImage: hot(b), WebkitBackgroundClip: 'text', color: 'transparent', opacity: P(t, 0.05, 0.3) }}>{s.prefix}{val.toLocaleString('en-US')}{s.suffix}</div></At>
      <Say text={s.text} sec={s.sec} times={s.times} at={0.5} x={cx} y={cy - 60 * u + size * 0.5 + 90 * u} w={W * 0.8} h={150 * u} max={86 * u} color={b.ink} accent={hot(b)} />
      <Hit name="rise" at={0.2} /><Hit name="thump" at={Math.min(1.5, s.sec * 0.5)} />
    </Air>
  );
};
const Reveal: React.FC<SP> = ({ s, b }) => {
  const { t, W, H, v, u, safe, cx, cy } = useFrame();
  const p = spring(t, 0.15, 0.8, 0.22); const d = (v ? 380 : 330) * u; const ty = v ? H * 0.38 : cy - 130 * u;
  return (
    <Air b={b} k={1.3}>
      {[0, 1, 2].map((i) => { const q = P(t, 0.3 + i * 0.16, 1.5); return <div key={i} style={{ position: 'absolute', left: cx - W * q, top: ty - W * q, width: W * 2 * q, height: W * 2 * q, borderRadius: '50%', border: `${(1 - q) * 30 * u}px solid ${b.accent2}`, opacity: (1 - q) * 0.55 }} />; })}
      <At x={cx} y={ty} s={lerp(3.4, 1, p)} blur={(1 - clamp01(p)) * 20}><Slab w={d} h={d} rad={d * 0.25} b={b} depth={d * 0.22} rx={lerp(58, 14, P(t, 0.15, 1.3))} ry={lerp(-60, -16 + Math.sin(t) * 5, P(t, 0.15, 1.3))} rz={lerp(30, 4, P(t, 0.15, 1.3))} glow={0.95}><div style={{ position: 'absolute', left: d * 0.2, top: d * 0.2 }}><Logo brand={b} d={d * 0.6} /></div></Slab></At>
      <Say text={s.text} sec={s.sec} times={s.times} at={0.6} x={cx} y={v ? H * 0.63 : cy + 215 * u} w={safe} h={H * (v ? 0.2 : 0.2)} max={150 * u} color={b.ink} accent={hot(b)} />
      <Hit name="whip" at={0.3} /><Hit name="impact" at={0.42} />
    </Air>
  );
};
const Grid: React.FC<SP> = ({ s, b }) => {
  const { t, W, H, v, u, cx } = useFrame();
  const cols = v ? 4 : 7; const rows = v ? 5 : 4; const d = (v ? 262 : 232) * u; const y0 = v ? H * 0.62 : H * 0.66;
  return (
    <Air b={b}>
      <div style={{ position: 'absolute', inset: 0, transform: `perspective(1800px) rotateX(${v ? 14 : 24}deg) scale(${1.02 + t * 0.012})`, transformOrigin: `50% ${v ? 60 : 70}%` }}>
        {Array.from({ length: cols * rows }, (_, k) => { const [c, j] = [k % cols, Math.floor(k / cols)]; const dist = Math.hypot(c - (cols - 1) / 2, j - (rows - 1) / 2); const p = spring(t, 0.1 + dist * 0.09, 0.55); const wave = Math.max(0, Math.sin(t * 2.6 - dist * 1.1)); return <At key={k} x={cx + (c - (cols - 1) / 2 + (j % 2 ? 0.25 : -0.25)) * d * 1.08} y={y0 + (j - (rows - 1) / 2) * d * 1.08} s={p * (1 + wave * 0.04)} o={clamp01(p) * (0.42 + 0.58 * wave)}><Card i={k} s={s} b={b} w={d * 0.94} h={d * 0.94} rad={d * 0.26} label /></At>; })}
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H * 0.4, background: 'linear-gradient(#FDFCF9 62%,rgba(253,252,249,0))' }} />
      <Say text={s.text} sec={s.sec} times={s.times} x={cx} y={H * (v ? 0.17 : 0.16)} w={W * 0.86} h={H * (v ? 0.18 : 0.2)} max={124 * u} color={b.ink} accent={hot(b)} />
      <Hit name="slide" at={0.3} />
    </Air>
  );
};
const Phone: React.FC<SP> = ({ s, b }) => {
  const { t, W, H, v, u, cx, cy } = useFrame();
  const press = s.sec * 0.62; const done = P(t, press, 0.3); const [w, h] = [430 * u * (v ? 1.2 : 1), 850 * u * (v ? 1.2 : 1)]; const k = w / 430; const [x, y] = v ? [cx, H * 0.63] : [W * 0.31, cy + 20 * u];
  const p = P(t, 0.05, 1, GLIDE); const btn: [number, number] = [x + w * 0.12, y + h * 0.36];
  const c = walk(t, [[0, W * 0.95, H * 0.95], [press - 0.15, ...btn], [press + 0.5, ...btn], [s.sec, btn[0] + w * 0.45, btn[1] + 40 * u]]);
  return (
    <Air b={b}>
      <At x={x} y={y + (1 - p) * H * 0.6}><Slab w={w} h={h} rad={64 * k} b={b} depth={30 * k} rx={v ? 6 : 10} ry={lerp(-40, v ? -9 : -20, p) + Math.sin(t) * 3} rz={v ? 2 : 5} glow={0.8} face={b.ink}>
        <div style={{ position: 'absolute', inset: 13 * k, borderRadius: 52 * k, background: '#FBFAF6', overflow: 'hidden', padding: 30 * k, boxSizing: 'border-box' }}>
          <div style={{ margin: '0 auto', width: 120 * k, height: 30 * k, borderRadius: 30, background: b.ink }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 * k, margin: `${34 * k}px 0 ${26 * k}px` }}><div style={{ width: 54 * k, height: 54 * k, borderRadius: 16 * k, background: '#fff', boxShadow: '0 6px 20px rgba(20,40,60,.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Logo brand={b} d={34 * k} /></div><Fit text={b.name} w={260 * k} max={36 * k} color={b.ink} /></div>
          {s.items.slice(0, 5).map((it, i) => { const q = P(t, 0.55 + i * 0.13, 0.5); const ok = P(t, press + 0.1 + i * 0.1, 0.25); return <div key={i} style={{ opacity: q, transform: `translateY(${(1 - q) * 50}px)`, display: 'flex', alignItems: 'center', gap: 16 * k, padding: 20 * k, marginBottom: 14 * k, borderRadius: 24 * k, background: '#fff', boxShadow: '0 10px 30px rgba(20,40,60,.08)' }}><div style={{ width: 38 * k, height: 38 * k, borderRadius: 40, flexShrink: 0, background: ok > 0 ? b.accent : '#ece8e0', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + pulse(t, press + 0.1 + i * 0.1, 10) * 0.3})` }}>{ok > 0 && <Check size={24 * k} color="#fff" strokeWidth={3.5} />}</div><Fit text={it} w={262 * k} max={31 * k} color={b.ink} weight={600} /></div>; })}
          <div style={{ position: 'absolute', left: 30 * k, right: 30 * k, bottom: 34 * k, height: 88 * k, borderRadius: 50 * k, background: hot(b), display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 - pulse(t, press, 12) * 0.07})`, boxShadow: `0 16px 40px ${b.accent}55` }}><Fit text={done > 0.5 ? 'Done' : s.sub || 'Continue'} w={260 * k} max={38 * k} color="#fff" /></div>
        </div>
      </Slab></At>
      <Say text={s.text} sec={s.sec} times={s.times} at={0.3} x={v ? cx : W * 0.7} y={v ? H * 0.145 : cy} w={v ? W * 0.86 : W * 0.44} h={H * (v ? 0.16 : 0.5)} max={140 * u} color={b.ink} accent={hot(b)} />
      <Pointer x={c[0]} y={c[1]} d={76 * u} color={b.accent} press={pulse(t, press, 9)} />
      <Hit name="slide" at={0.25} /><Hit name="click" at={press} /><Hit name="pop" at={press + 0.12} />
    </Air>
  );
};
const Prompt: React.FC<SP> = ({ s, b }) => {
  const { t, W, H, v, u, cx } = useFrame();
  const typed = Math.min(1.3, s.sec * 0.34); const q = s.sub || s.text.replace(/\*/g, ''); const n = Math.floor(clamp01((t - 0.45) / typed) * q.length); const send = 0.45 + typed + 0.25; const w = v ? W * 0.86 : W * 0.6; const y = v ? H * 0.42 : H * 0.42;
  const up = P(t, send + 0.1, 0.5, WHIP); const c = walk(t, [[0, W * 0.9, H * 0.96], [send - 0.08, cx + w / 2 - 66 * u, y + 6 * u], [send + 0.35, cx + w / 2 - 66 * u, y + 6 * u], [s.sec, cx + w * 0.42, H * 0.9]]);
  const fs = Math.min(58 * u, (w - 210 * u) / (q.length * 0.53));
  return (
    <Air b={b}>
      <Say text={s.text} sec={s.sec} times={s.times} x={cx} y={v ? H * 0.26 : H * 0.17} w={W * 0.84} h={H * 0.2} max={150 * u} color={b.ink} accent={hot(b)} />
      <At x={cx} y={y} s={lerp(0.86, 1, spring(t, 0.15, 0.6)) - pulse(t, send, 10) * 0.02} o={P(t, 0.12, 0.3)}>
        <div style={{ width: w, height: 142 * u, borderRadius: 50 * u, background: '#fff', boxShadow: `0 30px 90px ${b.accent}33, 0 0 0 ${3 * u}px ${b.accent2}`, display: 'flex', alignItems: 'center', padding: `0 ${28 * u}px 0 ${50 * u}px`, boxSizing: 'border-box' }}>
          <div style={{ flex: 1, fontFamily: KIT_FONTS.sans, fontWeight: 500, letterSpacing: '-0.03em', fontSize: fs, color: b.ink, whiteSpace: 'nowrap' }}>{q.slice(0, n)}<span style={{ borderLeft: `${4 * u}px solid ${b.accent}`, marginLeft: 4, opacity: t < send && Math.floor(t * 3) % 2 === 0 ? 1 : 0 }} /></div>
          <div style={{ width: 90 * u, height: 90 * u, borderRadius: 90, background: hot(b), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><ArrowUp size={48 * u} color="#fff" strokeWidth={3} /></div>
        </div>
      </At>
      {s.items.slice(0, 4).map((it, i) => { const p = spring(t, send + 0.25 + i * 0.16, 0.5, 0.25); return <At key={i} x={cx} y={y + (172 + i * 124) * u + (1 - p) * 60} o={clamp01(p * 1.6) * up} s={lerp(0.9, 1, p)}><div style={{ width: w * 0.94, height: 106 * u, borderRadius: 34 * u, background: 'rgba(255,255,255,.92)', boxShadow: '0 16px 46px rgba(22,46,61,.1)', display: 'flex', alignItems: 'center', gap: 26 * u, padding: `0 ${36 * u}px`, boxSizing: 'border-box' }}><div style={{ width: 50 * u, height: 50 * u, borderRadius: 60, background: `${b.accent}22`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Check size={30 * u} color={b.accent} strokeWidth={3.2} /></div><Fit text={it} w={w * 0.94 - 160 * u} max={45 * u} color={b.ink} weight={600} /></div></At>; })}
      <Pointer x={c[0]} y={c[1]} d={76 * u} color={b.accent} press={pulse(t, send, 9)} id="q" />
      {Array.from({ length: 6 }, (_, i) => <Hit key={i} name="tick" at={0.5 + (i * typed) / 6} vol={0.6} />)}<Hit name="click" at={send} />
      {s.items.slice(0, 4).map((_, i) => <Hit key={`p${i}`} name="pop" at={send + 0.28 + i * 0.16} vol={0.6} />)}
    </Air>
  );
};
const End: React.FC<SP> = ({ s, b }) => {
  const { t, W, H, v, u, safe, cx, cy } = useFrame();
  const d = 200 * u; const press = Math.min(2.1, s.sec * 0.6); const top = v ? cy - 330 * u : cy - 300 * u; const by = top + 610 * u; const line = s.text || b.tagline;
  const c = walk(t, [[0.4, W * 0.95, H * 0.98], [press - 0.05, cx + 225 * u, by + 16 * u], [s.sec, cx + 233 * u, by + 20 * u]]);
  const name = Math.min(210 * u, safe / (b.name.length * 0.56));
  return (
    <Air b={b} k={1.35}>
      <At x={cx} y={top} s={spring(t, 0.05, 0.6)}><Slab w={d} h={d} rad={d * 0.25} b={b} depth={d * 0.2} rx={12} ry={-14 + Math.sin(t) * 6} rz={3} glow={0.9}><div style={{ position: 'absolute', left: d * 0.2, top: d * 0.2 }}><Logo brand={b} d={d * 0.6} /></div></Slab></At>
      <At x={cx} y={top + 245 * u} s={lerp(1.7, 1, P(t, 0.25, 0.6))} o={P(t, 0.25, 0.25)} blur={(1 - P(t, 0.25, 0.6)) * 18}><div style={{ fontFamily: KIT_FONTS.sans, fontWeight: 800, letterSpacing: '-0.06em', fontSize: name, lineHeight: 1, color: b.ink, whiteSpace: 'nowrap' }}>{b.name}</div></At>
      <Say text={line} sec={s.sec} times={s.times} at={0.7} x={cx} y={top + 420 * u} w={safe} h={130 * u} max={82 * u} color={b.ink} accent={hot(b)} />
      <At x={cx} y={by} s={spring(t, 1.05, 0.5) * (1 - pulse(t, press, 11) * 0.07)}><div style={{ borderRadius: 80, padding: `${24 * u}px ${58 * u}px ${28 * u}px`, background: hot(b), boxShadow: `0 24px 60px ${b.accent}66` }}><Fit text={b.url || b.cta} w={safe * 0.7} max={56 * u} color="#fff" /></div></At>
      {b.url && b.cta ? <At x={cx} y={by + 112 * u} o={P(t, press + 0.1, 0.4)}><Fit text={b.cta} w={safe * 0.8} max={40 * u} color={b.ink} weight={600} /></At> : null}
      <Pointer x={c[0]} y={c[1]} d={80 * u} color={b.accent} press={pulse(t, press, 9)} />
      <Hit name="impact" at={0.3} /><Hit name="click" at={press} />
    </Air>
  );
};

const VIEW: Record<(typeof KINDS)[number], React.FC<SP>> = { words: Words, list: List, alerts: Alerts, number: NumberScene, reveal: Reveal, grid: Grid, phone: Phone, prompt: Prompt, end: End };
/** Scenes hand over through light: the old shot swells and blurs, the new one settles in from slightly close. */
const Hand: React.FC<{ s: FilmScene; first: boolean; children: React.ReactNode }> = ({ s, first, children }) => {
  const { t } = useFrame(); const a = first ? 1 : P(t, 0, 0.34, GLIDE); const q = P(t, s.sec - 0.06, 0.3, IN);
  return <AbsoluteFill style={{ opacity: first ? 1 : clamp01(a * 1.3), transform: `scale(${lerp(1.12, 1, a) + q * 0.16})`, filter: (1 - a) + q > 0.03 ? `blur(${(1 - a) * 16 + q * 16}px)` : undefined }}>{children}</AbsoluteFill>;
};
export const GlassLaunch: React.FC<GlassLaunchProps> = ({ brand, scenes, sfx }) => (
  <SfxProvider value={sfx}><AbsoluteFill style={{ background: '#FDFCF9' }}><Reel scenes={scenes as FilmScene[]} over={0.3} render={(s, i) => { const V = VIEW[s.kind as (typeof KINDS)[number]]; return <Hand s={s} first={i === 0}><V s={s} b={brand} /></Hand>; }} /></AbsoluteFill></SfxProvider>
);
