import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { FILM_FPS } from '../motion-kit/film';
import { BlueprintFlow } from './BlueprintFlow';
import { Boardroom } from './Boardroom';
import { CursorCanvas } from './CursorCanvas';
import { CutoutPop } from './CutoutPop';
import { DarkKeynote } from './DarkKeynote';
import { GlassLaunch } from './GlassLaunch';
import { PixelStory } from './PixelStory';
import { SpeakerLaunch } from './SpeakerLaunch';

type Any = Record<string, unknown>;
type Shot = { kind: string; sec: number };
/** Scene-list templates that lend their scenes to any other film. Same names as in templates/. */
const LEND = { 'speaker-launch': SpeakerLaunch, 'cursor-canvas': CursorCanvas, boardroom: Boardroom, 'dark-keynote': DarkKeynote, 'blueprint-flow': BlueprintFlow, 'glass-launch': GlassLaunch, 'cutout-pop': CutoutPop, 'pixel-story': PixelStory } as unknown as Record<string, React.FC<Any>>;
const cache = new Map<React.FC<Any>, React.FC<Any>>();
/**
 * Lets a film borrow scenes: `"kind": "glass-launch/grid"` inside a speaker-launch film, for example.
 * Neighbouring scenes from the same template play as one run, so their own transitions still work.
 */
export const mixable = (Own: React.FC<Any>): React.FC<Any> => {
  const known = cache.get(Own); if (known) return known;
  const Mixed: React.FC<Any> = (props) => {
    const scenes = props.scenes as Shot[];
    if (!scenes.some((s) => s.kind.includes('/'))) return <Own {...props} />;
    const runs: Array<{ from: string; at: number; len: number; scenes: Shot[] }> = []; let at = 0;
    for (const s of scenes) {
      const [a, b] = s.kind.split('/'); const from = b ? a : ''; const len = Math.round(s.sec * FILM_FPS); const last = runs[runs.length - 1];
      const shot = b ? { ...s, kind: b } : s;
      if (last && last.from === from) { last.scenes.push(shot); last.len += len; } else runs.push({ from, at, len, scenes: [shot] });
      at += len;
    }
    return <AbsoluteFill>{runs.map((q) => { const C = q.from ? LEND[q.from] : Own; if (!C) throw new Error(`No template lends scenes as "${q.from}"`); return <Sequence key={q.at} from={q.at} durationInFrames={q.len} name={q.from || 'own scenes'}><C crew={3} words={[]} captions="auto" borrowed={!!q.from} {...props} scenes={q.scenes} /></Sequence>; })}</AbsoluteFill>;
  };
  cache.set(Own, Mixed); return Mixed;
};
