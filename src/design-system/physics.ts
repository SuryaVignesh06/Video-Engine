import { Easing, interpolate, spring } from 'remotion';

/**
 * STRICT ANTI-AI MOTION PHYSICS LAWS:
 * 1. ZERO linear easing anywhere in the engine.
 * 2. Entrances: Spring (stiffness 180-260, damping 20-26, mass 0.8-1.0)
 *    OR cubic-bezier(0.16, 1, 0.3, 1).
 * 3. Snappy exits / whips: cubic-bezier(0.7, 0, 0.84, 0).
 * 4. Stagger children by 2-4 frames (33ms-66ms @ 60fps).
 * 5. Continuous ambient drift so ZERO frames are frozen.
 */

export const EASE_OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN_SNAP = Easing.bezier(0.7, 0, 0.84, 0);
export const EASE_IN_OUT_SILK = Easing.bezier(0.65, 0, 0.35, 1);

export interface SpringProfile {
  stiffness: number;
  damping: number;
  mass: number;
}

export const SPRING_UI: SpringProfile = { stiffness: 220, damping: 24, mass: 0.9 };
export const SPRING_EDITORIAL: SpringProfile = { stiffness: 190, damping: 22, mass: 0.95 };
export const SPRING_WHIP: SpringProfile = { stiffness: 260, damping: 20, mass: 0.8 };

export function studioSpring(
  frame: number,
  fps: number,
  delayFrames = 0,
  profile: SpringProfile = SPRING_UI,
): number {
  return spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: {
      stiffness: profile.stiffness,
      damping: profile.damping,
      mass: profile.mass,
      overshootClamping: false,
    },
  });
}

export function staggerDelay(index: number, framesPerStep = 3): number {
  return index * framesPerStep;
}

export function easeOutProgress(frame: number, startFrame: number, durationFrames: number): number {
  return interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    easing: EASE_OUT_EXPO,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}

export function easeInExitProgress(frame: number, startFrame: number, durationFrames: number): number {
  return interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    easing: EASE_IN_SNAP,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}

/**
 * Tactile click anticipation & overshoot:
 * Depresses to 0.94 for 3 frames -> rebounds to 1.02 -> settles at 1.0.
 */
export function clickScale(frame: number, clickFrame: number): number {
  const delta = frame - clickFrame;
  if (delta < 0) return 1;
  if (delta < 3) {
    return interpolate(delta, [0, 2], [1, 0.94], { easing: EASE_IN_SNAP, extrapolateRight: 'clamp' });
  }
  if (delta < 10) {
    return interpolate(delta, [3, 9], [0.94, 1.025], { easing: EASE_OUT_EXPO, extrapolateRight: 'clamp' });
  }
  if (delta < 20) {
    return interpolate(delta, [10, 19], [1.025, 1.0], { easing: EASE_OUT_EXPO, extrapolateRight: 'clamp' });
  }
  return 1;
}

/**
 * Continuous micro-motion helpers (Zero Dead Frames).
 */
