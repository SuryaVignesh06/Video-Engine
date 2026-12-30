import React from 'react';
import { AbsoluteFill } from 'remotion';
import { BarChart3, FileCheck2, Lightbulb, Palette, PenTool } from 'lucide-react';
import { z } from 'zod';
import { cur, at, Counter, DEFAULT_SPEAKER, EASE_POP, GRADES, Hit, KIT_FONTS, mix, move, Scene, SfxProvider, Speaker, SpeakerSchema, useT, Vignette, Words } from '../motion-kit';
import { inertialSettle, seededRandom } from '../design-system/physics';

/** versus-gauge: one dial, two sides. The camera argues for A, then B, then asks you. */
export const VersusGaugeSchema = z.object({
  speaker: SpeakerSchema,
  a: z.object({ name: z.string(), claim: z.string(), but: z.string() }),
  b: z.object({ name: z.string(), claim: z.string(), but: z.string() }),
  question: z.tuple([z.string(), z.string()]),
  money: z.tuple([z.number(), z.number()]),
  verdict: z.string(),
  sfx: z.boolean(),
});
export type VersusGaugeProps = z.infer<typeof VersusGaugeSchema>;
export const VERSUS_GAUGE_SECONDS = 17;
export const versusGaugeDefaults: VersusGaugeProps = {
  speaker: DEFAULT_SPEAKER,
  a: { name: 'Creator A', claim: '(A) has every skill', but: 'but posts once a month.' },
  b: { name: 'Creator B', claim: '(B) has one skill', but: 'but shows up every day.' },
  question: ['Which creator is going to make more', 'money'],
  money: [312000, 864000],
  verdict: 'You would be correct.',
  sfx: true,
};
const R = 620;
const r0 = 250;
const wedge = (side: 1 | -1) => `M${side * 14},${-r0} L${side * 14},${-R} A${R},${R} 0 0 ${side === 1 ? 1 : 0} ${side * R},0 L${side * r0},0 A${r0},${r0} 0 0 ${side === 1 ? 0 : 1} ${side * 14},${-r0} Z`;

const Dial: React.FC<{ p: VersusGaugeProps; join: number; needle: number; hub: number; lit?: 'a' | 'b' | null }> = ({ p, join, needle, hub, lit }) => {
  const side = (s: 1 | -1) => {
    const d = s === -1 ? p.a : p.b;
    const off = lit && ((lit === 'a') !== (s === -1));
    return (
      <g transform={`translate(${s * (1 - join) * 270},${(1 - join) * 40}) rotate(${s * (1 - join) * 10})`} opacity={off ? 0.62 : 1}>
        <path d={wedge(s)} fill="url(#vg)" />
        <clipPath id={`vg-c${s}`}><path d={wedge(s)} /></clipPath>
        <g clipPath={`url(#vg-c${s})`}><text x={s * 235} y={-90} textAnchor="middle" fontSize="640" fontWeight="800" fill="#fff" fillOpacity="0.13" fontFamily={KIT_FONTS.sans}>{s === -1 ? 'A' : 'B'}</text></g>
        <g transform={`translate(${s * 335},-250)`}><circle cy="-46" r="44" fill="#0A1E63" /><path d="M-76,72 C-76,16 -44,8 0,8 C44,8 76,16 76,72 Q76,82 66,82 H-66 Q-76,82 -76,72Z" fill="#0A1E63" /><text y="122" textAnchor="middle" fontSize="27" fontWeight="700" fill="#0A1E63" fontFamily={KIT_FONTS.sans} letterSpacing="-0.6">{d.name}</text></g>
      </g>
    );
  };
  return (
    <svg width="1300" height="760" viewBox="-650 -680 1300 760" style={{ overflow: 'visible', filter: 'drop-shadow(0 0 60px rgba(40,110,255,0.35))' }}>
      <defs><linearGradient id="vg" gradientUnits="userSpaceOnUse" x1="0" y1={-R} x2="0" y2="0"><stop offset="0" stopColor="#0B2BC8" /><stop offset="0.34" stopColor="#1F62E6" /><stop offset="0.62" stopColor="#8DB8F2" /><stop offset="0.85" stopColor="#F2F6FC" /></linearGradient></defs>
      {side(-1)}{side(1)}
      <g opacity={hub} transform={`rotate(${needle})`}><path d="M-22,-14 L0,-128 L22,-14 Z" fill="#2F7BF5" /><circle r="31" fill="#fff" /><circle r="13" fill="#06102e" /></g>
    </svg>
  );
};

