import React, { useMemo } from 'react';
import { AbsoluteFill } from 'remotion';
import { Check, Eye, FileSignature, Globe, Megaphone, Settings, Share2, Users, X } from 'lucide-react';
import { z } from 'zod';
import { at, DarkField, DEFAULT_SPEAKER, EASE_POP, GRADES, Hit, KIT_FONTS, mix, move, parseAccent, Pen, Scene, SfxProvider, Speaker, SpeakerSchema, Txt, useT, Vignette, Words } from '../motion-kit';
import { seededRandom, sineFloat } from '../design-system/physics';

/** orbit-system: calm B2B. Slate-blue air, white line icons, everything revolves around one idea. */
export const OrbitSystemSchema = z.object({
  speaker: SpeakerSchema,
  subs: z.array(z.string()).length(6),
  trend: z.string(),
  planets: z.array(z.string()).length(3),
  core: z.tuple([z.string(), z.string()]),
  cards: z.array(z.string()).max(3),
  not: z.string(),
  but: z.string(),
  from: z.tuple([z.string(), z.string()]),
  to: z.tuple([z.string(), z.string()]),
  sfx: z.boolean(),
});
export type OrbitSystemProps = z.infer<typeof OrbitSystemSchema>;
export const ORBIT_SYSTEM_SECONDS = 20;
export const orbitSystemDefaults: OrbitSystemProps = {
  speaker: DEFAULT_SPEAKER,
  subs: ['At some point every studio hits the same wall', 'one person for ads, one for the site, one for social', 'and a team that only manages the handoffs', 'the result: three reports that disagree', 'you do not need one more tool', 'from the first impression to the signed contract'],
  trend: 'Margin',
  planets: ['1. ADS', '2. SITE', '3. SOCIAL'],
  core: ['one team that only', 'manages the handoffs.'],
  cards: ['Three reports that contradict each other', 'No shared view of what a lead costs', 'A sales team that trusts none of it'],
  not: 'This is not a *budget problem.*',
  but: 'It is almost always a *system problem.*',
  from: ['from the first', 'impression'],
  to: ['to the signed', 'contract'],
  sfx: true,
};
const Air: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <DarkField base="#111742" glow="#5A5E80" at="45% 22%"><AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.09) 2px, transparent 2px)', backgroundSize: '160px 160px' }} />{children}</DarkField>
);
/** Persistent subtitle slab. Same place in every shot, so the picture is free to move. */
const Sub: React.FC<{ text: string; from?: number; to?: number }> = ({ text, from = 0, to = 99 }) => { const { t } = useT(); return t >= from && t < to ? <div style={at(960, 992, { background: 'rgba(12,14,30,0.72)', padding: '10px 24px 13px', borderRadius: 6 })}><Txt size={40} weight={500} style={{ letterSpacing: '-0.015em' }}>{text}</Txt></div> : null; };
const Node: React.FC<{ s: number; icon: React.ReactNode; glow?: number }> = ({ s, icon, glow = 0.5 }) => <div style={{ width: s, height: s, borderRadius: '50%', background: 'radial-gradient(circle at 50% 25%, #FFFFFF, #B9BEE6 85%)', display: 'grid', placeItems: 'center', boxShadow: `0 0 0 ${s * 0.09}px rgba(210,215,255,0.16), 0 0 ${s * 0.7}px rgba(190,200,255,${glow})` }}>{icon}</div>;

/** A chart panel is pinned to the wall BEHIND the speaker; the line crashes as he explains. */
export const OrbitTrend: React.FC<{ p: OrbitSystemProps }> = ({ p }) => {
  const { t } = useT();
  const o = move(t, 0.3, 0.6);
  const z = 1.03 + t * 0.012;
  const line = 'M40,60 L120,110 L190,78 L290,190 L360,150 L470,280 L540,235 L660,400 L760,430';
  return (
    <Speaker speaker={p.speaker} grade={GRADES.greyRoom} zoom={z} offsetSec={0.2} behind={
      <div style={{ position: 'absolute', left: 1130, top: 130, width: 800, height: 500, opacity: o, transform: `perspective(1400px) rotateY(${mix(-38, -16, o)}deg) scale(${z})`, transformOrigin: '0 50%', background: 'rgba(12,16,40,0.6)', borderLeft: '5px dashed rgba(255,255,255,0.75)', borderBottom: '5px dashed rgba(255,255,255,0.75)' }}>
        <Txt size={46} weight={600} style={{ position: 'absolute', left: 34, top: 24, opacity: 0.85 }}>{p.trend}</Txt>
        <Pen box={[800, 500]} d={line} at={0.8} dur={1.7} width={26} color="rgba(255,40,60,0.28)" style={{ left: 0, top: 0, width: 800, height: 500, filter: 'blur(12px)' }} /><Pen box={[800, 500]} d={line} at={0.8} dur={1.7} width={9} color="#FF3448" style={{ left: 0, top: 0, width: 800, height: 500 }} />
      </div>}>
      <Vignette strength={0.4} bottom={0.6} /><Hit name="slide" at={0.4} /><Hit name="rise" at={1.1} /><Sub text={p.subs[0]} from={0.1} />
    </Speaker>
  );
};

