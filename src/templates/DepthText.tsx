import React from 'react';
import { AbsoluteFill } from 'remotion';
import { z } from 'zod';
import {
  at, DEFAULT_SPEAKER, EASE_CAMERA_PULL, Flash, GRADES, Hit, KIT_FONTS, mix, move, parseAccent, Scene, SfxProvider, Smear, Speaker, SpeakerSchema, useT, Vignette,
  type SpeakerProps,
} from '../motion-kit';

/** depth-text: every word is an object in the room, not a caption on the glass. */
export const DepthTextSchema = z.object({
  speaker: SpeakerSchema,
  hook: z.tuple([z.string(), z.string(), z.string()]),
  ring: z.string(),
  bigOne: z.string(),
  bigOneLine: z.string(),
  bigTwo: z.string(),
  bigTwoSwaps: z.array(z.string()),
  iris: z.string(),
  outro: z.string(),
  sfx: z.boolean(),
});
export type DepthTextProps = z.infer<typeof DepthTextSchema>;
export const DEPTH_TEXT_SECONDS = 14;
export const depthTextDefaults: DepthTextProps = {
  speaker: DEFAULT_SPEAKER,
  hook: ['they', 'keep', 'asking'],
  ring: 'how do you make words live in the room',
  bigOne: 'Well',
  bigOneLine: 'let me *show* you',
  bigTwo: 'NO',
  bigTwoSwaps: ['plugins', 'shortcuts'],
  iris: 'but I *promised* you more',
  outro: "now it's your turn to try it *out*",
  sfx: true,
};

const CREAM = '#FFF6E6';
const HALO = '0 0 26px rgba(255,214,150,0.55), 0 0 4px rgba(255,240,210,0.6)';
const F = 1000; // focal length in px: 35mm-equivalent on a 1920 frame

/** One word at world position (x, y, z). Camera distance `cam` grows as we pull out. */
const DepthWord: React.FC<{
  text: string; x: number; y: number; z: number; size: number; cam: number; focus: number; at: number; outAt?: number; serif?: boolean; rot?: number; aperture?: number; blend?: React.CSSProperties['mixBlendMode'];
}> = ({ text, x, y, z, size, cam, focus, at: t0, outAt, serif, rot = 0, aperture = 34, blend }) => {
  const { t } = useT();
  if (t < t0) return null;
  const p = move(t, t0, 0.55, EASE_CAMERA_PULL);
  const out = outAt === undefined ? 0 : move(t, outAt, 0.35);
  // Words are born just in front of the lens and fly back to their mark.
  const depth = mix(z * 0.35 - 120, z, p) + cam;
  const s = F / Math.max(120, depth);
  const coc = (aperture * Math.abs(depth - focus)) / Math.max(120, depth) + out * 14;
  return (
    <div
      style={{
        position: 'absolute', left: 960 + x * s, top: 540 + y * s, transform: `translate(-50%,-50%) scale(${s}) rotate(${rot}deg)`,
        fontFamily: serif ? KIT_FONTS.serif : KIT_FONTS.sans, fontStyle: serif ? 'italic' : 'normal', fontWeight: serif ? 400 : 700, letterSpacing: serif ? '-0.03em' : '-0.05em',
        fontSize: size, lineHeight: 1, whiteSpace: 'nowrap', color: CREAM, textShadow: HALO, opacity: (0.35 + 0.65 * p) * (1 - out), filter: coc > 0.5 ? `blur(${coc / s}px)` : undefined, mixBlendMode: blend,
      }}
    >
      {text}
    </div>
  );
};

/** Whip-pan into the room; three words land at three depths. */
export const DepthHook: React.FC<{ p: DepthTextProps }> = ({ p }) => {
  const { t } = useT();
  const whip = 1 - move(t, 0, 0.62, EASE_CAMERA_PULL);
  const pull = move(t, 0.3, 2, EASE_CAMERA_PULL);
  const zoom = mix(1.42, 1.26, pull);
  const cam = pull * 90;
  return (
    <Smear x={whip * 60} style={{ position: 'absolute', inset: 0 }}>
      <Hit name="whip" at={0.3} />
      <Hit name="thump" at={0.95} />
      <AbsoluteFill>
        <Speaker speaker={p.speaker} grade={GRADES.warmNight} zoom={zoom} shiftX={whip * 520} behind={<DepthWord text={p.hook[0]} x={-600} y={-120} z={1080} size={150} cam={cam} focus={1150} at={0.35} />}>
          <Vignette strength={0.8} />
          <DepthWord text={p.hook[1]} x={410} y={0} z={900} size={132} cam={cam} focus={1000} at={0.6} />
          <DepthWord text={p.hook[2]} x={-60} y={235} z={760} size={235} cam={cam} focus={880} at={0.85} serif />
        </Speaker>
      </AbsoluteFill>
    </Smear>
  );
};

