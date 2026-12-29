"""Native 4K (3840x2160 @ 30fps) daylight-graded cut for Mahesh Day 1 v2 (Light Theme).

Uses the exact frame-accurate best-take timings from v1 (`output/_m_edit/cut_meta.json`),
pulls native 4K pixels straight from raw source clips, crops the blown-out left LED tube
on M4/Last (scaling back to crisp 3840x2160 Lanczos), and applies clean sunlit neutral
exposure & skin grading so Mahesh blends organically onto the bright alabaster studio wall.
"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORK = ROOT / "output" / "_m_edit_v2"
SEGS = WORK / "segs"
SEGS.mkdir(parents=True, exist_ok=True)

FPS = 30

# Exact same frame-accurate best takes (zero retakes, zero director cues)
# Note: neutral daylight grade removes bedroom magenta cast & lifts shadows softly for bright light theme!
BASE_GRADE = (
    "colorbalance=rs=0.02:gs=0.02:bs=-0.03:rm=0.03:gm=0.02:bm=-0.04:rh=0.03:gh=0.02:bh=-0.02,"
    "eq=contrast=1.06:brightness=0.025:saturation=1.03:gamma=1.06,"
    "unsharp=3:3:0.30:3:3:0.0"
)

SEGMENTS = [
    ("M1", "M1.mp4", 0.30, 196, f"scale=3840:2160:flags=lanczos,{BASE_GRADE}"),
    ("2", "2.mp4", 2.48, 200, f"eq=gamma=1.34:brightness=0.055:contrast=1.05,scale=3840:2160:flags=lanczos,{BASE_GRADE}"),
    ("M3", "M3.mp4", 0.28, 109, f"scale=3840:2160:flags=lanczos,{BASE_GRADE}"),
    ("M4", "M4.mp4", 0.24, 184, f"crop=3456:1944:384:108,scale=3840:2160:flags=lanczos,{BASE_GRADE}"),
    ("M5", "M5.mp4", 0.00, 206, f"scale=3840:2160:flags=lanczos,{BASE_GRADE}"),
    ("M6", "M6.mp4", 0.94, 218, f"scale=3840:2160:flags=lanczos,{BASE_GRADE}"),
    ("Last", "Last.mp4", 5.84, 75, f"crop=3456:1944:384:108,scale=3840:2160:flags=lanczos,{BASE_GRADE}"),
]


def run(cmd: list[str]) -> None:
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg failed:\n{res.stderr}")


def main() -> None:
    concat_lines = []
    for idx, (sid, fname, start_s, frames, vf_body) in enumerate(SEGMENTS):
        src = ROOT / fname
        dur = frames / FPS
        out_seg = SEGS / f"{idx:02d}_{sid}_4k.mp4"
        vf = f"{vf_body},fps={FPS},setpts=PTS-STARTPTS,format=yuv420p"
        print(f"Cutting 4K [{idx}] {fname} @ {start_s:.2f}s ({frames}f, {dur:.3f}s)...")
        run([
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
            "-ss", f"{start_s:.4f}",
            "-i", str(src),
            "-t", f"{dur:.4f}",
            "-an",
            "-vf", vf,
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "14",
            "-pix_fmt", "yuv420p", "-color_range", "tv",
            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
            str(out_seg),
        ])
        concat_lines.append(f"file '{out_seg.as_posix()}'")

    concat_txt = WORK / "concat_4k.txt"
    concat_txt.write_text("\n".join(concat_lines) + "\n", encoding="utf-8")

    out_4k = WORK / "subject_4k.mp4"
    print(f"Concatenating native 4K subject plate -> {out_4k}")
    run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-f", "concat", "-safe", "0", "-i", str(concat_txt),
        "-c", "copy",
        str(out_4k),
    ])

    # Extract 1 check frame
    chk = ROOT / "projects" / "m_edit_v2" / "check_subject_4k.jpg"
    chk.parent.mkdir(parents=True, exist_ok=True)
    run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-ss", "3.0", "-i", str(out_4k),
        "-frames:v", "1", "-vf", "scale=1280:-2", "-q:v", "2", str(chk),
    ])

    meta = {"width": 3840, "height": 2160, "fps": FPS, "totalFrames": sum(s[3] for s in SEGMENTS)}
    (WORK / "subject_4k_meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print(f"DONE: {out_4k} ({meta['totalFrames']} frames @ 3840x2160)")


if __name__ == "__main__":
    main()
