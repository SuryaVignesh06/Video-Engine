"""Studio light for a person's cut-out: split, rembrandt, rim. Only light is changed. Nothing is moved, smoothed or
reshaped: every pixel keeps its place and its detail and is only made darker or lighter, warmer or cooler.

How: 1) find the face in every frame from the cut-out, the skin and the line of eyes and brows, 2) lay a simple solid
head and shoulders under it, 3) light that solid from one side, 4) multiply the picture by that light in linear light.
Used by engine.look. Everything runs on this computer.
"""

from __future__ import annotations

import subprocess

import cv2
import numpy as np

W = 320  # the light is soft, so it is worked out small and scaled up
LIGHTS = ("split", "split-half", "split-soft", "rembrandt", "rim")


def read(video: str, w: int, h: int, pix: str, alpha: bool = False, first: int = 0, count: int | None = None, fps: int = 30):
    n = w * h * (3 if pix == "rgb24" else 1)
    p = subprocess.Popen(["ffmpeg", "-loglevel", "error", *(["-c:v", "libvpx-vp9"] if alpha else []), "-ss", f"{first / fps:.4f}", "-i", video, *(["-frames:v", str(count)] if count else []), "-vf", ("alphaextract," if alpha else "") + f"scale={w}:{h}:flags=area:in_color_matrix=bt709", "-an", "-f", "rawvideo", "-pix_fmt", pix, "-"], stdout=subprocess.PIPE)
    try:
        while len(b := p.stdout.read(n)) == n:
            yield np.frombuffer(b, np.uint8).reshape((h, w, 3) if pix == "rgb24" else (h, w))
    finally:
        p.kill(); p.stdout.close(); p.wait()