/** Angles that give each word room for its own width, measured along the ellipse. */
const ringSlots = (words: string[], rx: number, ry: number, sweep: number): number[] => {
  const n = 720;
  const arc = [0];
  for (let i = 1; i <= n; i++) {
    const a = ((-78 + (sweep * i) / n - 90) * Math.PI) / 180;
    arc.push(arc[i - 1] + Math.hypot(rx * Math.sin(a), ry * Math.cos(a)));
  }
  const need = words.map((w) => w.length + 2);
  const total = need.reduce((x, y) => x + y, 0);
  let run = 0;
  return need.map((k) => {
    const goal = ((run + k / 2) / total) * arc[n];
    run += k;
    return (sweep * arc.findIndex((v) => v >= goal)) / n;
  });
};

/** Words orbit the speaker clockwise, tangent to the ring, while the camera backs away. */
export const DepthRing: React.FC<{ p: DepthTextProps }> = ({ p }) => {
  const { t } = useT();
  const words = p.ring.split(' ');
  const pull = move(t, 0, 2.6, EASE_CAMERA_PULL);
  const cam = pull * 210;
  const spin = -4 + t * 3.2;
  const slots = ringSlots(words, 610, 395, 322);
  return (
    <Speaker speaker={p.speaker} grade={GRADES.warmNight} zoom={mix(1.26, 1.02, pull)} offsetSec={1.4}>
      <Vignette strength={0.85} />
      <Hit name="slide" at={0.1} />
      {words.map((w, i) => {
        const deg = -78 + slots[i] + spin;
        const a = ((deg - 90) * Math.PI) / 180;
        return <DepthWord key={i} text={w} x={Math.cos(a) * 610 - 20} y={Math.sin(a) * 395 + 20} z={720 + i * 10} size={118} cam={cam} focus={990 + i * 6} at={0.08 + i * 0.16} outAt={2.35 + i * 0.02} rot={deg} aperture={40} />;
      })}
    </Speaker>
  );
};

/** One giant word fills the frame behind the head; the thought finishes on the chest. */
export const DepthBig: React.FC<{ p: DepthTextProps; big: string; line?: string; swaps?: string[]; offsetSec?: number }> = ({ p, big, line, swaps, offsetSec = 0 }) => {
  const { t, fps } = useT();
  const slam = move(t, 0, 0.5, EASE_CAMERA_PULL);
  const each = 0.95;
  const idx = swaps ? Math.min(swaps.length - 1, Math.max(0, Math.floor((t - 0.35) / each))) : 0;
  const toks = line ? parseAccent(line) : [];
  const breathe = 1 + t * 0.018;
  return (
    <Speaker
      speaker={p.speaker} grade={GRADES.warmNight} zoom={1.14 * breathe} offsetSec={offsetSec}
      behind={
        <div style={at(960, 400, { transform: `translate(-50%,-50%) scale(${mix(1.5, 1, slam) * (1 + t * 0.008)})`, filter: `blur(${mix(24, 2.2, slam)}px)`, fontFamily: KIT_FONTS.sans, fontWeight: 800, letterSpacing: '-0.055em', fontSize: Math.min(860, 2500 / Math.max(2.6, big.length)), lineHeight: 0.8, color: CREAM, textShadow: '0 0 70px rgba(255,214,150,0.5)' })}>{big}</div>
      }
    >
      <Vignette strength={0.55} bottom={0.55} />
      <Hit name="impact" at={0.04} />
      {line && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 790, display: 'flex', justifyContent: 'center', gap: 120 }}>
          {toks.map(({ w, accent }, i) => {
            const q = move(t, 0.28 + i * 0.17, 0.4);
            return <span key={i} style={{ fontFamily: accent ? KIT_FONTS.serif : KIT_FONTS.sans, fontStyle: accent ? 'italic' : 'normal', fontWeight: accent ? 400 : 700, fontSize: accent ? 104 : 88, letterSpacing: '-0.045em', color: CREAM, textShadow: HALO, opacity: t < 0.28 + i * 0.17 ? 0 : 0.4 + 0.6 * q, transform: `translateY(${(1 - q) * 70}px)`, filter: `blur(${(1 - q) * 9}px)` }}>{w}</span>;
          })}
        </div>
      )}
      {swaps && t > 0.35 && (
        <div style={at(960, 850, { fontFamily: KIT_FONTS.serif, fontStyle: 'italic', fontSize: 270, letterSpacing: '-0.035em', lineHeight: 1, color: CREAM, textShadow: HALO, transform: `translate(-50%,-50%) scale(${mix(1.16, 1, move((t - 0.35) % each, 0, 0.35))})`, filter: `blur(${mix(8, 0, move((t - 0.35) % each, 1 / fps, 0.2))}px)` })}>{swaps[idx]}</div>
      )}
      {swaps?.map((_, i) => <Hit key={i} name="thump" at={0.35 + i * each} vol={0.8} />)}
    </Speaker>
  );
};