const ICONS = [Palette, PenTool, BarChart3, Lightbulb, FileCheck2];

/** Wedges fly in around the live speaker, close like a door, and the room goes dark. */
export const VersusDial: React.FC<{ p: VersusGaugeProps }> = ({ p }) => {
  const { t } = useT();
  const flyIn = move(t, 0.05, 0.6);
  const join = move(t, 0.7, 0.75);
  const dark = move(t, 0.75, 0.7);
  // Camera: centre -> A (2.0s) -> B (6.0s) -> centre (9.6s)
  const toA = move(t, 1.7, 0.95);
  const toB = move(t, 6.0, 1.05);
  const back = move(t, 9.6, 0.95);
  const camX = mix(mix(mix(0, 610, toA), -610, toB), 0, back);
  const z = mix(0.86, 1.02, Math.max(toA * (1 - back), 0));
  const ask = move(t, 10.6, 0.6);
  const target = mix(mix(mix(0, -34, toA), 36, toB), 0, back);
  const needle = target + inertialSettle(t - 2.2, -9) + inertialSettle(t - 6.6, 11) + inertialSettle(t - 10.2, -7);
  const qm = move(t, 10.0, 0.5) * (1 - move(t, 11.2, 0.5));
  const cash = React.useMemo(() => { const r = seededRandom(3); return Array.from({ length: 12 }, () => ({ x: r() * 1900, d: 11.7 + r() * 1.1, v: 950 + r() * 900, s: 210 + r() * 260, a: r() * 360, b: 9 + r() * 20 })); }, []);
  const blur = Math.abs(Math.sin(toA * Math.PI)) * (1 - toB) * 8 + Math.abs(Math.sin(toB * Math.PI)) * 9 * (1 - back);
  return (
    <AbsoluteFill style={{ background: '#03050D', overflow: 'hidden' }}>
      <AbsoluteFill style={{ opacity: 1 - dark }}>{t < 1.6 && <Speaker speaker={p.speaker} grade={GRADES.natural} zoom={1.02 + t * 0.02} />}</AbsoluteFill>
      <AbsoluteFill style={{ opacity: dark, background: 'radial-gradient(ellipse 70% 60% at 50% 100%, #0B1B45, #03050D 75%)' }} />
      <Hit name="whip" at={0.35} /><Hit name="impact" at={1.05} /><Hit name="slide" at={2} /><Hit name="slide" at={6.4} /><Hit name="slide" at={9.9} /><Hit name="impact" at={11.75} />
      {ICONS.map((_, i) => <Hit key={i} name="pop" at={3.5 + i * 0.3} vol={0.7} />)}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 60, textAlign: 'center', opacity: qm * 0.5, fontFamily: KIT_FONTS.sans, fontWeight: 700, fontSize: 250, letterSpacing: '0.02em', color: '#3a4152', filter: 'blur(3px)', transform: `scale(${mix(0.94, 1, qm)})` }}>???????</div>
      <AbsoluteFill style={{ transform: `translate(${camX}px, ${ask * 235}px)`, filter: blur > 0.6 ? `blur(${blur}px)` : undefined, opacity: move(t, 0.05, 0.2) }}>
        <div style={at(960, 545 + (1 - flyIn) * 260, { transform: `translate(-50%,-50%) scale(${z * mix(0.8, 1, flyIn)})` })}><Dial p={p} join={join} needle={needle} hub={join} lit={t > 2 && t < 6 ? 'a' : t > 6.6 && t < 9.6 ? 'b' : null} /></div>
        {t > 2 && t < 7 && <div style={{ position: 'absolute', left: -530, top: 360, width: 800, opacity: 1 - toB }}>
          <Words size={92} weight={700} text={p.a.claim} at={2.25} step={0.14} style={{ justifyContent: 'flex-end' }} glow="0 0 26px rgba(150,190,255,0.35)" /><Words size={46} weight={500} color="#BFD2F5" text={p.a.but} at={2.95} step={0.1} style={{ justifyContent: 'flex-end', marginTop: 16 }} />
          <div style={{ display: 'flex', gap: 24, marginTop: 40, justifyContent: 'flex-end' }}>{ICONS.map((I, i) => { const q = move(t, 3.45 + i * 0.3, 0.45, EASE_POP); return <div key={i} style={{ width: 98, height: 98, borderRadius: 24, background: 'linear-gradient(180deg,#F4F8FF,#2F73EA)', display: 'grid', placeItems: 'center', opacity: move(t, 3.45 + i * 0.3, 0.12), transform: `translateY(${(1 - q) * -46}px) scale(${mix(0.6, 1, q)})`, boxShadow: `0 0 ${mix(90, 22, q)}px rgba(120,170,255,0.75)` }}><I size={50} color="#0A1E63" strokeWidth={2.4} /></div>; })}</div>
        </div>}
        {t > 6 && t < 10.6 && <div style={{ position: 'absolute', left: 1650, top: 400, opacity: 1 - back }}><Words size={92} weight={700} text={p.b.claim} at={6.75} step={0.14} glow="0 0 26px rgba(150,190,255,0.35)" /><Words size={46} weight={500} color="#BFD2F5" text={p.b.but} at={7.5} step={0.12} style={{ marginTop: 16 }} /></div>}
        {t > 10.6 && [0, 1].map((i) => <Counter key={i} prefix={cur()} from={p.money[i] * 0.55} to={p.money[i]} at={10.75} dur={2.2} size={80} weight={700} color={i ? '#7FB0FF' : '#56607a'} style={at(960 + (i ? 1 : -1) * 712, 330, { opacity: move(t, 10.75, 0.4) })} />)}
      </AbsoluteFill>
      {t > 10.9 && <div style={at(960, 205)}><Words size={58} weight={600} text={p.question[0]} at={10.9} step={0.08} /><Words size={236} weight={700} tracking="-0.055em" text={p.question[1]} at={11.6} dur={0.5} style={{ justifyContent: 'center', marginTop: -14 }} /></div>}
      {cash.map((k, i) => { const u = t - k.d; if (u < 0) return null; return <div key={i} style={{ position: 'absolute', left: k.x + Math.sin(u * 4 + i) * 60, top: -420 + u * k.v, width: k.s, height: k.s * 0.44, borderRadius: 8, border: `${k.s * 0.02}px solid #9CC3FF`, background: 'linear-gradient(120deg,#103a9c,#5E9CF5)', display: 'grid', placeItems: 'center', transform: `perspective(700px) rotate(${k.a + u * 160}deg) rotateY(${u * 260}deg)`, filter: `blur(${k.b * 0.6}px)`, opacity: 0.94 }}><div style={{ width: k.s * 0.24, height: k.s * 0.24, borderRadius: '50%', border: '4px solid #BBD6FF' }} /></div>; })}
    </AbsoluteFill>
  );
};

export const VersusVerdict: React.FC<{ p: VersusGaugeProps }> = ({ p }) => {
  const { t } = useT();
  return <Speaker speaker={p.speaker} zoom={1.16 - move(t, 0, 2.5) * 0.06} offsetSec={2}><Vignette strength={0.35} bottom={0.75} /><Hit name="thump" at={0.8} /><Words size={112} weight={700} text={p.verdict} at={0.15} step={0.2} style={at(960, 910)} /></Speaker>;
};
export const VersusGauge: React.FC<VersusGaugeProps> = (p) => (
  <SfxProvider value={p.sfx}><AbsoluteFill style={{ background: '#03050D' }}>
    <Scene from={0} to={14.2} exit="down" name="dial"><VersusDial p={p} /></Scene>
    <Scene from={14.2} to={17} name="verdict"><VersusVerdict p={p} /></Scene>
  </AbsoluteFill></SfxProvider>
);
