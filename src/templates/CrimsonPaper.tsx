import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Award, BarChart3, Landmark, Target } from 'lucide-react';
import { z } from 'zod';
import { at, EASE_POP, Hit, KIT_FONTS, mix, move, PenCircle, Scene, SfxProvider, Squiggle, TypeOn, useT, Words } from '../motion-kit';
import { Photo } from '../motion-kit/standin';
import { seededRandom } from '../design-system/physics';

/** crimson-paper: two colours only. Ivory paper, oxblood ink, pen marks for emotion. */
export const CrimsonPaperSchema = z.object({
  portrait: z.string(),
  photos: z.array(z.string()).min(3),
  penLine: z.tuple([z.string(), z.string(), z.string()]),
  name: z.string(),
  role: z.string(),
  tags: z.array(z.string()).max(3),
  proof: z.array(z.object({ big: z.string(), small: z.string() })).max(3),
  skills: z.tuple([z.string(), z.string()]),
  skillLabels: z.tuple([z.string(), z.string()]),
  penNote: z.string(),
  closer: z.tuple([z.string(), z.string()]),
  sfx: z.boolean(),
});
export type CrimsonPaperProps = z.infer<typeof CrimsonPaperSchema>;
export const CRIMSON_PAPER_SECONDS = 18;
export const crimsonPaperDefaults: CrimsonPaperProps = {
  portrait: 'template-kit/speaker_cutout.png',
  photos: ['template-kit/photo_1.jpg', 'template-kit/photo_3.jpg', 'template-kit/photo_4.jpg'],
  penLine: ['I spent', '3 years', 'learning this the hard way.'],
  name: 'Your Name',
  role: 'Founder, Studio Name',
  tags: ['Client work', 'Brand strategy', 'Paid launches'],
  proof: [{ big: 'Design degree', small: '' }, { big: 'Agency', small: 'side projects' }, { big: 'Freelance', small: 'first ten clients' }],
  skills: ['Making good work.', 'Selling good work.'],
  skillLabels: ['Skill-1', 'Skill-2'],
  penNote: 'and nobody teaches you the second',
  closer: ['money mistakes', 'Biggest'],
  sfx: true,
};
const RED = '#790004';
const PAPER = 'radial-gradient(ellipse 80% 90% at 50% 45%, #FBFBEA 40%, #DEDFC8 135%)';
const Paper: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: PAPER, overflow: 'hidden' }}>{children}</AbsoluteFill>;
/** Duotone: grey subject pressed into the red block. */
const DUO = 'grayscale(1) contrast(1.18) brightness(0.98) sepia(0.18)';

export const PaperPortrait: React.FC<{ p: CrimsonPaperProps }> = ({ p }) => {
  const { t } = useT();
  const up = move(t, 0, 0.85);
  const push = move(t, 0.9, 1.6);
  // One line, whatever the copy length: the pen shrinks before it leaves the page.
  const pen = { fontFamily: KIT_FONTS.hand, fontSize: Math.min(150, 4500 / (p.penLine.join(' ').length + 3)), color: RED, letterSpacing: '-0.02em', lineHeight: 1, whiteSpace: 'nowrap' as const };
  const cps = 26;
  const [a, b, c] = p.penLine;
  const t1 = 0.1 + a.length / cps;
  const t2 = t1 + b.length / cps + 0.1;
  return (
    <Paper>
      <Hit name="slide" at={0.15} /><Hit name="slide" at={t2 + 0.1} vol={0.7} />
      <AbsoluteFill style={{ transform: `translateY(${mix(500, -26, up)}px) scale(${mix(1, 1.03, push)})` }}>
        <div style={at(960, 165, { display: 'flex', gap: 36, alignItems: 'center' })}>
          <TypeOn text={a} at={0.1} cps={cps} style={pen} />
          <PenCircle at={t2} color={RED} width={7} pad="-14px -34px -8px"><TypeOn text={b} at={t1} cps={cps} style={pen} /></PenCircle>
          <TypeOn text={c} at={t2} cps={cps} style={{ ...pen, marginLeft: 22 }} />
        </div>
        <div style={{ position: 'absolute', left: 560, top: 380, width: 800, height: 600, background: `linear-gradient(180deg, ${RED}, #A3070B)` }} />
        <div style={{ position: 'absolute', left: 560, top: 250, width: 800, height: 730, overflow: 'hidden' }}><Photo cut src={p.portrait} style={{ position: 'absolute', height: 800, left: -300, top: -18, maxWidth: 'none', filter: DUO }} /></div>
        <div style={{ position: 'absolute', left: 560, top: 992 }}><TypeOn text={p.name} at={0.7} cps={22} size={60} weight={700} color={RED} /></div>
        <div style={{ position: 'absolute', right: 560, top: 1012 }}><TypeOn text={p.role} at={1} cps={40} size={30} weight={500} color={RED} style={{ letterSpacing: '-0.02em' }} /></div>
      </AbsoluteFill>
    </Paper>
  );
};

