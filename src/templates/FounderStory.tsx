import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { z } from 'zod';
import { at, Counter, DarkField, Flash, Hit, KIT_FONTS, mix, move, parseAccent, Redacted, Scene, SfxProvider, Smear, StudioWall, TileFlash, Txt, useT, Vignette, Words } from '../motion-kit';
import { EASE_IN_SNAP, seededRandom } from '../design-system/physics';

/** founder-story: documentary narration where every spoken word gets its own frame. */
export const FounderStorySchema = z.object({
  accent: z.string(),
  photos: z.array(z.string()).min(4),
  openWords: z.string(),
  polaroid: z.tuple([z.string(), z.string()]),
  blocked: z.tuple([z.string(), z.string()]),
  slate: z.string(),
  wall: z.string(),
  year: z.string(),
  flip: z.string(),
  ghost: z.tuple([z.string(), z.string(), z.string()]),
  article: z.object({ date: z.string(), headline: z.string(), body: z.array(z.string()) }),
  money: z.number(),
  steps: z.array(z.object({ text: z.string(), tags: z.array(z.string()) })),
  endLine: z.string(),
  endGhost: z.string(),
  sfx: z.boolean(),
});
export type FounderStoryProps = z.infer<typeof FounderStorySchema>;
export const FOUNDER_STORY_SECONDS = 24;
export const founderStoryDefaults: FounderStoryProps = {
  accent: '#7C5BAE',
  photos: ['template-kit/photo_1.jpg', 'template-kit/photo_2.jpg', 'template-kit/photo_3.jpg', 'template-kit/photo_4.jpg', 'beyond-one-collage/reel_0.webp', 'beyond-one-collage/reel_2.webp', 'beyond-one-collage/coral.webp', 'beyond-one-collage/site_preview.webp'],
  openWords: "If you've been planning",
  polaroid: ['for', 'months'],
  blocked: ["haven't", 'Started'],
  slate: 'then you need to WATCH *this.*',
  wall: '*Beginners* will usually wait',
  year: '2026',
  flip: 'but he proved people wanted it.',
  ghost: ['10', 'years', 'later'],
  article: {
    date: 'December 28, 2026',
    headline: 'A one-person studio lands its first global client',
    body: [
      'What began as a single laptop on a shared desk has become a working studio. The founder shipped the first version by hand, one customer at a time, and charged from day one.',
      '“Nobody was waiting for it to be perfect,” the founder said. “They were waiting for it to exist.” The studio plans to stay small and keep shipping every week.',
      'Early customers say the speed of the replies, not the size of the team, convinced them to stay.',
    ],
  },
  money: 1200000,
  steps: [
    { text: 'Pick the one core feature', tags: ['solve', 'deliver', 'convert'] },
    { text: 'Do everything else by hand', tags: [] },
    { text: 'Turn 10 people into buyers', tags: [] },
  ],
  endLine: 'go live on monday',
  endGhost: 'live',
  sfx: true,
};

const N = KIT_FONTS.narrator;
const src = (s: string) => (/^https?:/.test(s) ? s : staticFile(s));

/** Photo that fades the engine's warp in: a slight bow, like a print lifting off a table. */
export const Print: React.FC<{ photo: string; w: number; h: number; frame?: number; rot?: number; style?: React.CSSProperties; mono?: boolean; foot?: number }> = ({ photo, w, h, frame = 0, rot = 0, style, mono, foot = 0 }) => (
  <div style={{ width: w + frame * 2, height: h + frame * 2 + foot, padding: frame, background: frame ? '#F7F7F5' : undefined, transform: `rotate(${rot}deg)`, boxShadow: frame ? '0 30px 70px rgba(0,0,0,0.45)' : '0 18px 40px rgba(0,0,0,0.16)', ...style }}>
    <Img src={src(photo)} style={{ width: w, height: h, objectFit: 'cover', objectPosition: '50% 25%', display: 'block', filter: mono ? 'grayscale(1) contrast(1.08)' : 'saturate(0.9) contrast(1.04)' }} />
  </div>
);

