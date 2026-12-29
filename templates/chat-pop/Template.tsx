import React, { useMemo } from 'react';
import { AbsoluteFill } from 'remotion';
import { ChevronUp, FileText, FlaskConical, Plus, Users } from 'lucide-react';
import { z } from 'zod';
import { at, DEFAULT_SPEAKER, EASE_POP, Flash, GRADES, Hit, KIT_FONTS, Marker, mix, move, parseAccent, Pen, PenCircle, Scene, SfxProvider, Speaker, SpeakerSchema, StudioWall, Txt, TypeOn, useT, Vignette, Words } from '../motion-kit';
import { seededRandom, swiftSpring } from '../design-system/physics';

/** chat-pop: a story told through messages, lists and maps on a bright studio wall. */
export const ChatPopSchema = z.object({
  speaker: SpeakerSchema,
  accent: z.string(),
  bubbles: z.tuple([z.string(), z.string()]),
  folder: z.object({ kicker: z.string(), title: z.string(), note: z.string(), rows: z.array(z.string()).max(3) }),
  route: z.string(),
  chant: z.string(),
  bar: z.string(),
  checklist: z.array(z.string()).max(3),
  sfx: z.boolean(),
});
export type ChatPopProps = z.infer<typeof ChatPopSchema>;
export const CHAT_POP_SECONDS = 17;
export const chatPopDefaults: ChatPopProps = {
  speaker: DEFAULT_SPEAKER,
  accent: '#237FF2',
  bubbles: ['Your first client just\nsaid yes 🥳', 'NOW WHAT????'],
  folder: { kicker: 'Invoice 001', title: '$$$$$', note: 'You are doing all of this alone', rows: ['Editing', 'Sales calls', 'Follow-ups'] },
  route: 'You land it, open the laptop and then it *hits* you.',
  chant: 'YES',
  bar: 'BURNOUT BEFORE IT EVEN STARTS',
  checklist: ['Say yes to one clear offer.', 'Write the boring system down.', 'Let the system do the chasing.'],
  sfx: true,
};
const PERI = '#6E7DF0';

const Bubble: React.FC<{ text: string; color: string; at: number; tilt?: number }> = ({ text, color, at: a, tilt = 4 }) => {
  const { t } = useT();
  const s = swiftSpring(t - a, { duration: 0.5, bounce: 0.28 });
  if (t < a) return <div style={{ visibility: 'hidden', padding: '26px 40px', fontSize: 62, lineHeight: 1.2, whiteSpace: 'pre', fontFamily: KIT_FONTS.sans }}>{text}</div>;
  return (
    <div style={{ position: 'relative', padding: '26px 40px 28px', background: color, borderRadius: 36, transform: `translateY(${(1 - s) * 190}px) rotate(${(1 - s) * tilt * 2}deg) scale(${mix(0.55, 1, s)})`, transformOrigin: '100% 100%' }}>
      <svg width="60" height="46" viewBox="0 0 60 46" style={{ position: 'absolute', right: -16, bottom: -3 }}><path d="M4,0 C6,26 26,42 56,44 C36,48 14,46 0,38 Z" fill={color} /></svg>
      <div style={{ position: 'relative', fontFamily: KIT_FONTS.sans, fontSize: 62, lineHeight: 1.2, letterSpacing: '-0.02em', fontWeight: 500, color: '#fff', whiteSpace: 'pre' }}>{text}</div>
    </div>
  );
};

