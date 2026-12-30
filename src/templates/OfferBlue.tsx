import React from 'react';
import { AbsoluteFill } from 'remotion';
import { UserRound } from 'lucide-react';
import { z } from 'zod';
import { coin, cur, at, Counter, DEFAULT_SPEAKER, EASE_POP, GRADES, Hit, KIT_FONTS, Marker, mix, move, parseAccent, Scene, SfxProvider, Smear, Speaker, SpeakerSchema, Squiggle, StudioWall, Txt, TypeOn, useT, Vignette, Words } from '../motion-kit';
import { sineFloat, swiftSpring } from '../design-system/physics';

/** offer-blue: sales diagrams with one hue and three tints. Teaches an offer in seven shots. */
export const OfferBlueSchema = z.object({
  speaker: SpeakerSchema,
  button: z.object({ over: z.string(), label: z.string(), value: z.number(), stopAt: z.number(), cta: z.string() }),
  pings: z.object({ app: z.string(), text: z.string() }),
  caption: z.string(),
  ladder: z.array(z.number()).min(3).max(5),
  loop: z.object({ over: z.string(), title: z.string(), pen: z.string() }),
  bar: z.string(),
  pyramid: z.tuple([z.string(), z.string(), z.string()]),
  people: z.array(z.string()).max(3),
  sfx: z.boolean(),
});
export type OfferBlueProps = z.infer<typeof OfferBlueSchema>;
export const OFFER_BLUE_SECONDS = 20;
export const offerBlueDefaults: OfferBlueProps = {
  speaker: DEFAULT_SPEAKER,
  button: { over: 'How to price a creative package', label: 'Amount', value: 6200, stopAt: 5000, cta: 'Complete order' },
  pings: { app: 'Payments', text: 'You received a payment of $5,000.00' },
  caption: 'Creating a package that is actually *valuable* enough.',
  ladder: [500, 2000, 5000, 12000],
  loop: { over: 'Only follow these', title: '3 steps', pen: 'to change how you sell' },
  bar: 'High-end offer pyramid',
  pyramid: ['Done with you', 'Done for you', 'Content & community'],
  people: ['Designers', 'Editors', 'Coaches'],
  sfx: true,
};
const B = '#1B57C4';
const B2 = '#3E8DEE';
const B3 = '#133F8B';

/** Counter stalls on the milestone, flashes green, then keeps climbing. */
export const OfferButton: React.FC<{ p: OfferBlueProps }> = ({ p }) => {
  const { t } = useT();
  const b = p.button;
  const mil = 1.6;
  const g = t > mil ? 1 - move(t, mil + 0.12, 0.45) : 0;
  const punch = t > mil ? 1 + 0.16 * (1 - move(t, mil, 0.5)) : 1;
  const big = mix(1, 1.13, move(t, mil, 0.5));
  const first = t < mil + 0.35;
  return (
    <StudioWall>
      <Hit name="slide" at={0.15} /><Hit name="impact" at={mil} /><Hit name="pop" at={0.8} />
      <div style={at(960, 540, { transform: `translate(-50%,-50%) translateY(${(1 - move(t, 0, 0.55)) * -720}px) scale(${big * punch})` })}>
        <Words size={52} weight={600} color={B} text={b.over} at={0.35} step={0.09} style={{ marginBottom: 14, marginLeft: 26 }} />
        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', left: 12, right: 12, bottom: -84, height: 190, borderRadius: 62, background: '#C4D8F5', transform: `translateY(${(1 - move(t, 0.7, 0.45)) * -92}px)`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 22 }}><Txt size={40} weight={600} color="#10264f">{b.cta}</Txt></div>
          <div style={{ position: 'relative', width: 1130, height: 370, borderRadius: 74, background: `linear-gradient(180deg,#2A6BDF,${B})`, overflow: 'hidden', boxShadow: g > 0.05 ? `0 0 ${g * 120}px rgba(30,220,90,0.7)` : '0 30px 70px rgba(27,87,196,0.28)' }}>
            <Txt size={40} weight={600} color="#CFE0FF" style={{ position: 'absolute', left: 66, top: 34 }}>{b.label}</Txt>
            {g > 0.05 && [-26, 26].map((o) => <Txt key={o} size={270} weight={700} color="#27F06A" style={at(565 + o * g, 212, { opacity: g * 0.6, filter: 'blur(9px)' })}>{cur()}{b.stopAt.toLocaleString('en-US')}</Txt>)}
            <div style={at(565, 212)}>{first ? <Counter prefix={cur()} from={b.stopAt * 0.3} to={b.stopAt} at={0.2} dur={mil - 0.2} size={270} color={g > 0.3 ? '#3BFF7D' : '#fff'} /> : <Counter prefix={cur()} from={b.stopAt} to={b.value} at={mil + 0.35} dur={0.8} size={270} />}</div>
          </div>
        </div>
      </div>
    </StudioWall>
  );
};