/** Single centred words over a softly blurred photo while tiles shutter around them. */
export const StoryOpen: React.FC<{ p: FounderStoryProps }> = ({ p }) => {
  const { t } = useT();
  const words = p.openWords.split(' ');
  const step = 0.24;
  const i = Math.min(words.length - 1, Math.floor(t / step));
  return (
    <AbsoluteFill style={{ background: '#111' }}>
      <Img src={src(p.photos[0])} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', filter: 'blur(7px) brightness(0.6) saturate(0.7)', transform: `scale(${1.2 - t * 0.05})` }} />
      <TileFlash at={0} dur={0.95} seed={9} />
      <Txt font={N} weight={500} size={104} style={at(960, 540)}>{words[i]}</Txt>
      {words.map((_, k) => <Hit key={k} name="tick" at={k * step} />)}
    </AbsoluteFill>
  );
};

/** The signature: overexposed flash that cools down into a white-framed print. */
export const StoryPolaroid: React.FC<{ photo: string; left: string; right: string; rot?: number }> = ({ photo, left, right, rot = 0 }) => {
  const { t } = useT();
  const hot = 1 - move(t, 0, 0.42);
  const s = mix(1.28, 1, move(t, 0, 0.5)) * (1 - t * 0.03);
  return (
    <AbsoluteFill style={{ background: '#0a0a0a' }}>
      <Hit name="shutter" at={0} />
      <Img src={src(photo)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', filter: 'grayscale(1) blur(22px) brightness(0.36)', transform: `scale(${1.35 + t * 0.03})` }} />
      <div style={at(960, 540, { transform: `translate(-50%,-50%) scale(${s})`, filter: `brightness(${1 + hot * 2.6}) drop-shadow(0 0 ${hot * 90}px rgba(255,255,255,${hot}))` })}>
        <Print photo={photo} w={600} h={410} frame={32} foot={46} rot={rot} />
      </div>
      <Words font={N} weight={500} size={104} text={left} at={0.1} style={at(395 - t * 8, 540)} />
      <Words font={N} weight={500} size={104} text={right} at={0.28} style={at(1545 + t * 8, 540)} />
    </AbsoluteFill>
  );
};

/** Black bars announce each word a few frames before it is legible. */
export const StoryBlocked: React.FC<{ p: FounderStoryProps }> = ({ p }) => {
  const { t } = useT();
  return (
    <StudioWall to="#E4E4E3">
      <Smear x={(1 - move(t, 0, 0.3)) * 40} style={{ position: 'absolute', inset: 0 }}>
        <div style={at(960, 540, { transform: `translate(-50%,-50%) scale(${mix(1.22, 1, move(t, 0, 0.45)) * (1 - t * 0.02)})` })}><Print photo={p.photos[2]} w={800} h={600} /></div>
        <Redacted font={N} weight={500} size={76} color="#0d0d0d" text={p.blocked[0]} at={0.02} style={at(290, 540)} />
        <Redacted font={N} weight={500} size={76} color="#0d0d0d" text={p.blocked[1]} at={0.4} style={at(1630, 540)} />
        <Hit name="flick" at={0.05} /><Hit name="flick" at={0.4} />
      </Smear>
    </StudioWall>
  );
};

/** Black slate, one word at a time. CAPS = 2x size, *accent* = brand colour with bloom. */
export const StorySlate: React.FC<{ text: string; accent: string; step?: number }> = ({ text, accent, step = 0.28 }) => {
  const { t } = useT();
  const toks = parseAccent(text);
  const i = Math.min(toks.length - 1, Math.floor(t / step));
  const { w, accent: hot } = toks[i];
  const loud = w.length > 2 && w === w.toUpperCase();
  const q = move(t - i * step, 0, 0.16);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Txt font={N} weight={500} size={hot ? 330 : loud ? 230 : 104} color={hot ? `color-mix(in srgb, ${accent} 68%, white)` : '#fff'} style={at(960, 540, { opacity: 0.4 + 0.6 * q, filter: `blur(${(1 - q) * 7}px)`, transform: `translate(-50%,-50%) translateY(${(1 - q) * 18}px) scale(${1 + Math.max(0, t - i * step) * 0.06})`, textShadow: hot ? `0 0 90px ${accent}` : undefined })}>{loud ? w.toLowerCase() : w}</Txt>
      {toks.map((k, n) => <Hit key={n} name={k.w === k.w.toUpperCase() && k.w.length > 2 ? 'impact' : 'tick'} at={n * step} />)}
    </AbsoluteFill>
  );
};

