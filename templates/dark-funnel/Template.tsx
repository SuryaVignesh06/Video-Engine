import React, { useMemo } from 'react';
import { AbsoluteFill } from 'remotion';
import { Presentation, User, Users, X } from 'lucide-react';
import { z } from 'zod';
import { cur, at, Counter, DEFAULT_SPEAKER, GRADES, Hit, KIT_FONTS, mix, move, Scene, SfxProvider, Speaker, SpeakerSchema, Txt, useT, Vignette, Words } from '../motion-kit';
import { seededRandom, sineFloat } from '../design-system/physics';

/** dark-funnel: near-black, silver line-work, one green dot. Looks expensive because it is quiet. */
export const DarkFunnelSchema = z.object({
  speaker: SpeakerSchema,
  promise: z.tuple([z.string(), z.string()]),
  chart: z.object({ label: z.string(), value: z.number(), ticks: z.array(z.string()) }),
  orbit: z.tuple([z.string(), z.string()]),
  funnel: z.tuple([z.string(), z.string()]),
  inside: z.tuple([z.string(), z.string()]),
  amounts: z.tuple([z.number(), z.number()]),
  nos: z.array(z.object({ title: z.string(), note: z.string() })).max(3),
  sfx: z.boolean(),
});
export type DarkFunnelProps = z.infer<typeof DarkFunnelSchema>;
export const DARK_FUNNEL_SECONDS = 17;
export const darkFunnelDefaults: DarkFunnelProps = {
  speaker: DEFAULT_SPEAKER,
  promise: ['if you give me', '8 minutes'],
  chart: { label: 'Monthly revenue', value: 80000, ticks: ['Live', '1W', '1M', '3M', '6M', '1Y', 'All'] },
  orbit: ['Selling services', 'online'],
  funnel: ['Client', 'funnel'],
  inside: ['creative', 'Studios.'],
  amounts: [50000, 300000],
  nos: [
    { title: 'No cold outreach', note: 'Skip the spam folder completely.' },
    { title: 'No sales team', note: 'You do not need closers yet.' },
    { title: 'No long webinars', note: 'No hour-long pitch required.' },
  ],
  sfx: true,
};
const SILVER = 'linear-gradient(180deg,#FFFFFF 10%,#BFC3C3 90%)';
const INK = '#0A0C0B';
const Field: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 70% at 50% 45%, #151817, ${INK} 85%)`, overflow: 'hidden' }}>{children}</AbsoluteFill>;
const Big: React.FC<{ text: string; at: number; size: number; style?: React.CSSProperties }> = ({ text, at: a, size, style }) => <Words size={size} weight={700} text={text} at={a} dur={0.55} fill={SILVER} style={style} />;

/** Small line first, big line lands under it 0.25s later. Always left edges aligned. */
export const FunnelPromise: React.FC<{ p: DarkFunnelProps }> = ({ p }) => (
  <Speaker speaker={p.speaker} grade={GRADES.greyRoom} zoom={1.05 + useT().t * 0.02}>
    <Vignette strength={0.6} bottom={0.85} />
    <Hit name="thump" at={0.55} />
    <div style={at(960, 860)}><Words size={58} weight={600} text={p.promise[0]} at={0.1} step={0.09} style={{ marginBottom: 2, marginLeft: 8 }} /><Big text={p.promise[1]} at={0.42} size={190} /></div>
  </Speaker>
);

