import React from 'react';
import { AbsoluteFill } from 'remotion';
import { BadgeCheck, Link2, UserRound } from 'lucide-react';
import { z } from 'zod';
import { coin, cur, at, Counter, DarkField, DEFAULT_SPEAKER, GRADES, Hit, KIT_FONTS, mix, move, Pen, PenCircle, Scene, SfxProvider, Speaker, SpeakerSchema, Txt, TypeOn, useT, Vignette, Words } from '../motion-kit';
import { seededRandom } from '../design-system/physics';

/** purple-climb: the camera rides the growth line instead of watching it. */
export const PurpleClimbSchema = z.object({
  speaker: SpeakerSchema,
  accent: z.string(),
  hook: z.tuple([z.string(), z.string()]),
  profile: z.object({ handle: z.string(), strike: z.string(), keep: z.string(), pen: z.string(), stats: z.array(z.string()), bio: z.array(z.string()), link: z.string() }),
  first: z.number(),
  second: z.number(),
  payoff: z.tuple([z.string(), z.string()]),
  bars: z.object({ value: z.number(), pen: z.string(), small: z.string(), big: z.string() }),
  keyWord: z.string(),
  sfx: z.boolean(),
});
export type PurpleClimbProps = z.infer<typeof PurpleClimbSchema>;
export const PURPLE_CLIMB_SECONDS = 19;
export const purpleClimbDefaults: PurpleClimbProps = {
  speaker: DEFAULT_SPEAKER,
  accent: '#C04BD0',
  hook: ["if your studio can't run", 'without you'],
  profile: { handle: 'yourstudio', strike: 'freelance video editor', keep: '& creator', pen: 'studio owner', stats: ['237 posts', '100K followers', '476 following'], bio: ['I help founders turn ideas into brands', '100+ projects shipped by hand', 'DM “START” for the playbook'], link: 'yourstudio.com/start' },
  first: 100000,
  second: 300000,
  payoff: ['taking time off and', 'enjoying your life while it runs'],
  bars: { value: 100000, pen: '/per month', small: 'in the last', big: '6 months' },
  keyWord: 'Number 1',
  sfx: true,
};
const Night: React.FC<{ children: React.ReactNode }> = ({ children }) => <DarkField base="#0B000F" glow="#310A3B" at="22% 20%">{children}</DarkField>;

/** Two-line lockup beside the face: small white, then big lilac with bloom. */
export const ClimbHook: React.FC<{ p: PurpleClimbProps }> = ({ p }) => {
  const { t } = useT();
  return (
    <Speaker speaker={p.speaker} grade={GRADES.violetNight} zoom={1.12 + t * 0.012} shiftX={-240} offsetSec={0.3}>
      <Vignette strength={0.6} /><Hit name="rise" at={0.85} />
      <div style={{ position: 'absolute', left: 1110, top: 410 }}><Words size={52} weight={600} text={p.hook[0]} at={0.12} step={0.12} /><Words size={126} weight={700} color="#E6C6F2" text={p.hook[1]} at={0.75} step={0.16} dur={0.55} glow={`0 0 46px ${p.accent}, 0 0 10px rgba(255,255,255,0.35)`} style={{ marginTop: 2 }} /></div>
    </Speaker>
  );
};