/** Notifications hang in real space: some behind the shoulder, some so close they blur. */
export const OfferPings: React.FC<{ p: OfferBlueProps }> = ({ p }) => {
  const { t } = useT();
  const spots = [[320, 520, 0.9, 0, true, 0.25], [1590, 610, 0.95, 0, false, 0.4], [1500, 250, 0.72, 1.5, true, 0.65], [1650, 910, 1.55, 8, false, 0.85], [250, 170, 0.75, 2, true, 1.05], [240, 880, 1.25, 5, false, 1.25]] as const;
  const card = (i: number) => { const [x, y, s, b, , a] = spots[i]; const q = swiftSpring(t - a, { duration: 0.55, bounce: 0.22 }); if (t < a) return null; return (
    <div key={i} style={at(x, y + sineFloat(t * 30, 30, 9 * s, 4.4, i), { width: 600, height: 138, borderRadius: 30, background: 'rgba(16,22,34,0.86)', border: '2px solid rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', gap: 24, padding: '0 26px', filter: `blur(${b + (1 - q) * 12}px)`, opacity: Math.min(1, q * 1.4), transform: `translate(-50%,-50%) translateY(${(1 - q) * 80}px) scale(${s})`, boxShadow: '0 24px 50px rgba(0,0,0,0.45)' })}>
      <div style={{ width: 84, height: 84, borderRadius: 20, background: 'linear-gradient(160deg,#4B8BFF,#1B57C4)', display: 'grid', placeItems: 'center' }}><Txt size={54} weight={800}>{coin()}</Txt></div>
      <div><Txt size={32} weight={700}>{p.pings.app}</Txt><Txt size={27} weight={500} color="#C9D3E6" style={{ marginTop: 9, letterSpacing: '-0.02em' }}>{p.pings.text}</Txt></div><Txt size={20} weight={500} color="#7f8aa0" style={{ position: 'absolute', right: 24, top: 20 }}>now</Txt>
    </div>); };
  return (
    <Speaker speaker={p.speaker} grade={GRADES.greyRoom} zoom={mix(1.3, 1.06, move(t, 0, 0.8))} offsetSec={0.4} behind={<>{spots.map((s, i) => (s[4] ? card(i) : null))}</>}>
      <Vignette strength={0.5} />{spots.map((s, i) => (!s[4] ? card(i) : null))}{spots.map((s, i) => <Hit key={i} name="pop" at={s[5] + 0.04} vol={0.8} />)}
    </Speaker>
  );
};

/** Quiet caption; the key word gets a marker only when it is spoken. */
export const OfferCaption: React.FC<{ p: OfferBlueProps }> = ({ p }) => {
  const { t } = useT();
  const toks = parseAccent(p.caption);
  return (
    <Speaker speaker={p.speaker} grade={GRADES.greyRoom} zoom={1.1 + t * 0.012} offsetSec={2.4}>
      <Vignette strength={0.45} bottom={0.92} />
      <div style={at(960, 940, { display: 'flex', gap: '0.24em', fontFamily: KIT_FONTS.sans, fontWeight: 600, fontSize: 68, letterSpacing: '-0.04em', color: '#fff', whiteSpace: 'nowrap' })}>
        {toks.map(({ w, accent }, i) => { const a = 0.1 + i * 0.17; const q = move(t, a, 0.42); return <span key={i} style={{ position: 'relative', display: 'inline-block', opacity: t < a ? 0 : 0.45 + q * 0.55, transform: `translateY(${(1 - q) * 28}px)`, filter: `blur(${(1 - q) * 7}px)` }}>{accent && <><span style={{ position: 'absolute', inset: '-0.02em -0.08em -0.1em', background: '#1E6FF0', transform: `scaleX(${move(t, a + 0.3, 0.35)})`, transformOrigin: '0 50%' }} /><Hit name="flick" at={a + 0.35} /></>}<span style={{ position: 'relative' }}>{w}</span></span>; })}
      </div>
    </Speaker>
  );
};