/** Whole jagged area is visible as a shadow first; light then travels along the ridge. */
export const FunnelChart: React.FC<{ p: DarkFunnelProps }> = ({ p }) => {
  const { t } = useT();
  const pts = useMemo(() => { const r = seededRandom(23); return Array.from({ length: 46 }, (_, i) => { const x = i / 45; return [x * 1920, 830 - Math.pow(x, 1.15) * 640 + (r() - 0.5) * 60 * (0.4 + x)] as const; }); }, []);
  const d = 'M' + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L');
  const run = move(t, 0.15, 1.7, (x) => 1 - Math.pow(1 - x, 2.2));
  const cam = 1 + t * 0.035;
  return (
    <Field>
      <Hit name="rise" at={0.6} />
      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: '35% 60%' }}>
        <svg width="1920" height="1080">
          <defs>
            <linearGradient id="df-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6d7472" stopOpacity="0.55" /><stop offset="1" stopColor="#1a1d1c" stopOpacity="0.05" /></linearGradient>
            <pattern id="df-g" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="#fff" strokeOpacity="0.035" /></pattern>
            <clipPath id="df-c"><rect x="0" y="0" width={1920 * run} height="1080" /></clipPath>
          </defs>
          <path d={`${d} L1920,1000 L0,1000 Z`} fill="url(#df-a)" opacity={move(t, 0, 0.4) * 0.6} />
          <path d={`${d} L1920,1000 L0,1000 Z`} fill="url(#df-g)" />
          <g clipPath="url(#df-c)"><path d={`${d} L1920,1000 L0,1000 Z`} fill="url(#df-a)" opacity="0.5" /><path d={d} fill="none" stroke="#F0F2F1" strokeWidth="5" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 12px rgba(255,255,255,0.7))' }} /></g>
        </svg>
        <div style={{ position: 'absolute', left: 90, right: 90, top: 940, display: 'flex', justifyContent: 'space-between' }}>
          {p.chart.ticks.map((k, i) => <div key={k} style={{ padding: '6px 18px', borderRadius: 10, background: i === 2 ? '#E9ECEB' : undefined, fontFamily: KIT_FONTS.sans, fontWeight: 700, fontSize: 30, color: i === 2 ? '#111' : '#7d8482' }}>{k}</div>)}
        </div>
        <div style={{ position: 'absolute', left: 300, top: 150 }}>
          <Txt size={42} weight={500} color="#747b79" style={{ opacity: move(t, 0.1, 0.4) }}>{p.chart.label}</Txt>
          <Counter prefix={cur()} from={p.chart.value * 0.22} to={p.chart.value} at={0} dur={1.7} size={190} color="#F1F3F2" glow="0 0 40px rgba(255,255,255,0.15)" />
        </div>
      </AbsoluteFill>
    </Field>
  );
};

/** People drift on two counter-rotating orbits; the centre lights when "online" lands. */
export const FunnelOrbit: React.FC<{ p: DarkFunnelProps }> = ({ p }) => {
  const { t } = useT();
  const on = move(t, 0.55, 0.4);
  const ring = (n: number, r: number, sp: number, s: number, blur: number, o: number) => Array.from({ length: n }).map((_, i) => { const a = (i / n) * Math.PI * 2 + sp * t + 0.35; return <div key={`${r}${i}`} style={at(960 + Math.cos(a) * r * 1.12, 540 + Math.sin(a) * r, { opacity: o, filter: `blur(${blur}px)` })}><Users size={s} color="#fff" fill="#fff" /></div>; });
  return (
    <Field>
      <Hit name="slide" at={0.15} /><Hit name="pop" at={0.62} />
      <AbsoluteFill style={{ transform: `scale(${mix(1.35, 1, move(t, 0, 0.9)) + t * 0.02})` }}>
        <div style={at(960, 540, { width: 1010, height: 1010, borderRadius: '50%', background: 'radial-gradient(circle, #0d0f0e 40%, #191c1b)', border: '2px solid #232726' })} />
        <div style={at(960, 540, { width: 620, height: 620, borderRadius: '50%', border: '2px solid #1f2322' })} />
        {ring(8, 640, 0.16, 104, 2.5, 0.62)}
        {ring(8, 400, -0.2, 58, 3, 0.28)}
        <div style={at(960, 400, { width: 92, height: 92, borderRadius: '50%', background: '#0a0b0b', border: '3px solid #3a403e', display: 'grid', placeItems: 'center', boxShadow: '0 0 40px rgba(255,255,255,0.12)' })}><User size={46} color="#fff" fill="#fff" /></div>
      </AbsoluteFill>
      <div style={at(960, 590)}><Words size={56} weight={600} text={p.orbit[0]} at={0.12} step={0.14} /><div style={{ position: 'relative' }}><Big text={p.orbit[1]} at={0.52} size={210} style={{ marginTop: -10 }} />
        <div style={{ position: 'absolute', right: -38, top: 38, width: 26, height: 26, borderRadius: '50%', background: '#22D34F', opacity: on, boxShadow: `0 0 ${mix(150, 60, on)}px ${mix(50, 16, on)}px rgba(34,211,79,0.6)`, transform: `scale(${1 + Math.sin(t * 6) * 0.08})` }} /></div></div>
    </Field>
  );
};

