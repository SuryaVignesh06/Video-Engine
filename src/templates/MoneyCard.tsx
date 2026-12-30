import React, { useMemo } from 'react';
import { AbsoluteFill } from 'remotion';
import { Check, Clapperboard, Megaphone, Plus, UserRound, X } from 'lucide-react';
import { z } from 'zod';
import { coin, cur, at, Counter, DEFAULT_SPEAKER, Flash, Hit, KIT_FONTS, Marker, mix, move, PenCircle, Scene, SfxProvider, Speaker, SpeakerSchema, StudioWall, Txt, TypeOn, useT, Words } from '../motion-kit';
import { seededRandom, sineFloat, swiftSpring } from '../design-system/physics';

/** money-card: one oversized UI object per thought, always caught mid-interaction. */
export const MoneyCardSchema = z.object({
  speaker: SpeakerSchema,
  card: z.object({ label: z.string(), value: z.number(), goalLabel: z.string(), goal: z.string(), progress: z.number(), chip: z.string(), button: z.string() }),
  wrong: z.string(),
  right: z.string(),
  caption: z.string(),
  secret: z.string(),
  secretLine: z.string(),
  badge: z.string(),
  search: z.string(),
  options: z.array(z.object({ title: z.string(), note: z.string() })).length(3),
  sfx: z.boolean(),
});
export type MoneyCardProps = z.infer<typeof MoneyCardSchema>;
export const MONEY_CARD_SECONDS = 19;
export const moneyCardDefaults: MoneyCardProps = {
  speaker: DEFAULT_SPEAKER,
  card: { label: 'Monthly income', value: 79859, goalLabel: 'Monthly target', goal: '$120,000', progress: 0.68, chip: 'More details', button: 'View more' },
  wrong: 'You are not lazy.',
  right: 'You are working on the wrong things.',
  caption: 'After helping *dozens of creators* scale',
  secret: 'secret strategy',
  secretLine: 'I want to share it so you can just copy it',
  badge: '$100,000',
  search: 'What can you do to grow your studio this month?',
  options: [{ title: 'Posting more videos', note: 'Volume without a clear offer' }, { title: 'Chasing more leads', note: 'Cold messages to cold people' }, { title: 'Fixing the offer', note: 'One promise, one price, one page' }],
  sfx: true,
};