/** Price ladder on a moving track: the playhead never leaves centre, the past fades left. */
export const OfferLadder: React.FC<{ p: OfferBlueProps }> = ({ p }) => {
  const { t } = useT();
  const n = p.ladder.length;
  const gap = 470;
  const pos = p.ladder.reduce((s, _, i) => (i ? s + move(t, 0.25 + i * 0.6, 0.5) : 0), 0);
  const v = Math.max(0, ...p.ladder.map((_, i) => { const u = (t - 0.25 - i * 0.6) / 0.3; return i && u > 0 && u < 1 ? (1 - u) * 12 : 0; }));
  return (
    <StudioWall>
      {p.ladder.map((_, i) => <Hit key={i} name={i === n - 1 ? 'impact' : 'thump'} at={0.3 + i * 0.6} vol={0.8} />)}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 690, height: 7, background: `linear-gradient(90deg, transparent, ${B} 45%, ${B} 60%, transparent)` }} />
      <div style={at(960, 693, { width: 46, height: 46, borderRadius: '50%', background: B, boxShadow: `0 0 0 ${12 + Math.sin(t * 7) * 4}px rgba(27,87,196,0.16)` })} />
      <Smear x={v} style={{ position: 'absolute', inset: 0 }}>
        {p.ladder.map((val, i) => { const x = 960 + (i - pos) * gap; const on = move(t, 0.25 + i * 0.6, 0.55); const dist = Math.abs(i - pos); return (
          <div key={i} style={at(x, 510, { opacity: Math.max(0.12, 1 - Math.max(0, pos - i) * 0.42) * (i - pos > 1.6 ? 0 : 1), transform: `translate(-50%,-50%) scale(${mix(1.12, 0.92, Math.min(1, dist))})`, display: 'flex', flexDirection: 'column', alignItems: 'center' })}>
            <div style={{ position: 'relative', width: 190, height: 190, display: 'grid', placeItems: 'center' }}><svg width="190" height="190" style={{ position: 'absolute', transform: 'rotate(-90deg)' }}><circle cx="95" cy="95" r="86" fill="none" stroke={B} strokeWidth="11" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - on} strokeLinecap="round" /></svg><Txt size={126} weight={800} color={B}>{coin()}</Txt></div>
            <div style={{ opacity: on, marginTop: 18 }}><Counter prefix={cur()} from={i ? p.ladder[i - 1] : 0} to={val} at={0.25 + i * 0.6} dur={0.55} size={92} color={B} /></div>
          </div>); })}
      </Smear>
    </StudioWall>
  );
};

/** One stroke runs the whole loop, dropping 1 / 2 / 3 at each corner as it passes. */
export const OfferLoop: React.FC<{ p: OfferBlueProps }> = ({ p }) => {
  const { t } = useT();
  const arcs = ['M905,130 C690,235 505,500 505,745', 'M560,852 C760,972 1160,972 1360,852', 'M1415,745 C1415,500 1230,235 1015,130'];
  const num = [[960, 108], [500, 815], [1420, 815]];
  return (
    <StudioWall>
      <Hit name="slide" at={0.2} /><Hit name="tick" at={0.08} /><Hit name="tick" at={0.72} /><Hit name="tick" at={1.28} /><Hit name="impact" at={0.85} vol={0.8} />
      <AbsoluteFill style={{ transform: `scale(${mix(1.08, 1, move(t, 0, 1.6)) + t * 0.006})` }}>
        <svg width="1920" height="1080" style={{ position: 'absolute' }}>{arcs.map((d, i) => <path key={i} d={d} fill="none" stroke={B} strokeWidth="13" strokeLinecap="round" pathLength={1} strokeDasharray="1 1.1" strokeDashoffset={1 - move(t, 0.1 + i * 0.58, 0.62, (x) => x * x * (3 - 2 * x))} opacity={t > 0.1 + i * 0.58 ? 1 : 0} />)}</svg>
        {num.map(([x, y], i) => <Txt key={i} size={88} weight={700} color={B} style={at(x, y, { opacity: move(t, [0.05, 0.68, 1.26][i], 0.15), transform: `translate(-50%,-50%) scale(${move(t, [0.05, 0.68, 1.26][i], 0.4, EASE_POP)})` })}>{i + 1}.</Txt>)}
        <div style={at(960, 540)}><Words size={50} weight={600} color={B} text={p.loop.over} at={0.4} step={0.12} style={{ marginLeft: 8 }} /><Words size={186} weight={700} tracking="-0.055em" color={B} text={p.loop.title} at={0.8} step={0.14} dur={0.5} /></div>
        <Squiggle at={1.75} color={B} width={4} style={{ left: 1262, top: 640, width: 110, height: 90 }} />
        <TypeOn text={p.loop.pen} at={1.95} cps={26} style={{ position: 'absolute', left: 680, top: 715, fontFamily: KIT_FONTS.hand, fontSize: 82, color: B, letterSpacing: 0, fontWeight: 400 }} />
      </AbsoluteFill>
    </StudioWall>
  );
};