/** A line becomes a ring, the ring becomes a funnel, the camera dives into the top ring. */
export const FunnelRings: React.FC<{ p: DarkFunnelProps }> = ({ p }) => {
  const { t } = useT();
  const draw = move(t, 0, 0.7, (x) => 1 - Math.pow(1 - x, 3));
  const dive = move(t, 1.95, 0.75);
  const rings = [[430, 118, 0], [318, 72, 200], [220, 56, 365], [138, 36, 515]] as const;
  const z = mix(1, 1.72, dive);
  const inside = move(t, 2.25, 0.6);
  const Y = 330;
  const amountsIn = (i: number) => 3.7 + i * 0.75;
  const label = move(t, 3.55, 0.3);
  return (
    <Field>
      <Hit name="slide" at={0.2} /><Hit name="thump" at={0.85} /><Hit name="whip" at={2.2} /><Hit name="tick" at={3.75} /><Hit name="tick" at={4.5} />
      <AbsoluteFill style={{ transform: `translateY(${mix(0, 145, dive)}px) scale(${z})`, transformOrigin: `960px ${Y}px`, filter: dive > 0 && dive < 0.96 ? `blur(${Math.sin(dive * Math.PI) * 6}px)` : undefined }}>
        <svg width="1920" height="1080" style={{ overflow: 'visible' }}>
          <defs><linearGradient id="df-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.02" /><stop offset="1" stopColor="#fff" stopOpacity="0.2" /></linearGradient></defs>
          <path d={`M${960 - 430},${Y} L${960 - 138},${Y + 515} A138,36 0 0 0 ${960 + 138},${Y + 515} L${960 + 430},${Y} A430,118 0 0 1 ${960 - 430},${Y} Z`} fill="url(#df-cone)" opacity={move(t, 0.9, 0.6)} />
          {rings.map(([rx, ry, dy], i) => { const q = i === 0 ? 1 : move(t, 0.7 + i * 0.08, 0.6); return <ellipse key={i} cx="960" cy={Y + dy * q} rx={mix(430, rx, q)} ry={mix(118, ry, q)} fill={i === 0 ? 'rgba(8,10,9,0.8)' : 'none'} stroke="#D9DEDC" strokeWidth={mix(9, 7 - i, q) / (1 + (z - 1) * 0.25)} pathLength={1} strokeDasharray="1 1" strokeDashoffset={i === 0 ? 1 - draw : 0} opacity={i === 0 ? 1 : q * (1 - i * 0.13)} style={{ filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.35))' }} />; })}
        </svg>
      </AbsoluteFill>
      <div style={at(960, 330, { opacity: 1 - move(t, 1.85, 0.2) })}><Words size={52} weight={600} color="#C9CECC" text={p.funnel[0]} at={0.95} /><Big text={p.funnel[1]} at={1.12} size={138} style={{ marginTop: -6 }} /></div>
      {[0, 1].map((i) => { const q = move(t, 2.3 + i * 0.14, 0.65); return t > 2.3 && <div key={i} style={at(960 + (i ? 190 : -190), mix(260, 465, q) + sineFloat(t * 30, 30, 5, 3.4, i * 2), { width: 218, height: 218, borderRadius: '50%', opacity: inside, background: 'radial-gradient(circle at 50% 12%, #B9BEBD, #4a4f4e 45%, #131615 92%)', boxShadow: 'inset 0 -14px 34px rgba(0,0,0,0.6), 0 24px 40px rgba(0,0,0,0.5)', display: 'grid', placeItems: 'center' })}><Presentation size={96} color="#0a0b0b" strokeWidth={2.6} /></div>; })}
      <div style={at(960, 170, { opacity: 1 - label })}><Words size={50} weight={600} text={p.inside[0]} at={2.55} /><Big text={p.inside[1]} at={2.72} size={160} style={{ marginTop: -8 }} /></div>
      {[0, 1].map((i) => { const k = move(t, amountsIn(i), 0.5); const dir = i ? 1 : -1; const d = `M${960 + dir * 190},350 V150 H${960 + dir * 350}`; return (
        <React.Fragment key={i}>
          <svg width="1920" height="1080" style={{ position: 'absolute' }}><path d={d} fill="none" stroke="#6b7270" strokeWidth="3" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} /></svg>
          {t > amountsIn(i) + 0.1 && <Counter prefix={cur()} from={p.amounts[i] * 0.5} to={p.amounts[i]} at={amountsIn(i) + 0.1} dur={0.7} size={96} color="#F2F4F3" style={at(960 + dir * 575, 150, { opacity: k })} />}
        </React.Fragment>); })}
    </Field>
  );
};

/** Objections slide in from alternating sides and settle into one column. */
export const FunnelNos: React.FC<{ p: DarkFunnelProps }> = ({ p }) => {
  const { t } = useT();
  const n = p.nos.length;
  return (
    <Field>
      {p.nos.map((k, i) => { const a = 0.1 + i * 0.6; const q = move(t, a, 0.8); const o = move(t, a, 0.3); return (
        <React.Fragment key={k.title}>
          <Hit name="thump" at={a + 0.2} />
          <div style={at(960 + (1 - q) * (i % 2 ? 260 : -260), 540 + (i - (n - 1) / 2) * 236, { width: 860, height: 188, borderRadius: 34, overflow: 'hidden', display: 'flex', opacity: o, filter: `blur(${(1 - q) * 9}px)`, background: 'linear-gradient(90deg,#303534,#1b1e1d)', boxShadow: '0 30px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.14)' })}>
            <div style={{ width: 178, display: 'grid', placeItems: 'center', background: 'linear-gradient(160deg,#C4C9C7,#7f8583)' }}><X size={92} color="#1a1d1c" strokeWidth={3.4} /></div>
            <div style={{ padding: '40px 44px' }}><Txt size={68} weight={700}>{k.title}</Txt><Txt size={33} weight={500} color="#A4AAA8" style={{ marginTop: 14, letterSpacing: '-0.02em' }}>{k.note}</Txt></div>
          </div>
        </React.Fragment>); })}
    </Field>
  );
};

export const DarkFunnel: React.FC<DarkFunnelProps> = (p) => (
  <SfxProvider value={p.sfx}>
    <AbsoluteFill style={{ background: INK }}>
      <Scene from={0} to={1.9} exit="fade" name="promise"><FunnelPromise p={p} /></Scene>
      <Scene from={1.7} to={4.5} enter="fade" name="chart"><FunnelChart p={p} /></Scene>
      <Scene from={4.5} to={6.8} exit="zoom" name="orbit"><FunnelOrbit p={p} /></Scene>
      <Scene from={6.8} to={13.3} exit="fade" name="rings"><FunnelRings p={p} /></Scene>
      <Scene from={13.3} to={17} name="nos"><FunnelNos p={p} /></Scene>
    </AbsoluteFill>
  </SfxProvider>
);