/** Three planets, three speeds. The camera falls into the centre when the point is made. */
export const OrbitMap: React.FC<{ p: OrbitSystemProps }> = ({ p }) => {
  const { t } = useT();
  const dive = move(t, 2.4, 0.95);
  const z = mix(1, 1.75, dive);
  const cx = mix(960, 760, dive);
  const cy = mix(500, 520, dive);
  const R = [185, 300, 430];
  const I = [Megaphone, Globe, Share2];
  return (
    <Air>
      <Hit name="slide" at={0.15} />{[0, 1, 2].map((i) => <Hit key={i} name="pop" at={0.35 + i * 0.4} vol={0.7} />)}<Hit name="whip" at={2.75} /><Hit name="thump" at={3.3} />
      {R.map((r, i) => { const q = move(t, i * 0.12, 0.7); return <div key={r} style={at(cx, cy, { width: r * 2 * z * q, height: r * 2 * z * q, borderRadius: '50%', border: `${3 + dive}px solid rgba(225,228,255,${0.5 - i * 0.08})` })} />; })}
      {R.map((r, i) => { const a = [0.6, -2.3, 1.9][i] + t * [0.95, 0.62, 0.42][i] * (1 - dive * 0.55); const q = move(t, 0.3 + i * 0.4, 0.5, EASE_POP); const Ic = I[i]; const s = [82, 88, 94][i] * mix(1, 1.4, dive); return <div key={i} style={at(cx + Math.cos(a) * r * z, cy + Math.sin(a) * r * z, { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, transform: `translate(-50%,-${s / 2}px) scale(${q})` })}><Node s={s} icon={<Ic size={s * 0.52} color="#1A2050" />} /><Txt size={30} weight={700} color="#E6E8FF">{p.planets[i]}</Txt></div>; })}
      <div style={at(cx, cy, { transform: `translate(-50%,-50%) scale(${move(t, 0, 0.5, EASE_POP)})` })}><Node s={mix(132, 230, dive)} icon={<Users size={mix(70, 122, dive)} color="#1A2050" fill="#1A2050" />} glow={0.65} /></div>
      {t > 2.9 && <div style={{ position: 'absolute', left: cx + 165, top: cy - 62 }}><Words size={46} weight={600} color="#D8DBFF" text={p.core[0]} at={3} step={0.08} /><Words size={72} weight={700} text={p.core[1]} at={3.25} step={0.11} glow="0 0 30px rgba(200,210,255,0.55)" style={{ marginTop: 4 }} /></div>}
      <Sub text={p.subs[1]} to={2.5} /><Sub text={p.subs[2]} from={2.5} />
    </Air>
  );
};

/** Lower-third evidence: each new card shoves the previous ones one slot to the left. */
export const OrbitCards: React.FC<{ p: OrbitSystemProps }> = ({ p }) => {
  const { t } = useT();
  const when = [0.2, 1.05, 1.9];
  return (
    <Speaker speaker={p.speaker} grade={GRADES.greyRoom} zoom={1.08 + t * 0.01} offsetSec={2.2}>
      <Vignette strength={0.4} bottom={0.8} />
      {p.cards.map((c, i) => { if (t < when[i]) return null; const later = when.slice(i + 1, p.cards.length).reduce((s, w) => s + move(t, w, 0.65), 0); const q = move(t, when[i], 0.6); return (
        <React.Fragment key={c}><Hit name="slide" at={when[i] + 0.1} vol={0.8} />
          <div style={at(960 + 300 * (p.cards.length - 1) - later * 600, 790, { width: 560, height: 178, display: 'flex', alignItems: 'center', gap: 26, padding: '0 28px', borderLeft: '6px solid #C9CEFF', background: 'linear-gradient(90deg, rgba(70,78,130,0.82), rgba(28,33,72,0.62))', opacity: q, transform: `translate(-50%,-50%) translateX(${(1 - q) * 170}px)`, filter: `blur(${(1 - q) * 9}px)`, boxShadow: '0 24px 60px rgba(0,0,0,0.35)' })}>
            <Node s={84} icon={<X size={46} color="#1A2050" strokeWidth={3} />} glow={0.3} /><div style={{ fontFamily: KIT_FONTS.sans, fontWeight: 600, fontSize: 38, lineHeight: 1.12, letterSpacing: '-0.03em', color: '#fff', flex: 1 }}>{c}</div>
          </div></React.Fragment>); })}
      <Sub text={p.subs[3]} from={0.1} />
    </Speaker>
  );
};