export const OfferBar: React.FC<{ p: OfferBlueProps }> = ({ p }) => {
  const { t } = useT();
  return <Speaker speaker={p.speaker} grade={GRADES.greyRoom} zoom={1.2 - move(t, 0, 1.4) * 0.05} offsetSec={1.2}><Vignette strength={0.45} bottom={0.6} /><Hit name="slide" at={0.15} /><div style={at(960, 850)}><Marker at={0.06} dur={0.5} color="#0D63DB" pad="18px 40px 24px"><Words size={150} weight={700} text={p.bar} at={0.12} step={0.17} rise={0.3} /></Marker></div></Speaker>;
};

/** Slabs are cut on opposing slants, drop bottom-up, and settle leaving a hairline gap. */
export const OfferPyramid: React.FC<{ p: OfferBlueProps }> = ({ p }) => {
  const { t } = useT();
  const slabs = [
    { d: 'M-430,330 L-298,95 L332,155 L430,330 Z', c: B3, y: 252, w: 0 },
    { d: 'M-288,77 L-170,-133 L170,-133 L324,137 Z', c: '#2458CA', y: 5, w: 0 },
    { d: 'M-160,-151 L0,-435 L160,-151 Z', c: B2, y: -240, w: 0 },
  ];
  const side = move(t, 1.3, 0.7);
  return (
    <StudioWall>
      {slabs.map((_, i) => <Hit key={i} name="thump" at={0.25 + i * 0.32} vol={0.85} />)}
      <div style={{ position: 'absolute', left: 960 - 330 * side, top: 500, transform: `scale(${1 + t * 0.008})` }}>
        <svg width="10" height="10" style={{ overflow: 'visible', position: 'absolute' }}>{slabs.map((s, i) => { const q = swiftSpring(t - 0.05 - i * 0.32, { duration: 0.6, bounce: 0.2 }); return <path key={i} d={s.d} fill={s.c} opacity={move(t, 0.05 + i * 0.32, 0.2)} transform={`translate(0,${(1 - q) * -230}) rotate(${(1 - q) * (i % 2 ? 9 : -7)})`} />; })}</svg>
        {[2, 1, 0].map((si, k) => { const a = 1.55 + k * 0.28; const y = [-250, 0, 240][k]; const x0 = [130, 270, 400][k]; return (
          <div key={si} style={{ position: 'absolute', left: x0, top: y, display: 'flex', alignItems: 'center', gap: 24 }}><Hit name="tick" at={a} /><div style={{ width: [330, 190, 60][k], height: 4, background: slabs[si].c, transform: `scaleX(${move(t, a, 0.4)})`, transformOrigin: '0 50%' }} /><Words size={64} weight={700} color={slabs[si].c} text={p.pyramid[k]} at={a + 0.1} step={0.08} /></div>); })}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 44, display: 'flex', justifyContent: 'center', gap: 120 }}>{p.people.map((n, i) => { const q = move(t, 2.55 + i * 0.2, 0.45, EASE_POP); return <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 18, opacity: move(t, 2.55 + i * 0.2, 0.2), transform: `translateY(${(1 - q) * 50}px)` }}><div style={{ width: 66, height: 66, borderRadius: '50%', background: '#CFE0FB', display: 'grid', placeItems: 'center' }}><UserRound size={42} color={B2} fill={B2} /></div><Txt size={46} weight={600} color={B3}>{n}</Txt></div>; })}</div>
    </StudioWall>
  );
};
export const OfferBlue: React.FC<OfferBlueProps> = (p) => (
  <SfxProvider value={p.sfx}><AbsoluteFill style={{ background: '#E4E6E6' }}>
    <Scene from={0} to={3.1} exit="blur" name="button"><OfferButton p={p} /></Scene>
    <Scene from={3.1} to={5.8} name="pings"><OfferPings p={p} /></Scene>
    <Scene from={5.8} to={8.2} name="caption"><OfferCaption p={p} /></Scene>
    <Scene from={8.2} to={11} enter="right" exit="left" name="ladder"><OfferLadder p={p} /></Scene>
    <Scene from={11} to={14.3} exit="fade" name="loop"><OfferLoop p={p} /></Scene>
    <Scene from={14.3} to={16} name="bar"><OfferBar p={p} /></Scene>
    <Scene from={16} to={20} name="pyramid"><OfferPyramid p={p} /></Scene>
  </AbsoluteFill></SfxProvider>
);