/** Dark void, bright card. The number climbs small, then the camera lunges and red pen-glow hits. */
export const MoneyCounterCard: React.FC<{ p: MoneyCardProps }> = ({ p }) => {
  const { t } = useT();
  const c = p.card;
  const inn = move(t, 0, 0.6);
  const lunge = move(t, 1.35, 0.5);
  const bar = move(t, 0.15, 1.75, (x) => 1 - Math.pow(1 - x, 2.4)) * c.progress;
  const hot = Math.max(0, 1 - Math.abs(t - 2.15) / 0.35);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 50%, #171a18, #0b0c0b 75%)', perspective: 1400 }}>
      <Hit name="slide" at={0.1} /><Hit name="whip" at={1.55} /><Hit name="impact" at={2.12} />
      <div style={at(960, 540, { width: 1040, height: 730, borderRadius: 64, background: 'linear-gradient(180deg,#fff,#F1F1F0)', padding: '54px 60px', transform: `translate(-50%,-50%) translateX(${Math.sin(lunge * Math.PI) * 180}px) scale(${mix(0.56, 1.06, lunge) + t * 0.006}) rotateY(${(1 - inn) * -26 + Math.sin(lunge * Math.PI) * -12}deg) rotate(${(1 - inn) * -7}deg)`, filter: `blur(${Math.sin(lunge * Math.PI) * 5}px)`, opacity: move(t, 0, 0.15), boxShadow: '0 60px 140px rgba(0,0,0,0.6)' })}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}><Txt size={50} weight={600} color="#3a3a3a">{c.label}</Txt><div style={{ background: '#111', color: '#fff', borderRadius: 14, padding: '14px 22px', fontFamily: KIT_FONTS.sans, fontWeight: 600, fontSize: 26 }}>{c.chip}</div></div>
        <div style={{ position: 'relative', marginTop: 14 }}>
          {hot > 0 && [-16, 16].map((o) => <Counter key={o} prefix={cur()} from={0} to={c.value} at={0.05} dur={1.85} size={186} color="#C00B16" style={{ position: 'absolute', left: o * hot, top: 0, opacity: hot * 0.45, filter: 'blur(5px)' }} />)}
          <Counter prefix={cur()} from={0} to={c.value} at={0.05} dur={1.85} size={186} color={hot > 0.25 ? '#8E0A12' : '#0c0c0c'} />
        </div>
        <Txt size={42} weight={600} color="#3a3a3a" style={{ marginTop: 34 }}>{c.goalLabel}</Txt>
        <div style={{ position: 'relative', height: 28, borderRadius: 14, background: '#CFCFCF', marginTop: 34, overflow: 'hidden' }}><div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg,#8E0A12,#5b4b16 45%,#1FBF4B 68%)', clipPath: `inset(0 ${100 - bar * 100}% 0 0 round 14px)` }} /></div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14 }}><Txt size={30} weight={600} color="#555">{cur()}0</Txt><Txt size={30} weight={600} color="#555">{c.goal}</Txt></div>
        <div style={{ position: 'absolute', left: 60, right: 60, bottom: 46, height: 124, borderRadius: 62, background: 'linear-gradient(180deg,#3b3f3c,#0d0f0e 55%)', boxShadow: 'inset 0 3px 0 rgba(255,255,255,0.25), 0 14px 26px rgba(0,0,0,0.3)', display: 'grid', placeItems: 'center' }}><Txt size={48} weight={600}>{c.button}</Txt></div>
      </div>
    </AbsoluteFill>
  );
};

/** Pill whose words drop in from above AND below the bar edges, clipped by the bar. */
const Verdict: React.FC<{ text: string; ok?: boolean; at: number }> = ({ text, ok, at: a }) => {
  const { t } = useT();
  const s = swiftSpring(t - a, { duration: 0.5, bounce: 0.2 });
  const words = text.split(' ');
  if (t < a) return <div style={{ height: 150 }} />;
  return (
    <div style={{ height: 150, borderRadius: 34, background: '#020202', display: 'flex', alignItems: 'center', gap: 34, padding: '0 90px 0 48px', overflow: 'hidden', position: 'relative', transform: `scale(${mix(0.8, 1, s)}) translateY(${(1 - s) * 60}px)`, opacity: move(t, a, 0.15), boxShadow: '0 26px 60px rgba(0,0,0,0.22)' }}>
      <div style={{ width: 70, height: 70, borderRadius: 14, background: ok ? '#19B51E' : '#C5131D', display: 'grid', placeItems: 'center', transform: `scale(${swiftSpring(t - a - 0.12, { duration: 0.45, bounce: 0.4 })})` }}>{ok ? <Check size={50} color="#fff" strokeWidth={4} /> : <X size={50} color="#fff" strokeWidth={4} />}</div>
      <div style={{ display: 'flex', gap: '0.24em', fontFamily: KIT_FONTS.sans, fontWeight: 600, fontSize: 74, letterSpacing: '-0.045em', color: '#fff', whiteSpace: 'nowrap' }}>{words.map((w, i) => { const q = move(t, a + 0.15 + i * 0.12, 0.45); return <span key={i} style={{ display: 'inline-block', transform: `translateY(${(1 - q) * (i % 2 ? -118 : 118)}px)`, filter: `blur(${(1 - q) * 5}px)` }}>{w}</span>; })}</div>
      <X size={22} color="#888" style={{ position: 'absolute', right: 26, top: 22 }} />
      <Hit name={ok ? 'pop' : 'thump'} at={a + 0.1} />
    </div>
  );
};
export const MoneyVerdict: React.FC<{ p: MoneyCardProps }> = ({ p }) => {
  const { t } = useT();
  const up = move(t, 1.55, 0.5);
  return (
    <StudioWall>
      <AbsoluteFill style={{ transform: `scale(${1 + t * 0.01})` }}>
        <svg width="1920" height="1080">{[560, 960, 1360].map((x, i) => { const y = sineFloat(t * 30, 30, 7, 4, i); return <g key={x} transform={`translate(${x},${540 + y})`}><circle cy="-110" r="225" fill="#E9EFFC" /><circle cy="-120" r="118" fill="#C0D8F8" /><path d="M-215,215 C-190,50 190,50 215,215 C150,300 -150,300 -215,215Z" fill="#C0D8F8" /></g>; })}</svg>
        <div style={at(960, mix(620, 540, up), { display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'center' })}><Verdict text={p.wrong} at={0.12} /><Verdict text={p.right} ok at={1.6} /></div>
      </AbsoluteFill>
    </StudioWall>
  );
};