/** Profile page: wide → macro push → the wrong job title gets struck and rewritten by hand. */
export const ClimbProfile: React.FC<{ p: PurpleClimbProps }> = ({ p }) => {
  const { t } = useT();
  const z = mix(0.62, 1, move(t, 1.0, 0.65));
  const blur = Math.sin(move(t, 1.0, 0.65) * Math.PI) * 7;
  const a = (i: number) => ({ opacity: move(t, 0.08 + i * 0.07, 0.35), transform: `translateX(${(1 - move(t, 0.08 + i * 0.07, 0.5)) * 60}px)` });
  const pr = p.profile;
  return (
    <Night>
      <Hit name="slide" at={0.15} /><Hit name="whip" at={1.25} /><Hit name="slide" at={1.85} vol={0.8} />
      <div style={{ position: 'absolute', inset: 0, transform: `translate(${mix(130, 0, move(t, 1, 0.65))}px, ${mix(-20, 40, move(t, 1, 0.65))}px) scale(${z + t * 0.006})`, transformOrigin: '40% 45%', filter: blur > 0.4 ? `blur(${blur}px)` : undefined }}>
        <div style={{ position: 'absolute', left: 120, top: 270, width: 460, height: 460, borderRadius: '50%', padding: 10, background: 'conic-gradient(from 210deg,#F7A94B,#E1346C,#8A3AB9,#F7A94B)', transform: `scale(${move(t, 0, 0.5)})` }}><div style={{ width: '100%', height: '100%', borderRadius: '50%', background: '#EAE9FA', display: 'grid', placeItems: 'center', border: '10px solid #1d0524' }}><UserRound size={290} color="#5D9BEF" fill="#5D9BEF" /></div></div>
        <div style={{ position: 'absolute', left: 660, top: 230 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22, ...a(1) }}><Txt size={96} weight={700}>{pr.handle}</Txt><BadgeCheck size={74} color="#fff" fill="#3FA2F6" /></div>
          <div style={{ position: 'relative', marginTop: 26, ...a(2) }}>
            <div style={{ display: 'flex', gap: 14 }}><span style={{ position: 'relative', display: 'inline-block' }}><Txt size={56} weight={500} color="#CDBFD3">{pr.strike}</Txt><Pen box={[400, 40]} d="M0,24 C90,14 210,30 400,16" at={1.8} dur={0.45} width={5} color="#fff" style={{ left: -8, top: 14, width: 'calc(100% + 16px)', height: 40 }} /></span><Txt size={56} weight={500} color="#CDBFD3">{pr.keep}</Txt></div>
            <TypeOn text={pr.pen} at={2.2} cps={20} style={{ fontFamily: KIT_FONTS.hand, fontSize: 104, color: '#F0B9FA', letterSpacing: 0, fontWeight: 400, marginTop: 0, marginLeft: 60 }} />
          </div>
          <div style={{ display: 'flex', gap: 70, marginTop: 14, ...a(3) }}>{pr.stats.map((s) => { const [n, ...r] = s.split(' '); return <div key={s} style={{ fontFamily: KIT_FONTS.sans, fontSize: 46, color: '#fff', letterSpacing: '-0.03em' }}><b>{n}</b> <span style={{ fontWeight: 500, opacity: 0.85 }}>{r.join(' ')}</span></div>; })}</div>
          {pr.bio.map((b, i) => <Txt key={b} size={43} weight={500} color="#EDE3F1" style={{ marginTop: i ? 20 : 44, letterSpacing: '-0.03em', ...a(4 + i) }}>{b}</Txt>)}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 26, ...a(8) }}><Link2 size={38} color="#9FA6FF" /><Txt size={43} weight={500} color="#9FA6FF" style={{ letterSpacing: '-0.03em' }}>{pr.link}</Txt></div>
        </div>
      </div>
    </Night>
  );
};

/* World-space growth paths. y grows upward in screen terms already. */
const PATH_A = (u: number): [number, number] => [u * 1500, -(Math.pow(u, 1.25) * 620 + Math.sin(u * Math.PI * 2.1) * 74)];
const PATH_B = (u: number): [number, number] => [u * 1900, -(Math.pow(u, 1.05) * 640 + Math.sin(u * Math.PI * 3.1 + 0.4) * 60 - 22)];
const trace = (f: (u: number) => [number, number], to: number) => { const n = 80; let d = ''; for (let i = 0; i <= n; i++) { const [x, y] = f((i / n) * to); d += `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`; } return d; };
const Coin: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, width: 74, height: 74, borderRadius: '50%', border: '5px solid #E8CFEF', background: '#2A0833', display: 'grid', placeItems: 'center', boxShadow: '0 0 30px rgba(200,120,220,0.55)' }}><Txt size={42} weight={700}>{coin()}</Txt></div>;