/** Evidence wall. Prints pop from the edges in random order, each through a negative frame. */
export const StoryWall: React.FC<{ p: FounderStoryProps; dark?: boolean }> = ({ p, dark }) => {
  const { t } = useT();
  const spots = [[150, 520, 250, 300, -3], [500, 175, 330, 220, 2], [250, 880, 540, 330, -2], [960, 960, 470, 270, 1], [1390, 780, 260, 370, -3], [1660, 230, 450, 300, 3], [1790, 640, 230, 170, 0], [1010, 60, 280, 200, -2]] as const;
  const order = React.useMemo(() => { const r = seededRandom(7); return spots.map(() => 0.12 + r() * 0.62); }, []);
  const drift = 1 + t * 0.012;
  return (
    <AbsoluteFill style={{ background: dark ? '#252226' : '#F4F4F3' }}>
      {!dark && <AbsoluteFill style={{ backgroundImage: 'repeating-linear-gradient(90deg, rgba(0,0,0,0.055) 0 1px, transparent 1px 26px)', WebkitMaskImage: 'radial-gradient(ellipse 34% 34% at 50% 50%, #000 40%, transparent 100%)', maskImage: 'radial-gradient(ellipse 34% 34% at 50% 50%, #000 40%, transparent 100%)' }} />}
      <AbsoluteFill style={{ transform: `scale(${drift})` }}>
        {spots.map(([x, y, w, h, r], i) => {
          const a = order[i];
          if (t < a) return null;
          const neg = t < a + 0.1;
          const s = mix(1.14, 1, move(t, a, 0.4));
          return <div key={i} style={at(x, y, { transform: `translate(-50%,-50%) scale(${s})`, filter: neg ? 'invert(1) brightness(1.7) contrast(1.6)' : dark ? 'blur(2.5px)' : undefined })}><Print photo={p.photos[i % p.photos.length]} w={w} h={h} rot={r} mono={i % 3 === 1} /></div>;
        })}
      </AbsoluteFill>
      <Words font={N} weight={500} size={66} gap="0.72em" color={dark ? '#fff' : '#101010'} accent={{ color: p.accent, font: N, weight: 500 }} text={p.wall} at={0.05} step={0.12} style={at(960, 540)} />
      {order.map((o, i) => <Hit key={i} name={i % 2 ? 'tick' : 'pop'} at={o} vol={0.7} />)}
    </AbsoluteFill>
  );
};

/** The year rides a hairline timeline that drags the next photo into frame. */
export const StoryYear: React.FC<{ p: FounderStoryProps }> = ({ p }) => {
  const { t } = useT();
  const go = move(t, 0, 1.05, (x) => x * x * (3 - 2 * x));
  const x = mix(960, 2240, move(t, 0.55, 0.85, EASE_IN_SNAP));
  const speed = Math.max(0, Math.sin(go * Math.PI)) * 6 + move(t, 0.6, 0.6, EASE_IN_SNAP) * 34;
  const arrive = move(t, 0.95, 0.7);
  return (
    <StudioWall to="#E2E2E1">
      <Hit name="whip" at={0.95} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 540, height: 2, background: '#CBCBCB' }} />
      {Array.from({ length: 24 }).map((_, i) => <div key={i} style={{ position: 'absolute', left: ((i * 96 + t * 900) % 2300) - 180, top: 540, width: 2, height: i % 4 ? 18 : 46, background: '#CFCFCF' }} />)}
      <Smear x={speed} style={{ position: 'absolute', inset: 0 }}>
        <Txt font={N} weight={600} size={210} color={p.accent} style={at(x, 540, { opacity: move(t, 0.02, 0.25) })}>{p.year}</Txt>
      </Smear>
      <Smear x={(1 - arrive) * 60} style={{ position: 'absolute', inset: 0 }}>
        {t > 0.95 && <div style={at(mix(-500, 960, arrive), 540)}><Print photo={p.photos[3]} w={620} h={420} frame={30} /></div>}
        {t > 1.25 && <div style={at(960, 540)}><div style={{ position: 'relative', width: 620, height: 420 }}>{[0, 1, 2, 3].map((k) => { const n = Math.floor((t - 1.25) / 0.12); return n === k ? <div key={k} style={{ position: 'absolute', width: 206, height: 140, left: (k * 206) % 618, top: ((k * 2 + 1) % 3) * 140, background: '#F2F2F2' }} /> : null; })}</div></div>}
      </Smear>
    </StudioWall>
  );
};