/** Proof window: footage sits inside a browser-like frame, yellow caption straddles its edge. */
export const MoneyProof: React.FC<{ p: MoneyCardProps }> = ({ p }) => {
  const { t } = useT();
  return (
    <StudioWall from="#ECEDEC" to="#BDBFBF">
      <Hit name="slide" at={0.1} /><Hit name="flick" at={0.85} /><Hit name="flick" at={1.6} />
      <div style={at(960, 505, { width: 1560, height: 860, borderRadius: 26, background: 'linear-gradient(160deg,#14233f,#0a1226)', border: '5px solid #2d6cdf', overflow: 'hidden', boxShadow: '0 50px 110px rgba(0,0,0,0.3)', transform: `translate(-50%,-50%) scale(${mix(1.12, 1, move(t, 0, 0.6)) + t * 0.008})` })}>
        {[0, 1].map((i) => <div key={i} style={{ position: 'absolute', left: 40 + i * 750, top: 185, width: 730, height: 460, borderRadius: 12, overflow: 'hidden' }}><div style={{ position: 'absolute', width: 1920, height: 1080, transform: 'scale(0.5)', transformOrigin: '0 0', left: -100 }}><Speaker speaker={p.speaker} zoom={i ? 1.5 : 1.02} offsetSec={i * 2.4 + Math.floor(t / 0.8) * 0.9} /></div></div>)}
      </div>
      <div style={at(960, 965)}><Marker at={0.12} dur={0.35} color="#FFD91C" radius={12} pad="14px 34px 18px"><Words size={78} weight={700} color="#111" accent={{ weight: 800 }} text={p.caption} at={0.2} step={0.12} rise={0.25} blur={3} /></Marker></div>
      <Flash at={0} dur={0.15} strength={0.7} />
    </StudioWall>
  );
};

