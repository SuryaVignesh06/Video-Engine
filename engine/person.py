"""Turn a raw talking clip into everything a person film needs.

    python -m engine.person prep "<clip>" <name> [--lang en] [--from 0 --to 60] [--tall] [--keep-pauses] [--fix-look] [--no-cutout] [--picture]
    python -m engine.person words "<audio>" <out.json> [--lang en]

prep writes public/<name>/speaker.mp4 (pauses trimmed, 30 fps), public/<name>/speaker_fg.webm (the person
with a transparent background) and projects/<name>/person.json (every spoken word with its time, and where the head is).
Everything runs on this computer: no upload, no key. The original clip is only read, never changed, and the person is
shown as filmed. --fix-look adds a gentle exposure and colour fix, only when the user asks for it.
--picture leaves the words alone and keeps the clip whole: for colour and background blur only (engine.look).
"""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import tempfile
import time
import urllib.request
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
MODEL = ROOT / "models" / "rvm_mobilenetv3_fp32.onnx"
MODEL_URL = "https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx"
FPS = 30


def ff(*args: str, data: bytes | None = None) -> bytes:
    r = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *args], input=data, capture_output=True)
    if r.returncode:
        raise RuntimeError(r.stderr.decode(errors="ignore")[-900:])
    return r.stdout


def probe(path: str) -> dict:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", path], capture_output=True, text=True, encoding="utf-8")
    if out.returncode:
        raise SystemExit(f"Cannot read {path}: {out.stderr[-300:]}")
    j = json.loads(out.stdout)
    v = next((s for s in j["streams"] if s["codec_type"] == "video"), None)
    a = any(s["codec_type"] == "audio" for s in j["streams"])
    w, h = (v["width"], v["height"]) if v else (0, 0)
    turn = next((abs(int(d.get("rotation", 0))) for d in (v or {}).get("side_data_list", []) if "rotation" in d), 0)
    if turn % 180 == 90:
        w, h = h, w
    return {"w": w, "h": h, "audio": a, "dur": float(j["format"]["duration"]), "transfer": (v or {}).get("color_transfer", "")}


# ------------------------------------------------------------------ speech
def pcm(path: str, start: float = 0, end: float | None = None) -> np.ndarray:
    span = ["-ss", str(start)] + (["-t", str(end - start)] if end else [])
    return np.frombuffer(ff(*span, "-i", path, "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"), np.float32)