/** Iris: the room collapses to a soft circle; words invert whatever they cross. */
export const DepthIris: React.FC<{ p: DepthTextProps }> = ({ p }) => {
  const { t } = useT();
  const r = mix(78, 43, move(t, 0, 1.6, EASE_CAMERA_PULL));
  const toks = parseAccent(p.iris);
  const pos: [number, number, number][] = [[-330, -250, 170], [330, -250, 170], [0, -70, 235], [-210, 205, 170], [210, 205, 170], [0, 380, 170]];
  const word = (i: number) => {
    const { w, accent } = toks[i];
    const [x, y, s] = pos[Math.min(i, pos.length - 1)];
    const q = move(t, 0.15 + i * 0.2, 0.45);
    return (
      <div key={i} style={at(960 + x, 520 + y, { fontFamily: accent ? KIT_FONTS.serif : KIT_FONTS.sans, fontStyle: accent ? 'italic' : 'normal', fontWeight: accent ? 400 : 700, fontSize: accent ? s * 1.25 : s, letterSpacing: '-0.05em', lineHeight: 1, color: CREAM, opacity: t < 0.15 + i * 0.2 ? 0 : 0.3 + 0.7 * q, filter: `blur(${(1 - q) * 14}px)`, transform: `translate(-50%,-50%) translateY(${(1 - q) * 60}px)`, mixBlendMode: 'difference', whiteSpace: 'nowrap' })}>{w}</div>
    );
  };
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Hit name="flick" at={0.02} />
      <AbsoluteFill style={{ WebkitMaskImage: `radial-gradient(circle at 50% 46%, #000 ${r * 0.72}%, transparent ${r}%)`, maskImage: `radial-gradient(circle at 50% 46%, #000 ${r * 0.72}%, transparent ${r}%)` }}>
        <Speaker speaker={p.speaker} grade={GRADES.violetNight} zoom={1.05} offsetSec={0.6} behind={<>{toks.slice(0, 3).map((_, i) => word(i))}</>} />
      </AbsoluteFill>
      {toks.slice(3).map((_, i) => word(i + 3))}
      <Flash at={0} dur={0.12} color="#cfe9ff" strength={0.7} />
    </AbsoluteFill>
  );
};

/** Sign-off: the sentence is scattered around the body, nearest word biggest. */
export const DepthScatter: React.FC<{ p: DepthTextProps }> = ({ p }) => {
  const { t } = useT();
  const toks = parseAccent(p.outro);
  const spots: [number, number, number, number][] = [
    [-560, -270, 1150, 130], [500, -290, 1200, 120], [540, -70, 1060, 140], [-440, -40, 960, 165], [300, 130, 1160, 120], [-400, 190, 820, 190], [500, 210, 980, 150], [90, 235, 740, 225],
  ];
  const cam = t * 26;
  // Rack focus: the lens leaves the sentence and settles on the last word.
  const focus = mix(1010, 800, move(t, 1.35, 0.8));
  return (
    <Speaker speaker={p.speaker} grade={GRADES.warmNight} zoom={mix(1.12, 1.03, move(t, 0, 2.5, EASE_CAMERA_PULL))} shiftX={Math.sin(t * 1.3) * 5} offsetSec={2.4}>
      <Vignette strength={0.85} />
      <Hit name="slide" at={0.1} />
      {toks.map(({ w, accent }, i) => {
        const [x, y, z2, s] = spots[i % spots.length];
        return <DepthWord key={i} text={w} x={x} y={y} z={z2} size={s} cam={cam} focus={focus} at={0.05 + i * 0.17} serif={accent} aperture={13} />;
      })}
      <Hit name="impact" at={0.05 + (toks.length - 1) * 0.17 + 0.1} vol={0.8} />
    </Speaker>
  );
};

export const DepthText: React.FC<DepthTextProps> = (p) => (
  <SfxProvider value={p.sfx}>
    <AbsoluteFill style={{ background: '#000' }}>
      <Scene from={0} to={2.2} name="hook"><DepthHook p={p} /></Scene>
      <Scene from={2.2} to={5.2} name="ring"><DepthRing p={p} /></Scene>
      <Scene from={5.2} to={6.9} name="big-1"><DepthBig p={p} big={p.bigOne} line={p.bigOneLine} offsetSec={0.4} /></Scene>
      <Scene from={6.9} to={9.2} name="big-2"><DepthBig p={p} big={p.bigTwo} swaps={p.bigTwoSwaps} offsetSec={2.2} /></Scene>
      <Scene from={9.2} to={11.2} name="iris"><DepthIris p={p} /></Scene>
      <Scene from={11.2} to={14} exit="left" name="scatter"><DepthScatter p={p} /></Scene>
    </AbsoluteFill>
  </SfxProvider>
);
export type { SpeakerProps };