/** A torn, over-inked bundle of notes: pure SVG, so it recolours with the brand. */
const Bundle: React.FC = () => {
  const { torn, lines } = useMemo(() => { const r = seededRandom(31); const pts: string[] = []; const W = 330; const H = 640; const edge = (n: number, f: (u: number) => [number, number]) => { for (let i = 0; i < n; i++) { const [x, y] = f(i / n); pts.push(`${x + (r() - 0.5) * 34},${y + (r() - 0.5) * 34}`); } }; edge(26, (u) => [u * W, 0]); edge(48, (u) => [W, u * H]); edge(26, (u) => [W - u * W, H]); edge(48, (u) => [0, H - u * H]); return { torn: pts.join(' '), lines: Array.from({ length: 34 }, () => [r() * 280 + 25, r() * 600 + 20, 20 + r() * 90]) }; }, []);
  return (
    <svg width="430" height="740" viewBox="-50 -50 430 740" style={{ filter: 'drop-shadow(0 0 46px rgba(214,80,214,0.55))' }}>
      <polygon points={torn} fill="#5C1A66" /><polygon points={torn} fill="none" stroke="#F1B7F5" strokeWidth="5" strokeDasharray="22 26" />
      <rect x="24" y="24" width="282" height="592" rx="10" fill="#8E3D9C" /><rect x="42" y="44" width="246" height="552" rx="8" fill="none" stroke="#D996E2" strokeWidth="5" />
      {lines.map(([x, y, w], i) => <line key={i} x1={x} x2={Math.min(290, x + w)} y1={y} y2={y} stroke="#C67ED1" strokeOpacity="0.5" strokeWidth="3" />)}
      {[150, 490].map((y) => <g key={y}><circle cx="165" cy={y} r="72" fill="#6B2577" stroke="#E2A8EA" strokeWidth="5" /><text x="165" y={y + 34} textAnchor="middle" fontSize="98" fontWeight="800" fill="#EBC0F0" fontFamily="Arial">{coin()}</text></g>)}
      <rect x="6" y="268" width="318" height="104" fill="#D9A3E0" /><path d="M6,284H324M6,304H324M6,336H324M6,356H324" stroke="#B26BBD" strokeWidth="4" />
    </svg>
  );
};
export const MoneySecret: React.FC<{ p: MoneyCardProps }> = ({ p }) => {
  const { t } = useT();
  const q = move(t, 0, 0.7);
  const stepped = Math.floor(t * 8) / 8;
  return (
    <StudioWall from="#FCFBFC" to="#DCD8DD">
      <Hit name="whip" at={0.15} /><Hit name="slide" at={0.95} />
      <div style={at(mix(960, 560, move(t, 0.25, 0.6)), 540, { transform: `translate(-50%,-50%) rotate(${mix(-75, -30, q) + Math.sin(stepped * 7) * 2.2}deg) scale(${mix(0.5, 1.12, q)})` })}><Bundle /></div>
      <div style={{ position: 'absolute', left: 870, top: 435 }}><PenCircle at={0.85} color="#A53BB2" width={7} pad="-34px -46px"><Words size={124} weight={700} color="#7A1E88" text={p.secret} at={0.4} step={0.15} /></PenCircle></div>
      <Words size={50} weight={500} color="#4b3350" text={p.secretLine} at={1.2} step={0.09} style={{ position: 'absolute', left: 880, top: 640 }} />
    </StudioWall>
  );
};

export const MoneySearch: React.FC<{ p: MoneyCardProps }> = ({ p }) => {
  const { t } = useT();
  const s = mix(1.1, 1, move(t, 0, 0.6)) - t * 0.012;
  return (
    <StudioWall>
      <Hit name="pop" at={0.1} />{Array.from({ length: 10 }).map((_, i) => <Hit key={i} name="tick" at={0.35 + i * 0.13} vol={0.6} />)}
      <AbsoluteFill style={{ transform: `scale(${s})` }}>
        <div style={at(960, 430, { transform: `translate(-50%,-50%) translateY(${(1 - move(t, 0.02, 0.45)) * 110}px)`, opacity: move(t, 0.02, 0.2) })}><div style={{ background: '#A9CDF9', padding: '14px 40px 18px 64px', position: 'relative' }}><Txt size={104} weight={700} color="#fff">{p.badge}</Txt><div style={{ position: 'absolute', left: -44, top: 32, width: 84, height: 84, borderRadius: '50%', background: '#fff', border: '6px solid #A9CDF9', display: 'grid', placeItems: 'center' }}><Txt size={52} weight={800} color="#7DB2F3">{coin()}</Txt></div></div></div>
        <div style={at(960, 580, { width: 1440, height: 116, borderRadius: 18, background: '#C6C7C7', display: 'flex', alignItems: 'center', padding: '0 40px', transform: `translate(-50%,-50%) scaleX(${mix(0.4, 1, move(t, 0.08, 0.5))})`, opacity: move(t, 0.08, 0.2) })}><TypeOn text={p.search} at={0.35} cps={32} size={54} weight={600} color="#141414" caret /><Plus size={46} color="#333" style={{ marginLeft: 'auto' }} /></div>
      </AbsoluteFill>
    </StudioWall>
  );
};

