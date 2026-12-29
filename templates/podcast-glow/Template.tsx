import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from 'remotion';
import { TrendingUp } from 'lucide-react';
import { z } from 'zod';
import { at, DEFAULT_SPEAKER, GRADES, Hit, KIT_FONTS, mix, move, Pen, Scene, SfxProvider, Speaker, SpeakerSchema, useT, Vignette, Words } from '../motion-kit';
import { swiftSpring } from '../design-system/physics';

/** podcast-glow: condensed white titles glow behind the host; one accent object per beat. */
export const PodcastGlowSchema = z.object({
  speaker: SpeakerSchema,
  accent: z.string(),
  broll: z.string(),
  title: z.string(),
  lower: z.string(),
  want: z.string(),
  pill: z.string(),
  ask: z.string(),
  askBig: z.tuple([z.string(), z.string()]),
  pip: z.object({ script: z.string(), big: z.string(), tail: z.string() }),
  side: z.string(),
  card: z.string(),
  sfx: z.boolean(),
});
export type PodcastGlowProps = z.infer<typeof PodcastGlowSchema>;
export const PODCAST_GLOW_SECONDS = 16;
export const podcastGlowDefaults: PodcastGlowProps = {
  speaker: DEFAULT_SPEAKER,
  accent: '#4A55F0',
  broll: 'beyond-one-collage/reel_0.webp',
  title: 'BUILDERS',
  lower: 'NEVER REACH THEIR FULL POTENTIAL',
  want: 'I KNOW YOU WANT',
  pill: 'SHIP FASTER',
  ask: 'BUT DO YOU ACTUALLY',
  askBig: ['KNOW', 'HOW?'],
  pip: { script: 'You want to', big: 'BUILD', tail: 'longer' },
  side: 'YOU WORK HARD',
  card: 'PROGRESS',
  sfx: true,
};
const C = KIT_FONTS.condensed;
const GLOW = '0 0 34px rgba(190,200,255,0.75), 0 0 6px rgba(255,255,255,0.6)';
const FADE = 'linear-gradient(180deg, #FFFFFF 18%, rgba(205,212,255,0.82) 62%, rgba(150,160,255,0.28) 100%)';