/** Black/white flip per word; the new colour opens as a box behind the old word. */
export const StoryFlip: React.FC<{ text: string; step?: number }> = ({ text, step = 0.27 }) => {
  const { t } = useT();
  const words = text.split(' ');
  const i = Math.min(words.length - 1, Math.floor(t / step));
  const k = t - i * step;
  const dark = i % 2 === 0;
  const open = move(k, 0, 0.13, (x) => x);
  const bg = dark ? '#000' : '#F4F4F3';
  const prev = dark ? '#F4F4F3' : '#000';
  const stretch = 1 + (1 - move(k, 0, 0.2)) * 1.5;
  return (
    <AbsoluteFill style={{ background: i === 0 ? bg : prev }}>
      <div style={{ position: 'absolute', left: `${50 - open * 50}%`, right: `${50 - open * 50}%`, top: `${mix(32, 0, open)}%`, bottom: `${mix(32, 0, open)}%`, background: bg }} />
      <Txt font={N} weight={500} size={112} color={dark ? '#fff' : '#0d0d0d'} style={at(960, 540, { transform: `translate(-50%,-50%) scale(${1 / Math.sqrt(stretch)}, ${stretch})` })}>{words[i]}</Txt>
      {words.map((_, n) => <Hit key={n} name={n % 2 ? 'thump' : 'flick'} at={n * step} vol={0.7} />)}
    </AbsoluteFill>
  );
};

/** Number + two stacked words, echoed as a giant ghost that drifts the other way. */
export const StoryGhost: React.FC<{ big: string; a: string; b: string }> = ({ big, a, b }) => {
  const { t } = useT();
  const s = mix(1.3, 1, move(t, 0, 0.4)) * (1 - t * 0.02);
  return (
    <StudioWall to="#E6E6E5">
      <Hit name="impact" at={0.02} />
      <Txt font={N} weight={600} size={820} color="rgba(0,0,0,0.055)" style={at(960 - t * 60, 500)}>{a}</Txt>
      <div style={at(960, 540, { display: 'flex', alignItems: 'center', gap: 26, transform: `translate(-50%,-50%) scale(${s})` })}>
        <Txt font={N} weight={600} size={470} tracking="-0.07em" color="#0b0b0b">{big}</Txt>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <Words font={N} weight={500} size={150} color="#0b0b0b" text={a} at={0.16} />
          <Words font={N} weight={500} size={150} color="#0b0b0b" text={b} at={0.32} />
        </div>
      </div>
    </StudioWall>
  );
};