def smooth(x: np.ndarray, a: float, b: float) -> np.ndarray:
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def find(rgb: np.ndarray, alpha: np.ndarray, box: tuple[float, float, float, float]) -> list[float] | None:
    """[nose line x, left cheek x, right cheek x, brow-to-chin top y, chin y, tilt, light left minus right] in small pixels."""
    h, w = alpha.shape
    x, top, chin, hw = box
    y0, y1 = int(max(0, top) * h), int(min(1, chin + 0.03) * h)
    x0, x1 = int(max(0, x - hw * 0.8) * w), int(min(1, x + hw * 0.8) * w)
    lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).astype(np.float32)[y0:y1, x0:x1]
    a = alpha[y0:y1, x0:x1] > 200
    hh, ww = a.shape
    if a.sum() < 200:
        return None
    # this person's own skin, taken from the middle of the head: works for every skin colour
    core = np.zeros_like(a); core[int(hh * 0.42) : int(hh * 0.75), int(ww * 0.36) : int(ww * 0.64)] = True
    c = lab[a & core]
    if len(c) < 40:
        return None
    c = c[c[:, 0] > np.percentile(c[:, 0], 35)]
    m, sd = np.median(c, 0), np.maximum(c.std(0), (14, 3.5, 3.5))
    skin = (a & (np.abs(lab[..., 1] - m[1]) < 3.2 * sd[1]) & (np.abs(lab[..., 2] - m[2]) < 3.2 * sd[2]) & (lab[..., 0] > m[0] * 0.62)).astype(np.uint8)
    skin = cv2.morphologyEx(skin, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    skin = cv2.morphologyEx(skin, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    n, lbl, st, _ = cv2.connectedComponentsWithStats(skin)
    if n < 2:
        return None
    k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    ys, xs = np.nonzero(lbl == k)
    if len(ys) < 150:
        return None
    ft, fb = np.percentile(ys, 2), hh - 1.0
    band = (ys > ft + (fb - ft) * 0.2) & (ys < ft + (fb - ft) * 0.6)
    if band.sum() < 60:
        return None
    left, right = np.percentile(xs[band], 2.5), np.percentile(xs[band], 97.5)
    # eyes and brows: the dark marks between the cheeks. Their middle is the line of the nose, also in a turned head
    e0, e1 = int(ft + (fb - ft) * 0.14), int(ft + (fb - ft) * 0.5)
    pad = (right - left) * 0.1
    ex = np.arange(ww)[None]
    dark = np.clip((m[0] - lab[e0:e1, :, 0]) / m[0] - 0.16, 0, 0.5) * ((ex > left + pad) & (ex < right - pad)) * a[e0:e1]
    mid = (left + right) / 2
    tilt = 0.0
    if dark.sum() > 2:
        for _ in range(3):
            l, r = (dark * (ex < mid)), (dark * (ex >= mid))
            if l.sum() < 0.5 or r.sum() < 0.5:
                break
            yy = np.arange(e0, e1)[:, None]
            lx, rx, ly, ry = (l * ex).sum() / l.sum(), (r * ex).sum() / r.sum(), (l * yy).sum() / l.sum(), (r * yy).sum() / r.sum()
            mid, tilt = (lx + rx) / 2, float(np.arctan2(ry - ly, max(rx - lx, 4)))
    mid = float(np.clip(mid, left + (right - left) * 0.25, right - (right - left) * 0.25))
    L = lab[..., 0]
    f = lbl == k
    side = float(np.mean(L[f & (np.arange(ww)[None] < mid)]) - np.mean(L[f & (np.arange(ww)[None] >= mid)])) if f[:, : int(mid)].any() and f[:, int(mid) :].any() else 0.0
    return [mid + x0, left + x0, right + x0, ft + y0, fb + y0, float(np.clip(tilt, -0.35, 0.35)), side]


def track(video: str, cutout: str, ratio: float, speaker: dict, frames: int) -> np.ndarray:
    """The face in every frame, without jitter. Blinks and hands in front of the face are bridged."""
    h = round(W / ratio / 2) * 2
    box = (speaker["x"], speaker["top"], speaker["chin"], speaker["w"])
    rows = [find(p, a, box) for p, a in zip(read(video, W, h, "rgb24", count=frames), read(cutout, W, h, "gray", True, count=frames))]
    rows = (rows + [None] * frames)[:frames]
    good = [i for i, r in enumerate(rows) if r]
    if len(good) < max(3, frames * 0.2):
        raise SystemExit("The face could not be found well enough in this clip, so no light was added. Use a look without --light.")
    t = np.arange(frames)
    q = np.stack([np.interp(t, good, [rows[i][c] for i in good]) for c in range(7)], 1)
    for c in range(7):
        pad = np.pad(q[:, c], 10, mode="edge")
        med = np.median(np.lib.stride_tricks.sliding_window_view(pad, 11), 1)[5 : 5 + frames]  # single wrong frames out
        s = 5 if c < 6 else 60
        k = np.exp(-0.5 * (np.arange(-3 * s, 3 * s + 1) / s) ** 2)
        q[:, c] = np.convolve(np.pad(med, 3 * s, mode="edge"), k / k.sum(), "valid")
    return q


def gain(f: np.ndarray, alpha: np.ndarray, kind: str, side: int, power: float = 1.0) -> tuple[np.ndarray, np.ndarray]:
    """(light to multiply with, light to add) for one frame, small, linear, 3 colours. side -1: the light stands left."""
    h, w = alpha.shape
    a = alpha.astype(np.float32) / 255
    mid, left, right, top, chin, tilt, _ = f
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    fh = max(chin - top, 8)
    cy = top + fh * 0.42
    dx, dy = xx - mid, yy - cy
    c, s = np.cos(tilt), np.sin(tilt)
    u, v = dx * c + dy * s, -dx * s + dy * c
    v = v / fh
    half = (right - left) / 2
    # the solid head: round from ear to ear, each side with its own width, so it also fits a turned head
    wide = np.where(u < 0, max(mid - left, half * 0.55), max(right - mid, half * 0.55)) * 1.12
    n = u / wide
    # the nose stands out: its lit flank catches light, its other flank falls away
    q = u / (half * 0.2)
    nose = q * np.exp(-0.5 * q * q) * smooth(v, -0.2, 0.12) * smooth(-v, -0.42, -0.3)
    # eye sockets lie a little deeper than brow and cheek
    head = n + 0.42 * nose
    # shoulders: one wide round form around the neck
    body_w = max(half * 2.6, 1)
    body = np.clip(dx / body_w, -1.3, 1.3)
    below = smooth(yy, chin - fh * 0.04, chin + fh * 0.3)
    nx = cv2.GaussianBlur(head * (1 - below) + body * below, (0, 0), 1.6) * side  # +1 faces the light
    if kind == "split":
        # filmed from the dark side: the lamp stands beyond the face, so only the far cheek, the ridge of the nose and the
        # rim of brow and lip catch it. A little of it creeps round into the near side, which keeps the eye alive
        lit = 0.965 * smooth(nx, 0.08, 0.68) + 0.035 * smooth(nx, -0.55, 0.3)
    elif kind in ("split-half", "split-soft"):
        lit = smooth(nx, -0.2, 0.42)
    elif kind == "rembrandt":
        lit = smooth(nx, -0.62, 0.12)
        cast = np.exp(-0.5 * (((u * side) / half + 0.2) / 0.1) ** 2) * smooth(v, 0.0, 0.14) * smooth(-v, -0.46, -0.3)  # shadow of the nose
        lit = lit * (1 - 0.6 * cast * (1 - below))
        lit = lit * (1 - 0.35 * smooth(v, 0.34, 0.6) * (1 - below))
    else:
        lit = np.full_like(nx, 0.5) + 0.12 * np.clip(nx, -1, 1)
    low, high = {"split": (0.03, 2.0), "split-half": (0.08, 1.75), "split-soft": (0.27, 1.4), "rembrandt": (0.13, 1.6), "rim": (0.22, 0.5)}[kind]
    low, high = low ** power, high ** power
    amount = low + (high - low) * lit
    amount = amount * (1 - 0.25 * below * (1 - 0.4 * lit))  # the light is on the face, the shirt sits back
    warm, cool = np.array([1.035, 1.0, 0.945], np.float32), np.array([0.93, 1.0, 1.12], np.float32)
    mul = amount[..., None] * (cool + (warm - cool) * lit[..., None])
    # a thin edge of light from behind parts the dark side from the room
    wrap = max(1.2, half * 0.055)
    soft = cv2.GaussianBlur(a, (0, 0), wrap)
    gx = cv2.Sobel(soft, cv2.CV_32F, 1, 0, ksize=3)
    gy = cv2.Sobel(soft, cv2.CV_32F, 0, 1, ksize=3)
    ln = np.hypot(gx, gy) + 1e-4
    facing = np.clip(gx / ln * side, 0, 1) if kind != "rim" else np.clip(np.abs(gx / ln) + 0.45 * np.clip(gy / ln, 0, 1), 0, 1)
    edge = np.clip(1 - soft, 0, 1) * a * facing * 2 * (1 - 0.35 * below)
    add = edge[..., None] * np.array([0.62, 0.8, 1.0], np.float32) * {"split": 0.13, "split-half": 0.16, "split-soft": 0.07, "rembrandt": 0.1, "rim": 0.5}[kind] * power
    # a chair or a cushion that was cut out together with the person stands behind the head: the lamp does not reach it
    ear = smooth(v, -0.16, 0.02)  # above the ears the hair is wide, beside them there is nothing but background
    behind = smooth(np.abs(n), 1.36 - 0.36 * ear, 1.6 - 0.44 * ear) * (1 - smooth(yy, chin - fh * 0.16, chin - fh * 0.03))
    mul = mul * (1 - 0.9 * behind * np.clip(amount / max(low, 0.03) - 1, 0, 1))[..., None]
    if kind == "split":  # the light dies away down the body, the eye stays on the face
        mul = mul * (1 - 0.62 * smooth(yy, chin - fh * 0.02, chin + fh * 0.55))[..., None]
    add = add * (1 - behind[..., None])
    return mul.astype(np.float32), add.astype(np.float32)


_TO = ((np.arange(256, dtype=np.float32) / 255) ** 2.2).reshape(1, 256)
_x = np.arange(8192, dtype=np.float32) / 4095  # up to twice as bright as white, rolled off softly so bright skin is never burnt
_x = np.where(_x > 0.7, 0.7 + 0.3 * (1 - np.exp(-(_x - 0.7) / 0.3)), _x)
_BACK = np.round(np.clip(_x, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)
_grain: dict = {}


def shine(rgb: np.ndarray, mul: np.ndarray, add: np.ndarray) -> np.ndarray:
    """Put the light on the full picture, in linear light."""
    h, w = rgb.shape[:2]
    if "all" not in _grain or _grain["all"].shape[0] < h or _grain["all"].shape[1] < w:  # a hair of noise keeps the dark side free of steps
        _grain["all"] = cv2.merge([(np.random.default_rng(1).random((max(h, 1080), max(w, 1920)), np.float32) - 0.5)] * 3)
    x = cv2.LUT(rgb, _TO)
    m = cv2.resize(mul, (w, h), interpolation=cv2.INTER_LINEAR)
    p = cv2.resize(add, (w, h), interpolation=cv2.INTER_LINEAR)  # hair and cloth catch the edge light; skin takes no more of it than they do
    cv2.multiply(x, m, dst=x)
    cv2.multiply(x, p, dst=m, scale=0.5)
    cv2.add(x, m, dst=x)
    cv2.scaleAdd(p, 0.2, x, dst=x)
    cv2.scaleAdd(x, 4095.0, np.ascontiguousarray(_grain["all"][:h, :w]), dst=x)
    np.clip(x, 0, 8191, out=x)
    return _BACK[x.astype(np.uint16)]


def clean_edge(rgb: np.ndarray, alpha: np.ndarray) -> np.ndarray:
    """The outermost pixels of hair, ear and shoulder still carry the old room. Give them the colour just inside the edge.
    alpha: the mask at half size. The inside of the person is not touched."""
    h, w = rgb.shape[:2]
    small = cv2.resize(rgb, (w // 2, h // 2), interpolation=cv2.INTER_AREA).astype(np.float32)
    r = max(2, round(min(h, w) / 360))
    inside = cv2.erode((alpha > 243).astype(np.float32), np.ones((2 * r + 1, 2 * r + 1), np.uint8))
    size = (8 * r + 1, 8 * r + 1)
    den = cv2.blur(inside, size)
    fill = cv2.blur(small * inside[..., None], size) / np.maximum(den, 1e-3)[..., None]
    near = cv2.dilate((alpha > 8).astype(np.float32), np.ones((3, 3), np.uint8))
    put = cv2.GaussianBlur((1 - cv2.dilate(inside, np.ones((3, 3), np.uint8))) * near, (0, 0), 1.0) * np.clip(den / 0.04, 0, 1) * 0.85
    big = cv2.resize((put * 255).astype(np.uint8), (w, h))
    out = rgb.copy()
    at = cv2.findNonZero((big > 5).astype(np.uint8))
    if at is None:
        return out
    xs, ys = at.reshape(-1, 2).T
    k = big[ys, xs, None].astype(np.float32) / 255
    px = rgb[ys, xs].astype(np.float32)
    # only ever darker: lines of light in the hair stay out, dark hair stays dark
    out[ys, xs] = (px * (1 - k) + np.minimum(fill[np.minimum(ys // 2, h // 2 - 1), np.minimum(xs // 2, w // 2 - 1)], px + 12) * k + 0.5).astype(np.uint8)
    return out


def light(rgb: np.ndarray, alpha: np.ndarray, face: np.ndarray | None, kind: str, side: int) -> np.ndarray:
    """Clean edge and light for one picture. alpha is half size. Only the box around the person is worked on, the rest is cut away anyway."""
    h, w = rgb.shape[:2]
    b = cv2.boundingRect((alpha > 2).astype(np.uint8))
    if not b[2]:
        return rgb
    x0, y0 = max(0, b[0] // 4 * 4 - 16), max(0, b[1] // 4 * 4 - 16)
    x1, y1 = min(w // 2, (b[0] + b[2]) // 4 * 4 + 20), min(h // 2, (b[1] + b[3]) // 4 * 4 + 20)
    part = clean_edge(np.ascontiguousarray(rgb[y0 * 2 : y1 * 2, x0 * 2 : x1 * 2]), alpha[y0:y1, x0:x1])
    if kind:
        sh = round(W * h / w / 2) * 2
        mul, add = gain(face, cv2.resize(alpha, (W, sh), interpolation=cv2.INTER_AREA), kind, side)
        # the light for just this box, at half size
        kx, ky = W / (w // 2), sh / (h // 2)
        M = np.array([[kx, 0, (x0 + 0.5) * kx - 0.5], [0, ky, (y0 + 0.5) * ky - 0.5]], np.float32)
        cut = lambda g: cv2.warpAffine(g, M, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)  # noqa: E731
        part = shine(part, cut(mul), cut(add))
    out = rgb.copy()
    out[y0 * 2 : y1 * 2, x0 * 2 : x1 * 2] = part
    return out
