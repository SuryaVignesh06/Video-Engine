import React from 'react';
import { getStaticFiles, Img, staticFile, useCurrentFrame } from 'remotion';

/** Sample photos and clips of real people are not in the repository. Where one is missing, a drawn person takes its place. */
let files: Set<string> | null = null;
export const inPublic = (f: string) => /^https?:/.test(f) || (files ??= new Set(getStaticFiles().map((x) => x.name))).has(f);
/** Only the sample files may be missing. A missing file of the user's own must still fail loudly. */
export const isMissingSample = (f: string) => f.startsWith('template-kit/') && !inPublic(f);

/** x, top, chin: 0..1 of the frame. w: face width, 0..1. `part`: the room, the person, or both. */
export const DrawnPerson: React.FC<{ x?: number; top?: number; chin?: number; w?: number; part?: 'bg' | 'fg' | 'both'; tone?: number; box?: [number, number]; style?: React.CSSProperties }> = ({ x = 0.49, top = 0.17, chin = 0.62, w = 0.2, part = 'both', tone = 0, box = [1600, 900], style }) => {
  const f = useCurrentFrame() / 30; const id = React.useId().replace(/:/g, ''); const [BW, BH] = box;
  const X = x * BW; const T = top * BH; const C = chin * BH; const R = (w * BW) / 2; const k = (C - T) / 420;
  const [s1, s2] = [['#cfd8c6', '#8b9a72'], ['#b9c7dc', '#5f7595'], ['#e8cdb6', '#b98a63'], ['#d6c4e6', '#8a6cab']][tone % 4]; const hair = ['#1c1716', '#3a241a', '#141418', '#5a3a22'][tone % 4]; const [k1, k2] = [['#d59a78', '#a5674f'], ['#b97a58', '#86503a'], ['#e3b092', '#b97f63'], ['#99623f', '#6c4029']][tone % 4];
  return (
    <svg viewBox={`0 0 ${BW} ${BH}`} preserveAspectRatio="xMidYMid slice" style={{ width: '100%', height: '100%', display: 'block', ...style }}>
      <defs>{[['w', '#3b4a35', '#4a2f7c'], ['k', k1, k2], ['s', s1, s2]].map(([n, a, b]) => <linearGradient key={n} id={n + id} x1="0" x2="1"><stop offset="0" stopColor={a} />{n === 'w' && <stop offset=".5" stopColor="#857a68" />}<stop offset="1" stopColor={b} /></linearGradient>)}</defs>
      {part !== 'fg' && <rect width={BW} height={BH} fill={`url(#w${id})`} />}
      {part !== 'bg' && <g transform={`translate(${Math.sin(f * 1.7) * 5 * k} ${Math.sin(f * 2.6) * 3 * k})`}>
        <path d={`M${X - R * 2.6} ${BH + 20}C${X - R * 2.5} ${C + 110 * k} ${X - R * 1.2} ${C + 90 * k} ${X - R * 0.5} ${C + 30 * k}L${X + R * 0.5} ${C + 30 * k}C${X + R * 1.2} ${C + 90 * k} ${X + R * 2.5} ${C + 110 * k} ${X + R * 2.6} ${BH + 20}Z`} fill={`url(#s${id})`} />
        <rect x={X - R * 0.42} y={C - 60 * k} width={R * 0.84} height={130 * k} rx={50 * k} fill={k2} />
        <ellipse cx={X} cy={(T + C) / 2 + 20 * k} rx={R * 0.82} ry={(C - T) / 2} fill={`url(#k${id})`} />
        <path d={`M${X - R * 0.95} ${T + 190 * k}C${X - R * 1.15} ${T - 10 * k} ${X - R * 0.3} ${T - 40 * k} ${X} ${T - 10 * k}C${X + R * 0.6} ${T - 45 * k} ${X + R * 1.15} ${T + 20 * k} ${X + R * 0.93} ${T + 190 * k}C${X + R * 0.8} ${T + 100 * k} ${X + R * 0.3} ${T + 120 * k} ${X} ${T + 100 * k}C${X - R * 0.5} ${T + 130 * k} ${X - R * 0.85} ${T + 110 * k} ${X - R * 0.95} ${T + 190 * k}Z`} fill={hair} />
      </g>}
    </svg>
  );
};
/** An image from public/. A missing sample photo becomes a drawn portrait; `cut` keeps the background clear. */
export const Photo: React.FC<{ src: string; cut?: boolean; style?: React.CSSProperties }> = ({ src, cut, style }) =>
  isMissingSample(src) ? <DrawnPerson {...(cut ? { part: 'fg' as const } : { box: [900, 900] as [number, number], x: 0.5, top: 0.16, chin: 0.62, w: 0.34 })} tone={Number(src.match(/(\d)\.\w+$/)?.[1] ?? 0)} style={cut && typeof style?.height === 'number' ? { ...style, width: (style.height * 16) / 9 } : style} /> : <Img src={/^https?:/.test(src) ? src : staticFile(src)} style={style} />;