/** Not this. That. Selection handles snap onto the noun that matters. */
const Claim: React.FC<{ text: string; ok?: boolean }> = ({ text, ok }) => {
  const { t } = useT();
  const toks = parseAccent(text);
  const a = 0.15 + toks.length * 0.14 + 0.1;
  const k = move(t, a, 0.4);
  const word = (w: string, i: number, big: boolean) => { const s = 0.15 + i * 0.14; const q = move(t, s, 0.42); return <span key={i} style={{ display: 'inline-block', opacity: t < s ? 0 : 0.4 + q * 0.6, transform: `translateY(${(1 - q) * 34}px)`, filter: `blur(${(1 - q) * 7}px)`, fontWeight: big ? 700 : 500 }}>{w}</span>; };
  const plain = toks.filter((x) => !x.accent);
  const hot = toks.filter((x) => x.accent);
  return (
    <Air><Hit name={ok ? 'pop' : 'thump'} at={0.1} /><Hit name="click" at={a} />
      <div style={at(960, 520, { display: 'flex', alignItems: 'center', gap: '0.26em', fontFamily: KIT_FONTS.sans, fontSize: 96, letterSpacing: '-0.045em', color: '#fff', whiteSpace: 'nowrap', transform: `translate(-50%,-50%) scale(${1 + t * 0.014})` })}>
        <div style={{ width: 84, height: 84, borderRadius: '50%', background: '#DDE0FF', display: 'grid', placeItems: 'center', marginRight: 8, transform: `scale(${move(t, 0.05, 0.4, EASE_POP)})` }}>{ok ? <Check size={54} color="#1A2050" strokeWidth={4} /> : <X size={54} color="#1A2050" strokeWidth={4} />}</div>
        {plain.map((x, i) => word(x.w, i, false))}
        <span style={{ position: 'relative', display: 'inline-flex', gap: '0.24em', textShadow: `0 0 ${k * 40}px rgba(210,218,255,0.7)` }}>{hot.map((x, i) => word(x.w, plain.length + i, true))}
          <span style={{ position: 'absolute', inset: '-0.02em -0.14em -0.12em', border: '3px dashed rgba(225,230,255,0.85)', opacity: k, transform: `scale(${mix(1.18, 1, k)})` }}>{[[0, 0], [100, 0], [0, 100], [100, 100]].map(([x, y]) => <span key={`${x}${y}`} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: 16, height: 16, margin: -9, background: '#fff' }} />)}</span></span>
      </div></Air>
  );
};