/** Press clipping: marker sweeps the headline in stop-start jumps, then the page lifts closer. */
export const StoryArticle: React.FC<{ p: FounderStoryProps }> = ({ p }) => {
  const { t } = useT();
  const near = move(t, 0.85, 0.55);
  const sweep = 0.12 * move(t, 0.15, 0.15) + 0.42 * move(t, 0.35, 0.45) + 0.46 * move(t, 0.95, 0.6);
  const lift = Math.sin(near * Math.PI) * 10;
  return (
    <StudioWall from="#FBFBFA" to="#9D9D9C">
      <Hit name="slide" at={0.2} /><Hit name="slide" at={1} />
      <Smear y={lift} style={{ position: 'absolute', inset: 0 }}>
        <div style={{ position: 'absolute', left: 330, top: 190, width: 1260, transform: `translateY(${mix(0, 150, near)}px) scale(${mix(0.94, 1.12, near) + t * 0.01}) rotateX(4deg)`, transformOrigin: '50% 20%', fontFamily: KIT_FONTS.article, color: '#141414' }}>
          <div style={{ fontSize: 24 }}>{p.article.date}</div>
          <div style={{ position: 'relative', display: 'inline-block', marginTop: 34, padding: '4px 10px', marginLeft: -10, fontSize: 54, fontWeight: 700, letterSpacing: '-0.015em', whiteSpace: 'nowrap' }}>
            <div style={{ position: 'absolute', inset: 0, background: p.accent, opacity: 0.88, transform: `scaleX(${sweep})`, transformOrigin: '0 50%' }} />
            <span style={{ position: 'relative' }}>{p.article.headline}</span>
          </div>
          {p.article.body.map((b, i) => <p key={i} style={{ fontSize: 31, lineHeight: 1.55, margin: '40px 0 0', color: '#2b2b2b' }}>{b}</p>)}
        </div>
      </Smear>
    </StudioWall>
  );
};

/** The figure arrives as pure light and condenses into thin type. */
export const StoryMoney: React.FC<{ p: FounderStoryProps }> = ({ p }) => {
  const { t } = useT();
  const hot = 1 - move(t, 0, 0.5);
  return (
    <AbsoluteFill style={{ background: '#050706' }}>
      <Hit name="rise" at={0.05} />
      <Img src={src(p.photos[5 % p.photos.length])} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(0.85) sepia(0.3) hue-rotate(80deg) brightness(0.26) blur(10px)', transform: `scale(${1.25 + t * 0.06}) translateY(${t * -18}px)` }} />
      <Vignette strength={0.95} />
      <div style={at(960, 540, { filter: `blur(${hot * 16}px) brightness(${1 + hot * 2})`, transform: `translate(-50%,-50%) scale(${mix(1.16, 1, move(t, 0, 0.6)) - t * 0.015})` })}>
        <Counter font={N} weight={400} size={190} tracking="-0.05em" color="#E9E9E4" prefix="$" from={p.money * 0.72} to={p.money} at={0.1} dur={0.9} glow={`0 0 ${30 + hot * 90}px rgba(255,255,255,${0.25 + hot * 0.7})`} />
      </div>
    </AbsoluteFill>
  );
};