/** Title rises from behind the shoulders, brightening from 40% to full as it climbs. */
export const GlowTitle: React.FC<{ p: PodcastGlowProps; words: string[]; lower?: string; offsetSec?: number; lowerSize?: number; lowerFirst?: boolean }> = ({ p, words, lower, offsetSec = 0, lowerSize = 112, lowerFirst }) => {
  const { t } = useT();
  const t0 = lowerFirst ? 1.05 : 0.3;
  const len = words.join('').length;
  const size = Math.min(560, 3300 / Math.max(5, len));
  const zoom = mix(1.02, 1.07, move(t, 0, 3, (x) => x));
  const fade = lowerFirst ? 0 : move(t, 1.45, 0.3);
  return (
    <Speaker speaker={p.speaker} grade={GRADES.violetNight} zoom={zoom} offsetSec={offsetSec}
      behind={
        <div style={{ position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', justifyContent: words.length > 1 ? 'space-between' : 'center', padding: '0 190px', opacity: 1 - fade }}>
          {words.map((w, i) => {
            const q = move(t, t0 + i * 0.3, 0.7);
            return <span key={i} style={{ fontFamily: C, fontSize: size, lineHeight: 1, letterSpacing: '-0.01em', backgroundImage: FADE, WebkitBackgroundClip: 'text', color: 'transparent', opacity: t < t0 + i * 0.3 ? 0 : mix(0.35, 1, q), transform: `translateY(${(1 - q) * 120}px)`, filter: `drop-shadow(0 0 ${mix(6, 30, q)}px rgba(180,190,255,0.75))` }}>{w}</span>;
          })}
        </div>
      }>
      <Vignette strength={0.55} bottom={lower ? 0.75 : 0.35} />
      <Hit name="rise" at={t0 + 0.15} />
      {lower && <Words font={C} weight={400} tracking="0" gap="0.24em" size={lowerSize} text={lower} at={lowerFirst ? 0.05 : 1.55} step={lowerFirst ? 0.22 : 0.27} rise={0.5} blur={12} glow={GLOW} outAt={lowerFirst ? 1.05 : undefined} style={at(960, 890)} />}
    </Speaker>
  );
};

/** Wet glass pill: a lens drop falls into the bar, the bar bends, straightens, then prints text. */
export const GlowPill: React.FC<{ p: PodcastGlowProps }> = ({ p }) => {
  const { t } = useT();
  const push = move(t, 0, 0.9);
  const g = swiftSpring(t - 0.35, { duration: 0.75, bounce: 0.32 });
  const bend = (1 - g) * 16;
  const x = 1440;
  const sheen = move(t, 1.15, 0.8);
  return (
    <Speaker speaker={p.speaker} grade={GRADES.violetNight} zoom={mix(1.05, 1.24, push)} shiftX={mix(0, -150, push)} offsetSec={0.2}>
      <Vignette strength={0.5} />
      <Hit name="slide" at={0.3} /><Hit name="pop" at={0.62} /><Hit name="click" at={1.55} />
      <Words font={C} weight={400} tracking="0.005em" gap="0.22em" size={112} text={p.want} at={0.15} step={0.19} glow={GLOW} style={at(x, 360)} />
      {t > 0.35 && t < 0.95 && <div style={at(x - 150 + (t - 0.35) * 200, mix(700, 490, move(t, 0.35, 0.35)), { width: 46, height: 58, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #fff, rgba(190,205,255,0.35) 55%, rgba(120,140,255,0.12))', filter: 'blur(1.5px)' })} />}
      {t > 0.35 && (
        <div style={at(x, 500, { width: mix(260, 640, g), height: 122, borderRadius: 61, transform: `translate(-50%,-50%) rotate(${bend * 0.6}deg) skewX(${-bend}deg)`, overflow: 'hidden', opacity: move(t, 0.35, 0.25), background: `linear-gradient(180deg, ${p.accent}E6, #2B34B8E0)`, border: '2px solid rgba(180,190,255,0.55)', boxShadow: `0 0 60px ${p.accent}88, inset 0 10px 26px rgba(255,255,255,0.35), inset 0 -12px 26px rgba(10,14,90,0.5)`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26 })}>
          <div style={{ position: 'absolute', top: -40, bottom: -40, width: 90, left: mix(-160, 760, sheen), background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)', transform: 'rotate(18deg)' }} />
          <TrendingUp size={58} color="#5CFF9D" strokeWidth={3} style={{ opacity: move(t, 1.5, 0.3), transform: `scale(${mix(0.4, 1, move(t, 1.5, 0.4))})` }} />
          <Words weight={700} tracking="0.02em" size={46} text={p.pill} at={1.0} step={0.16} />
        </div>
      )}
    </Speaker>
  );
};

/** The host folds into a portrait card; the topic itself becomes the set. */
export const GlowPip: React.FC<{ p: PodcastGlowProps }> = ({ p }) => {
  const { t } = useT();
  const k = move(t, 0.05, 0.75);
  const W = mix(1920, 520, k);
  const H = mix(1080, 830, k);
  const L = mix(0, 180, k);
  const Tp = mix(0, 125, k);
  const img = /\.(png|jpe?g|webp)$/i.test(p.broll);
  const bs = { position: 'absolute' as const, width: '100%', height: '100%', objectFit: 'cover' as const, transform: `scale(${1.12 + t * 0.02})`, filter: 'brightness(0.8) saturate(1.05)' };
  return (
    <AbsoluteFill style={{ background: '#04161c' }}>
      <Hit name="whip" at={0.4} /><Hit name="rise" at={0.95} />
      {img ? <Img src={staticFile(p.broll)} style={bs} /> : <OffthreadVideo src={staticFile(p.broll)} muted style={bs} />}
      <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(4,18,40,0.55), rgba(4,18,40,0.1) 70%)' }} />
      <div style={{ position: 'absolute', left: L, top: Tp, width: W, height: H, borderRadius: mix(0, 44, k), overflow: 'hidden', border: k > 0.1 ? '4px solid rgba(170,175,255,0.85)' : undefined, boxShadow: `0 0 ${k * 80}px ${p.accent}CC, 0 40px 80px rgba(0,0,0,0.35)` }}>
        <div style={{ position: 'absolute', width: 1920, height: 1080, left: (W - 1920) / 2 + 20 * k, top: (H - 1080) / 2 }}><Speaker speaker={p.speaker} grade={GRADES.violetNight} zoom={mix(1.05, 0.92, k)} offsetSec={1.5} /></div>
      </div>
      <div style={{ position: 'absolute', left: 830, top: 210, transform: `translateY(${-t * 5}px)` }}>
        <Words font={KIT_FONTS.script} weight={400} tracking="0" gap="0.2em" size={150} text={p.pip.script} at={0.65} step={0.17} glow="0 0 22px rgba(255,255,255,0.55)" />
        <Words font={C} weight={400} tracking="-0.01em" size={400} text={p.pip.big} at={0.98} dur={0.65} rise={0.3} fill={`linear-gradient(180deg, ${p.accent} 20%, #8FA2FF 60%, rgba(255,255,255,0.5) 100%)`} style={{ marginTop: -36 }} />
        <Words font={KIT_FONTS.script} weight={400} tracking="0" size={190} text={p.pip.tail} at={1.4} dur={0.6} glow="0 0 26px rgba(255,255,255,0.7)" style={{ marginTop: -150, marginLeft: 330 }} />
      </div>
    </AbsoluteFill>
  );
};

/** A hand cursor drags the card open like a design tool, then the line draws the bad news. */
export const GlowCard: React.FC<{ p: PodcastGlowProps }> = ({ p }) => {
  const { t } = useT();
  const zoom = mix(1.02, 1.14, move(t, 0, 1.2));
  const d = move(t, 1.75, 0.55);
  const w = mix(0, 600, d);
  const h = mix(0, 350, d);
  const cx = mix(1190, 1230 + w, d);
  const cy = mix(300, 270 + h, d);
  const pressed = t > 1.7 && t < 2.35;
  return (
    <Speaker speaker={p.speaker} grade={GRADES.violetNight} zoom={zoom} shiftX={-170 * move(t, 0, 1.2)} offsetSec={3}>
      <Vignette strength={0.55} />
      <Words font={C} weight={400} tracking="0" gap="0.24em" size={136} text={p.side} at={0.1} step={0.24} rise={0.5} glow={GLOW} outAt={1.25} style={at(1490, 330)} />
      <Hit name="click" at={1.72} /><Hit name="slide" at={1.95} /><Hit name="thump" at={2.5} />
      {d > 0 && (
        <div style={{ position: 'absolute', left: 1210, top: 250, width: w, height: h, background: 'linear-gradient(150deg, #2F6BFF, #0B2FB5 75%)', borderRadius: 6, overflow: 'hidden', boxShadow: '0 0 70px rgba(47,107,255,0.6)' }}>
          <div style={{ position: 'absolute', width: 600, height: 350 }}>
            <Words font={C} weight={400} tracking="0.01em" size={82} text={p.card} at={2.15} fill="linear-gradient(180deg,#fff 30%,rgba(255,255,255,0.45))" style={{ position: 'absolute', left: 0, right: 0, top: 18, justifyContent: 'center' }} />
            <Pen box={[600, 350]} d="M70,120 L250,235 L330,175 L540,310" at={2.2} dur={0.75} width={16} color="rgba(255,255,255,0.85)" style={{ left: 0, top: 0, width: 600, height: 350, filter: 'drop-shadow(0 6px 10px rgba(0,10,80,0.6))' }} />
            <div style={{ position: 'absolute', top: -100, height: 600, width: 130, left: mix(-250, 800, move(t, 2.7, 0.9)), background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)', transform: 'rotate(24deg)' }} />
          </div>
        </div>
      )}
      {t > 1.35 && (
        <svg width="74" height="84" viewBox="0 0 24 27" style={{ position: 'absolute', left: cx - 22, top: cy - 8, opacity: move(t, 1.35, 0.2), transform: `scale(${pressed ? 0.88 : 1})`, filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.5))' }}>
          <path d="M8 1.5c1.1 0 2 .9 2 2V11l1-.2c1-.2 1.800.3 2.100 1l.9-.1c.9 0 1.700.5 2 1.200h.6c1.300 0 2.400 1.100 2.400 2.400v4.200c0 3.300-2.500 6-5.800 6H12c-2.200 0-3.900-.9-5.100-2.700L2.700 16.300c-.6-.9-.4-2 .4-2.600.8-.6 1.900-.5 2.600.2L6 14.300V3.500c0-1.100.9-2 2-2z" fill="#fff" stroke="#111" strokeWidth="0.9" />
        </svg>
      )}
    </Speaker>
  );
};

export const PodcastGlow: React.FC<PodcastGlowProps> = (p) => (
  <SfxProvider value={p.sfx}>
    <AbsoluteFill style={{ background: '#000' }}>
      <Scene from={0} to={3.6} name="title"><GlowTitle p={p} words={[p.title]} lower={p.lower} /></Scene>
      <Scene from={3.6} to={6.2} name="pill"><GlowPill p={p} /></Scene>
      <Scene from={6.2} to={8.9} name="ask"><GlowTitle p={p} words={p.askBig} lower={p.ask} lowerSize={150} lowerFirst offsetSec={2.8} /></Scene>
      <Scene from={8.9} to={12.3} name="pip"><GlowPip p={p} /></Scene>
      <Scene from={12.3} to={16} name="card"><GlowCard p={p} /></Scene>
    </AbsoluteFill>
  </SfxProvider>
);