/** Rows arrive unreadable (blurred copy = suspense), flip to dark one by one, answer stays lit. */
export const MoneyOptions: React.FC<{ p: MoneyCardProps }> = ({ p }) => {
  const { t } = useT();
  const I = [Clapperboard, UserRound, Megaphone];
  return (
    <StudioWall>
      {p.options.map((o, i) => { const a = 0.08 + i * 0.32; const s = swiftSpring(t - a, { duration: 0.6, bounce: 0.18 }); const f = 1.5 + i * 0.42; const last = i === 2; const on = move(t, f, 0.3); const Ic = I[i]; const fg = on > 0.5 ? '#fff' : '#161616'; return t < a ? null : (
        <React.Fragment key={o.title}><Hit name="slide" at={a + 0.08} vol={0.7} /><Hit name={last ? 'impact' : 'click'} at={f} />
          <div style={at(960, 540 + (i - 1) * 232, { width: 1060, height: 186, borderRadius: 34, display: 'flex', alignItems: 'center', gap: 38, padding: '0 48px', background: on > 0.5 ? (last ? 'linear-gradient(180deg,#1E62E8,#0E3FB4)' : '#1d1f1e') : '#D3D5D4', transform: `translate(-50%,-50%) translateY(${(1 - s) * 210}px) rotate(${(1 - s) * 11}deg) scale(${1 + Math.sin(on * Math.PI) * 0.045 + (last ? on * 0.05 : 0)})`, opacity: move(t, a, 0.18), boxShadow: last && on ? '0 30px 70px rgba(30,98,232,0.4)' : '0 14px 30px rgba(0,0,0,0.08)' })}>
            <Ic size={82} color={fg} strokeWidth={2.2} />
            <div style={{ filter: `blur(${(1 - on) * 9}px)` }}><Txt size={70} weight={700} color={fg}>{o.title}</Txt><Txt size={36} weight={500} color={on > 0.5 ? '#C9D0DA' : '#555'} style={{ marginTop: 12, letterSpacing: '-0.02em' }}>{o.note}</Txt></div>
            <div style={{ marginLeft: 'auto', width: 62, height: 62, borderRadius: 12, background: on > 0.5 ? (last ? '#fff' : '#000') : '#fff', display: 'grid', placeItems: 'center' }}>{on > 0.5 && (last ? <Check size={46} color="#1450C8" strokeWidth={4} /> : <X size={40} color="#777" strokeWidth={4} />)}</div>
          </div></React.Fragment>); })}
    </StudioWall>
  );
};

export const MoneyCard: React.FC<MoneyCardProps> = (p) => (
  <SfxProvider value={p.sfx}>
    <AbsoluteFill style={{ background: '#0b0c0b' }}>
      <Scene from={0} to={3} exit="up" name="counter"><MoneyCounterCard p={p} /></Scene>
      <Scene from={3} to={6.6} enter="up" name="verdict"><MoneyVerdict p={p} /></Scene>
      <Scene from={6.6} to={9.2} exit="blur" name="proof"><MoneyProof p={p} /></Scene>
      <Scene from={9.1} to={12.2} name="secret"><MoneySecret p={p} /></Scene>
      <Scene from={12.2} to={15.1} exit="zoom" name="search"><MoneySearch p={p} /></Scene>
      <Scene from={15.1} to={19} name="options"><MoneyOptions p={p} /></Scene>
    </AbsoluteFill>
  </SfxProvider>
);