/** Camera locks to the tip of line A, pulls back to reveal the axes, then follows line B past it. */
export const ClimbPath: React.FC<{ p: PurpleClimbProps }> = ({ p }) => {
  const { t } = useT();
  const ea = (x: number) => x * x * (3 - 2 * x);
  const ua = mix(0.12, 1, move(t, 0, 1.75, ea));
  const ub = move(t, 2.2, 1.6, ea);
  const wide = move(t, 1.75, 0.7) * (1 - move(t, 3.55, 0.75));
  const [ax, ay] = PATH_A(ua);
  const [bx, by] = PATH_B(ub);
  const onB = move(t, 3.4, 0.8);
  const fx = mix(ax, bx, onB);
  const fy = mix(ay, by, onB);
  const z = mix(1.25, 0.62, wide);
  const cx = mix(fx + 60 * onB, 900, wide);
  const cy = mix(fy, -330, wide);
  const X = (x: number) => (x - cx) * z + mix(1000, 960, wide) - 220 * onB * (1 - wide);
  const Y = (y: number) => (y - cy) * z + mix(480, 560, wide);
  const tip = (x: number, y: number, v: number, s: number, o = 1) => <div style={{ position: 'absolute', left: X(x), top: Y(y) - 92 * s, transform: `translate(-50%,-50%) scale(${s})`, opacity: o, fontVariantNumeric: 'tabular-nums' }}><Txt size={92} weight={700} style={{ textShadow: '0 0 30px rgba(210,130,230,0.6)' }}>{cur()}{Math.round(v).toLocaleString('en-US')}</Txt></div>;
  const s = mix(1, 0.62, wide);
  return (
    <Night>
      <Hit name="rise" at={0.4} /><Hit name="whip" at={2} /><Hit name="impact" at={3.85} />
      <svg width="1920" height="1080" style={{ position: 'absolute' }}>
        <g opacity={0.15 + wide * 0.5} stroke="#8c5a99" strokeWidth="2"><line x1={X(0)} x2={X(0)} y1={Y(-900)} y2={Y(200)} /><line x1={X(-250)} x2={X(2200)} y1={Y(0)} y2={Y(0)} /></g>
        <g transform={`translate(${X(0)},${Y(0)}) scale(${z})`} fill="none" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 14px rgba(220,150,240,0.7))' }}><path d={trace(PATH_A, ua)} stroke="#F3E2F7" strokeWidth={6 / Math.sqrt(z)} opacity={1 - onB * 0.45} />{ub > 0 && <path d={trace(PATH_B, ub)} stroke="#E88BF5" strokeWidth={7 / Math.sqrt(z)} />}</g>
      </svg>
      <Coin x={X(ax)} y={Y(ay)} s={s} />{tip(ax, ay, p.first * mix(0.4, 1, move(t, 0, 1.75, ea)), s, 1 - onB * 0.85)}
      {ub > 0 && <><Coin x={X(bx)} y={Y(by)} s={s} />{tip(bx, by, p.second * ub, s)}</>}
      <div style={{ position: 'absolute', left: X(bx) + 78, top: Y(by) - 26, opacity: move(t, 4.1, 0.1) }}><Words size={46} weight={600} text={p.payoff[0]} at={4.15} step={0.09} /><Words size={58} weight={700} color="#E9C4F3" text={p.payoff[1]} at={4.5} step={0.1} glow={`0 0 30px ${p.accent}`} style={{ marginTop: 6 }} /></div>
    </Night>
  );
};

