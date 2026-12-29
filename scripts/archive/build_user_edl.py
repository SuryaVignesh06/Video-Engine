"""Director's Cut EDL builder for 20261105_113054.mp4.

Cuts dead air, breaths, sniffs, and retakes into a tight ~35s cinematic short
and remaps every spoken word timestamp to the new cut timeline + crisp cinema
Tenglish + English subtitle pairs.
"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path

# 14 crisp kept beats: (orig_start, orig_end, zoom_scale, caption_tenglish, caption_en, sfx_list)
BEATS = [
    (
        3.62, 4.78, 1.00,
        "Exams start ayyayi.",
        "Exams have started.",
        [("ground_crack", 0.08, -14.0)],
    ),
    (
        8.22, 11.95, 1.06,
        "Internals, Mids, Externals, Sem.",
        "Internals, Mids, Externals, Semesters.",
        [("ground_pulse", 0.08, -15.5), ("ground_pulse", 1.25, -16.5)],
    ),
    (
        22.10, 25.78, 1.00,
        "Internals vachesariki... tufaan vachindi.",
        "Right when internals arrived, a cyclone hit.",
        [("storm_wall", 2.85, -11.5)],
    ),
    (
        33.90, 37.68, 1.05,
        "Aa internals postpone chesi, externals roju pettaru.",
        "They postponed internals onto externals day.",
        [("sand_shift", 0.12, -13.5)],
    ),
    (
        38.88, 41.68, 1.10,
        "Morning externals, evening internals anta.",
        "Morning externals, evening internals — apparently.",
        [("shield_flicker", 0.10, -17.5)],
    ),
    (
        44.94, 47.22, 1.00,
        "Adi pakkana pedithe... Mid.",
        "Setting that aside... Mid-exams.",
        [("ground_pulse", 1.80, -14.0)],
    ),
    (
        48.02, 50.56, 1.09,
        "Okka exam ayyindi. Malli tufaan!",
        "One exam done. Another cyclone!",
        [("worm_rise", 1.92, -12.0)],
    ),
    (
        53.56, 56.78, 1.02,
        "Avi postpone chesi, Diwali mundu pettaru.",
        "Postponed right before Diwali.",
        [("sand_shift", 0.10, -14.0)],
    ),
    (
        67.08, 69.56, 1.07,
        "Intiki vellali... vellina ventane vacheyali.",
        "Go home, and come right back.",
        [],
    ),
    (
        73.40, 76.26, 1.00,
        "Adanta pakkana pedithe, Mids ki...",
        "Leaving all that aside, for Mids...",
        [("sand_shift", 0.05, -15.5)],
    ),
    (
        78.58, 82.68, 1.06,
        "Exam mundu roju night-out chesthe, next morning ki Holiday.",
        "Pull an all-nighter, wake up to a holiday.",
        [("shield_flicker", 3.32, -16.0)],
    ),
    (
        99.32, 104.80, 1.09,
        "Night antha prepare ayyi, next roju... 'Holiday' ani message.",
        "Study all night, next day: 'Holiday' text.",
        [("ground_crack", 4.34, -12.5)],
    ),
    (
        106.84, 110.45, 1.00,
        "Adedo mundu roje pedithe, aa roju chadavam kada.",
        "Text us a day early so we skip studying!",
        [],
    ),
    (
        115.92, 118.42, 1.08,
        "Last minute varaku message pettaru.",
        "They never text until the very last minute.",
        [("rotor_pulse", 0.0, -21.0), ("ground_pulse", 2.05, -13.0)],
    ),
]


def cut_with_edl(src: Path, dst: Path, is_matte: bool = False, fps: int = 30) -> float:
    parts: list[str] = []
    concat_in: list[str] = []
    for i, (s, e, _z, _te, _en, _sfx) in enumerate(BEATS):
        dur = max(0.08, e - s)
        f = min(0.025, dur * 0.15)
        parts.append(f"[0:v]trim=start={s:.3f}:end={e:.3f},setpts=PTS-STARTPTS,fps={fps}[v{i}]")
        if not is_matte:
            parts.append(
                f"[0:a]atrim=start={s:.3f}:end={e:.3f},asetpts=PTS-STARTPTS,"
                f"afade=t=in:st=0:d={f:.4f},afade=t=out:st={max(0.0, dur - f):.4f}:d={f:.4f}[a{i}]"
            )
            concat_in.append(f"[v{i}][a{i}]")
        else:
            concat_in.append(f"[v{i}]")

    n = len(BEATS)
    if not is_matte:
        parts.append(f"{''.join(concat_in)}concat=n={n}:v=1:a=1[outv][outa]")
        maps = ["-map", "[outv]", "-map", "[outa]", "-c:a", "pcm_s16le"]
    else:
        parts.append(f"{''.join(concat_in)}concat=n={n}:v=1:a=0[outv]")
        maps = ["-map", "[outv]"]

    cmd = [
        "ffmpeg", "-y", "-i", str(src),
        "-filter_complex", ";".join(parts),
        *maps,
        "-c:v", "libx264", "-preset", "fast", "-crf", "14", "-pix_fmt", "yuv420p",
        str(dst),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    return sum(e - s for s, e, *_ in BEATS)


def write_timeline_json(out_json: Path) -> None:
    cursor = 0.0
    beats_out = []
    sfx_cues = []
    for i, (s, e, zoom, te, en, sfx_list) in enumerate(BEATS):
        dur = round(e - s, 3)
        beats_out.append(
            {
                "id": f"beat_{i+1:02d}",
                "origStartSec": s,
                "origEndSec": e,
                "startSec": round(cursor, 3),
                "endSec": round(cursor + dur, 3),
                "durationSec": dur,
                "zoomScale": zoom,
                "captionTenglish": te,
                "captionEnglish": en,
            }
        )
        for name, rel_s, gain_db in sfx_list:
            sfx_cues.append({"name": name, "timeSec": round(cursor + rel_s, 3), "gainDb": gain_db})
        cursor += dur

    payload = {
        "projectTitle": "Exam Season — Cinematic Cut",
        "fps": 30,
        "width": 1920,
        "height": 1080,
        "totalDurationSec": round(cursor, 3),
        "beats": beats_out,
        "sfxCues": sfx_cues,
    }
    out_json.parent.mkdir(parents=True, exist_ok=True)
    out_json.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Wrote timeline ({cursor:.2f}s, {len(beats_out)} beats, {len(sfx_cues)} SFX cues) -> {out_json}")


if __name__ == "__main__":
    import sys

    mode = sys.argv[1] if len(sys.argv) > 1 else "video"
    if mode == "video":
        tot = cut_with_edl(Path("output/_user_edit/aroll_sdr_1080p30.mkv"), Path("output/_user_edit/cut_video.mkv"), is_matte=False)
        write_timeline_json(Path("projects/user_20261105/timeline.json"))
        print(f"Cut video done ({tot:.2f}s)")
    elif mode == "matte":
        tot = cut_with_edl(Path("output/_user_edit/aroll_matte.mp4"), Path("output/_user_edit/cut_matte.mp4"), is_matte=True)
        print(f"Cut matte done ({tot:.2f}s)")
