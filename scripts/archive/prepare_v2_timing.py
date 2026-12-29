"""Tighten Sarah's ElevenLabs VO cleanly to ~58.5s (for an exact 60.0s 9:16 reel) and align sentences."""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from engine.audio_analysis import analyze_media, probe_duration

RAW_VO = Path("public/beyond-one/audio-v2/voiceover_sarah.mp3")
OUT_VO = Path("public/beyond-one/audio-v2/voiceover_sarah_60s.wav")
OUT_JSON = Path("projects/beyond_one_v2/vo_60s_analysis.json")


def main() -> None:
    raw_dur = probe_duration(RAW_VO)
    print(f"Raw VO duration: {raw_dur:.2f}s")

    # Gentle silence tightening + pitch-preserving tempo lift toward ~58.2s
    temp_tight = Path("public/beyond-one/audio-v2/_tmp_tight.wav")
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(RAW_VO),
            "-af",
            "silenceremove=stop_periods=-1:stop_duration=0.28:stop_threshold=-38dB:stop_silence=0.16",
            "-ar",
            "48000",
            "-ac",
            "2",
            str(temp_tight),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.PIPE,
    )
    tight_dur = probe_duration(temp_tight)
    print(f"After gentle silence tightening: {tight_dur:.2f}s")

    target_vo_sec = 57.6
    tempo = max(1.0, min(1.38, tight_dur / target_vo_sec))
    print(f"Applying pitch-preserving atempo={tempo:.3f} -> target {target_vo_sec:.1f}s")

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(temp_tight),
            "-af",
            f"atempo={tempo:.4f}",
            "-ar",
            "48000",
            "-ac",
            "2",
            "-c:a",
            "pcm_s24le",
            str(OUT_VO),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.PIPE,
    )
    temp_tight.unlink(missing_ok=True)

    final_dur = probe_duration(OUT_VO)
    print(f"Final 60s VO duration: {final_dur:.2f}s -> {OUT_VO}")

    report = analyze_media(OUT_VO, OUT_JSON, model_size="base", backend="faster-whisper", cut_fillers=False)
    words = report["words"]
    print(f"Aligned {len(words)} words:")
    bucket: list[str] = []
    start = words[0]["start"]
    for i, w in enumerate(words):
        bucket.append(w["word"])
        if w["word"].rstrip().endswith((".", "?", "!")) or i == len(words) - 1:
            print(f"  {start:6.2f} -> {w['end']:6.2f}  |  {' '.join(bucket)}")
            bucket = []
            if i + 1 < len(words):
                start = words[i + 1]["start"]


if __name__ == "__main__":
    main()
