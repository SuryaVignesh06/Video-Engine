"""Background blur and picture measuring for a clip that engine.person has prepared.

    python -m engine.look <name> [--blur soft|strong] [--light split|split-half|split-soft|rembrandt|rim] [--side left|right] [--lut <name or .cube>]

It writes what is missing next to the clip in public/<name>/ and notes the files in projects/<name>/person.json.
Simple looks (cinematic, warm ...) need no files: the film draws them itself, see src/motion-kit/look.tsx.

The blur is made like a lens makes it: in linear light, with a round aperture, and WITHOUT the person in it. Blurring
the whole frame smears skin and hair into the room, which shows as a glow around the head. Here the person is taken out
first and the room closes the hole. The clip and the person are not changed.
"""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import tempfile
import time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import cv2
import numpy as np

from engine import face_light, film_luts
from engine.person import FPS, ROOT, ff

SHORT = {"soft": 432, "strong": 360}  # a blurred picture carries no fine detail, so a small one is enough
APERTURE = {"soft": 0.013, "strong": 0.027}  # radius of the lens circle, as a part of the short side


def disc(r: int) -> np.ndarray:
    y, x = np.mgrid[-r : r + 1, -r : r + 1].astype(np.float32)
    k = np.clip(r + 0.5 - np.hypot(x, y), 0, 1)
    return k / k.sum()


def lens(img: np.ndarray, alpha: np.ndarray, r: int, grow: np.ndarray) -> np.ndarray:
    """img uint8 RGB, alpha uint8. Bright spots weigh more, so lamps and windows open into circles."""
    c = (img.astype(np.float32) / 255) ** 2.2
    y = c @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    keep = 1 - cv2.dilate(alpha, grow).astype(np.float32) / 255
    w = keep * (1 + 3 * np.clip((y - 0.55) / 0.35, 0, 1) ** 2)
    k = disc(r)
    num, den = cv2.filter2D(c * w[..., None], -1, k, borderType=cv2.BORDER_REFLECT), cv2.filter2D(w, -1, k, borderType=cv2.BORDER_REFLECT)
    # behind the person there is nothing to average: fill from further and further away
    have = np.clip(den / 0.25, 0, 1)
    out = num / np.maximum(den, 1e-4)[..., None]
    small = cv2.resize(np.dstack([c * w[..., None], w]), None, fx=0.125, fy=0.125, interpolation=cv2.INTER_AREA)
    far = None
    for size in (9, 25, 61):
        q = cv2.GaussianBlur(small, (size, size), 0, borderType=cv2.BORDER_REFLECT)
        col, a = q[..., :3] / np.maximum(q[..., 3:], 1e-5), np.clip(q[..., 3:] / 0.12, 0, 1)
        far = col if far is None else far
        if size == 9:
            fill, seen = col * a, a
        else:
            fill, seen = fill + col * a * (1 - seen), seen + a * (1 - seen)
    fill = cv2.resize(fill / np.maximum(seen, 1e-4), (img.shape[1], img.shape[0]), interpolation=cv2.INTER_CUBIC)
    out = out * have[..., None] + np.maximum(fill, 0) * (1 - have[..., None])
    return (np.clip(out, 0, 1) ** (1 / 2.2) * 255 + 0.5).astype(np.uint8)


def _part(job: tuple) -> str:
    vid, fg, out, w, h, r, first, count = job
    cv2.setNumThreads(3)
    grow = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11))
    pipe = lambda *a: subprocess.Popen(["ffmpeg", "-loglevel", "error", *a, "-"], stdout=subprocess.PIPE)  # noqa: E731
    at = ["-ss", f"{first / FPS:.4f}"]
    a = pipe(*at, "-i", vid, "-frames:v", str(count), "-vf", f"scale={w}:{h}:flags=area", "-an", "-f", "rawvideo", "-pix_fmt", "rgb24")
    b = pipe("-c:v", "libvpx-vp9", *at, "-i", fg, "-frames:v", str(count), "-vf", f"alphaextract,scale={w}:{h}:flags=area", "-an", "-f", "rawvideo", "-pix_fmt", "gray")
    o = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", str(FPS), "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "13", "-g", "15", "-bf", "0", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", out], stdin=subprocess.PIPE)
    alpha, last = np.zeros((h, w), np.uint8), None
    for _ in range(count):
        p, m = a.stdout.read(w * h * 3), b.stdout.read(w * h)
        alpha = np.frombuffer(m, np.uint8).reshape(h, w) if len(m) == w * h else alpha
        if len(p) == w * h * 3:
            last = lens(np.frombuffer(p, np.uint8).reshape(h, w, 3), alpha, r, grow).tobytes()
        if last:
            o.stdin.write(last)
    for x in (a, b):
        x.stdout.close(); x.wait()
    o.stdin.close()
    if o.wait() or last is None:
        raise RuntimeError("the background blur could not be written")
    return out