/** Engraved institution: pure line work, 14% ink. Gives authority without a stock photo. */
const Institution: React.FC<{ opacity?: number }> = ({ opacity = 0.3 }) => {
  const s = { fill: 'none', stroke: '#6E6A4E', strokeWidth: 3 } as const;
  const wing = (x: number) => <g key={x}><rect x={x} y="250" width="420" height="250" {...s} /><path d={`M${x - 8},250 H${x + 428} M${x},236 H${x + 420} M${x},380 H${x + 420}`} {...s} />{[0, 1, 2, 3, 4].map((i) => <g key={i}><rect x={x + 26 + i * 78} y="284" width="42" height="70" {...s} /><rect x={x + 26 + i * 78} y="406" width="42" height="76" {...s} /><path d={`M${x + 47 + i * 78},284 v70 M${x + 47 + i * 78},406 v76`} {...s} strokeWidth={1.5} /></g>)}</g>;
  return (
    <svg viewBox="0 0 1300 560" style={{ width: 1300, height: 560, opacity }}>
      {wing(10)}{wing(870)}
      <path d="M430,150 L650,40 L870,150 Z M470,140 L650,58 L830,140 Z M430,150 H870 V182 H430 Z M650,40 V6 M640,16 h20" {...s} fill="rgba(110,106,78,0.10)" />
      {[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><rect x={452 + i * 74} y="190" width="28" height="290" {...s} fill="rgba(110,106,78,0.12)" /><path d={`M${460 + i * 74},196 v278 M${472 + i * 74},196 v278 M${446 + i * 74},190 h40 M${446 + i * 74},480 h40`} {...s} strokeWidth={1.5} /></g>)}
      <path d="M430,496 H870 M410,514 H890 M390,532 H910 M370,550 H930" {...s} />
    </svg>
  );
};

/** Flag label: enters 7 degrees off-axis and pale, snaps square and saturated, then types. */
export const Tag: React.FC<{ text: string; at: number; icon?: React.ReactNode; w?: number; size?: number }> = ({ text, at: a, icon, w = 560, size = 52 }) => {
  const { t } = useT();
  const q = move(t, a, 0.45, EASE_POP);
  if (t < a) return <div style={{ width: w, height: size * 2 }} />;
  return (
    <div style={{ position: 'relative', width: w, height: size * 2, transform: `translateY(${(1 - q) * 46}px) rotate(${(1 - q) * -7}deg) skewY(${(1 - q) * -3}deg)`, opacity: mix(0.45, 1, move(t, a, 0.4)) }}>
      <Hit name="pop" at={a + 0.05} />
      <div style={{ position: 'absolute', inset: 0, background: RED }} />
      <div style={{ position: 'absolute', left: size * 0.55, bottom: -size * 0.36, borderLeft: `${size * 0.32}px solid transparent`, borderRight: `${size * 0.32}px solid transparent`, borderTop: `${size * 0.4}px solid ${RED}` }} />
      <div style={{ position: 'relative', height: '100%', display: 'flex', alignItems: 'center', gap: size * 0.42, padding: `0 ${size * 0.55}px`, color: '#FBEDE6' }}>{icon}<TypeOn text={text} at={a + 0.14} cps={34} size={size} weight={600} color="#FFF8F0" style={{ letterSpacing: '-0.035em' }} /></div>
    </div>
  );
};

