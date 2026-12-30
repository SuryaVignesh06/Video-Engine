/**
 * Pixel-art engine: a small frame buffer with hard-edged primitives, a posable character rig, rockets, smoke, fire and landscapes.
 * Everything is a pure function of time, so any frame can be drawn on its own.
 */
export type RGB = [number, number, number];
export type XY = [number, number];
const cache = new Map<string, RGB>();
export const rgb = (h: string): RGB => { let c = cache.get(h); if (!c) { c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB; cache.set(h, c); } return c; };
export const hash = (n: number) => { let x = Math.round(n * 1000) ^ 0x9e3779b9; x = Math.imul(x ^ (x >>> 16), 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const clamp = (n: number) => Math.min(1, Math.max(0, n));
export const mixc = (a: RGB, b: RGB, p: number): RGB => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);
const bay = (x: number, y: number) => BAYER[(y & 3) * 4 + (x & 3)];
export const LINE: RGB = [18, 22, 43];
export type Ramp = [RGB, RGB, RGB]; // shade, base, light
const ramps = new Map<string, Ramp>();
export const ramp = (h: string): Ramp => { let r = ramps.get(h); if (!r) { const b = rgb(h); r = [mixc(b, [32, 26, 66], 0.4), b, mixc(b, [255, 240, 200], 0.38)]; ramps.set(h, r); } return r; };

export class Fb {
  d: Uint8ClampedArray;
  constructor(public w: number, public h: number) { this.d = new Uint8ClampedArray(w * h * 4); }
  set(x: number, y: number, c: RGB, a = 1) {
    x |= 0; y |= 0;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h || (a < 1 && bay(x, y) > a)) return;
    const i = (y * this.w + x) * 4; const d = this.d; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
  }
  rect(x: number, y: number, w: number, h: number, c: RGB, a = 1) { x = Math.round(x); y = Math.round(y); for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) this.set(i, j, c, a); }
  /** Vertical gradient, dithered between stops. */
  sky(y0: number, y1: number, stops: RGB[], steps = 26) {
    for (let y = Math.max(0, y0 | 0); y < Math.min(this.h, y1); y++) for (let x = 0; x < this.w; x++) {
      let v = clamp((y - y0) / (y1 - y0)) * steps; v = Math.floor(v + bay(x, y) - 0.5 + 0.5) / steps;
      const k = clamp(v) * (stops.length - 1); const i = Math.min(stops.length - 2, Math.floor(k)); this.set(x, y, mixc(stops[i], stops[i + 1], k - i));
    }
  }
  disc(cx: number, cy: number, r: number, c: RGB, a = 1, ry = r) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if (((x + 0.5 - cx) / r) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) this.set(x, y, c, a);
  }
  /** A lit ball: shade, base and light bands with dithered borders. */
  ball(cx: number, cy: number, r: number, q: Ramp, a = 1, lx = -0.55, ly = -0.75) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const [u, v] = [(x + 0.5 - cx) / r, (y + 0.5 - cy) / r]; if (u * u + v * v > 1) continue;
      const n = u * lx + v * ly + (bay(x, y) - 0.5) * 0.22; this.set(x, y, n > 0.42 ? q[2] : n < -0.28 ? q[0] : q[1], a);
    }
  }
  line(x0: number, y0: number, x1: number, y1: number, c: RGB, a = 1, th = 1) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) { const [x, y] = [Math.round(lerp(x0, x1, i / n)), Math.round(lerp(y0, y1, i / n))]; if (th === 1) this.set(x, y, c, a); else this.rect(x - (th >> 1), y - (th >> 1), th, th, c, a); } }
  poly(p: XY[], c: RGB, a = 1) { const ys = p.map((q) => q[1]); const xs = p.map((q) => q[0]); for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(this.h - 1, Math.max(...ys)); y++) for (let x = Math.max(0, Math.floor(Math.min(...xs))); x <= Math.min(this.w - 1, Math.max(...xs)); x++) if (inside(p, x + 0.5, y + 0.5)) this.set(x, y, c, a); }
  /** Coloured light on what is already drawn, in dithered steps. */
  light(cx: number, cy: number, r: number, c: RGB, k = 0.6, only = true) {
    for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(this.h - 1, cy + r); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(this.w - 1, cx + r); x++) {
      const q = Math.hypot(x - cx, y - cy) / r; if (q >= 1) continue;
      const i = (y * this.w + x) * 4; const d = this.d; if (only && !d[i + 3]) continue;
      const s = (Math.floor((1 - q) ** 1.5 * 7 + bay(x, y)) / 7) * k; for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, d[i + j] + c[j] * s);
    }
  }
  tint(c: RGB, k: number) { if (k <= 0) return; const d = this.d; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) for (let j = 0; j < 3; j++) d[i + j] = lerp(d[i + j], c[j], k); }
  /** Copies a sprite in. tint: [colour, amount]. */
  blit(s: Fb, x: number, y: number, flip = false, tint?: [RGB, number], scale = 1) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < s.h * scale; j++) { const yy = y + j; if (yy < 0 || yy >= this.h) continue; for (let i = 0; i < s.w * scale; i++) { const xx = x + i; if (xx < 0 || xx >= this.w) continue; const si = Math.floor(i / scale); const k = (Math.floor(j / scale) * s.w + (flip ? s.w - 1 - si : si)) * 4; if (!s.d[k + 3]) continue; let c: RGB = [s.d[k], s.d[k + 1], s.d[k + 2]]; if (tint) c = mixc(c, tint[0], tint[1]); this.set(xx, yy, c); } }
  }
  /** Blocks switch on in random order: p 0 (nothing) to 1 (all). dir makes it sweep. */
  dissolve(p: number, cell = 16, seed = 1, sweep = 0) { if (p >= 1) return; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const [u, v] = [Math.floor(x / cell), Math.floor(y / cell)]; const k = lerp(hash(u * 31.7 + v * 113.3 + seed), u / (this.w / cell), sweep); if (k * 0.98 >= p) this.d[(y * this.w + x) * 4 + 3] = 0; } }
}
const inside = (p: XY[], x: number, y: number) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };

