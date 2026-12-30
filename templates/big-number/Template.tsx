import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Bell, Bookmark, Camera, Clapperboard, Download, Globe, Layers, Megaphone, Menu, Mic, Palette, Search, Share2, ThumbsUp, UserRound } from 'lucide-react';
import { z } from 'zod';
import { coin, at, DarkField, DEFAULT_SPEAKER, DigitWave, EASE_POP, GRADES, Hit, KIT_FONTS, Marker, mix, move, Scene, SfxProvider, Speaker, SpeakerSchema, Squiggle, Txt, TypeOn, useT, Vignette, Words } from '../motion-kit';
import { Photo } from '../motion-kit/standin';
import { sineFloat, swiftSpring } from '../design-system/physics';

/** big-number: credibility in one figure. The digits arrive as a wave, then the camera respects them. */
export const BigNumberSchema = z.object({
  speaker: SpeakerSchema,
  accent: z.string(),
  avatar: z.string(),
  intro: z.string(),
  lead: z.string(),
  number: z.string(),
  pen: z.string(),
  pills: z.array(z.object({ title: z.string(), note: z.string() })).max(6),
  side: z.object({ top: z.string(), mid: z.string(), number: z.string() }),
  videoTitle: z.string(),
  channel: z.string(),
  sfx: z.boolean(),
});
export type BigNumberProps = z.infer<typeof BigNumberSchema>;
export const BIG_NUMBER_SECONDS = 17;
export const bigNumberDefaults: BigNumberProps = {
  speaker: DEFAULT_SPEAKER,
  accent: '#5B3FC4',
  avatar: 'template-kit/photo_2.jpg',
  intro: 'I have been editing videos',
  lead: 'My team and I reached',
  number: '10,000,000',
  pen: 'organic views',
  pills: [
    { title: 'Branding', note: '24 identities shipped' }, { title: 'Reels', note: '310 edits delivered' }, { title: 'Websites', note: '18 launches live' },
    { title: 'Podcasts', note: '42 episodes cut' }, { title: 'Campaigns', note: '9 seasonal drops' }, { title: 'Photo', note: '60 shoot days' },
  ],
  side: { top: 'A creative studio.', mid: 'A small, fast team', number: '10,000,000' },
  videoTitle: 'Here is 3 years of editing advice in 10 minutes.',
  channel: 'Your Channel',
  sfx: true,
};
const Violet: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t } = useT();
  return <DarkField base="#07040F" glow="#2B1A56" at="24% 22%"><div style={{ position: 'absolute', left: 560, top: 250, whiteSpace: 'nowrap', fontFamily: KIT_FONTS.sans, fontWeight: 700, fontSize: 620, letterSpacing: '-0.03em', color: 'transparent', WebkitTextStroke: '3px rgba(150,120,235,0.13)', transform: `translateX(${-t * 26}px)` }}>{coin().repeat(5)}</div>{children}</DarkField>;
};

/** Caption passes BEHIND the hair: instantly tells the viewer this was edited by a human. */
export const NumberIntro: React.FC<{ p: BigNumberProps }> = ({ p }) => {
  const { t } = useT();
  return (
    <Speaker speaker={p.speaker} grade={GRADES.natural} zoom={mix(1.3, 1.02, move(t, 0, 0.7))} behind={<><AbsoluteFill style={{ background: 'linear-gradient(rgba(20,8,50,0.55), transparent 45%)' }} /><Words size={142} weight={700} text={p.intro} at={0.3} step={0.17} glow="0 6px 40px rgba(40,10,90,0.5)" style={at(960, 185)} /></>}>
      <Vignette strength={0.3} /><Hit name="whip" at={0.2} />
    </Speaker>
  );
};