/** Step card: numeral owns the frame for half a second, then a full-bleed ribbon demotes it. */
export const StoryStep: React.FC<{ p: FounderStoryProps; i: number }> = ({ p, i }) => {
  const { t } = useT();
  const s = p.steps[i];
  const rb = move(t, 0.5, 0.42);
  const n = move(t, 0, 0.4);
  const tags = s.tags.length > 0 && t > 1.4;
  return (
    <StudioWall to="#E4E4E4">
      <Hit name="thump" at={0.05} /><Hit name="slide" at={0.55} />
      {!tags && (
        <>
          <Txt font={N} weight={500} size={mix(620, 520, rb)} tracking="-0.07em" style={at(960, mix(700, 540, n) - 6, { backgroundImage: `linear-gradient(${p.accent}, ${p.accent}88)`, WebkitBackgroundClip: 'text', color: 'transparent', opacity: mix(1, 0.26, rb), filter: `blur(${(1 - n) * 14}px)`, padding: '0 40px' })}>0{i + 1}</Txt>
          <div style={{ position: 'absolute', left: 0, right: 0, top: mix(660, 540, rb), height: mix(130, 92, rb), marginTop: -46, opacity: rb > 0 ? 1 : 0, background: `linear-gradient(90deg, transparent -4%, ${p.accent} ${mix(0, 16, rb)}%, ${p.accent} ${mix(100, 84, rb)}%, transparent 104%)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Txt font={N} weight={500} size={mix(82, 60, rb)} color="#fff">{s.text}</Txt>
          </div>
        </>
      )}
      {tags && (
        <div style={at(960, 540, { display: 'flex', gap: 30, transform: `translate(-50%,-50%) scale(${1 - (t - 1.4) * 0.03})` })}>
          {s.tags.map((g, k) => { const q = move(t, 1.42 + k * 0.14, 0.35); return (
            <div key={g} style={{ display: 'flex', opacity: q > 0 ? 1 : 0, transform: `translateX(${(1 - q) * -60}px) scale(${mix(1.2, 1, q)})` }}>
              <div style={{ width: 52, background: p.accent }} />
              <div style={{ background: '#222', padding: '18px 60px 20px' }}><Txt font={N} weight={500} size={58}>{g}</Txt></div>
            </div>); })}
          {s.tags.map((g, k) => <Hit key={g} name="pop" at={1.42 + k * 0.14} />)}
        </div>
      )}
    </StudioWall>
  );
};

export const StoryEnd: React.FC<{ p: FounderStoryProps }> = ({ p }) => {
  const { t } = useT();
  return (
    <AbsoluteFill style={{ background: '#FDFDFD' }}>
      <Hit name="impact" at={0.05} />
      <Txt font={N} weight={600} size={920} color="rgba(0,0,0,0.045)" style={at(960, 500, { transform: `translate(-50%,-50%) scale(${1 + t * 0.03})` })}>{p.endGhost}</Txt>
      <Words font={N} weight={500} size={82} gap="1.1em" color="#0b0b0b" text={p.endLine} at={0.1} step={0.18} style={at(960, 540)} />
    </AbsoluteFill>
  );
};

export const FounderStory: React.FC<FounderStoryProps> = (p) => {
  const T = [0, 1, 2.1, 3.2, 5.0, 7.0, 9.0, 10.7, 12.1, 14.2, 15.8, 18.2, 19.7, 21.2, 22.0, 24];
  return (
    <SfxProvider value={p.sfx}>
      <DarkField base="#000" glow="#000">
        <Scene from={T[0]} to={T[1]} name="open"><StoryOpen p={p} /></Scene>
        <Scene from={T[1]} to={T[2]} name="polaroid"><StoryPolaroid photo={p.photos[1]} left={p.polaroid[0]} right={p.polaroid[1]} rot={0} /></Scene>
        <Scene from={T[2]} to={T[3]} exit="fade" name="blocked"><StoryBlocked p={p} /></Scene>
        <Scene from={T[3]} to={T[4]} name="slate"><StorySlate text={p.slate} accent={p.accent} step={0.25} /></Scene>
        <Scene from={T[4]} to={T[5]} exit="blur" name="wall"><StoryWall p={p} /></Scene>
        <Scene from={T[5]} to={T[6]} name="year"><StoryYear p={p} /></Scene>
        <Scene from={T[6]} to={T[7]} name="flip"><StoryFlip text={p.flip} /></Scene>
        <Scene from={T[7]} to={T[8]} name="ghost"><StoryGhost big={p.ghost[0]} a={p.ghost[1]} b={p.ghost[2]} /></Scene>
        <Scene from={T[8]} to={T[9]} name="article"><StoryArticle p={p} /></Scene>
        <Scene from={T[9]} to={T[10]} name="money"><StoryMoney p={p} /></Scene>
        <Scene from={T[10]} to={T[11]} name="step-1"><StoryStep p={p} i={0} /></Scene>
        <Scene from={T[11]} to={T[12]} name="step-2"><StoryStep p={p} i={1 % p.steps.length} /></Scene>
        <Scene from={T[12]} to={T[13]} name="step-3"><StoryStep p={p} i={2 % p.steps.length} /></Scene>
        <Scene from={T[13]} to={T[14]} name="recap"><StoryPolaroid photo={p.photos[4]} left="" right="" rot={6} /><TileFlash at={0.35} dur={0.5} seed={21} /></Scene>
        <Scene from={T[14]} to={T[15]} name="end"><StoryEnd p={p} /></Scene>
        <Scene from={T[3] - 0.05} to={T[3] + 0.12} name="seam"><Flash at={0} dur={0.15} color={p.accent} strength={0.35} /></Scene>
      </DarkField>
    </SfxProvider>
  );
};