/* ================================================================ people */
export interface Pose { lean: number; head: number; aF: XY; aB: XY; lF: XY; lB: XY; mood: number; rot: number; hop: number }
/** Angles are absolute: 0 hangs down, positive swings forward, PI points up. mood -1 sad, 0 calm, 1 smile, 2 shouting with joy. */
export const pose = (p: Partial<Pose>): Pose => ({ lean: 0.03, head: 0, aF: [-0.05, 0.25], aB: [0.12, 0.4], lF: [0.07, -0.02], lB: [-0.08, -0.12], mood: 0.6, rot: 0, hop: 0, ...p });
export const blend = (a: Pose, b: Pose, k: number): Pose => { const q = clamp(k); const f = (x: number, y: number) => lerp(x, y, q); const g = (x: XY, y: XY): XY => [f(x[0], y[0]), f(x[1], y[1])]; return { lean: f(a.lean, b.lean), head: f(a.head, b.head), aF: g(a.aF, b.aF), aB: g(a.aB, b.aB), lF: g(a.lF, b.lF), lB: g(a.lB, b.lB), mood: q < 0.5 ? a.mood : b.mood, rot: f(a.rot, b.rot), hop: f(a.hop, b.hop) }; };
const S = Math.sin; const Co = Math.cos;
export const POSES = {
  idle: (t: number, i: number) => { const b = S(t * 2.4 + i * 1.7) * 0.03; return pose({ lean: 0.02 + b * 0.5, head: b, aF: [-0.08 + b, 0.2 + b], aB: [0.12 - b, 0.35] }); },
  walk: (t: number, i: number, v = 1) => { const p = t * 7.2 * v + i * 1.9; const leg = (q: number): XY => { const a = S(q) * 0.52; return [a, a - 0.12 - Math.max(0, Co(q)) * 0.75]; }; return pose({ lean: 0.09, head: -0.02, lF: leg(p), lB: leg(p + Math.PI), aF: [-S(p) * 0.5, -S(p) * 0.5 + 0.35], aB: [S(p) * 0.5, S(p) * 0.5 + 0.35], hop: Math.abs(Co(p)) * 1.5 }); },
  run: (t: number, i: number) => { const p = t * 13 + i * 1.9; const leg = (q: number): XY => { const a = 0.2 + S(q) * 0.95; return [a, a - 0.35 - Math.max(0, Co(q)) * 1.35]; }; return pose({ lean: 0.3, head: -0.12, lF: leg(p), lB: leg(p + Math.PI), aF: [-S(p) * 0.95, -S(p) * 0.95 + 1.4], aB: [S(p) * 0.95, S(p) * 0.95 + 1.4], hop: 3 + Math.abs(S(p)) * 5, mood: 1 }); },
  cheer: (t: number, i: number) => { const p = t * 9 + i * 1.3; const j = Math.max(0, S(p)); return pose({ lean: -0.05, head: -0.22, aF: [1.95 + S(p * 2) * 0.1, 2.75 + S(p * 2) * 0.16], aB: [-2.0 - S(p * 2) * 0.1, -2.7], lF: [0.18 + j * 0.3, -0.05 - j * 0.7], lB: [-0.18, -0.2 - j * 0.6], mood: 2, hop: j * 13 }); },
  type: (t: number, i: number) => pose({ lean: 0.1 + S(t * 1.7 + i) * 0.015, head: 0.08 + S(t * 1.3 + i) * 0.04, lF: [1.5, 0.02], lB: [1.45, 0.16], aF: [0.45, 1.5 + S(t * 24 + i) * 0.07], aB: [0.6, 1.55 + S(t * 27 + i * 2) * 0.07], mood: 0.6 }),
  look: (t: number, i: number) => pose({ lean: -0.05, head: -0.42 + S(t * 1.6 + i) * 0.03, aF: [-0.06, 0.16], aB: [0.1, 0.3], mood: 1 }),
  point: (t: number, i: number) => pose({ lean: -0.03, head: -0.36, aF: [2.1 + S(t * 3 + i) * 0.05, 2.25], aB: [-0.25, 0.6], mood: 1 }),
  hammer: (t: number, i: number) => { const p = (t * 2.6 + i * 0.37) % 1; const k = p < 0.6 ? p / 0.6 : 1 - ((p - 0.6) / 0.4) ** 3; return pose({ lean: 0.12 - k * 0.12, head: -0.05, aF: [0.8 + k * 1.0, 1.35 + k * 1.35], aB: [0.7, 1.3], lF: [0.28, -0.05], lB: [-0.25, -0.32], mood: 0.6 }); },
  shock: () => pose({ lean: -0.24, head: -0.2, aF: [1.5, 2.3], aB: [1.3, 2.2], lF: [0.35, 0.02], lB: [-0.3, -0.55], mood: -1 }),
  slump: (t: number, i: number) => pose({ lean: 0.2, head: 0.52 + S(t * 1.2 + i) * 0.02, aF: [0.02, 0.1], aB: [0.12, 0.2], mood: -1 }),
  sit: (t: number, i: number) => pose({ lean: 0.24 + S(t * 1.3 + i) * 0.015, head: 0.5, lF: [2.12, 0.32], lB: [2.0, 0.42], aF: [0.95, 1.5], aB: [1.0, 1.55], mood: -1 }),
  down: () => pose({ lean: 0.05, head: -0.05, rot: 1.45, aF: [2.6, 2.4], aB: [2.2, 2.0], lF: [0.1, -0.3], lB: [-0.2, -0.7], mood: -1 }),
  fist: (t: number, i: number) => pose({ lean: -0.06, head: -0.16, aF: [1.72 + S(t * 5 + i) * 0.06, 2.9], aB: [-0.35, 0.75], lF: [0.2, 0.05], lB: [-0.24, -0.26], mood: 1 }),
  wave: (t: number, i: number) => pose({ lean: 0, head: -0.06 + S(t * 3 + i) * 0.04, aF: [1.8, 2.7 + S(t * 11 + i) * 0.38], aB: [-0.12, 0.2], mood: 1 }),
  carry: (t: number, i: number) => ({ ...POSES.walk(t, i, 0.9), aF: [1.0, 1.75] as XY, aB: [1.0, 1.75] as XY, lean: -0.05 }),
};
interface Look { skin: string; hoodie: string; jeans: string; hair: string; style: 'bun' | 'messy' | 'long' | 'beanie' | 'pony'; accent: string; glasses?: boolean; beard?: boolean }
export const TEAM: Look[] = [
  { skin: '#c67a4c', hoodie: '#e2683c', jeans: '#33446b', hair: '#231c33', style: 'bun', accent: '#ffd9a0' },
  { skin: '#e8a46f', hoodie: '#2f8f8a', jeans: '#2d3a5e', hair: '#1c1a2e', style: 'messy', accent: '#bfe9d8', glasses: true },
  { skin: '#b3683f', hoodie: '#7d7cc4', jeans: '#364a70', hair: '#251b2b', style: 'long', accent: '#e2defc' },
  { skin: '#d08a57', hoodie: '#e3a233', jeans: '#2f3d60', hair: '#2a1f27', style: 'beanie', accent: '#fff0c2', glasses: true, beard: true },
  { skin: '#a55c3b', hoodie: '#8fb93a', jeans: '#3b4c74', hair: '#1f1826', style: 'pony', accent: '#f1f8c8' },
];
const BW = 170; const BH = 170; const OX = 85; const OY = 156;
/** Draws one person into a sprite; the feet stand at (OX, OY). */
const person = (i: number, p: Pose, t: number, lx: number): Fb => {
  const f = new Fb(BW, BH); const L = TEAM[i]; const filled = new Uint8Array(BW * BH); const m = new Uint8Array(BW * BH);
  const rot = ([x, y]: XY, a: number): XY => [x * Co(a) - y * S(a), x * S(a) + y * Co(a)]; const plus = (a: XY, b: XY): XY => [a[0] + b[0], a[1] + b[1]]; const dir = (a: number, l: number): XY => [S(a) * l, Co(a) * l];
  const hip: XY = [0, 0]; const sh = dir(Math.PI - p.lean, 29);
  const reach = (a: number) => 14 * (1 + 0.42 * clamp((Math.abs(a) - 1.5) / 1.1)); const limb = (o: XY, [a, b]: XY, l1: number, l2: number): [XY, XY] => { const k = plus(o, dir(a, l1)); return [k, plus(k, dir(b, l2))]; };
  const [kF, fF] = limb(plus(hip, [1, 0]), p.lF, 20, 20); const [kB, fB] = limb(plus(hip, [-1, 0]), p.lB, 20, 20);
  const [eF, hF] = limb(plus(sh, [-1, 4]), p.aF, reach(p.aF[0]), reach(p.aF[1])); const [eB, hB] = limb(plus(sh, [3, 4]), p.aB, reach(p.aB[0]), reach(p.aB[1]));
  const hd = plus(sh, rot([3, -15], p.lean + p.head * 0.5)); const ha = p.head + p.lean * 0.4;
  const R = (q: XY) => rot(q, p.rot); const low = Math.max(...[plus(fF, [0, 8]), plus(fB, [0, 8]), plus(hip, [0, 9]), plus(kF, [0, 6]), plus(sh, [0, 11]), plus(hd, [0, 14])].map((q) => R(q)[1]), ...(p.rot > 0.8 ? [plus(sh, [12, 0]), plus(hd, [14, 0])].map((q) => R(q)[1]) : []));
  const T = (q: XY): XY => { const r = R(q); return [OX + r[0], OY + r[1] - low - p.hop]; };
  const paint = (x0: number, y0: number, x1: number, y1: number, hit: (x: number, y: number) => number | null, col: (n: number, x: number, y: number) => RGB) => {
    const [a, b, c, d] = [Math.max(1, Math.floor(x0)), Math.max(1, Math.floor(y0)), Math.min(BW - 2, Math.ceil(x1)), Math.min(BH - 2, Math.ceil(y1))]; const list: Array<[number, number, number]> = [];
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const n = hit(x + 0.5, y + 0.5); if (n !== null) { m[y * BW + x] = 1; list.push([x, y, n]); } }
    for (const [x, y] of list) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (y + dy) * BW + x + dx; if (!m[k] && filled[k]) f.set(x + dx, y + dy, LINE); }
    for (const [x, y, n] of list) { filled[y * BW + x] = 1; f.set(x, y, col(n, x, y)); }
    for (const [x, y] of list) m[y * BW + x] = 0;
  };
  const shade = (q: Ramp) => (n: number, x: number, y: number) => { const v = n + (bay(x, y) - 0.5) * 0.18; return v > 0.46 ? q[2] : v < -0.3 ? q[0] : q[1]; };
  const cap = (a: XY, b: XY, r0: number, r1: number, q: Ramp) => { const [[x0, y0], [x1, y1]] = [T(a), T(b)]; const [dx, dy] = [x1 - x0, y1 - y0]; const l = dx * dx + dy * dy || 1; const g = Math.max(r0, r1) + 1; paint(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (x, y) => { const k = clamp(((x - x0) * dx + (y - y0) * dy) / l); const [u, v] = [x - x0 - dx * k, y - y0 - dy * k]; const r = lerp(r0, r1, k); return u * u + v * v <= r * r ? (u * lx * 0.75 - v * 0.65) / r : null; }, shade(q)); };
  const shape = (o: XY, a: number, pts: XY[], q: Ramp) => { const g = pts.map((v) => T(plus(o, rot(v, a)))); const xs = g.map((v) => v[0]); const ys = g.map((v) => v[1]); const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; paint(x0 - 1, y0 - 1, x1 + 1, y1 + 1, (x, y) => (inside(g, x, y) ? (((x - (x0 + x1) / 2) / (x1 - x0)) * lx * 1.1 - ((y - (y0 + y1) / 2) / (y1 - y0)) * 1.0) : null), shade(q)); };
  const px = (o: XY, a: number, pts: XY[], c: RGB) => { for (const v of pts) { const [x, y] = T(plus(o, rot(v, a))); f.set(Math.floor(x), Math.floor(y), c); } };
  const seg = (o: XY, a: number, u: XY, v: XY, c: RGB) => { const [p0, p1] = [T(plus(o, rot(u, a))), T(plus(o, rot(v, a)))]; f.line(Math.floor(p0[0]), Math.floor(p0[1]), Math.floor(p1[0]), Math.floor(p1[1]), c); };
  const jeans = ramp(L.jeans); const cuff = ramp('#8fa3c4'); const skin = ramp(L.skin); const top = ramp(L.hoodie); const hair = ramp(L.hair); const dim = (q: Ramp): Ramp => q.map((c) => mixc(c, [26, 24, 58], 0.3)) as Ramp;
  const leg = (h: XY, k: XY, o: XY, a: number, back: boolean) => {
    const d = back ? dim : (q: Ramp) => q; cap(h, k, 7.6, 6.2, d(jeans)); cap(k, plus(o, dir(a, -4)), 6.2, 5.2, d(jeans)); cap(plus(o, dir(a, -4)), plus(o, dir(a, -2)), 5.6, 5.6, d(cuff)); cap(plus(o, dir(a, 1)), plus(o, dir(a, 3)), 3, 3, d(skin));
    const fa = Math.max(-0.9, Math.min(0.9, -a * 0.85)); const base = plus(o, dir(a, 4)); shape(base, fa, [[-6, -3], [-1, -3], [5, 0], [11, 1.4], [13, 4], [13, 6], [-6, 6]], d(ramp('#fff6e4'))); seg(base, fa, [-6, 5], [12, 5], back ? [120, 126, 150] : [178, 182, 192]); px(base, fa, [[0, 0], [2, 1], [4, 2], [1, 1], [3, 2]], top[1]);
  };
  const arm = (s: XY, e: XY, h: XY, a: number, back: boolean) => { const d = back ? dim : (q: Ramp) => q; cap(s, e, 6.2, 5.4, d(top)); cap(e, plus(h, dir(a, -3)), 5.4, 4.4, d(top)); cap(plus(h, dir(a, -3)), plus(h, dir(a, -1.6)), 4.7, 4.7, d(ramp(L.accent))); cap(plus(h, dir(a, 2)), plus(h, dir(a, 4)), 3.7, 3.4, d(skin)); };
  arm(plus(sh, [3, 4]), eB, hB, p.aB[1], true); leg(plus(hip, [-1, 0]), kB, fB, p.lB[1], true);
  if (L.style === 'long') shape(hd, ha * 0.7, [[-12, -12], [-3, -14], [0, 4], [-4, 17], [-6, 25], [-13, 26], [-17, 20], [-18, 4]], hair);
  if (L.style === 'pony') { const w = S(t * 3 + i) * 1.5; shape(hd, ha * 0.8, [[-10, -9], [-17, -8], [-23, 0 + w], [-25, 12 + w], [-22, 22 + w], [-18, 14 + w], [-15, 5]], hair); }
  leg(plus(hip, [1, 0]), kF, fF, p.lF[1], false);
  const up = (n: number) => dir(Math.PI - p.lean, n); cap(up(-1), up(3), 9, 9, jeans); cap(up(9), plus(sh, [0, 5]), 10.4, 11.6, top); shape(up(3), p.lean, [[-10.5, -4], [10.5, -4], [10, 2], [-10, 2]], [top[0], top[0], top[1]]); seg(sh, p.lean, [7, 8], [7, 27], top[2]);
  shape(sh, p.lean, [[-13, -1], [-8, -7], [3, -6], [9, 0], [4, 5], [-8, 5]], [top[0], mixc(top[0], top[1], 0.5), top[1]]);
  cap(plus(sh, [1, 0]), plus(sh, rot([3, -7], ha)), 4.4, 4.4, skin);
  // head, in profile
  shape(hd, ha, [[-8, -12], [8, -12], [10.5, -5], [10, -1], [14, 4], [10.8, 5.4], [11.6, 8], [10, 9.6], [10, 12], [6.5, 15], [0, 14], [-6, 9], [-9, 2]], skin);
  if (L.beard) shape(hd, ha, [[-4, 5], [1, 7], [6, 9.4], [10, 10], [10, 13], [6, 16.5], [0, 15], [-4, 10]], hair);
  const eye = (t * 0.9 + i * 0.61) % 3 < 0.12; const ink = LINE;
  if (p.mood >= 2 || eye) seg(hd, ha, [5, 1], [8, 1], ink); else px(hd, ha, [[6, -1], [7, -1], [6, 0], [7, 0], [6, 1], [7, 1], [6, 2], [7, 2]], ink);
  if (p.mood < 2 && !eye) px(hd, ha, [[7, -1]], [255, 255, 255]);
  seg(hd, ha, [4, p.mood < 0 ? -4 : -5], [9, p.mood < 0 ? -6 : -5], ink); px(hd, ha, [[4, 6], [5, 6], [6, 6]], mixc(skin[1], [230, 80, 60], 0.35));
  if (p.mood >= 2) shape(hd, ha, [[6, 7], [11, 7], [10, 12], [7, 12]], ramp('#8c2f35')); else if (p.mood < 0) { seg(hd, ha, [7, 10], [10, 9], ink); px(hd, ha, [[6, 11]], ink); } else { seg(hd, ha, [7, 10], [10, 9.6], ink); if (p.mood > 0.7) px(hd, ha, [[6, 9], [5, 8]], ink); }
  cap(plus(hd, rot([-4, 3], ha)), plus(hd, rot([-4, 5], ha)), 3, 2.6, skin); px(hd, ha, [[-4, 4], [-4, 3]], skin[0]);
  const H: Record<Look['style'], XY[]> = {
    bun: [[-8, 7], [-14, 5], [-16, -4], [-14, -14], [-6, -20], [4, -20], [11, -14], [12, -7], [8, -10], [2, -11], [-1, -6], [-3, 0], [-7, 1]],
    messy: [[-6, 6], [-10, 8], [-12, 3], [-17, 2], [-14, -3], [-19, -7], [-15, -10], [-17, -16], [-11, -16], [-9, -22], [-4, -19], [2, -23], [5, -18], [11, -18], [10, -14], [14, -9], [9, -10], [7, -6], [3, -10], [0, -5], [-3, 0], [-7, 0]],
    long: [[-7, 9], [-14, 9], [-17, -3], [-15, -14], [-6, -20], [5, -19], [12, -13], [12, -5], [7, -9], [3, -9], [0, -3], [-2, 3], [-7, 2]],
    beanie: [[-7, 7], [-12, 5], [-13, -7], [10, -9], [9, -6], [2, -7], [-1, -3], [-4, 1], [-8, 1]],
    pony: [[-7, 5], [-12, 3], [-15, -5], [-13, -14], [-5, -19], [5, -19], [12, -13], [13, -6], [9, -8], [4, -10], [0, -6], [-3, 0], [-8, 0]],
  };
  if (L.style === 'bun') cap(plus(hd, rot([-13, -18], ha)), plus(hd, rot([-12, -18], ha)), 6.4, 6.4, hair);
  shape(hd, ha, H[L.style], hair);
  if (L.style !== 'beanie') { seg(hd, ha, [-9, -14], [-3, -17], hair[2]); seg(hd, ha, [-11, -9], [-10, -12], hair[2]); seg(hd, ha, [2, -16], [7, -14], mixc(hair[1], [200, 110, 70], 0.45)); }
  if (L.style === 'beanie') { shape(hd, ha, [[-15, -8], [-14, -17], [-6, -23], [4, -23], [11, -17], [12, -9]], ramp('#c4483f')); shape(hd, ha, [[-16, -10], [13, -12], [13, -6], [-16, -4]], ramp('#d9605012'.slice(0, 7))); for (let k = -13; k < 13; k += 4) seg(hd, ha, [k, -9], [k, -6], ramp('#c4483f')[0]); }
  if (L.style === 'pony') { seg(hd, ha, [-3, -20], [-5, -3], rgb('#f0b85a')); seg(hd, ha, [-4, -20], [-6, -3], rgb('#ffdd9a')); cap(plus(hd, rot([-4, 2], ha)), plus(hd, rot([-4, 5], ha)), 5, 5, ramp('#f0b85a')); }
  if (L.glasses) { for (const [a, b] of [[[3, -3], [10, -3]], [[3, 4], [10, 4]], [[3, -3], [3, 4]], [[10, -3], [10, 4]], [[3, 0], [-4, 1]]] as Array<[XY, XY]>) seg(hd, ha, a, b, rgb('#20233f')); px(hd, ha, [[4, -2], [5, -2]], [235, 246, 255]); }
  arm(plus(sh, [-1, 4]), eF, hF, p.aF[1], false);
  // outer outline, then a warm rim on the lit edge
  const out: XY[] = []; for (let y = 1; y < BH - 1; y++) for (let x = 1; x < BW - 1; x++) { const k = y * BW + x; if (!filled[k] && (filled[k - 1] || filled[k + 1] || filled[k - BW] || filled[k + BW])) out.push([x, y]); else if (filled[k] && !filled[k + (lx > 0 ? 1 : -1)] && (x + y) % 3) { const j = k * 4; if (f.d[j] + f.d[j + 1] + f.d[j + 2] > 120) f.set(x, y, mixc([f.d[j], f.d[j + 1], f.d[j + 2]], [255, 232, 176], 0.45)); } }
  for (const [x, y] of out) f.set(x, y, LINE);
  return f;
};
export const drawPerson = (fb: Fb, i: number, x: number, y: number, p: Pose, t: number, o: { flip?: boolean; tint?: [RGB, number]; scale?: number; shadow?: number } = {}) => {
  const s = o.scale ?? 1; if (o.shadow !== 0) fb.disc(x, y + 1, 22 * s * (1 - p.hop / 60), [20, 26, 52], (o.shadow ?? 0.5), 4 * s);
  fb.blit(person(i, p, t, o.flip ? -1 : 1), x - OX * s + (o.flip ? s : 0), y - OY * s, o.flip, o.tint, s);
};