/** Close on the digits as they tumble in, then pull back to 0.68 and switch the light on. */
export const NumberHero: React.FC<{ p: BigNumberProps }> = ({ p }) => {
  const { t } = useT();
  const z = mix(1, 0.7, move(t, 1.45, 0.75));
  const lit = move(t, 2.1, 0.55);
  const out = [Camera, Globe, Megaphone];
  return (
    <Violet>
      <Hit name="rise" at={0.6} />{p.number.split('').map((_, i) => <Hit key={i} name="tick" at={0.25 + i * 0.06} vol={0.7} />)}<Hit name="impact" at={2.12} /><Hit name="slide" at={2.75} vol={0.7} />
      <div style={at(960, 540, { transform: `translate(-50%,-50%) translateY(${(1 - move(t, 0, 0.8)) * 90}px) scale(${z})` })}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 34, marginBottom: 8, marginLeft: 12 }}>
          <div style={{ width: mix(120, 372, move(t, 0.1, 0.6)), height: 124, borderRadius: 62, background: 'linear-gradient(90deg,#fff 40%,#8D74EE)', position: 'relative', overflow: 'hidden', boxShadow: '0 0 40px rgba(140,110,255,0.35)' }}>
            {[0, 1, 2, 3].map((i) => { const s = swiftSpring(t - 0.15 - i * 0.12, { duration: 0.5, bounce: 0.25 }); return <div key={i} style={{ position: 'absolute', top: 9, left: 9 + i * 82, width: 106, height: 106, borderRadius: '50%', border: '6px solid #fff', background: i % 2 ? '#CFE0FF' : '#3F7DF0', overflow: 'hidden', transform: `scale(${s})`, display: 'grid', placeItems: 'center' }}>{i === 0 ? <Photo src={p.avatar} style={{ width: '135%', height: '135%', objectFit: 'cover', objectPosition: '50% 12%' }} /> : <UserRound size={62} color={i % 2 ? '#3F7DF0' : '#fff'} fill={i % 2 ? '#3F7DF0' : '#fff'} />}</div>; })}
          </div>
          <Words size={98} weight={600} text={p.lead} at={0.2} step={0.15} />
        </div>
        <div style={{ position: 'relative', padding: '4px 26px 14px' }}>
          <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(90deg, ${p.accent}, #7A5CF0)`, opacity: lit * 0.9, transform: `scaleX(${lit})`, transformOrigin: '0 50%', boxShadow: `0 0 90px ${p.accent}` }} />
          <DigitWave text={p.number} at={0.22} step={0.06} size={Math.min(330, 3230 / p.number.length)} weight={700} glow={`0 0 ${40 * lit}px rgba(255,255,255,0.65)`} style={{ position: 'relative' }} />
        </div>
      </div>
      {t > 2.5 && <><Squiggle at={2.55} color="#D9CEFF" width={4} style={{ left: 1420, top: 690, width: 150, height: 120 }} /><TypeOn text={p.pen} at={2.8} cps={20} style={{ position: 'absolute', left: 925, top: 765, fontFamily: KIT_FONTS.hand, fontSize: 130, letterSpacing: 0, fontWeight: 400 }} />
        {out.map((I, i) => { const q = move(t, 3 + i * 0.12, 0.45, EASE_POP); return <div key={i} style={at([850, 1090, 1330][i], [745, 950, 945][i] + sineFloat(t * 30, 30, 8, 3, i), { width: 92, height: 92, borderRadius: 26, background: ['#2E7BF6', '#F0A92B', '#E5383B'][i], display: 'grid', placeItems: 'center', opacity: Math.min(1, q), transform: `translate(-50%,-50%) scale(${q}) rotate(${[-9, 6, 10][i]}deg)`, boxShadow: '0 16px 40px rgba(0,0,0,0.5)' })}><I size={52} color="#fff" /></div>; })}</>}
    </Violet>
  );
};

export const NumberPills: React.FC<{ p: BigNumberProps }> = ({ p }) => {
  const { t } = useT();
  const I = [Palette, Clapperboard, Layers, Mic, Megaphone, Camera];
  return (
    <Violet>
      <AbsoluteFill style={{ transform: `scale(${1 + t * 0.012})` }}>
        {p.pills.map((k, i) => { const a = 0.08 + i * 0.3; const s = swiftSpring(t - a, { duration: 0.55, bounce: 0.22 }); const Ic = I[i]; return t < a ? null : (
          <React.Fragment key={k.title}><Hit name="pop" at={a + 0.05} vol={0.75} />
            <div style={at(360 + (i % 3) * 600, 455 + Math.floor(i / 3) * 176, { width: 560, height: 142, borderRadius: 71, background: 'linear-gradient(180deg,#fff,#E4E1F2)', display: 'flex', alignItems: 'center', gap: 26, padding: '0 18px', transform: `translate(-50%,-50%) translateY(${(1 - s) * 90}px) rotate(${(1 - s) * 7}deg) scale(${mix(0.8, 1, s)})`, opacity: move(t, a, 0.15), boxShadow: '0 24px 50px rgba(0,0,0,0.45), inset 0 -8px 16px rgba(80,60,160,0.14)' })}>
              <div style={{ width: 106, height: 106, borderRadius: '50%', background: `linear-gradient(160deg,#A48EF5,${p.accent})`, display: 'grid', placeItems: 'center' }}><Ic size={54} color="#fff" /></div>
              <div><Txt size={56} weight={700} color="#24164f">{k.title}</Txt><Txt size={28} weight={500} color="#77709a" style={{ marginTop: 8, letterSpacing: '-0.015em' }}>{k.note}</Txt></div>
            </div></React.Fragment>); })}
      </AbsoluteFill>
    </Violet>
  );
};