/** Bars sprout left-to-right in time with the counter, then the camera slides to the time frame. */
export const ClimbBars: React.FC<{ p: PurpleClimbProps }> = ({ p }) => {
  const { t } = useT();
  const hs = React.useMemo(() => { const r = seededRandom(17); return Array.from({ length: 15 }, () => 300 + r() * 290); }, []);
  const pan = move(t, 2.55, 0.75);
  return (
    <Night>
      <Hit name="rise" at={0.3} />{hs.slice(0, 11).map((_, i) => <Hit key={i} name="tick" at={0.1 + i * 0.14} vol={0.7} />)}<Hit name="whip" at={2.8} /><Hit name="thump" at={3.2} />
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${-150 * pan}px)` }}>
        {hs.map((h, i) => { const g = move(t, 0.08 + i * 0.14, 0.6); return <div key={i} style={{ position: 'absolute', left: 40 + i * 152, bottom: 0, width: 126, height: h * g * mix(1, 1.08, pan), borderRadius: '20px 20px 0 0', background: `linear-gradient(180deg, ${p.accent}, #E9CFEA 85%)`, boxShadow: '0 -10px 50px rgba(192,75,208,0.28)' }} />; })}
      </div>
      <div style={at(960, 290, { display: 'flex', alignItems: 'baseline', gap: 16, opacity: 1 - pan, transform: `translate(-50%,-50%) translateY(${-160 * pan}px) scale(${mix(1.08, 1, move(t, 0, 1.9))})` })}><Counter prefix={cur()} from={p.bars.value * 0.16} to={p.bars.value} at={0} dur={1.8} size={230} glow="0 0 44px rgba(220,140,240,0.35)" /><TypeOn text={p.bars.pen} at={1.75} cps={22} style={{ fontFamily: KIT_FONTS.hand, fontSize: 110, letterSpacing: 0, fontWeight: 400 }} /></div>
      {t > 2.7 && <div style={at(960, 260)}><PenCircle at={3.0} color={p.accent} width={5} pad="-26px -60px -20px"><Words size={64} weight={600} text={p.bars.small} at={2.8} step={0.09} /><Words size={210} weight={700} text={p.bars.big} at={3.05} step={0.1} dur={0.5} style={{ marginTop: -8 }} /></PenCircle></div>}
    </Night>
  );
};

/** A light-drawn key turns once; its label arrives through it. */
export const ClimbKey: React.FC<{ p: PurpleClimbProps }> = ({ p }) => {
  const { t } = useT();
  const turn = Math.cos(mix(Math.PI * 1.6, 0.35, move(t, 0, 1.5)));
  const k = move(t, 0.85, 0.6);
  return (
    <Night>
      <Hit name="rise" at={0.5} /><Hit name="click" at={1.15} />
      <div style={at(mix(960, 640, k), 540, { transform: `translate(-50%,-50%) translateY(${(1 - move(t, 0, 0.7)) * -160}px)`, opacity: move(t, 0, 0.35) })}>
        <svg width="300" height="640" viewBox="0 0 300 640" style={{ transform: `scaleX(${turn})`, filter: `drop-shadow(0 0 22px ${p.accent}) drop-shadow(0 0 60px ${p.accent})` }}><g fill="none" stroke="#FBE3FF" strokeWidth="17" strokeLinejoin="round" strokeLinecap="round"><ellipse cx="150" cy="120" rx="96" ry="78" /><ellipse cx="150" cy="120" rx="58" ry="42" strokeWidth="7" stroke="#D98AE6" /><path d="M150,200 V590 M122,226 H178 M128,250 H172" /><path d="M150,470 H232 V500 H206 V524 H236 V560 H150" fill="rgba(217,138,230,0.45)" /></g></svg>
      </div>
      <Words size={212} weight={700} tracking="-0.055em" text={p.keyWord} at={0.95} step={0.18} dur={0.6} fill="linear-gradient(180deg,#fff 25%,#D79BE4 100%)" style={{ position: 'absolute', left: 850, top: 436 }} />
    </Night>
  );
};

export const PurpleClimb: React.FC<PurpleClimbProps> = (p) => (
  <SfxProvider value={p.sfx}>
    <AbsoluteFill style={{ background: '#0B000F' }}>
      <Scene from={0} to={2.3} exit="fade" name="hook"><ClimbHook p={p} /></Scene>
      <Scene from={2.2} to={6} exit="left" name="profile"><ClimbProfile p={p} /></Scene>
      <Scene from={6} to={12.2} exit="fade" name="path"><ClimbPath p={p} /></Scene>
      <Scene from={12.2} to={16.6} exit="blur" name="bars"><ClimbBars p={p} /></Scene>
      <Scene from={16.6} to={19} name="key"><ClimbKey p={p} /></Scene>
    </AbsoluteFill>
  </SfxProvider>
);