const Confetti: React.FC<{ at: number; x: number; y: number }> = ({ at: a, x, y }) => {
  const { t } = useT();
  const bits = useMemo(() => { const r = seededRandom(11); return Array.from({ length: 90 }, () => ({ an: -Math.PI / 2 + (r() - 0.5) * 2.6, v: 620 + r() * 1150, c: ['#28C76F', '#FF4D4F', '#237FF2', '#FFC53D', '#111827'][Math.floor(r() * 5)], w: 8 + r() * 16, sp: (r() - 0.5) * 1100, l: r() })); }, []);
  const k = t - a;
  if (k < 0) return null;
  return <>{bits.map((b, i) => { const drag = (1 - Math.exp(-3.1 * k)) / 3.1; const px = x + Math.cos(b.an) * b.v * drag; const py = y + Math.sin(b.an) * b.v * drag + 330 * k * k * 0.62; return <div key={i} style={{ position: 'absolute', left: px, top: py, width: b.w, height: b.w * 0.45, background: b.c, transform: `rotate(${b.sp * k}deg) scaleY(${0.3 + Math.abs(Math.cos(k * 9 + b.l * 6)) * 0.7})`, opacity: 1 - move(k, 1.15 + b.l * 0.4, 0.5) }} />; })}</>;
};

export const ChatBubbles: React.FC<{ p: ChatPopProps }> = ({ p }) => {
  const { t } = useT();
  const up = move(t, 1.55, 0.5);
  return (
    <StudioWall>
      <Hit name="pop" at={0.12} /><Hit name="flick" at={0.35} /><Hit name="pop" at={1.7} />
      <Confetti at={0.3} x={960} y={840} />
      <div style={at(960, mix(545, 510, up), { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 26, transform: 'translate(-50%,-50%) scale(1.32)' })}>
        <div style={{ transform: `translateY(${mix(74, 0, up)}px)` }}><Bubble text={p.bubbles[0]} color={p.accent} at={0.08} /></div>
        <Bubble text={p.bubbles[1]} color={p.accent} at={1.65} tilt={-3} />
      </div>
    </StudioWall>
  );
};

/** Folder unfolds: header first, then each row pushes the card taller. */
export const ChatFolder: React.FC<{ p: ChatPopProps }> = ({ p }) => {
  const { t } = useT();
  const rows = p.folder.rows;
  const opened = rows.reduce((h, _, i) => h + 124 * move(t, 0.7 + i * 0.42, 0.45), 0);
  const Icon = [FileText, FlaskConical, Users];
  const cam = mix(1.12, 1, move(t, 0, 2.4));
  return (
    <StudioWall>
      <Hit name="slide" at={0.12} />
      {rows.map((r, i) => <Hit key={r} name="pop" at={0.8 + i * 0.42} />)}
      <div style={at(960, 540, { width: 860, height: 268 + opened + (opened > 0 ? 20 : 0), borderRadius: 40, background: `linear-gradient(180deg, #B9C3FA, ${PERI})`, transform: `translate(-50%,-50%) scale(${cam * mix(0.86, 1, move(t, 0, 0.5))})`, opacity: move(t, 0, 0.2), boxShadow: '0 40px 90px rgba(80,95,220,0.28)', overflow: 'hidden' })}>
        <div style={{ position: 'absolute', left: 48, top: 34, right: 48, color: '#fff' }}>
          <Txt size={28} weight={500}>{p.folder.kicker}</Txt>
          <Txt size={104} weight={700} style={{ marginTop: 6 }}>{p.folder.title}</Txt>
          <Words size={33} weight={500} text={p.folder.note} at={0.25} step={0.06} style={{ marginTop: 14 }} />
          <ChevronUp size={48} style={{ position: 'absolute', right: 0, top: 60, transform: `rotate(${mix(180, 0, move(t, 0.6, 0.4))}deg)` }} />
        </div>
        {rows.map((r, i) => { const q = move(t, 0.78 + i * 0.42, 0.45, EASE_POP); const I = Icon[i % 3]; return (
          <div key={r} style={{ position: 'absolute', left: 40, right: 40, top: 262 + i * 124, height: 104, borderRadius: 22, background: '#fff', display: 'flex', alignItems: 'center', gap: 24, padding: '0 34px', opacity: move(t, 0.78 + i * 0.42, 0.15), transform: `translateY(${(1 - q) * 60}px) scale(${mix(0.9, 1, q)})` }}>
            <I size={44} color="#A9B4F5" /><TypeOn text={r} at={0.9 + i * 0.42} cps={30} size={50} weight={600} color="#4354D6" /><Plus size={40} color="#A9B4F5" style={{ marginLeft: 'auto' }} />
          </div>); })}
      </div>
    </StudioWall>
  );
};