/* ================================================================ rockets, fire, smoke */
export interface RocketLook { h: number; w: number; body: string; trim: string; fin: string; n: string; bands?: string[]; mark?: (u: number, v: number) => boolean }
const DIG: Record<string, string[]> = { 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '111', '001', '111'], 4: ['101', '101', '111', '001', '001'] };
export const digit = (fb: Fb, n: string, x: number, y: number, s: number, c: RGB) => DIG[n].forEach((r, j) => r.split('').forEach((v, i) => { if (v === '1') fb.rect(x + i * s, y + j * s, s, s, c); }));
/** (x, y) is the tail; a is the tilt in radians (0 stands up). burn 0..1 lights the engine. */
export const drawRocket = (fb: Fb, k: RocketLook, x: number, y: number, a = 0, t = 0, burn = 0, dim = 0, built = 1) => {
  const { h, w } = k; const [ca, sa] = [Co(a), S(a)]; const reach = h * 1.25 + (burn > 0 ? h * 0.9 : 0); const B = ramp(k.body); const T = ramp(k.trim); const F = ramp(k.fin); const G = ramp('#6d7690');
  const prof = (v: number) => (v > 0.66 ? Math.sqrt(Math.max(0, 1 - ((v - 0.66) / 0.34) ** 1.9)) : v < 0.12 ? 0.86 + v * 1.16 : 1) * (w / 2);
  const col = (u: number, v: number, X: number, Y: number): RGB | null => {
    const q = v / h; const cut = built + (hash(Math.floor(u / 5) + 40) - 0.5) * 0.06; if (q > cut) return null;
    const r = q >= 0 && q <= 1 ? prof(q) : -1; const n = r > 0 ? u / r : 9; const pick = (c: Ramp): RGB => { const m = -n + (bay(X, Y) - 0.5) * 0.35; return m > 0.45 ? c[2] : m < -0.4 ? c[0] : c[1]; };
    if (Math.abs(n) <= 1) {
      if (r - Math.abs(u) < 1) return LINE;
      const wx = u; const wy = v - h * 0.62; const wr = w * 0.24; const d = Math.hypot(wx, wy);
      if (d < wr) return d > wr - 1.6 ? G[2] : wx + -wy < -wr * 0.2 ? rgb('#d8f3ff') : rgb('#5aa7d8');
      if (d < wr + 1.2) return LINE;
      if (k.mark) { const s = w * 0.36; if (Math.abs(u) < s && Math.abs(v - h * 0.36) < s && k.mark(u / s, (h * 0.36 - v) / s)) return LINE; }
      if (q > 0.8) return pick(T);
      if (k.bands && q > 0.13 && q < 0.13 + 0.032 * k.bands.length) return pick(ramp(k.bands[Math.floor((q - 0.13) / 0.032)]));
      if (!k.bands && (Math.abs(q - 0.45) < 0.012 || (q > 0.12 && q < 0.18))) return pick(T);
      if (Math.abs((v % (h * 0.2)) - 1) < 0.6 && q < 0.6) return mixc(pick(B), LINE, 0.25);
      return pick(B);
    }
    const fv = q; const fw = w * 0.5 + w * 0.62 * clamp(1 - (fv + 0.07) / 0.36); if (fv < 0.29 && Math.abs(u) > w * 0.4 && Math.abs(u) < fw && fv > -0.09 * clamp((Math.abs(u) / w - 0.4) / 0.6)) { if (fw - Math.abs(u) < 1.2) return LINE; return u < 0 ? F[2] : F[0]; }
    if (q < 0 && q > -0.06 && Math.abs(u) < w * 0.27 - v * 0.4) return Math.abs(u) > w * 0.27 - v * 0.4 - 1.2 ? LINE : u < 0 ? G[2] : G[0];
    if (burn > 0 && q <= -0.05) { const l = -(q + 0.05) / (0.62 * burn * (0.86 + 0.14 * S(t * 61) + 0.1 * S(t * 97))); const wob = S(v * 0.35 + t * 50) * w * 0.05; const e = Math.abs(u + wob) / (w * 0.42 * Math.sqrt(Math.max(0, 1 - l)) * (0.75 + 0.6 * Math.sqrt(Math.max(0, l)))); if (l < 1 && e < 1) { const c = e * 0.8 + l * 0.7 + (bay(X, Y) - 0.5) * 0.3; return c < 0.38 ? [255, 253, 232] : c < 0.72 ? [255, 214, 96] : c < 1.05 ? [250, 138, 56] : [214, 70, 48]; } }
    return null;
  };
  const cx = x + sa * h * 0.3; const cy = y - ca * h * 0.3;
  for (let Y = Math.max(0, Math.floor(cy - reach)); Y < Math.min(fb.h, cy + reach); Y++) for (let X = Math.max(0, Math.floor(cx - reach)); X < Math.min(fb.w, cx + reach); X++) { const [dx, dy] = [X + 0.5 - x, Y + 0.5 - y]; const c = col(dx * ca + dy * sa, dx * sa - dy * ca, X, Y); if (c) fb.set(X, Y, dim ? mixc(c, [16, 24, 48], dim) : c); }
};
export const SMOKE: Record<string, Ramp> = { day: [rgb('#b9b2cc'), rgb('#e9e2ea'), rgb('#fffaf0')], dusk: [rgb('#7c5f86'), rgb('#c98f8d'), rgb('#ffd1a0')], night: [rgb('#1f2f4a'), rgb('#3d5273'), rgb('#6d84a3')], dark: [rgb('#262338'), rgb('#443d55'), rgb('#6d6175')] };
/** Launch smoke rolling out along the ground from (x, y). */
export const groundSmoke = (fb: Fb, x: number, y: number, u: number, q: Ramp, n = 40, reach = 190) => { if (u <= 0) return; for (let k = 0; k < n; k++) { const b = u - hash(k + 3) * 0.7; if (b <= 0) continue; const d = (k % 2 ? 1 : -1) * (0.15 + hash(k + 70)) * reach * (1 - Math.exp(-b * 1.7)); const r = (7 + hash(k + 130) * 17) * (1 - Math.exp(-b * 4)) * Math.max(0, 1 - b * 0.16); if (r > 1) fb.ball(x + d, y - r * 0.55 - hash(k + 200) * 24 * Math.min(1, b), r, q, clamp(3.6 - b * 0.75)); } };
/** A trail of puffs along a path; path(s) gives the position at time s. */
export const trail = (fb: Fb, t: number, t0: number, t1: number, path: (s: number) => XY, q: Ramp, r0 = 5, grow = 9, life = 2.4, rate = 26) => { for (let k = Math.floor(t0 * rate); k < Math.min(t, t1) * rate; k++) { const s = k / rate; const age = t - s; if (s < t0 || age > life || age < 0) continue; const [x, y] = path(s); fb.ball(x + (hash(k) - 0.5) * (6 + age * 14), y + (hash(k + 0.5) - 0.5) * 6 + age * 5, (r0 + age * grow * (0.6 + hash(k + 9) * 0.6)) * clamp((life - age) * 1.6), q, clamp((life - age) * 1.1)); } };
export const explosion = (fb: Fb, x: number, y: number, u: number, s = 1, q: Ramp = SMOKE.dark) => {
  if (u < 0 || u > 3) return; const go = 1 - Math.exp(-u * 4.5);
  for (let k = 0; k < 34; k++) { const a = hash(k + 5) * 6.283; const d = (12 + hash(k + 50) * 62) * s * go; const r = (8 + hash(k + 90) * 17) * s * Math.min(1, u * 9) * clamp(1.5 - u * 0.62); if (r > 1) fb.ball(x + Co(a) * d, y + S(a) * d * 0.8 - u * 24, r, q, clamp(2.4 - u)); }
  if (u < 0.6) for (let k = 0; k < 22; k++) { const a = hash(k + 300) * 6.283; const d = hash(k + 340) * 50 * s * go; const r = (6 + hash(k + 380) * 18) * s * Math.min(1, u * 12) * clamp(1 - (u - 0.15) * 2.2); if (r > 1) { fb.disc(x + Co(a) * d, y + S(a) * d, r, [236, 92, 48]); fb.disc(x + Co(a) * d, y + S(a) * d - 1, r * 0.72, [255, 176, 70]); fb.disc(x + Co(a) * d, y + S(a) * d - 2, r * 0.4, [255, 246, 205]); } }
  if (u < 0.09) fb.disc(x, y, 95 * s, [255, 252, 238]);
  for (let k = 0; k < 26; k++) { const a = -hash(k + 700) * 3.14; const v = (90 + hash(k + 740) * 190) * s; const [px, py] = [x + Co(a) * v * u * 0.8, y + S(a) * v * u + 170 * u * u]; const z = 2 + Math.floor(hash(k + 780) * 4); if (u < 1.7) fb.rect(px, py, z, z, k % 3 ? [226, 104, 60] : k % 2 ? [230, 226, 220] : [255, 206, 100]); }
};