def transcribe(audio: np.ndarray, lang: str | None, model: str | None = None) -> tuple[list[list], str]:
    """[[word, start, end], ...]. The audio is passed as samples, so the installed PyAV version does not matter."""
    from faster_whisper import WhisperModel

    m = WhisperModel(model or ("small.en" if lang == "en" else "small"), device="cpu", compute_type="int8", cpu_threads=max(4, (os.cpu_count() or 8) // 2))
    segs, info = m.transcribe(audio, language=lang, word_timestamps=True, vad_filter=True, condition_on_previous_text=False, beam_size=5)
    words = [[w.word.strip(), round(float(w.start), 2), round(float(w.end), 2)] for s in segs for w in (s.words or []) if w.word.strip()]
    return words, info.language


def keep_spans(audio: np.ndarray, words: list[list], max_gap: float = 0.5, pre: float = 0.12, post: float = 0.2) -> list[tuple[float, float]]:
    """Parts worth keeping: where words are, plus anything as loud as speech that the transcript missed."""
    hop = 320
    n = len(audio) // hop
    rms = 20 * np.log10(np.sqrt((audio[: n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-7)
    floor, top = np.percentile(rms, 10), np.percentile(rms, 95)
    loud = rms > max(floor + 9, top - 24)
    live = np.convolve(loud, np.ones(9), "same") >= 4
    for _, a, b in words:
        live[int(a * 50) : int(min(b, a + 0.7) * 50) + 1] = True  # long words are usually a pause in disguise
    spans: list[list[float]] = []
    i = 0
    while i < n:
        if live[i]:
            j = i
            while j < n and live[j]:
                j += 1
            if j - i >= 5:
                a, b = max(0.0, i / 50 - pre), min(len(audio) / 16000, j / 50 + post)
                if spans and a - spans[-1][1] < max_gap - pre - post:
                    spans[-1][1] = b
                else:
                    spans.append([a, b])
            i = j
        i += 1
    # whole frames, so sound and picture stay together through every cut
    return [(round(a * FPS) / FPS, round(b * FPS) / FPS) for a, b in spans if b - a > 0.25]


def remap(words: list[list], spans: list[tuple[float, float]]) -> list[list]:
    out = []
    at = 0.0
    for a, b in spans:
        out += [[w, round(at + max(s, a) - a, 2), round(at + min(e, b) - a, 2)] for w, s, e in words if a <= (s + e) / 2 < b]
        at += b - a
    return out


# ------------------------------------------------------------------ picture
def grade(path: str, start: float, dur: float, pre: str = "") -> str:
    """Gentle fix for flat, dark or washed-out footage. Good footage comes back untouched."""
    f = np.concatenate([np.frombuffer(ff("-ss", f"{start + dur * k:.2f}", "-i", path, "-frames:v", "1", "-vf", (pre + "," if pre else "") + "scale=320:180", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"), np.uint8).reshape(-1, 3) for k in (0.1, 0.3, 0.5, 0.7, 0.9)]).astype(np.float32) / 255
    y = f @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    lo, hi = np.percentile(y, 1), np.percentile(y, 99)
    sat = float((f.max(1) - f.min(1)).mean())
    parts = []
    if lo > 0.05 or hi < 0.9:
        a, b = max(0.0, float(lo) - 0.02) * 0.85, 1 - (1 - min(1.0, float(hi) + 0.05)) * 0.5
        parts.append(f"colorlevels=rimin={a:.3f}:gimin={a:.3f}:bimin={a:.3f}:rimax={b:.3f}:gimax={b:.3f}:bimax={b:.3f}")
        mid = (float(np.median(y)) - a) / max(0.05, b - a)
        if mid < 0.36:
            parts.append(f"eq=gamma={min(1.35, 1 + (0.42 - mid)):.2f}")
    if sat < 0.13:
        parts.append(f"eq=saturation={min(1.32, 0.16 / max(sat, 0.05)):.2f}")
    return ",".join(parts)


def _matte_part(job: tuple[str, str, int, int, int, int, int]) -> str:
    import onnxruntime as ort

    video, out, w, h, first, count, threads = job
    o = ort.SessionOptions()
    o.intra_op_num_threads = threads
    s = ort.InferenceSession(str(MODEL), o, providers=["CPUExecutionProvider"])
    lead = min(first, 12)  # the model needs a few frames to settle, so each part starts early and drops them
    rd = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-ss", f"{(first - lead) / FPS:.4f}", "-i", video, "-frames:v", str(count + lead), "-vf", f"scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    wr = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "gray", "-s", f"{w}x{h}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "8", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    rec = [np.zeros((1, 1, 1, 1), np.float32)] * 4
    ratio = np.array([min(1.0, 336 / min(w, h))], np.float32)
    last = None
    for k in range(count + lead):
        b = rd.stdout.read(w * h * 3)
        if len(b) == w * h * 3:
            x = np.frombuffer(b, np.uint8).reshape(h, w, 3).astype(np.float32).transpose(2, 0, 1)[None] / 255
            _, pha, *rec = s.run(None, {"src": x, "r1i": rec[0], "r2i": rec[1], "r3i": rec[2], "r4i": rec[3], "downsample_ratio": ratio})
            last = (np.clip((pha[0, 0] - 0.06) / 0.88, 0, 1) * 255).astype(np.uint8)
        if k >= lead and last is not None:
            wr.stdin.write(last.tobytes())
    rd.stdout.close(); rd.wait(); wr.stdin.close(); wr.wait()
    return out


def cutout(video: Path, out: Path, w: int, h: int, frames: int) -> None:
    if not MODEL.exists():
        MODEL.parent.mkdir(exist_ok=True)
        print("downloading the cut-out model (15 MB, once)", flush=True)
        urllib.request.urlretrieve(MODEL_URL, MODEL)
    k = 720 / min(w, h)
    mw, mh = (round(w * k / 2) * 2, round(h * k / 2) * 2) if k < 1 else (w, h)
    cores = os.cpu_count() or 8
    parts = max(1, min(4, cores // 4, frames // 60))
    with tempfile.TemporaryDirectory() as tmp:
        step = -(-frames // parts)
        jobs = [(str(video), str(Path(tmp) / f"a{i}.mp4"), mw, mh, i * step, min(step, frames - i * step), max(2, cores // parts - 1)) for i in range(parts) if frames - i * step > 0]
        if len(jobs) == 1:
            done = [_matte_part(jobs[0])]
        else:
            with ProcessPoolExecutor(len(jobs)) as pool:
                done = list(pool.map(_matte_part, jobs))
        # join picture and mask part by part, side by side, then glue the parts without re-encoding
        def join(k: int) -> str:
            o = str(Path(tmp) / f"j{k}.webm")
            ff("-ss", f"{jobs[k][4] / FPS:.4f}", "-i", str(video), "-i", done[k], "-frames:v", str(jobs[k][5]), "-filter_complex", f"[1:v]scale={w}:{h}:flags=bicubic,format=gray[a];[0:v]format=yuva420p[c];[c][a]alphamerge,format=yuva420p[v]", "-map", "[v]", "-an", "-c:v", "libvpx-vp9", "-crf", "30", "-b:v", "0", "-deadline", "realtime", "-cpu-used", "8", "-row-mt", "1", "-tile-columns", "2", "-threads", "6", "-auto-alt-ref", "0", "-g", "30", o)
            return o

        with ThreadPoolExecutor(len(jobs)) as pool:
            made = list(pool.map(join, range(len(jobs))))
        lst = Path(tmp) / "l.txt"
        lst.write_text("".join(f"file '{Path(d).as_posix()}'\n" for d in made))
        ff("-f", "concat", "-safe", "0", "-c:v", "libvpx-vp9", "-i", str(lst), "-c", "copy", "-bsf:v", "vp9_metadata=color_space=bt709", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", str(out))  # format=yuva420p before alphamerge above: a detour through RGB turns skin more orange than in the clip


def head(fg: Path, w: int, h: int, dur: float) -> dict:
    """Where the head is, from the cut-out: x centre, top, chin and width as 0..1 of the frame."""
    sw, sh = 160, round(160 * h / w)
    raw = ff("-c:v", "libvpx-vp9", "-i", str(fg), "-vf", f"fps={max(0.5, min(4, 40 / max(dur, 1))):.2f},alphaextract,scale={sw}:{sh}", "-f", "rawvideo", "-pix_fmt", "gray", "-")
    a = np.frombuffer(raw, np.uint8).reshape(-1, sh, sw) > 128
    rows = []
    for m in a:
        wide = m.sum(1)
        ys = np.flatnonzero(wide > sw * 0.03)
        if len(ys) < 5:
            continue
        top = ys[0]
        # the head is the first blob from the top; it ends where the shoulders widen it, or at the neck
        body = wide[top:].astype(float)
        hw = float(np.max(body[: max(4, int(sh * 0.16))]))
        deep = next((k for k in range(int(sh * 0.1), len(body)) if body[k] > hw * 1.35), int(sh * 0.4))
        xs = np.nonzero(m[top : top + max(4, int(deep * 0.7))])[1]
        rows.append((np.median(xs) / sw, top / sh, min(1.0, (top + deep) / sh), hw / sw))
    if not rows:
        return {}
    x, top, chin, hw = np.median(np.array(rows), 0)
    return {"x": round(float(x), 3), "top": round(float(top), 3), "chin": round(float(chin), 3), "w": round(float(hw), 3)}


# ------------------------------------------------------------------ commands
def prep(a: argparse.Namespace) -> None:
    t0 = time.time()
    say = lambda m: print(f"{time.time() - t0:5.0f}s  {m}", flush=True)  # noqa: E731
    info = probe(a.clip)
    if not info["w"]:
        raise SystemExit("That file has no picture. For a voice recording use: node scripts/film.mjs voice <name> --file <recording>")
    if not info["audio"] and not a.picture:
        raise SystemExit("That clip has no sound, so there is no speech to follow.")
    start, end = a.start, min(a.end or info["dur"], info["dur"])
    pub, prj = ROOT / "public" / a.name, ROOT / "projects" / a.name
    pub.mkdir(parents=True, exist_ok=True)
    prj.mkdir(parents=True, exist_ok=True)

    words, lang = [], ""
    if not a.picture:
        audio = pcm(a.clip, start, end)
        words, lang = transcribe(audio, a.lang, a.model)
        say(f"heard {len(words)} words ({lang})")
    spans = [(0.0, int((end - start) * FPS) / FPS)] if a.keep_pauses or a.picture else keep_spans(audio, words)
    if not spans:
        raise SystemExit("No speech found in that clip.")
    words = remap(words, spans)
    dur = sum(b - x for x, b in spans)
    say(f"kept {dur:.1f} s of {end - start:.1f} s, {len(spans)} parts")

    short = min(info["w"], info["h"], 1440 if a.tall and info["w"] > info["h"] else 1080)
    k = short / min(info["w"], info["h"])
    w, h = round(info["w"] * k / 2) * 2, round(info["h"] * k / 2) * 2
    # phone HDR has to become normal range or it plays back grey; nothing else touches the picture unless asked
    hdr = "zscale=t=linear:npl=100,tonemap=hable:desat=0,zscale=p=bt709:t=bt709:m=bt709:r=tv" if info["transfer"] in ("arib-std-b67", "smpte2084") else ""
    fix = grade(a.clip, start, end - start, hdr) if a.fix_look else ""
    look = ",".join(x for x in (hdr, fix) if x)
    vf = f"fps={FPS},scale={w}:{h}:flags=lanczos,format=yuv420p" + (f",{look}" if look else "") + ",format=yuv420p"
    pick = "+".join(f"between(t,{x:.4f},{b - 0.5 / FPS:.4f})" for x, b in spans)
    n = len(spans)
    snd = "".join(f"[s{i}]atrim={x:.4f}:{b:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={b - x - 0.012:.4f}:d=0.012[c{i}];" for i, (x, b) in enumerate(spans))
    graph = f"[0:v]{vf},select='{pick}',setpts=N/{FPS}/TB[v];[0:a]aresample=48000,highpass=f=75,asplit={n}" + "".join(f"[s{i}]" for i in range(n)) + ";" + snd + "".join(f"[c{i}]" for i in range(n)) + f"concat=n={n}:v=0:a=1[a]"
    if not info["audio"]:
        graph = graph.split(";")[0]
    vid = pub / "speaker.mp4"
    with tempfile.TemporaryDirectory() as tmp:
        g = Path(tmp) / "g.txt"
        g.write_text(graph)
        ff("-ss", str(start), "-t", str(end - start), "-i", a.clip, "-/filter_complex", str(g), "-map", "[v]", *(["-map", "[a]"] if info["audio"] else []), "-r", str(FPS), "-c:v", "libx264", "-preset", "veryfast", "-crf", "17" if a.picture else "21", "-pix_fmt", "yuv420p", "-g", "15", "-bf", "0", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", str(vid))
    say(f"clean clip {w}x{h}" + (", phone HDR converted" if hdr else "") + (f", look fixed ({fix})" if fix else ", look unchanged"))

    fg = pub / "speaker_fg.webm"
    where = {"x": 0.5, "top": 0.15, "chin": 0.6, "w": 0.22}
    if not a.no_cutout:
        cutout(vid, fg, w, h, round(dur * FPS))
        found = head(fg, w, h, dur)
        where = found or where
        say(f"person cut out, head at x {where['x']}, top {where['top']}, chin {where['chin']}" if found else "no person found in this clip")
        if not found:
            a.no_cutout = True
    out = {"source": Path(a.clip).name, "lang": lang, "dur": round(dur, 3), "size": [w, h], "sound": info["audio"], "speaker": {"video": f"{a.name}/speaker.mp4", "cutout": "" if a.no_cutout else f"{a.name}/speaker_fg.webm", "ratio": round(w / h, 4), **where}, "words": words}
    (prj / "person.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    say(f"wrote projects/{a.name}/person.json")


def main() -> None:
    p = argparse.ArgumentParser(prog="engine.person")
    s = p.add_subparsers(dest="cmd", required=True)
    q = s.add_parser("prep")
    q.add_argument("clip"); q.add_argument("name")
    q.add_argument("--from", dest="start", type=float, default=0.0); q.add_argument("--to", dest="end", type=float, default=0.0)
    for f in ("--tall", "--keep-pauses", "--fix-look", "--no-cutout", "--picture"):
        q.add_argument(f, action="store_true")
    r = s.add_parser("words")
    r.add_argument("clip"); r.add_argument("out")
    for x in (q, r):
        x.add_argument("--lang"); x.add_argument("--model")
    a = p.parse_args()
    if a.cmd == "prep":
        prep(a)
    else:
        w, lang = transcribe(pcm(a.clip), a.lang, a.model)
        Path(a.out).write_text(json.dumps({"lang": lang, "words": w}, ensure_ascii=False), encoding="utf-8")
        print(f"heard {len(w)} words ({lang})")


if __name__ == "__main__":
    main()