export function ambientDriftScale(frame: number, totalFrames: number, from = 1.0, to = 1.045): number {
  return interpolate(frame, [0, Math.max(1, totalFrames)], [from, to], {
    easing: EASE_IN_OUT_SILK,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}

export function sineFloat(frame: number, fps: number, amplitudePx = 8, periodSec = 4.2, phase = 0): number {
  return Math.sin(((frame / fps) * (Math.PI * 2)) / periodSec + phase) * amplitudePx;
}

/**
 * Shutter-angle (180°) motion blur approximation proportional to velocity.
 */
export function velocityBlurPx(pxPerFrame: number, thresholdPx = 30): number {
  const abs = Math.abs(pxPerFrame);
  if (abs <= thresholdPx) return 0;
  return Math.min(18, (abs - thresholdPx) * 0.14);
}

/**
 * Weighted Cinematic Film Physics (zero bounce, deliberate 0.6s–1.2s settle).
 */
export const CINEMATIC_DECEL = Easing.bezier(0.16, 1, 0.3, 1);

export function cinematicGlide(frame: number, startFrame: number, durationFrames = 54): number {
  return interpolate(frame, [startFrame, startFrame + Math.max(1, durationFrames)], [0, 1], {
    easing: CINEMATIC_DECEL,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}

/**
 * Subtle organic handheld rig micro-sway (0.2px–0.6px) + slow drift (1–3px/sec).
 */
export function handheldMicroSway(frame: number, fps: number, amplitudePx = 0.5): { x: number; y: number } {
  const t = frame / fps;
  const x = (Math.sin(t * 0.85) * 0.6 + Math.sin(t * 1.9 + 1.3) * 0.4) * amplitudePx;
  const y = (Math.cos(t * 0.72 + 0.4) * 0.6 + Math.sin(t * 1.65) * 0.4) * amplitudePx;
  return { x, y };
}

export function cinematicDriftPx(frame: number, fps: number, pxPerSec = 2.0): number {
  return (frame / fps) * pxPerSec;
}

/* -------------------------------------------------------------------------- */
/*  Pure-JS Deterministic Motion Library (ported from huashu-motion / art)    */
/*  All functions are pure (time -> value), zero clock reads, deterministic.  */
/* -------------------------------------------------------------------------- */

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/**
 * Quantize continuous playback to a tactile stepping cadence (e.g. 12fps paper
 * cutouts or 24fps filmic character motion inside a 60fps camera world).
 */
export function stepTime(frame: number, fps: number, stepFps = 12): number {
  const safeFps = Math.max(1, fps);
  const safeStep = Math.max(1, stepFps);
  const t = frame / safeFps;
  return Math.floor(t * safeStep + 1e-6) / safeStep;
}

export function stepFrame(frame: number, fps: number, stepFps = 12): number {
  return stepTime(frame, fps, stepFps) * Math.max(1, fps);
}

/**
 * Manim / 3Blue1Brown quintic smoothstep (6t^5 - 15t^4 + 10t^3).
 * Zero velocity AND zero acceleration at both endpoints.
 */
export function smooth5(t: number): number {
  const p = clamp01(t);
  return p * p * p * (10 - 15 * p + 6 * p * p);
}

export function thereAndBack(t: number): number {
  const p = clamp01(t);
  return smooth5(p < 0.5 ? 2 * p : 2 * (1 - p));
}

export function rushInto(t: number): number {
  return 2 * smooth5(clamp01(t) / 2);
}

export function rushFrom(t: number): number {
  return 2 * smooth5(clamp01(t) / 2 + 0.5) - 1;
}

export function doubleSmooth(t: number): number {
  const p = clamp01(t);
  return p < 0.5 ? 0.5 * smooth5(2 * p) : 0.5 * (1 + smooth5(2 * p - 1));
}

export function wiggle(t: number, wiggles = 2): number {
  const p = clamp01(t);
  return thereAndBack(p) * Math.sin(wiggles * Math.PI * p);
}

/**
 * Manim LaggedStart(lag_ratio=r): local 0..1 progress for item `index` of `count`.
 */
export function laggedProgress(
  index: number,
  count: number,
  progress: number,
  lagRatio = 0.05,
): number {
  const total = 1 + Math.max(0, count - 1) * lagRatio;
  return clamp01(progress * total - index * lagRatio);
}

/**
 * Named cubic-bezier easings via Remotion's deterministic solver:
 * - EASE_APPLE_OUT: product launch / keynote transitions
 * - EASE_EMPHASIZED: Material 3 emphasized long-tail settle
 * - EASE_K75: Kurzgesagt 75% influence action curve
 * - EASE_EASY: After Effects Easy Ease for looping motions
 * - EASE_LONG_TAIL: Vox collage camera track & reveal pull
 */
export const EASE_APPLE_OUT = Easing.bezier(0.25, 0.1, 0.25, 1);
export const EASE_EMPHASIZED = Easing.bezier(0.2, 0, 0, 1);
export const EASE_K75 = Easing.bezier(0.75, 0, 0.25, 1);
export const EASE_EASY = Easing.bezier(0.333, 0, 0.667, 1);
export const EASE_LONG_TAIL = Easing.bezier(0.33, 0, 0.2, 1);

/**
 * Closed-form SwiftUI spring (WWDC23 parameterization):
 * stiffness = (2π/duration)², damping ratio ζ = 1 - bounce.
 * Use bounce = 0 (.smooth), 0.15 (.snappy), or 0.30 (.bouncy).
 */
export function swiftSpring(
  tSec: number,
  { duration = 0.5, bounce = 0, v0 = 0 }: { duration?: number; bounce?: number; v0?: number } = {},
): number {
  if (tSec <= 0) return 0;
  const w = (2 * Math.PI) / Math.max(0.01, duration);
  const z = 1 - bounce;
  let remaining: number;
  if (Math.abs(z - 1) < 1e-4) {
    remaining = Math.exp(-w * tSec) * (1 + (w - v0) * tSec);
  } else if (z < 1) {
    const wd = w * Math.sqrt(1 - z * z);
    remaining =
      Math.exp(-z * w * tSec) *
      (Math.cos(wd * tSec) + ((z * w - v0) / wd) * Math.sin(wd * tSec));
  } else {
    const r = Math.sqrt(z * z - 1);
    const a = -w * (z - r);
    const b = -w * (z + r);
    const coeff = (-v0 - b) / (a - b);
    remaining = coeff * Math.exp(a * tSec) + (1 - coeff) * Math.exp(b * tSec);
  }
  return 1 - remaining;
}

export const smoothSpring = (tSec: number): number => swiftSpring(tSec, { duration: 0.5, bounce: 0 });
export const snappySpring = (tSec: number): number => swiftSpring(tSec, { duration: 0.5, bounce: 0.15 });
export const bouncySpring = (tSec: number): number => swiftSpring(tSec, { duration: 0.5, bounce: 0.3 });

/**
 * Underdamped frequency/decay spring step response for kinetic typography:
 * - freq 3.0, decay 6.0 -> ~37% overshoot (slammed headline)
 * - freq 2.5, decay 9.0 -> ~16% overshoot (crisp pop)
 * - freq 2.2, decay 10.0 -> ~8% overshoot (settled hero word)
 */
export function springHz(tSec: number, freq = 2.5, decay = 9): number {
  if (tSec <= 0) return 0;
  return 1 - Math.exp(-decay * tSec) * Math.cos(2 * Math.PI * freq * tSec);
}

/**
 * Dan Ebberts inertial settle oscillation after a snap or impact.
 */
export function inertialSettle(tSec: number, amp: number, freq = 3, decay = 5): number {
  if (tSec <= 0) return 0;
  return (amp * Math.sin(2 * Math.PI * freq * tSec)) / Math.exp(decay * tSec);
}

/**
 * Camera-as-punctuation timing constants (seconds).
 * Transitions (default): push 0.90, glide 0.70, pull 1.10.
 * Accents (rationed): punch 0.28, pan 0.30, slam 0.17.
 */
export const CAMERA_TIMING = {
  push: 0.9,
  glide: 0.7,
  pull: 1.1,
  punch: 0.28,
  pan: 0.3,
  slam: 0.17,
  k: 0.25,
  kMin: 0.18,
  kMax: 0.32,
} as const;

/**
 * Impact slam scale curve: 1.55 -> 0.94 (first 60%) -> 1.0 (last 40%).
 */
export function slamK(k: number, from = 1.55, under = 0.94): number {
  if (k <= 0) return from;
  if (k < 0.6) return from - (from - under) * (k / 0.6);
  if (k < 1) return under + (1 - under) * ((k - 0.6) / 0.4);
  return 1;
}

/**
 * Returns element scale for a slam hitting at `atSec` (0 before `atSec`).
 */
export function slamScale(
  tSec: number,
  atSec: number,
  opts: { dur?: number; from?: number; under?: number } = {},
): number {
  if (tSec < atSec) return 0;
  const dur = opts.dur ?? CAMERA_TIMING.slam;
  return slamK((tSec - atSec) / dur, opts.from, opts.under);
}

/**
 * Timed move progress (defaults to punch accent duration + EASE_IN_OUT_SILK).
 */
export function pulseProgress(
  tSec: number,
  atSec: number,
  dur: number = CAMERA_TIMING.punch,
  ease: (p: number) => number = EASE_IN_OUT_SILK,
): number {
  return ease(clamp01((tSec - atSec) / Math.max(1e-4, dur)));
}

/**
 * Logarithmic zoom interpolation for visually uniform perceived speed across scales.
 */
export function zlerp(z0: number, z1: number, p: number): number {
  return z0 * Math.pow(Math.max(1e-4, z1) / Math.max(1e-4, z0), p);
}

/**
 * Minimum zoom factor required for a circular portal of radius `r` at `(cx, cy)`
 * to completely cover the viewport by the end of a zoom-through transition.
 */
export function coverZoom(
  radius: number,
  width: number,
  height: number,
  cx = width / 2,
  cy = height / 2,
): number {
  const maxDist = Math.max(
    Math.hypot(cx, cy),
    Math.hypot(width - cx, cy),
    Math.hypot(cx, height - cy),
    Math.hypot(width - cx, height - cy),
  );
  return maxDist / Math.max(1, radius);
}

/**
 * Camera center `(x, y, z)` placing world coordinate `(wx, wy)` at screen `(sx, sy)`.
 */
export function cameraAnchor(
  wx: number,
  wy: number,
  z: number,
  sx: number,
  sy: number,
  width: number,
  height: number,
): { x: number; y: number; z: number } {
  const safeZ = Math.max(1e-4, z);
  return {
    x: wx - (sx - width / 2) / safeZ,
    y: wy - (sy - height / 2) / safeZ,
    z: safeZ,
  };
}

/**
 * Short vertical impact shake (default ~4 frames @ 30fps, decaying sine).
 */
export function cameraShake(tSec: number, atSec: number, amp = 14, dur = 4 / 30): number {
  const k = (tSec - atSec) / Math.max(1e-4, dur);
  if (k < 0 || k >= 1) return 0;
  return amp * Math.sin(k * Math.PI * 4) * (1 - k);
}

/**
 * Invert any monotonic 0..1 easing via bisection to find the exact progress `p`
 * where a curve/line crosses target value `y`.
 */
export function invertEase(ease: (p: number) => number, y: number, iters = 30): number {
  let a = 0;
  let b = 1;
  for (let i = 0; i < iters; i++) {
    const m = (a + b) / 2;
    if (ease(m) < y) a = m;
    else b = m;
  }
  return (a + b) / 2;
}

export const beatSec = (beatIndex: number, bpm = 120): number => (beatIndex * 60) / Math.max(1, bpm);

/**
 * Start a transition early so its visual reveal point (`revealP`) lands exactly on `barTimeSec`.
 */
export const onBeatStart = (barTimeSec: number, revealP: number, trDurSec: number): number =>
  barTimeSec - revealP * trDurSec;

/**
 * Deterministic Mulberry32 PRNG — replaces `Math.random()` inside Remotion renders.
 */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
