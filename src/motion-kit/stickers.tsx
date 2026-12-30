import React from 'react';

/** Our own drawn paper stickers, free to share. They stand in for photo cut-outs that are not on this computer. */
const petals = (n: number, d: string, fill: string, alt = fill) => Array.from({ length: n }, (_, k) => <path key={k} d={d} fill={k % 2 ? alt : fill} transform={`rotate(${(360 / n) * k} 50 50)`} />);
const Flower: React.FC<{ a: string; b: string; c: string; n?: number }> = ({ a, b, c, n = 7 }) => <>{petals(n, 'M50 50C34 40 32 12 50 6C68 12 66 40 50 50Z', a, b)}<circle cx="50" cy="50" r="13" fill={c} />{Array.from({ length: 9 }, (_, k) => <circle key={k} cx={50 + Math.cos(k * 0.7) * 8} cy={50 + Math.sin(k * 0.7) * 8} r="1.6" fill="#fff" opacity=".8" />)}</>;
const Carton: React.FC<{ a: string; b: string }> = ({ a, b }) => <><path d="M24 36L36 18H70L78 34V92H24Z" fill={a} /><path d="M60 36L70 18L78 34V92H60Z" fill={b} /><path d="M36 10H70V20H36Z" fill={a} /><path d="M24 36H60V40H24Z" fill="#000" opacity=".12" /><circle cx="42" cy="64" r="12" fill="#fff" opacity=".92" /></>;
const ART: Record<string, React.ReactNode> = {
  lemon: <><path d="M12 56C10 30 34 14 58 20C70 23 78 20 86 14C90 26 88 36 90 46C92 74 66 92 42 86C30 83 20 88 12 86C16 76 13 68 12 56Z" fill="#FFD21C" /><path d="M24 58C24 40 38 30 54 32" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".75" /><path d="M84 16C88 4 98 4 98 4C98 14 92 20 84 16Z" fill="#2f8f4e" /></>,
  poppy: <Flower a="#E0231B" b="#F4513B" c="#1c1414" n={6} />, hibiscus: <Flower a="#FF6FB5" b="#F0499C" c="#FFD21C" n={5} />, lily: <Flower a="#fff3e2" b="#ffd9b0" c="#F47722" n={8} />,
  wheel: <><circle cx="50" cy="50" r="44" fill="#1d1d22" /><circle cx="50" cy="50" r="29" fill="#e8e8ec" />{petals(6, 'M46 50V24H54V50Z', '#1D1DFF')}<circle cx="50" cy="50" r="8" fill="#F47722" /></>,
  balls: <><circle cx="50" cy="78" r="19" fill="#F47722" /><circle cx="50" cy="48" r="15" fill="#FFD21C" /><circle cx="50" cy="23" r="12" fill="#1D1DFF" />{[[44, 72], [45, 43], [46, 19]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r="4" fill="#fff" opacity=".7" />)}</>,
  eye: <><path d="M4 50C20 22 80 22 96 50C80 78 20 78 4 50Z" fill="#fff" stroke="#141414" strokeWidth="4" /><circle cx="50" cy="50" r="19" fill="#1D7BFF" /><circle cx="50" cy="50" r="9" fill="#141414" /><circle cx="57" cy="43" r="4.500" fill="#fff" /></>,
  cloud: <path d="M22 74C6 74 4 52 20 50C20 32 44 26 52 40C64 28 84 38 80 54C96 56 94 74 80 74Z" fill="#dfe9f2" />,
  cards: <><rect x="16" y="26" width="42" height="58" rx="5" fill="#FF6FB5" transform="rotate(-14 37 55)" /><rect x="32" y="20" width="42" height="58" rx="5" fill="#1D1DFF" /><rect x="46" y="26" width="42" height="58" rx="5" fill="#FFD21C" transform="rotate(12 67 55)" /></>,
  car: <><path d="M8 62L16 44C20 36 28 34 36 34H60C68 34 72 38 78 46L92 52V68H8Z" fill="#E0231B" /><path d="M24 48L30 40H46V48ZM51 40H60L69 48H51Z" fill="#cfeaff" />{[28, 72].map((x) => <g key={x}><circle cx={x} cy="68" r="10" fill="#141414" /><circle cx={x} cy="68" r="4" fill="#ddd" /></g>)}</>,
  horse: <><path d="M50 4L61 36L95 36L68 57L78 92L50 71L22 92L32 57L5 36L39 36Z" fill="#07A37B" /><path d="M50 18V60" stroke="#fff" strokeWidth="4" opacity=".5" strokeLinecap="round" /></>,
  statue: <><path d="M28 92H72L66 30H34Z" fill="#cfd3da" /><path d="M42 30V92M50 30V92M58 30V92" stroke="#9aa1ac" strokeWidth="3" /><path d="M24 30H76V20H24ZM22 92H78V84H22Z" fill="#e9ecf0" /></>,
  milk_plain: <Carton a="#E0231B" b="#A8150F" />, milk_grey: <Carton a="#b9bcc0" b="#8d9196" />,
};
export const DrawnSticker: React.FC<{ name: string; d: number }> = ({ name, d }) => { const art = ART[name] ?? ART.lemon; return <svg width={d} height={d} viewBox="-6 -6 112 112" style={{ display: 'block', overflow: 'visible', filter: 'drop-shadow(0 12px 9px rgba(0,0,0,.27))' }}><g stroke="#fff" strokeWidth="9" strokeLinejoin="round" style={{ paintOrder: 'stroke' }}>{art}</g>{art}</svg>; };