def blur(name: str, strength: str, who: dict) -> str:
    sp = who["speaker"]
    if not sp.get("cutout"):
        raise SystemExit("No cut-out for this clip, so the room cannot be told from the person.")
    vid, fg = str(ROOT / "public" / sp["video"]), str(ROOT / "public" / sp["cutout"])
    ratio, short = sp["ratio"], SHORT[strength]
    w, h = (round(short * ratio / 2) * 2, short) if ratio >= 1 else (short, round(short / ratio / 2) * 2)
    rel = f"{name}/speaker_blur_{strength}.mp4"
    frames = round(who["dur"] * FPS)
    parts = max(1, min(6, (os.cpu_count() or 8) // 3, frames // 60))
    step = -(-frames // parts)
    with tempfile.TemporaryDirectory() as tmp:
        jobs = [(vid, fg, str(Path(tmp) / f"b{i}.mp4"), w, h, max(3, round(APERTURE[strength] * short)), i * step, min(step, frames - i * step)) for i in range(parts) if frames - i * step > 0]
        if len(jobs) == 1:
            done = [_part(jobs[0])]
        else:
            with ProcessPoolExecutor(len(jobs)) as pool:
                done = list(pool.map(_part, jobs))
        lst = Path(tmp) / "l.txt"
        lst.write_text("".join(f"file '{Path(d).as_posix()}'\n" for d in done))
        ff("-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", "-movflags", "+faststart", str(ROOT / "public" / rel))
    return rel


def tone(who: dict) -> list[float]:
    """[black, white, middle, red, green, blue]: where this clip sits, so one look fits a dark and a bright clip."""
    dur = who["dur"]
    f = np.concatenate([np.frombuffer(ff("-ss", f"{dur * k:.2f}", "-i", str(ROOT / "public" / who["speaker"]["video"]), "-frames:v", "1", "-vf", "scale=240:240", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"), np.uint8).reshape(-1, 3) for k in (0.08, 0.25, 0.42, 0.6, 0.78, 0.94)]).astype(np.float32) / 255
    y = f @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    grey = f[(f.max(1) - f.min(1) < 0.14) & (y > 0.25) & (y < 0.92)]
    cast = [1.0, 1.0, 1.0]
    if len(grey) > len(f) * 0.03:  # walls and cloth that should be grey show the cast of the lamp; correct half of it, gently
        g = grey.mean(0)
        cast = [float(np.clip(1 + (g.mean() / v - 1) * 0.5, 0.94, 1.06)) for v in g]
    return [round(float(x), 3) for x in (np.percentile(y, 0.6), np.percentile(y, 99.4), np.median(y), *cast)]


# ------------------------------------------------------------------ light and LUT
def free_gb() -> float:
    """Memory that is free now, so a big clip on a busy computer uses fewer workers and does not stop halfway."""
    try:
        if os.name == "nt":
            import ctypes

            class Mem(ctypes.Structure):
                _fields_ = [("n", ctypes.c_ulong), ("load", ctypes.c_ulong)] + [(f"v{i}", ctypes.c_ulonglong) for i in range(7)]

            m = Mem()
            m.n = ctypes.sizeof(m)
            ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m))
            return min(m.v1, m.v3) / 1e9  # real memory and what Windows will still promise
        return os.sysconf("SC_AVPHYS_PAGES") * os.sysconf("SC_PAGE_SIZE") / 1e9
    except (AttributeError, OSError, ValueError):
        return 4.0


# the room steps back when the face gets its own light: how bright it stays (behind the lit side, behind the dark side).
# A little more behind the dark side, so the head stands out from it: dark against light, light against dark
ROOM = {"split": (0.035, 0.125), "split-half": (0.34, 0.46), "split-soft": (0.58, 0.66), "rembrandt": (0.44, 0.54), "rim": (0.26, 0.32)}


def room_light(kind: str, side: str, w: int, h: int, x: float) -> np.ndarray:
    """How bright the room stays at every point, for footage values (not linear), RGB."""
    lit, dark = ROOM[kind]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    s = 1 if side == "right" else -1
    pool = np.exp(-0.5 * (((xx / w - (x - s * 0.26)) / 0.24) ** 2 + ((yy / h - 0.36) / 0.36) ** 2))
    g = lit + (dark - lit) * pool
    return np.clip(g[..., None] * np.array([0.9, 1.0, 1.12], np.float32), 0, 1) ** (1 / 2.2)


def cube(lut: str) -> Path:
    for f in (Path(lut), ROOT / lut, ROOT / "assets" / "luts" / f"{lut}.cube", ROOT / "assets" / "luts" / f"{lut.replace('-', '_')}.cube"):
        if f.suffix == ".cube" and f.exists():
            return f
    raise SystemExit(f"No LUT called {lut}. In assets/luts: {', '.join(sorted(f.stem for f in (ROOT / 'assets' / 'luts').glob('*.cube')))}, or give a .cube file.")


def ease_cube(src: Path, out: Path, k: float) -> None:
    """The same LUT at part strength, for the person: skin should lean with the film, not turn into it."""
    table, size = film_luts.read(src)
    v = np.linspace(0, 1, size)
    b, g, r = np.meshgrid(v, v, v, indexing="ij")
    table = np.stack([r, g, b], -1).reshape(-1, 3) * (1 - k) + table * k
    out.write_text(f"LUT_3D_SIZE {size}\n" + "\n".join("%.6f %.6f %.6f" % tuple(x) for x in np.clip(table, 0, 1)) + "\n", encoding="ascii")


def _person_part(job: tuple) -> str:
    vid, fg, tmp, i, w, h, first, count, faces, kind, side, lut = job
    cv2.setNumThreads(3)
    out = f"p{i}.webm"
    grade = "lut3d=person.cube:interp=tetrahedral," if lut else ""
    enc = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", str(FPS), "-i", "-", "-c:v", "libvpx-vp9", "-ss", f"{first / FPS:.4f}", "-i", fg, "-frames:v", str(count), "-filter_complex", f"[0:v]{grade}scale=out_color_matrix=bt709:out_range=tv,format=yuva420p[c];[1:v]alphaextract,format=gray[a];[c][a]alphamerge,format=yuva420p[v]", "-map", "[v]", "-an", "-c:v", "libvpx-vp9", "-crf", "26", "-b:v", "0", "-deadline", "realtime", "-cpu-used", "8", "-row-mt", "1", "-tile-columns", "2", "-threads", "4", "-auto-alt-ref", "0", "-g", "15", out], stdin=subprocess.PIPE, cwd=tmp)
    pics = face_light.read(vid, w, h, "rgb24", first=first, count=count)
    masks = face_light.read(fg, w // 2, h // 2, "gray", True, first=first, count=count)
    last = None
    for n in range(count):
        p = next(pics, None)
        if p is not None:
            m = next(masks, None)
            mask = m if m is not None else mask  # noqa: F821
            p = face_light.light(p, mask, faces[n] if kind else None, kind, side)
            last = p.tobytes()
        if last:
            enc.stdin.write(last)
    enc.stdin.close()
    if enc.wait() or last is None:
        raise RuntimeError("the lit person could not be written")
    return out


def person(name: str, who: dict, kind: str, side: str, lut: str) -> tuple[str, str]:
    sp = who["speaker"]
    vid, fg = ROOT / "public" / sp["video"], ROOT / "public" / sp["cutout"]
    frames = round(who["dur"] * FPS)
    faces = None
    if kind:
        faces = face_light.track(str(vid), str(fg), sp["ratio"], sp, frames)
        # light from the side that is a little brighter already: then no shadow in the clip speaks against it
        # when the head is turned, films put the lamp on the far side, where the face is narrower: the camera is on the dark side
        turn = float(np.median((faces[:, 2] - faces[:, 0]) / np.maximum(faces[:, 0] - faces[:, 1], 1)))
        side = side or (("left" if turn > 1 else "right") if kind == "split" and abs(np.log(turn)) > 0.12 else "left" if faces[:, 6].mean() >= 0 else "right")
    tag = "_".join(x for x in (kind, side if kind else "", Path(lut).stem if lut else "") if x)
    rel = f"{name}/speaker_fg_{tag}.webm"
    if (ROOT / "public" / rel).exists():
        return rel, side
    if not who.get("size"):
        who["size"] = [int(x) for x in subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(vid)], text=True).strip().strip(",").split(",")[:2]]
    w, h = who["size"]
    parts = max(1, min(6, (os.cpu_count() or 8) // 3, frames // 60, int(max(0.0, free_gb() - 1) / (0.35 + 0.35 * w * h / 2.07e6))))
    step = -(-frames // parts)
    with tempfile.TemporaryDirectory() as tmp:
        if lut:
            ease_cube(cube(lut), Path(tmp) / "person.cube", 0.75)
        jobs = [(str(vid), str(fg), tmp, i, w, h, i * step, min(step, frames - i * step), faces[i * step : (i + 1) * step] if kind else None, kind, -1 if side == "left" else 1, lut) for i in range(parts) if frames - i * step > 0]
        if len(jobs) == 1:
            done = [_person_part(jobs[0])]
        else:
            with ProcessPoolExecutor(len(jobs)) as pool:
                done = list(pool.map(_person_part, jobs))
        lst = Path(tmp) / "l.txt"
        lst.write_text("".join(f"file '{d}'\n" for d in done))
        ff("-f", "concat", "-safe", "0", "-c:v", "libvpx-vp9", "-i", str(lst), "-c", "copy", "-bsf:v", "vp9_metadata=color_space=bt709", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", str(ROOT / "public" / rel))
    return rel, side


def room(name: str, base: str, kind: str, side: str, lut: str, x: float = 0.5) -> str:
    """The room behind the person: dimmed when the face has its own light, a little less so on the side away from the lamp."""
    tag = "_".join(x for x in (Path(base).stem.replace("speaker_", "").replace("speaker", "sharp"), kind, side if kind else "", Path(lut).stem if lut else "") if x)
    rel = f"{name}/speaker_room_{tag}.mp4"
    if (ROOT / "public" / rel).exists():
        return rel
    vf = ["scale=in_color_matrix=bt709:in_range=tv,format=gbrp"]
    with tempfile.TemporaryDirectory() as tmp:
        if kind:
            w, h = [int(v) for v in subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(ROOT / "public" / base)], text=True).strip().strip(",").split(",")[:2]]
            dither = np.random.default_rng(2).random((h, w, 1), np.float32) - 0.5
            cv2.imwrite(str(Path(tmp) / "g.png"), np.clip(room_light(kind, side, w, h, x) * 255 + dither, 0, 255).round().astype(np.uint8)[..., ::-1])
            vf[0] += "[v];movie=g.png:loop=0,setpts=N/30/TB,format=gbrp[g];[v][g]blend=all_mode=multiply:shortest=1"
        if lut:
            ease_cube(cube(lut), Path(tmp) / "room.cube", 1)
            vf.append("lut3d=room.cube:interp=tetrahedral")
        vf.append("scale=out_color_matrix=bt709:out_range=tv,format=yuv420p")
        r = subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(ROOT / "public" / base), "-an", "-vf", ",".join(vf), "-c:v", "libx264", "-preset", "veryfast", "-crf", "15", "-g", "15", "-bf", "0", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", str(ROOT / "public" / rel)], cwd=tmp, capture_output=True, text=True)
        if r.returncode:
            raise SystemExit(r.stderr[-600:])
    return rel


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("name")
    p.add_argument("--blur", default="", choices=["", "soft", "strong"])
    p.add_argument("--light", default="", choices=["", *face_light.LIGHTS])
    p.add_argument("--side", default="", choices=["", "left", "right"])
    p.add_argument("--lut", default="")
    a = p.parse_args()
    t0 = time.time()
    say = lambda m: print(f"{time.time() - t0:5.0f}s  {m}", flush=True)  # noqa: E731
    file = ROOT / "projects" / a.name / "person.json"
    if not file.exists():
        raise SystemExit(f"No {file}. Prepare the clip first: node scripts/film.mjs person {a.name} \"<clip>\"")
    who = json.loads(file.read_text(encoding="utf-8"))
    sp = who["speaker"]
    if a.lut:
        cube(a.lut)
    if not sp.get("tone"):
        sp["tone"] = tone(who)
    if (a.light or a.blur) and not sp.get("cutout"):
        raise SystemExit("No person was cut out of this clip, so it can take a look or a LUT, but no blur and no face light.")
    out = {"backdrop": "", "room": "", "person": "", "side": ""}
    if a.blur:
        out["backdrop"] = f"{a.name}/speaker_blur_{a.blur}.mp4"
        if not (ROOT / "public" / out["backdrop"]).exists():
            blur(a.name, a.blur, who)
            say(f"background blurred ({a.blur}), the person left out of it")
    if (a.light or a.lut) and sp.get("cutout"):
        out["person"], out["side"] = person(a.name, who, a.light, a.side, a.lut)
        say(f"person: {a.light + ' light from the ' + out['side'] if a.light else ''}{' and ' if a.light and a.lut else ''}{'LUT ' + Path(a.lut).stem if a.lut else ''}")
    if a.light or a.lut:
        out["room"] = room(a.name, out["backdrop"] or sp["video"], a.light, out["side"], a.lut, sp["x"])
    who["dress"] = out
    file.write_text(json.dumps(who, ensure_ascii=False, indent=1), encoding="utf-8")
    say("ready")


if __name__ == "__main__":
    main()