/* ================================================================ places */
export interface Air { sky: string[]; far: string; mid: string; near: string; grass: string; cloud: Ramp }
export const AIR: Record<'day' | 'dusk' | 'night' | 'dawn' | 'storm', Air> = {
  day: { sky: ['#1f5fae', '#3f86cf', '#8cc4ea', '#ffe9c6'], far: '#8f93c4', mid: '#7fae8d', near: '#5d9a50', grass: '#a6cf4a', cloud: [rgb('#e7b6a8'), rgb('#ffe9cf'), rgb('#fffdf4')] },
  dusk: { sky: ['#3c3a78', '#8a5590', '#e07f6d', '#ffc67e'], far: '#6b4f87', mid: '#6a5577', near: '#54506b', grass: '#a87a5a', cloud: [rgb('#9b5c84'), rgb('#e58f84'), rgb('#ffcf9c')] },
  night: { sky: ['#0a1026', '#111d3f', '#1d3260', '#36517f'], far: '#1c2b52', mid: '#17243f', near: '#121c33', grass: '#223a4e', cloud: [rgb('#16223f'), rgb('#22345a'), rgb('#324a78')] },
  dawn: { sky: ['#2c4f9e', '#6d7fc6', '#f0a892', '#ffc98a'], far: '#a58bb6', mid: '#86a48c', near: '#5f9152', grass: '#c3d857', cloud: [rgb('#e89a8c'), rgb('#ffd7b4'), rgb('#fff6e2')] },
  storm: { sky: ['#0b1322', '#142031', '#1f2f42', '#2e4154'], far: '#1c2a3b', mid: '#172433', near: '#121c29', grass: '#1d2d3b', cloud: [rgb('#121c2a'), rgb('#1d2a3b'), rgb('#2c3c50')] },
};
export const stars = (fb: Fb, t: number, n: number, y1: number, dy = 0) => { for (let k = 0; k < n; k++) { const y = (((hash(k + 41) * y1 + dy * (0.4 + hash(k + 5))) % y1) + y1) % y1; const x = hash(k + 81) * fb.w; const b = 0.5 + 0.5 * S(t * (1 + hash(k) * 3) + k); const c = mixc([110, 134, 184], [255, 246, 220], b); fb.set(x, y, c); if (k % 11 === 0 && b > 0.6) { fb.set(x + 1, y, c); fb.set(x - 1, y, c); fb.set(x, y + 1, c); fb.set(x, y - 1, c); } } };
export const cloud = (fb: Fb, x: number, y: number, s: number, q: Ramp, seed = 1) => { for (let pass = 0; pass < 2; pass++) for (let k = 0; k < 13; k++) { const u = (k / 12 - 0.5) * 2; const r = (9 + hash(seed + k) * 12) * s * (1.15 - Math.abs(u) * 0.75); if (pass ? k % 2 : !(k % 2)) fb.ball(x + u * 46 * s, y - r * 0.5 - (1 - u * u) * 11 * s, r, q); } fb.rect(x - 52 * s, y - 1, 104 * s, 3 * s, q[0], 0.55); };
const ridge = (x: number, s: number, a: number) => (S(x * 0.011 + s) * 0.55 + S(x * 0.027 + s * 2.3) * 0.3 + S(x * 0.071 + s * 4.1) * 0.15) * a;
export const hills = (fb: Fb, y: number, amp: number, seed: number, c: string, scroll = 0, tex = 1) => { const q = ramp(c); for (let x = 0; x < fb.w; x++) { const X = x + scroll; const h = y + ridge(X, seed, amp) + (tex ? Math.floor(hash(Math.floor(X / 3) + seed) * 3) : 0); for (let Y = Math.floor(h); Y < fb.h; Y++) { const d = Y - h; const b = bay(x, Y); const n = hash(Math.floor(X / 4) * 7.3 + Math.floor(Y / 2) * 131.1 + seed); fb.set(x, Y, d < 2 || 1 - d / 26 > b * 1.6 ? q[2] : n > 0.93 ? q[2] : d / 130 > b || n < 0.07 ? q[0] : q[1]); } } };
export const tree = (fb: Fb, x: number, y: number, s: number, c: string) => { const q = ramp(c); fb.rect(x - 2 * s, y - 14 * s, 4 * s, 15 * s, rgb('#4a3440')); for (const [a, b, r] of [[-10, -20, 9], [10, -19, 9], [0, -16, 10], [-5, -30, 10], [7, -30, 9], [0, -37, 8]]) fb.ball(x + a * s, y + b * s, r * s, q); };
export const palm = (fb: Fb, x: number, y: number, s: number, c: string, t = 0) => { const q = ramp(c); const topx = x + 7 * s; const topy = y - 46 * s; for (let k = 0; k <= 46 * s; k++) { const u = k / (46 * s); fb.rect(x + 7 * s * u * u - 1, y - k, 3, 1, k % 4 ? rgb('#7a5a4a') : rgb('#553c3e')); } for (let k = 0; k < 7; k++) { const a = -0.35 + (k / 6) * -2.45 + S(t * 1.5 + k) * 0.05; for (let j = 0; j < 20 * s; j++) { const u = j / (20 * s); const px = topx + Co(a) * j; const py = topy + S(a) * j + u * u * 13 * s; fb.rect(px, py, 2, 2 + (1 - u) * 2 * s, k % 2 ? q[1] : q[2]); if (j % 3 === 0) fb.rect(px, py + 2, 1, 4 * s * (1 - u * 0.5), q[0]); } } };
export const houses = (fb: Fb, y: number, n: number, seed: number, x0 = 0, w = 640, lit = false) => { for (let k = 0; k < n; k++) { const x = x0 + ((k + hash(seed + k) * 0.7) / n) * w; const h = 8 + Math.floor(hash(seed + k + 40) * 12); const b = 7 + Math.floor(hash(seed + k + 80) * 7); const Y = y - Math.floor(hash(seed + k + 120) * 5); const c = lit ? rgb('#22345a') : k % 4 ? rgb('#f3ece0') : rgb('#ffdcae'); fb.rect(x, Y - h, b, h + 6, c); fb.rect(x + b - 2, Y - h, 2, h + 6, mixc(c, [90, 100, 150], 0.4)); fb.rect(x - 1, Y - h - 2, b + 2, 2, lit ? rgb('#1a2747') : k % 3 ? rgb('#c9604a') : rgb('#6f86b8')); fb.rect(x + 2, Y - h + 3, 2, 3, lit ? rgb('#ffcf72') : rgb('#5f79ab')); if (h > 13) fb.rect(x + 2, Y - h + 9, 2, 3, lit && k % 2 ? rgb('#ffcf72') : rgb('#5f79ab')); } };
/** An Indian city line: domes, a temple tower, water tanks, flats. */
export const city = (fb: Fb, y: number, c: string, t: number, lit = 0.5, dx = 0) => {
  const q = ramp(c); const win = (x: number, Y: number, k: number) => { if (hash(k) < lit) fb.rect(x, Y, 2, 2, hash(k + 0.3) > 0.12 ? rgb('#ffd27a') : rgb('#fff3cf')); };
  for (let k = 0; k < 30; k++) { const x = -20 + k * 23 + dx; const h = 26 + Math.floor(hash(k + 900) * 56); const w = 17 + Math.floor(hash(k + 930) * 10); fb.rect(x, y - h, w, h, q[1]); fb.rect(x, y - h, 2, h, q[2]); fb.rect(x + w - 3, y - h, 3, h, q[0]); if (k % 3 === 0) { fb.rect(x + 4, y - h - 6, 7, 6, q[0]); fb.rect(x + 5, y - h - 8, 5, 2, q[1]); } for (let j = 5; j < h - 4; j += 6) for (let i = 4; i < w - 4; i += 5) win(x + i, y - h + j, k * 97 + j * 13 + i); }
  const dome = (x: number, w: number, h: number) => { fb.rect(x - w / 2, y - h, w, h, q[1]); fb.rect(x - w / 2, y - h, w, 3, q[2]); for (let j = -1; j <= 1; j++) { fb.rect(x + j * w * 0.3 - 4, y - h * 0.62, 8, h * 0.62, q[0]); fb.disc(x + j * w * 0.3, y - h * 0.62, 4, q[0]); } const r = w * 0.32; for (let j = 0; j < r * 1.75; j++) { const u = j / (r * 1.75); const ww = r * Math.sqrt(Math.max(0, 1 - u ** 2.4)) * (0.92 + 0.2 * S(u * 3)); fb.rect(x - ww, y - h - j, ww * 2, 1, q[1]); fb.rect(x - ww, y - h - j, ww * 0.6, 1, q[2]); fb.rect(x + ww * 0.45, y - h - j, ww * 0.55, 1, q[0]); } fb.rect(x - r * 0.8, y - h - 3, r * 1.6, 4, q[1]); fb.line(x, y - h - r * 1.7, x, y - h - r * 1.7 - 9, q[2]); for (const s of [-1, 1]) { fb.rect(x + s * w * 0.62 - 3, y - h - 30, 6, h + 30, q[1]); fb.rect(x + s * w * 0.62 - 5, y - h - 14, 10, 2, q[2]); fb.ball(x + s * w * 0.62, y - h - 33, 5, q); fb.line(x + s * w * 0.62, y - h - 38, x + s * w * 0.62, y - h - 43, q[2]); } };
  dome(180 + dx, 66, 38);
  const gx = 470 + dx; for (let j = 0; j < 9; j++) { const w = 58 - j * 5; const Y = y - 14 - j * 10; fb.rect(gx - w / 2, Y, w, 14, j % 2 ? q[1] : mixc(q[1], q[2], 0.4)); fb.rect(gx - w / 2 - 2, Y, w + 4, 2, q[2]); for (let i = -w / 2 + 4; i < w / 2 - 4; i += 7) fb.rect(gx + i, Y + 5, 3, 6, q[0]); if (hash(j + 5) < lit) fb.rect(gx - 2, Y + 4, 4, 7, rgb('#ffd27a')); } fb.rect(gx - 11, y - 106, 22, 12, q[1]); fb.rect(gx - 11, y - 106, 22, 3, q[2]); for (const s of [-6, 0, 6]) fb.line(gx + s, y - 106, gx + s, y - 113, q[2]);
};
export const grass = (fb: Fb, y: number, c: string, t: number, scroll = 0, dens = 1) => { const q = ramp(c); for (let k = 0; k < 1500 * dens; k++) { const d = (k / (1500 * dens)) ** 0.9; const Y = y + d * (fb.h - y + 10); const x = ((((hash(k + 77) * 760 - scroll * (0.8 + d * 0.5)) % 720) + 720) % 720) - 40; const h = 3 + d * 11; const s = S(t * 2 + x * 0.05) * (1 + d * 2); fb.line(x, Y, x + s, Y - h, k % 5 === 0 ? q[2] : k % 5 < 3 ? q[1] : q[0]); if (k % 61 === 0) { fb.rect(x + s - 1, Y - h - 2, 3, 3, k % 2 ? rgb('#fff6e4') : rgb('#ffcf5a')); fb.set(x + s, Y - h - 1, rgb('#e2683c')); } } };
export const rain = (fb: Fb, t: number, n = 190) => { for (let k = 0; k < n; k++) { const v = 330 + hash(k) * 220; const y = (hash(k + 20) * 420 + t * v) % 420 - 20; const x = ((hash(k + 60) * 760 - t * 50) % 700 + 700) % 700 - 20; fb.line(x, y, x - 1, y + 7, [96, 128, 158], 0.6); } };
export const heart = (fb: Fb, x: number, y: number, on: boolean, s = 2) => ['0110110', '1111111', '1211111', '0111110', '0011100', '0001000'].forEach((r, j) => r.split('').forEach((v, i) => { if (v !== '0') fb.rect(x + i * s, y + j * s, s, s, on ? (v === '2' ? [255, 226, 210] : [232, 88, 66]) : [70, 82, 108]); }));
export const crate = (fb: Fb, x: number, y: number, s: number, c = '#b9793f') => { const q = ramp(c); fb.rect(x - 1, y - s - 1, s + 2, s + 2, LINE); fb.rect(x, y - s, s, s, q[1]); fb.rect(x, y - s, s, 3, q[2]); fb.rect(x, y - 3, s, 3, q[0]); fb.line(x + 2, y - s + 4, x + s - 3, y - 5, q[0], 1, 2); };
export const desk = (fb: Fb, x: number, y: number, w: number, glow = '#8fd0ff') => { fb.rect(x - 1, y - 36, w + 2, 6, LINE); fb.rect(x, y - 35, w, 4, rgb('#c07a45')); fb.rect(x, y - 35, w, 1, rgb('#eaa765')); fb.rect(x + 5, y - 30, 4, 30, rgb('#2a2f4a')); fb.rect(x + w - 9, y - 30, 4, 30, rgb('#2a2f4a')); fb.poly([[x + 24, y - 37], [x + 34, y - 61], [x + 38, y - 61], [x + 28, y - 36]], LINE); fb.poly([[x + 4, y - 38], [x + 28, y - 38], [x + 28, y - 36], [x + 4, y - 36]], rgb('#7d8bab')); fb.line(x + 24, y - 40, x + 33, y - 60, rgb(glow)); };
export const stool = (fb: Fb, x: number, y: number) => { fb.rect(x - 13, y - 21, 26, 5, LINE); fb.rect(x - 12, y - 20, 24, 3, rgb('#49557d')); fb.rect(x - 2, y - 16, 4, 14, rgb('#2a2f4a')); fb.rect(x - 10, y - 3, 20, 3, rgb('#2a2f4a')); };