/** Side lockup stacks upward, then the whole shot turns out to be a video inside a player. */
export const NumberPlayer: React.FC<{ p: BigNumberProps }> = ({ p }) => {
  const { t } = useT();
  const pull = move(t, 2.7, 0.9);
  const s = mix(1, 0.7, pull);
  const prog = mix(0.12, 0.62, move(t, 2.7, 3, (x) => x));
  return (
    <AbsoluteFill style={{ background: '#0E0F0E' }}>
      <Hit name="slide" at={0.4} /><Hit name="pop" at={1.4} /><Hit name="whip" at={2.95} />
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${mix(0, -70, pull)}px) scale(${s})`, borderRadius: 34 * pull, overflow: 'hidden' }}>
        <Speaker speaker={p.speaker} zoom={1.04 + t * 0.006} shiftX={-170} offsetSec={0.8}>
          <AbsoluteFill style={{ background: 'linear-gradient(90deg, transparent 48%, rgba(20,8,50,0.55))' }} />
          <div style={{ position: 'absolute', left: 1130, top: 330, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', opacity: 1 - move(t, 2.9, 0.35) }}>
            <Marker at={1.25} dur={0.35} color={p.accent} pad="12px 24px 16px"><Words size={72} weight={700} text={p.side.top} at={1.35} step={0.12} rise={0.3} /></Marker>
            <Marker at={0.2} dur={0.35} color="#3E2A93" pad="9px 20px 12px" style={{ marginTop: 10 }}><Words size={42} weight={600} text={p.side.mid} at={0.28} step={0.1} rise={0.3} /></Marker>
            <DigitWave text={p.side.number} at={0.45} step={0.05} size={116} weight={700} glow="0 8px 40px rgba(20,5,60,0.6)" style={{ marginTop: 14 }} />
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 12, background: 'rgba(255,255,255,0.3)', opacity: pull }}><div style={{ height: '100%', width: `${prog * 100}%`, background: '#E5383B' }} /></div>
        </Speaker>
      </div>
      <div style={{ position: 'absolute', left: 290, right: 290, top: 22, display: 'flex', alignItems: 'center', color: '#fff', opacity: move(t, 3.0, 0.4) }}><Menu size={36} /><Txt size={34} weight={700} style={{ marginLeft: 22 }}>{p.channel}</Txt><div style={{ margin: '0 auto', width: 560, height: 46, borderRadius: 23, border: '2px solid #333', padding: '6px 22px', color: '#777', fontFamily: KIT_FONTS.sans, fontSize: 24 }}>Search</div><Search size={32} style={{ marginRight: 26 }} /><Bell size={32} /></div>
      <div style={{ position: 'absolute', left: 290, right: 290, top: 868, color: '#fff' }}>
        <Words size={52} weight={700} text={p.videoTitle} at={3.15} step={0.07} rise={0.5} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 26, opacity: move(t, 3.4, 0.4) }}>
          <div style={{ width: 70, height: 70, borderRadius: '50%', overflow: 'hidden' }}><Photo src={p.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 12%' }} /></div>
          <div style={{ fontFamily: KIT_FONTS.sans, fontWeight: 700, fontSize: 30 }}>{p.channel}</div>
          <div style={{ background: '#fff', color: '#111', borderRadius: 30, padding: '13px 30px', fontFamily: KIT_FONTS.sans, fontWeight: 700, fontSize: 26 }}>Subscribe</div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 16 }}>{([[ThumbsUp, '18K'], [Share2, 'Share'], [Bookmark, 'Save'], [Download, 'Download']] as const).map(([Ic, l]) => <div key={l} style={{ display: 'flex', gap: 12, alignItems: 'center', background: '#2a2b2a', borderRadius: 30, padding: '12px 24px', fontFamily: KIT_FONTS.sans, fontWeight: 600, fontSize: 25 }}><Ic size={28} />{l}</div>)}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
export const BigNumber: React.FC<BigNumberProps> = (p) => (
  <SfxProvider value={p.sfx}><AbsoluteFill style={{ background: '#07040F' }}>
    <Scene from={0} to={2.2} exit="left" name="intro"><NumberIntro p={p} /></Scene>
    <Scene from={2.2} to={6.8} exit="blur" name="hero"><NumberHero p={p} /></Scene>
    <Scene from={6.8} to={10.2} name="pills"><NumberPills p={p} /></Scene>
    <Scene from={10.2} to={17} name="player"><NumberPlayer p={p} /></Scene>
  </AbsoluteFill></SfxProvider>
);