/** A sentence and a route grow together; the pen circles the word that hurts. */
export const ChatRoute: React.FC<{ p: ChatPopProps }> = ({ p }) => {
  const { t } = useT();
  const toks = parseAccent(p.route);
  const hot = toks.findIndex((k) => k.accent);
  const step = 0.13;
  const pinAt = 1.5;
  const q = move(t, pinAt, 0.45, EASE_POP);
  return (
    <StudioWall>
      <Hit name="slide" at={0.15} /><Hit name="pop" at={pinAt} /><Hit name="slide" at={1.95} vol={0.7} />
      <AbsoluteFill style={{ transform: `scale(${1 + t * 0.012})` }}>
        <div style={at(960, 300, { display: 'flex', gap: '0.26em', whiteSpace: 'nowrap', fontFamily: KIT_FONTS.sans, fontSize: 78, fontWeight: 600, letterSpacing: '-0.045em', color: PERI })}>
          {toks.map(({ w }, i) => { const a = 0.1 + i * step; const k = move(t, a, 0.5); const el = <span style={{ display: 'inline-block', opacity: t < a ? 0 : 0.35 + k * 0.65, transform: `translateY(${(1 - k) * 46}px)`, filter: `blur(${(1 - k) * 6}px)` }}>{w}</span>; return i === hot ? <PenCircle key={i} at={1.9} color="#5B2BB5" width={6}>{el}</PenCircle> : <React.Fragment key={i}>{el}</React.Fragment>; })}
        </div>
        <div style={at(960, 660, { width: 640, height: 500, borderRadius: 44, overflow: 'hidden', background: '#CBD5FB', transform: `translate(-50%,-50%) translateY(${(1 - move(t, 0.25, 0.6)) * 240}px) scale(${mix(0.7, 1, move(t, 0.25, 0.6))})`, opacity: move(t, 0.25, 0.25), boxShadow: '0 40px 80px rgba(80,95,220,0.25)' })}>
          <svg width="640" height="500" viewBox="0 0 640 500">
            <g fill="#BAC6F8">{[[40, 40, 130, 90], [205, 30, 90, 120], [420, 180, 170, 110], [60, 330, 150, 120], [250, 350, 120, 100], [430, 340, 160, 120]].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} rx="10" />)}</g>
            <g stroke="#EEF1FF" strokeWidth="13" fill="none"><path d="M-20,190 L660,120" /><path d="M-20,310 L660,320" /><path d="M190,-20 L230,520" /><path d="M390,-20 L400,520" /><path d="M-20,470 L660,440" /><path d="M520,-20 C500,160 620,260 560,520" /></g>
          </svg>
          <Pen box={[640, 500]} d="M40,440 C120,400 150,330 224,316 C300,300 300,220 352,150" at={0.55} dur={0.95} color="#1F35B8" width={11} style={{ left: 0, top: 0, width: 640, height: 500 }} />
          <svg width="70" height="92" viewBox="0 0 24 32" style={{ position: 'absolute', left: 317, top: 64, transform: `translateY(${(1 - q) * -80}px) scale(${q})`, transformOrigin: '50% 100%' }}><path d="M12 31C12 31 23 18.500 23 11.500A11 11 0 1 0 1 11.500C1 18.500 12 31 12 31Z" fill="#1F35B8" /><circle cx="12" cy="11.500" r="4.500" fill="#fff" /></svg>
        </div>
      </AbsoluteFill>
    </StudioWall>
  );
};