export const PaperTags: React.FC<{ p: CrimsonPaperProps }> = ({ p }) => {
  const { t } = useT();
  const s = mix(0.86, 1, move(t, 0, 0.7)) + t * 0.008;
  const icons = [<Landmark key="a" size={48} />, <BarChart3 key="b" size={48} />, <Award key="c" size={48} />];
  return (
    <Paper>
      <AbsoluteFill style={{ transform: `scale(${s})` }}>
        <div style={at(960, 520, { opacity: move(t, 0, 0.5), WebkitMaskImage: 'linear-gradient(#000 60%, transparent 98%)', maskImage: 'linear-gradient(#000 60%, transparent 98%)' })}><Institution /></div>
        <div style={at(960 - 200 * move(t, 0.5, 0.6), 540, { width: 330, height: 330, borderRadius: '50%', background: `radial-gradient(circle at 50% 30%, #A60A0F, ${RED})`, border: '8px solid #F4F4E1', overflow: 'hidden', transform: `translate(-50%,-50%) scale(${move(t, 0.1, 0.5, EASE_POP)})`, boxShadow: '0 24px 50px rgba(60,0,0,0.22)' })}><Photo cut src={p.portrait} style={{ position: 'absolute', height: 420, left: -212, top: 4, maxWidth: 'none', filter: DUO }} /></div>
        <div style={{ position: 'absolute', left: 960, top: 540, transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', gap: 30 }}>{p.tags.map((g, i) => <Tag key={g} text={g} at={0.7 + i * 0.55} icon={icons[i]} />)}</div>
      </AbsoluteFill>
    </Paper>
  );
};

/** Sepia prints slide into a gap-less grid; each fact re-frames the matching face in white. */
export const PaperProof: React.FC<{ p: CrimsonPaperProps }> = ({ p }) => {
  const { t } = useT();
  const sep = 'grayscale(1) sepia(0.42) contrast(1.05) brightness(0.92)';
  const cells = [[640, 230, 312, 300, -240, 0], [960, 230, 320, 300, 240, -80], [640, 538, 640, 380, 0, 220]] as const;
  const label = [{ l: 640, tp: 935, at: 0.5 }, { l: 960, tp: 60, at: 1.25 }, { l: 130, tp: 250, at: 2.0 }];
  return (
    <Paper>
      <AbsoluteFill style={{ transform: `scale(${1 + t * 0.008})` }}>
        {cells.map(([x, y, w, h, dx, dy], i) => { const q = move(t, i * 0.09, 0.75); return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', transform: `translate(${dx * (1 - q)}px,${dy * (1 - q)}px)`, opacity: move(t, i * 0.09, 0.2) }}>
            <Photo src={p.photos[i]} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 18%', filter: sep }} />
          </div>); })}
        {[[1068, 250, 158, 0.8], [742, 262, 128, 1.55]].map(([x, y, s, a], i) => { const k = move(t, 1.25 + i * 0.75, 0.5); return t > 1.25 + i * 0.75 && <div key={i} style={{ position: 'absolute', left: x, top: y, width: s, height: s, border: '7px solid #fff', transform: `rotate(${mix(24, i ? -4 : 9, k)}deg) scale(${mix(1.7, 1, k)})`, boxShadow: '0 0 34px rgba(255,255,255,0.9)', opacity: Math.min(1, k * 2) * (a ? 1 : 1) }} />; })}
        {p.proof.map((f, i) => <div key={f.big} style={{ position: 'absolute', left: label[i].l, top: label[i].tp, width: i === 2 ? 480 : undefined, textAlign: i === 2 ? 'right' : 'left' }}><TypeOn text={f.big} at={label[i].at} cps={24} size={96} weight={700} color={RED} />{f.small && <TypeOn text={f.small} at={label[i].at + 0.35} cps={30} size={52} weight={600} color={RED} style={{ marginTop: 2 }} />}<Hit name="slide" at={label[i].at} vol={0.6} /></div>)}
      </AbsoluteFill>
    </Paper>
  );
};

/** Two ideas start stacked, slide apart, a rule divides them; then the camera picks a side. */
export const PaperSplit: React.FC<{ p: CrimsonPaperProps }> = ({ p }) => {
  const { t } = useT();
  const apart = move(t, 1.35, 0.8);
  const rule = move(t, 1.6, 0.6);
  const pick = move(t, 3.0, 0.7);
  const word = (txt: string, a: number, flip?: boolean) => { const q = move(t, a, 0.6); return <div style={{ overflow: 'hidden', height: 160 }}><div style={{ fontFamily: KIT_FONTS.sans, fontWeight: 700, fontSize: 170, lineHeight: 1, letterSpacing: '-0.055em', backgroundImage: `linear-gradient(${flip ? 180 : 0}deg, ${RED}22, ${RED} 75%)`, WebkitBackgroundClip: 'text', color: 'transparent', transform: `translateY(${(1 - q) * (flip ? 170 : -170) - (flip ? 8 : 6)}px)` }}>{txt}</div></div>; };
  const camX = -430 * pick;
  return (
    <Paper>
      <Hit name="slide" at={1.5} /><Hit name="thump" at={2.05} /><Hit name="whip" at={3.2} />
      <AbsoluteFill style={{ transform: `translate(${camX}px, ${-80 * pick}px) scale(${mix(1, 1.18, pick)})` }}>
        <div style={at(960, 540, { width: 7, height: 940 * rule, background: RED, opacity: 1 - pick })} />
        <div style={{ position: 'absolute', left: mix(610, 130, apart), top: mix(400, 340, apart), opacity: 1 - pick * 0.96 }}><Tag text={p.skills[0]} at={0.05} w={700} size={62} icon={<Target size={52} />} /></div>
        <div style={{ position: 'absolute', left: 330, top: 470, opacity: 1 - pick * 0.96 }}>{word(p.skillLabels[0], 1.95)}</div>
        <div style={{ position: 'absolute', left: mix(610, 1060, apart), top: mix(590, 590, apart) }}><Tag text={p.skills[1]} at={0.65} w={700} size={62} icon={<Target size={52} />} /></div>
        <div style={{ position: 'absolute', left: 1230, top: 424, opacity: 1 - pick }}>{word(p.skillLabels[1], 2.2, true)}</div>
        {t > 3.3 && <>
          <Squiggle at={3.35} color={RED} width={4} style={{ left: 1700, top: 470, width: 140, height: 120 }} />
          <TypeOn text={p.penNote} at={3.5} cps={30} style={{ position: 'absolute', left: 1040, top: 385, fontFamily: KIT_FONTS.hand, fontSize: 84, color: RED, letterSpacing: 0, fontWeight: 400 }} />
          {[[1020, 545, 0], [1800, 545, 90], [1800, 760, 180], [1020, 760, 270]].map(([x, y, r], i) => { const q = move(t, 4.0, 0.45); return <div key={i} style={{ position: 'absolute', left: x + (x < 1400 ? -40 : 40) * (1 - q), top: y + (y < 650 ? -30 : 30) * (1 - q), width: 46, height: 46, borderLeft: `6px solid ${RED}`, borderTop: `6px solid ${RED}`, transform: `rotate(${r}deg)`, opacity: q }} />; })}
          <Hit name="click" at={4.05} />
        </>}
      </AbsoluteFill>
    </Paper>
  );
};

/** Out-of-focus red sheets fall past the lens while the headline refuses to move. */
export const PaperCloser: React.FC<{ p: CrimsonPaperProps }> = ({ p }) => {
  const { t } = useT();
  const sheets = React.useMemo(() => { const r = seededRandom(5); return Array.from({ length: 9 }, (_, i) => ({ x: i % 2 ? 1250 + r() * 700 : -200 + r() * 620, s: 260 + r() * 420, v: 1500 + r() * 1300, d: 0.55 + r() * 1.3, a: r() * 360, w: (r() - 0.5) * 300, dark: r() > 0.6 })); }, []);
  const s = mix(1.14, 1, move(t, 0, 0.6)) + t * 0.01;
  return (
    <Paper>
      <Hit name="impact" at={0.1} /><Hit name="whip" at={1.2} vol={0.7} />
      <div style={at(1080, 470, { opacity: 0.6 })}><Institution opacity={0.24} /></div>
      <div style={at(900, 520, { transform: `translate(-50%,-50%) scale(${s})` })}><Words size={84} weight={600} color={RED} text={p.closer[0]} at={0.22} step={0.12} style={{ marginLeft: 10 }} /><Words size={330} weight={700} tracking="-0.055em" color={RED} text={p.closer[1]} at={0.02} dur={0.5} style={{ marginTop: -14 }} /></div>
      {sheets.map((k, i) => { const u = t - k.d; if (u < 0) return null; return <div key={i} style={{ position: 'absolute', left: k.x + Math.sin(u * 3 + i) * 70, top: -700 + u * k.v, width: k.s, height: k.s * 1.35, background: k.dark ? '#25060a' : `linear-gradient(140deg, #A8322F, ${RED})`, transform: `perspective(900px) rotate(${k.a + k.w * u}deg) rotateX(${u * 160 + i * 40}deg) rotateY(${u * 90}deg)`, filter: `blur(${15 + (i % 3) * 7}px)`, opacity: 0.93 }} />; })}
    </Paper>
  );
};

export const CrimsonPaper: React.FC<CrimsonPaperProps> = (p) => (
  <SfxProvider value={p.sfx}>
    <Paper>
      <Scene from={0} to={3} name="portrait"><PaperPortrait p={p} /></Scene>
      <Scene from={3} to={6} exit="fade" name="tags"><PaperTags p={p} /></Scene>
      <Scene from={6} to={9.6} exit="down" name="proof"><PaperProof p={p} /></Scene>
      <Scene from={9.6} to={15.1} exit="fade" name="split"><PaperSplit p={p} /></Scene>
      <Scene from={15.1} to={18} name="closer"><PaperCloser p={p} /></Scene>
    </Paper>
  </SfxProvider>
);