/** Scattered dots become one gear; the gear grows wires; the camera rides the wire to both ends. */
export const OrbitCircuit: React.FC<{ p: OrbitSystemProps }> = ({ p }) => {
  const { t } = useT();
  const fuse = move(t, 0.35, 0.75, (x) => x * x * (3 - 2 * x));
  const gear = move(t, 0.95, 0.5, EASE_POP);
  const wire = move(t, 1.3, 0.8);
  const go = move(t, 2.0, 0.75);
  const go2 = move(t, 3.7, 0.95);
  const camX = mix(mix(0, 1080, go), -1080, go2);
  const blur = Math.sin(go * Math.PI) * 5 + Math.sin(go2 * Math.PI) * 8;
  const dots = useMemo(() => { const r = seededRandom(9); return Array.from({ length: 9 }, () => r() * 60); }, []);
  const wires = ['M960,520 H2040', 'M960,520 H-120', 'M960,430 V250 H520 V-20', 'M1050,480 H1300 V120 H1700 V-20', 'M960,610 V820 H640 V1100', 'M2040,600 V820 H2320 V1100', 'M-120,440 V200 H-420', 'M-120,600 V860 H260 V1100', 'M2040,440 V260 H2500'];
  const stop = (x: number, Ic: typeof Eye, l: [string, string], a: number) => <div style={{ position: 'absolute', left: x, top: 520, transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', gap: 40 }}><div style={{ marginLeft: -78, transform: `scale(${move(t, a - 0.35, 0.5, EASE_POP)})` }}><Node s={156} icon={<Ic size={82} color="#1A2050" />} /></div><div style={{ marginTop: -96 }}><Words size={56} weight={600} color="#D8DBFF" text={l[0]} at={a} step={0.11} /><Words size={152} weight={700} tracking="-0.05em" text={l[1]} at={a + 0.25} dur={0.55} fill="linear-gradient(180deg,#fff 30%,#B4BCF5)" /></div></div>;
  return (
    <Air>
      <Hit name="rise" at={0.8} /><Hit name="thump" at={1.05} /><Hit name="slide" at={1.45} /><Hit name="whip" at={2.25} /><Hit name="whip" at={4.05} /><Hit name="impact" at={4.55} vol={0.8} />
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${-camX}px)`, filter: blur > 0.5 ? `blur(${blur}px)` : undefined }}>
        <svg width="1920" height="1080" style={{ position: 'absolute', overflow: 'visible' }}>{wires.map((d, i) => <g key={i} fill="none"><path d={d} stroke="rgba(214,219,255,0.5)" strokeWidth="3" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - wire} /><path d={d} stroke="#fff" strokeWidth="6" strokeLinecap="round" pathLength={1} strokeDasharray="0.05 1" strokeDashoffset={-((t * 0.45 + i * 0.19) % 1)} opacity={wire > 0.95 ? 0.9 : 0} style={{ filter: 'drop-shadow(0 0 10px #fff)' }} /></g>)}</svg>
        {gear < 0.9 && dots.map((d, i) => { const a = (i / 9) * Math.PI * 2 + t * 1.1 + fuse * 2.2; const r = mix(350 + d, 0, fuse); return <div key={i} style={at(960 + Math.cos(a) * r, 520 + Math.sin(a) * r, { width: 58, height: 58, borderRadius: '50%', background: 'radial-gradient(circle at 50% 20%, #fff, #9aa2dc)', filter: `blur(${mix(1, 5, fuse)}px)`, opacity: move(t, i * 0.03, 0.25), boxShadow: '0 0 36px rgba(200,210,255,0.5)' })} />; })}
        <div style={at(960, 520, { width: 620, height: 620, borderRadius: '50%', background: 'rgba(200,208,255,0.1)', transform: `translate(-50%,-50%) scale(${gear * (1 + sineFloat(t * 30, 30, 0.03, 3))})` })} />
        <div style={at(960, 520, { transform: `translate(-50%,-50%) scale(${gear})` })}><Node s={196} icon={<Settings size={122} color="#1A2050" strokeWidth={2} style={{ transform: `rotate(${t * 46}deg)` }} />} glow={0.8} /></div>
        {t > 1.6 && stop(2040, Eye, p.from, 2.35)}{t > 3.4 && stop(-120, FileSignature, p.to, 4.2)}
      </div>
      <Sub text={p.subs[4]} to={2.1} /><Sub text={p.subs[5]} from={2.1} />
    </Air>
  );
};
export const OrbitSystem: React.FC<OrbitSystemProps> = (p) => (
  <SfxProvider value={p.sfx}><AbsoluteFill style={{ background: '#111742' }}>
    <Scene from={0} to={2.8} exit="zoom" name="trend"><OrbitTrend p={p} /></Scene>
    <Scene from={2.8} to={7.9} exit="fade" name="orbit"><OrbitMap p={p} /></Scene>
    <Scene from={7.9} to={11.1} name="cards"><OrbitCards p={p} /></Scene>
    <Scene from={11.1} to={12.9} exit="fade" name="not"><Claim text={p.not} /></Scene>
    <Scene from={12.9} to={14.6} exit="fade" name="but"><Claim text={p.but} ok /></Scene>
    <Scene from={14.6} to={20} name="circuit"><OrbitCircuit p={p} /></Scene>
  </AbsoluteFill></SfxProvider>
);