/** Same word, three hits, three places. Cheap, funny, always works on a triple. */
export const ChatChant: React.FC<{ p: ChatPopProps }> = ({ p }) => {
  const { t } = useT();
  const spots = [[430, 420, -4], [1500, 450, 4], [960, 860, 0]];
  return (
    <Speaker speaker={p.speaker} zoom={1.04 + t * 0.01} offsetSec={0.5}>
      <Vignette strength={0.45} />
      {spots.map(([x, y, r], i) => { const a = 0.15 + i * 0.28; const s = swiftSpring(t - a, { duration: 0.42, bounce: 0.35 }); return t < a ? null : <Txt key={i} weight={800} size={150} style={at(x, y, { textShadow: '0 10px 40px rgba(0,0,0,0.45)', transform: `translate(-50%,-50%) translateY(${(1 - s) * 120}px) rotate(${r}deg) scale(${mix(0.6, 1, s)})` })}>{p.chant}</Txt>; })}
      {spots.map((_, i) => <Hit key={i} name="thump" at={0.18 + i * 0.28} />)}
    </Speaker>
  );
};

export const ChatBar: React.FC<{ p: ChatPopProps }> = ({ p }) => {
  const { t } = useT();
  return (
    <Speaker speaker={p.speaker} grade={GRADES.greyRoom} zoom={mix(1.22, 1.14, move(t, 0, 2))} offsetSec={2.6}>
      <Vignette strength={0.4} bottom={0.6} />
      <Hit name="slide" at={0.15} />
      <div style={at(960, 890)}>
        <Marker at={0.08} dur={0.55} color="#0B1FC4" pad="16px 34px 18px" style={{ boxShadow: 'none' }}><Words weight={800} tracking="-0.02em" size={88} text={p.bar} at={0.12} step={0.12} rise={0.3} /></Marker>
      </div>
    </Speaker>
  );
};

/** Notes app: type, dotted rule draws, next line. The list slides up to keep the live line centred. */
export const ChatList: React.FC<{ p: ChatPopProps }> = ({ p }) => {
  const { t } = useT();
  const each = 1.12;
  const lift = p.checklist.reduce((n, _, i) => (i ? n + move(t, i * each - 0.1, 0.4) : 0), 0);
  return (
    <StudioWall>
      <div style={{ position: 'absolute', left: 430, top: 500, transform: `translateY(${-lift * 74}px)` }}>
        {p.checklist.map((c, i) => { const a = 0.12 + i * each; const done = a + c.length / 34 + 0.08; return (
          <div key={c} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 30, height: 146, opacity: t < a ? 0 : 1 }}>
            <div style={{ width: 46, height: 46, borderRadius: 12, border: '4px solid #9AA4E8', transform: `scale(${move(t, a, 0.35, EASE_POP)})`, background: t > done + 0.15 ? '#1B27C4' : 'transparent' }}><Pen box={[46, 46]} d="M9,23 L19,32 L36,11" at={done + 0.15} dur={0.25} width={6} style={{ width: 38, height: 38, left: 4, top: 54 }} /></div>
            <TypeOn text={c} at={a + 0.05} cps={34} size={78} weight={600} color="#1B27C4" />
            <div style={{ position: 'absolute', left: -20, right: -30, bottom: 8, height: 0, borderTop: '5px dotted #A9B1EE', clipPath: `inset(-5px ${100 - 100 * move(t, done, 0.35)}% -5px 0)` }} />
            <Hit name="tick" at={a} /><Hit name="click" at={done + 0.15} />
          </div>); })}
      </div>
    </StudioWall>
  );
};

export const ChatPop: React.FC<ChatPopProps> = (p) => (
  <SfxProvider value={p.sfx}>
    <AbsoluteFill style={{ background: '#E9EAEA' }}>
      <Scene from={0} to={3} exit="up" name="bubbles"><ChatBubbles p={p} /></Scene>
      <Scene from={3} to={5.9} enter="up" exit="down" name="folder"><ChatFolder p={p} /></Scene>
      <Scene from={5.9} to={8.9} name="route"><ChatRoute p={p} /></Scene>
      <Scene from={8.9} to={10.7} name="chant"><ChatChant p={p} /></Scene>
      <Scene from={10.7} to={12.9} name="bar"><ChatBar p={p} /><Flash at={0} dur={0.14} strength={0.4} /></Scene>
      <Scene from={12.9} to={17} name="list"><ChatList p={p} /></Scene>
    </AbsoluteFill>
  </SfxProvider>
);
