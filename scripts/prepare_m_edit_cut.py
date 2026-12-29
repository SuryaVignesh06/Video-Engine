"""Build tightened 1080p30 BT.709 lossless intermediate cut for Mahesh's Day 1 film.

Also writes `output/_m_edit/cut_meta.json` with exact cumulative offsets so every
word timestamp, behind-person graphic, SFX hit, and music swell locks to the frame.
"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "output" / "_m_edit"
SEGS_DIR = OUT_DIR / "segs"
OUT_DIR.mkdir(parents=True, exist_ok=True)
SEGS_DIR.mkdir(parents=True, exist_ok=True)

FPS = 30

# Exact best-take segments (all retakes, false starts, and director cues removed)
SEGMENTS = [
    {
        "id": "M1",
        "src": "M1.mp4",
        "start": 0.30,
        "end": 6.85,
        "vf": "scale=1920:1080:flags=lanczos",
        "fade_in": 0.04,
        "fade_out": 0.05,
    },
    {
        "id": "2",
        "src": "2.mp4",
        "start": 2.48,
        "end": 9.16,
        # Gently lift dark profile exposure so RVM matting + Rembrandt match stay crisp
        "vf": "eq=gamma=1.34:brightness=0.045:contrast=1.06,scale=1920:1080:flags=lanczos",
        "fade_in": 0.05,
        "fade_out": 0.05,
    },
    {
        "id": "M3",
        "src": "M3.mp4",
        "start": 0.28,
        "end": 3.92,
        "vf": "scale=1920:1080:flags=lanczos",
        "fade_in": 0.04,
        "fade_out": 0.05,
    },
    {
        "id": "M4",
        "src": "M4.mp4",
        "start": 0.24,
        "end": 6.38,
        # Crop out blown-out vertical white LED strip on left edge (exact 16:9 from 3840x2160)
        "vf": "crop=3456:1944:384:108,scale=1920:1080:flags=lanczos",
        "fade_in": 0.04,
        "fade_out": 0.09,
    },
    {
        "id": "M5",
        "src": "M5.mp4",
        "start": 0.00,
        "end": 6.85,
        "vf": "scale=1920:1080:flags=lanczos",
        "fade_in": 0.04,
        "fade_out": 0.06,
    },
    {
        "id": "M6",
        "src": "M6.mp4",
        "start": 0.94,
        "end": 8.20,
        "vf": "scale=1920:1080:flags=lanczos",
        "fade_in": 0.04,
        "fade_out": 0.06,
    },
    {
        "id": "Last",
        "src": "Last.mp4",
        "start": 5.84,
        "end": 8.35,
        # Crop out left LED strip & keep centered dead-eye framing
        "vf": "crop=3456:1944:384:108,scale=1920:1080:flags=lanczos",
        "fade_in": 0.04,
        "fade_out": 0.08,
    },
]


def run(cmd: list[str]) -> None:
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Command failed:\n{' '.join(cmd)}\n{res.stderr}")


def probe_duration(path: Path) -> float:
    res = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        check=True,
    )
    return float(res.stdout.strip())


def main() -> None:
    concat_lines = []
    meta_segments = []
    cursor = 0.0

    for idx, seg in enumerate(SEGMENTS):
        src = ROOT / seg["src"]
        raw_dur = seg["end"] - seg["start"]
        # Snap segment duration to exact whole 30fps frames for lip-sync perfection
        exact_frames = round(raw_dur * FPS)
        dur = exact_frames / FPS
        out_seg = SEGS_DIR / f"{idx:02d}_{seg['id']}.mkv"

        vf = f"{seg['vf']},fps={FPS},setpts=PTS-STARTPTS,format=yuv420p"
        af = (
            f"asetpts=PTS-STARTPTS,aresample=48000,"
            f"afade=t=in:st=0:d={seg['fade_in']:.3f},"
            f"afade=t=out:st={max(0.0, dur - seg['fade_out']):.3f}:d={seg['fade_out']:.3f}"
        )

        print(f"Cutting [{idx}] {seg['src']} {seg['start']:.2f}s..{seg['start'] + dur:.2f}s ({dur:.3f}s, {exact_frames}f)")
        run([
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
            "-ss", f"{seg['start']:.4f}",
            "-i", str(src),
            "-t", f"{dur:.4f}",
            "-map", "0:v:0", "-map", "0:a:0",
            "-vf", vf,
            "-af", af,
            "-c:v", "libx264", "-preset", "fast", "-crf", "12",
            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
            "-c:a", "pcm_s16le", "-ac", "2", "-ar", "48000",
            str(out_seg),
        ])

        actual_dur = probe_duration(out_seg)
        concat_lines.append(f"file '{out_seg.as_posix()}'")
        meta_segments.append({
            "id": seg["id"],
            "src": seg["src"],
            "srcStart": seg["start"],
            "srcEnd": round(seg["start"] + dur, 4),
            "timelineStart": round(cursor, 4),
            "timelineEnd": round(cursor + actual_dur, 4),
            "startFrame": round(cursor * FPS),
            "endFrame": round((cursor + actual_dur) * FPS),
            "duration": round(actual_dur, 4),
        })
        cursor += actual_dur

    concat_txt = OUT_DIR / "concat.txt"
    concat_txt.write_text("\n".join(concat_lines) + "\n", encoding="utf-8")

    cut_mkv = OUT_DIR / "cut_video.mkv"
    print(f"Concatenating {len(SEGMENTS)} segments -> {cut_mkv}")
    run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-f", "concat", "-safe", "0", "-i", str(concat_txt),
        "-c", "copy",
        str(cut_mkv),
    ])

    dialogue_wav = ROOT / "projects" / "m_edit" / "audio" / "cut_dialogue.wav"
    run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-i", str(cut_mkv),
        "-vn", "-c:a", "pcm_s16le", "-ac", "2", "-ar", "48000",
        str(dialogue_wav),
    ])

    total_dur = probe_duration(cut_mkv)
    meta = {
        "fps": FPS,
        "width": 1920,
        "height": 1080,
        "totalDuration": round(total_dur, 4),
        "totalFrames": round(total_dur * FPS),
        "segments": meta_segments,
    }
    meta_path = OUT_DIR / "cut_meta.json"
    meta_path.write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print(f"DONE: {total_dur:.3f}s ({meta['totalFrames']} frames) -> {cut_mkv}")
    print(f"Meta: {meta_path}")


if __name__ == "__main__":
    main()
