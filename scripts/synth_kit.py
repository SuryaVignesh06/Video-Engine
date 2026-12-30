"""Small numpy instrument and effects kit shared by the film soundtracks."""
import subprocess

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt, sosfiltfilt

SR = 48000
rng = np.random.default_rng(11)


# ------------------------------------------------------------------ tools
def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def filt(x, kind, freq, order=2, zero=False):
    sos = butter(order, freq, kind, fs=SR, output="sos")
    return (sosfiltfilt if zero else sosfilt)(sos, x, axis=0)


def add(bus, x, at, gain=1.0, pan=0.0):
    if x.ndim == 1:
        a = (pan + 1) * np.pi / 4
        x = np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.4142
    i = int(round(at * SR))
    if i < 0:
        x, i = x[-i:], 0
    n = min(len(x), len(bus) - i)
    if n > 0:
        bus[i:i + n] += x[:n] * gain


def tt(d):
    return np.arange(int(d * SR)) / SR


def adsr(d, a, r):
    t = tt(d)
    return np.clip(t / a, 0, 1) * np.clip((d - t) / r, 0, 1)


def noise(d):
    return rng.standard_normal(int(d * SR))


def reverb_ir(sec, dark):
    t = tt(sec)
    ir = rng.standard_normal((len(t), 2)) * np.exp(-t * 6.9 / sec)[:, None]
    ir[: int(0.012 * SR)] *= 0.2
    ir = filt(filt(ir, "low", dark), "high", 180)
    return ir / np.sqrt((ir ** 2).sum(0))


HALL = reverb_ir(3.4, 5200)
ROOM = reverb_ir(0.7, 7000)
wet = lambda x, ir: np.stack([fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in (0, 1)], 1)
midi = lambda m: 440 * 2 ** ((m - 69) / 12)


# ------------------------------------------------------------------ instruments
def heart(strong=1.0):
    t = tt(0.55)
    out = np.zeros_like(t)
    for at, g in ((0.0, 1.0), (0.17, 0.62)):
        u = np.clip(t - at, 0, None)
        f = 46 + 42 * np.exp(-u * 34)
        out += (t >= at) * g * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-u * 15) * np.clip(u / 0.004, 0, 1)
    return np.tanh(out * 1.8) * strong


def pad(notes, d, cutoff, a=1.2, r=1.4, bright=0.0):
    t = tt(d)
    out = np.zeros((len(t), 2))
    for m in notes:
        for k, det in enumerate((-0.07, 0.0, 0.08)):
            ph = 2 * np.pi * midi(m + det) * t + rng.uniform(0, 6.28)
            w = sum(np.sin(ph * h) / h ** (1.7 - bright) for h in range(1, 8))
            p = (k - 1) * 0.7
            out[:, 0] += w * (1 - p) / 2
            out[:, 1] += w * (1 + p) / 2
    return filt(out, "low", cutoff) * adsr(d, a, r)[:, None] / (len(notes) * 2.2)


def bell(m, d=2.6):
    t = tt(d)
    f = midi(m)
    mod = np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 7) * 1.4
    return (np.sin(2 * np.pi * f * t + mod) + 0.35 * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t * 2.6) * np.clip(t / 0.003, 0, 1)


def pluck(m, d=0.5):
    t = tt(d)
    f = midi(m)
    w = sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (6 + h * 5)) / h for h in range(1, 9))
    return w * np.clip(t / 0.002, 0, 1) * 0.6


def kick():
    t = tt(0.42)
    f = 47 + 120 * np.exp(-t * 38)
    return np.tanh(1.7 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8.5)) + 0.18 * filt(noise(0.42), "high", 3000) * np.exp(-t * 300)


def clap():
    t = tt(0.3)
    env = sum(np.exp(-np.clip(t - o, 0, None) * 90) * (t >= o) for o in (0, 0.011, 0.022)) * 0.5 + np.exp(-t * 17) * 0.5
    return filt(noise(0.3), "band", [900, 6500]) * env


def hat(d=0.06):
    t = tt(0.12)
    return filt(noise(0.12), "high", 8200) * np.exp(-t / d * 3)


def bass(m, d):
    t = tt(d)
    f = midi(m)
    w = np.sin(2 * np.pi * f * t) + 0.45 * np.sin(4 * np.pi * f * t) + 0.18 * np.sin(6 * np.pi * f * t)
    return np.tanh(w * 1.1) * adsr(d, 0.006, 0.05)


def tick(hi=True):
    t = tt(0.05)
    f = 2900 if hi else 2100
    return (np.sin(2 * np.pi * f * t) * 0.5 + filt(noise(0.05), "band", [1800, 7000]) * 0.7) * np.exp(-t * 150)


def swish(d, lo, hi, peak=0.5):
    t = tt(d) / d
    n = noise(d)
    env = np.where(t < peak, (t / peak) ** 2, ((1 - t) / (1 - peak)) ** 1.6)
    a, b = filt(n, "band", [lo, min(lo * 3, 18000)]), filt(n, "band", [hi / 2, min(hi * 1.5, 20000)])
    return (a * (1 - t) + b * t) * env


def pop(f0=420):
    t = tt(0.09)
    return np.sin(2 * np.pi * np.cumsum(f0 + 700 * np.exp(-t * 60)) / SR) * np.exp(-t * 52)


def sub_boom(d=2.2):
    t = tt(d)
    return np.tanh(1.5 * np.sin(2 * np.pi * np.cumsum(34 + 60 * np.exp(-t * 9)) / SR)) * np.exp(-t * 2.3) * np.clip(t / 0.003, 0, 1)
