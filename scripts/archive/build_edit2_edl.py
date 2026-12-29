"""Build the tight After Effects Director's Cut EDL & SFX timeline for 20261108_150556.mp4.

Cuts ~75 seconds of dead air, pauses, fillers, and stumbled retakes from the 153.5s
HDR10-converted SDR source, reordering the comment CTA to the very end for a pro
3-act storytelling arc (~78s total, 16 crisp visual beats).
"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path

SRC_MKV = Path("output/_edit2/aroll_sdr_1080p30.mkv")
OUT_CUT = Path("output/_edit2/cut_video.mkv")
PROJECT_DIR = Path("projects/edit2_diwali_movie")
PROJECT_DIR.mkdir(parents=True, exist_ok=True)

# (id, src_start, src_end, zoom_scale, caption_tenglish, caption_english, mg_type, sfx_list)
BEATS = [
    (
        "beat_01", 1.66, 2.78, 1.00,
        "I am so happy today!",
        "I am so happy today!",
        "opening_hook",
        [("sub_impact", 0.0, -13.0), ("whoosh_soft", 0.15, -14.5)],
    ),
    (
        "beat_02", 3.62, 9.22, 1.03,
        "After 8 years, nenu malli Amma & Daddy tho movie ki vellanu.",
        "After 8 years, I went to a movie with Mom & Dad again.",
        "behind_8_years",
        [("riser", 0.0, -14.0), ("punch_in", 0.65, -12.5)],
    ),
    (
        "beat_03", 12.96, 16.46, 1.06,
        "After Baahubali 2, memu em movie ki vellaledu.",
        "After Baahubali 2, we didn't watch a single movie together.",
        "timeline_baahubali",
        [("whip_pan", 0.0, -13.0)],
    ),
    (
        "beat_04", 18.06, 22.62, 1.05,
        "Amma tho last movie Radhe Shyam — tarvata Amma ranandi.",
        "Last movie with Mom was Radhe Shyam — she stopped after.",
        "timeline_radheshyam",
        [("whoosh_soft", 0.0, -13.5), ("ui_click", 2.45, -16.5)],
    ),
    (
        "beat_05", 23.00, 27.08, 1.09,
        "Daddy ki theater ki velli movies chuse interest undadu.",
        "Dad never had interest in watching movies in theaters.",
        "hud_dad_zero",
        [("punch_in", 0.0, -14.0)],
    ),
    (
        "beat_06", 27.26, 32.68, 1.08,
        "Eppudu adigina 'ranu' — edoka reason cheptaru, eppudu raru.",
        "Always said no, always gave an excuse, never came.",
        "excuses_ticker",
        [("ui_click", 0.85, -17.0), ("tension_bed", 1.8, -20.5)],
    ),
    (
        "beat_07", 33.08, 35.64, 1.02,
        "But today... on Diwali!",
        "But today... on Diwali!",
        "behind_diwali",
        [("riser", 0.0, -12.5), ("sub_impact", 1.85, -12.5)],
    ),
    (
        "beat_08", 38.00, 43.08, 1.06,
        "Adaggane Mummy vaddu andi... tarvata okay andi.",
        "Mom said no at first... then she said okay.",
        "toggle_amma",
        [("whoosh_soft", 0.0, -14.0), ("ui_click", 2.6, -16.0), ("punch_in", 4.1, -13.5)],
    ),
    (
        "beat_09", 43.44, 49.94, 1.08,
        "Mummy ni pakkana pedithe, Daddy adaggane oppeskunnaru chala easy ga!",
        "Forget Mom — Dad agreed INSTANTLY when I asked!",
        "toggle_daddy",
        [("whoosh_soft", 0.0, -14.0), ("sub_impact", 4.7, -12.0)],
    ),
    (
        "beat_10", 50.06, 51.40, 1.13,
        "Nenu shock lo unna!",
        "I am literally in shock!",
        "selection_shock",
        [("ui_click", 0.0, -15.5), ("punch_in", 0.35, -12.5)],
    ),
    (
        "beat_11", 85.04, 92.18, 1.04,
        "Enduku iroju happiest day ante — Amma Daddy tho Ramayana ki vellam!",
        "Why is today the happiest? We watched Ramayana together!",
        "timeline_ramayana",
        [("whip_pan", 0.0, -13.0), ("sub_impact", 5.8, -12.5)],
    ),
    (
        "beat_12", 92.58, 98.58, 1.07,
        "They were too happy with the movie — nenu kuda chala happy feel ayya.",
        "They loved the movie — and going with them made me so happy.",
        "warm_halo",
        [("whoosh_soft", 0.0, -14.5)],
    ),
    (
        "beat_13", 128.20, 135.04, 1.03,
        "Ee 8 years lo oppukoni Daddy iroju oppeskunnaru — it was like magic!",
        "Saying no for 8 years, then yes today — pure magic!",
        "behind_magic",
        [("riser", 3.2, -13.5), ("whip_pan", 5.6, -12.5)],
    ),
    (
        "beat_14", 136.58, 141.55, 1.09,
        "Friends tho entha vellina, family tho movie ki velle feel — hits different!",
        "Friends are fun, but movies with family hit different!",
        "hits_different",
        [("punch_in", 3.7, -12.5)],
    ),
    (
        "beat_15", 142.30, 151.40, 1.04,
        "Ma akka okkathe missing — work undi ralekapoindi. Daddy kuda 'akka vaste bagundu' annaru.",
        "Only my sister missed it for work — even Dad wished she came.",
        "cinema_seats_family",
        [("whoosh_soft", 0.0, -14.0), ("ui_click", 0.9, -17.0)],
    ),
    (
        "beat_16", 115.48, 120.78, 1.06,
        "Meeku kuda mee parents tho ila memorable day undante — comment cheyandi!",
        "Have a memorable day like this with your parents? Comment below!",
        "cta_comment",
        [("whip_pan", 0.0, -13.5), ("punch_in", 4.1, -12.5)],
    ),
]


def main() -> None:
    if not SRC_MKV.exists():
        raise FileNotFoundError(f"Missing tone-mapped source: {SRC_MKV}")

    filter_lines: list[str] = []
    concat_inputs: list[str] = []
    timeline_beats: list[dict[str, object]] = []
    sfx_cues: list[dict[str, object]] = []

    cursor = 0.0
    for idx, (bid, s0, s1, zoom, teng, eng, mg_type, cues) in enumerate(BEATS):
        dur = round(s1 - s0, 4)
        # Tiny 15ms micro-fade at splice edges inside pcm stream avoids clicks
        filter_lines.append(
            f"[0:v]trim=start={s0:.3f}:end={s1:.3f},setpts=PTS-STARTPTS[v{idx}]"
        )
        filter_lines.append(
            f"[0:a]atrim=start={s0:.3f}:end={s1:.3f},asetpts=PTS-STARTPTS,"
            f"afade=t=in:st=0:d=0.025,afade=t=out:st={max(0.0, dur - 0.03):.3f}:d=0.03[a{idx}]"
        )
        concat_inputs.append(f"[v{idx}][a{idx}]")

        timeline_beats.append({
            "id": bid,
            "srcStart": s0,
            "srcEnd": s1,
            "startSec": round(cursor, 3),
            "endSec": round(cursor + dur, 3),
            "durationSec": round(dur, 3),
            "zoomScale": zoom,
            "captionTenglish": teng,
            "captionEnglish": eng,
            "mgType": mg_type,
        })
        for sfx_name, offset_s, gain_db in cues:
            sfx_cues.append({
                "name": sfx_name,
                "timeSec": round(cursor + offset_s, 3),
                "gainDb": gain_db,
            })
        cursor += dur

    total_dur = round(cursor, 3)
    filter_lines.append(
        f"{''.join(concat_inputs)}concat=n={len(BEATS)}:v=1:a=1[vout][aout]"
    )
    fg = ";".join(filter_lines)

    # Save timeline + Remotion render props right away
    timeline = {
        "projectTitle": "8 Years Later — Diwali Movie Night",
        "fps": 30,
        "width": 1920,
        "height": 1080,
        "totalDurationSec": total_dur,
        "beats": timeline_beats,
        "sfxCues": sfx_cues,
    }
    (PROJECT_DIR / "timeline.json").write_text(json.dumps(timeline, indent=2), encoding="utf-8")

    render_props = {
        "bgVideoFile": "edit2_diwali/aroll_bg_bokeh.mp4",
        "fgVideoFile": "edit2_diwali/aroll_fg.webm",
        "totalDurationSec": total_dur,
        "beats": [
            {
                "id": b["id"],
                "startSec": b["startSec"],
                "endSec": b["endSec"],
                "durationSec": b["durationSec"],
                "zoomScale": b["zoomScale"],
                "captionTenglish": b["captionTenglish"],
                "captionEnglish": b["captionEnglish"],
                "mgType": b["mgType"],
            }
            for b in timeline_beats
        ],
    }
    (PROJECT_DIR / "render_props.json").write_text(json.dumps(render_props, indent=2), encoding="utf-8")

    print(f"Cutting {len(BEATS)} beats -> {total_dur:.2f}s ({int(round(total_dur * 30))} frames @ 30fps)...")
    cmd = [
        "ffmpeg", "-y", "-i", str(SRC_MKV),
        "-filter_complex", fg,
        "-map", "[vout]", "-map", "[aout]",
        "-c:v", "libx264", "-preset", "fast", "-crf", "12", "-pix_fmt", "yuv420p",
        "-r", "30",
        "-c:a", "pcm_s16le",
        str(OUT_CUT),
    ]
    subprocess.run(cmd, check=True)
    print(f"Cut complete -> {OUT_CUT} ({OUT_CUT.stat().st_size / 1e6:.1f} MB)")


if __name__ == "__main__":
    main()
