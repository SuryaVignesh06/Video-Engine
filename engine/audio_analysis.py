"""Stage 1: Audio & Script Analysis (WhisperX / faster-whisper + FFmpeg).

Extracts word-level timestamps, silence gaps (>0.35s), filler words, and vocal
emphasis peaks (RMS envelope), then emits an Edit Decision List (EDL) and can
auto-cut dead air with subtle J/L-cut padding via FFmpeg.
"""

from __future__ import annotations

import json
import subprocess
import tempfile
from pathlib import Path
from typing import Any

import numpy as np
import soundfile as sf

from engine.config import (
    DEFAULT_CUT_PAD_SEC,
    DEFAULT_SAMPLE_RATE,
    DEFAULT_SILENCE_DB,
    DEFAULT_SILENCE_THRESHOLD_SEC,
    FILLER_WORDS,
)


def extract_wav(input_media: Path, output_wav: Path, sr: int = 16000) -> Path:
    """Extract mono PCM WAV for ASR analysis."""
    output_wav.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(input_media),
        "-vn",
        "-ac",
        "1",
        "-ar",
        str(sr),
        "-c:a",
        "pcm_s16le",
        str(output_wav),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    return output_wav


def probe_duration(input_media: Path) -> float:
    """Return media duration in seconds via ffprobe."""
    cmd = [
        "ffprobe",
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        str(input_media),
    ]
    res = subprocess.run(cmd, check=True, capture_output=True, text=True)
    return float(res.stdout.strip())


def detect_emphasis_peaks(wav_path: Path, window_ms: int = 50, top_percentile: float = 92.0) -> list[dict[str, float]]:
    """Find vocal emphasis peaks via smoothed short-term RMS energy."""
    audio, sr = sf.read(str(wav_path), dtype="float32")
    if audio.ndim > 1:
        audio = audio.mean(axis=1)
    hop = max(1, int(sr * (window_ms / 1000.0)))
    n_frames = len(audio) // hop
    if n_frames == 0:
        return []
    frames = audio[: n_frames * hop].reshape(n_frames, hop)
    rms = np.sqrt(np.mean(frames * frames, axis=1) + 1e-12)
    threshold = float(np.percentile(rms, top_percentile))
    peaks: list[dict[str, float]] = []
    min_gap_frames = max(1, int(0.8 / (window_ms / 1000.0)))
    last_idx = -min_gap_frames
    for i in range(1, n_frames - 1):
        if rms[i] >= threshold and rms[i] >= rms[i - 1] and rms[i] >= rms[i + 1]:
            if i - last_idx >= min_gap_frames:
                peaks.append(
                    {
                        "time_sec": round((i * hop) / sr, 3),
                        "rms": round(float(rms[i]), 5),
                        "db": round(float(20.0 * np.log10(max(rms[i], 1e-8))), 2),
                    }
                )
                last_idx = i
    return peaks


def detect_silences_ffmpeg(
    input_media: Path,
    silence_db: float = DEFAULT_SILENCE_DB,
    min_duration_sec: float = DEFAULT_SILENCE_THRESHOLD_SEC,
) -> list[dict[str, float]]:
    """Detect silence gaps using FFmpeg's silencedetect filter."""
    cmd = [
        "ffmpeg",
        "-i",
        str(input_media),
        "-af",
        f"silencedetect=noise={silence_db}dB:d={min_duration_sec}",
        "-f",
        "null",
        "-",
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    silences: list[dict[str, float]] = []
    start: float | None = None
    for line in proc.stderr.splitlines():
        if "silence_start:" in line:
            try:
                start = float(line.split("silence_start:")[1].strip().split()[0])
            except (IndexError, ValueError):
                start = None
        elif "silence_end:" in line and start is not None:
            try:
                part = line.split("silence_end:")[1].strip()
                end = float(part.split()[0])
                dur = round(end - start, 3)
                silences.append({"start": round(start, 3), "end": round(end, 3), "duration": dur})
            except (IndexError, ValueError):
                pass
            start = None
    return silences


def _transcribe_with_whisperx(wav_path: Path, model_size: str, language: str | None) -> tuple[list[dict[str, Any]], str]:
    import whisperx  # type: ignore[import-untyped]

    device = "cpu"
    compute_type = "int8"
    model = whisperx.load_model(model_size, device, compute_type=compute_type, language=language)
    audio = whisperx.load_audio(str(wav_path))
    result = model.transcribe(audio, batch_size=8, language=language)
    detected_lang = result.get("language", language or "en")

    # Forced wav2vec2 word-level alignment
    align_model, metadata = whisperx.load_align_model(language_code=detected_lang, device=device)
    aligned = whisperx.align(result["segments"], align_model, metadata, audio, device, return_char_alignments=False)
    words: list[dict[str, Any]] = []
    for seg in aligned.get("segments", []):
        for w in seg.get("words", []):
            if "start" in w and "end" in w:
                words.append(
                    {
                        "word": w["word"],
                        "start": round(float(w["start"]), 3),
                        "end": round(float(w["end"]), 3),
                        "score": round(float(w.get("score", 1.0)), 3),
                    }
                )
    return words, detected_lang


def _transcribe_with_faster_whisper(wav_path: Path, model_size: str, language: str | None) -> tuple[list[dict[str, Any]], str]:
    from faster_whisper import WhisperModel  # type: ignore[import-untyped]

    # Load PCM directly with soundfile as float32 ndarray to avoid PyAV v19 kwarg drift
    audio_np, _sr = sf.read(str(wav_path), dtype="float32")
    if audio_np.ndim > 1:
        audio_np = audio_np.mean(axis=1)

    model = WhisperModel(model_size, device="cpu", compute_type="int8")
    segments, info = model.transcribe(audio_np, language=language, word_timestamps=True, vad_filter=True)
    words: list[dict[str, Any]] = []
    for seg in segments:
        if not seg.words:
            continue
        for w in seg.words:
            words.append(
                {
                    "word": w.word.strip(),
                    "start": round(float(w.start), 3),
                    "end": round(float(w.end), 3),
                    "score": round(float(w.probability), 3),
                }
            )
    return words, info.language


def build_keep_edl(
    duration_sec: float,
    silences: list[dict[str, float]],
    words: list[dict[str, Any]],
    cut_fillers: bool = True,
    pad_sec: float = DEFAULT_CUT_PAD_SEC,
) -> list[dict[str, float]]:
    """Build non-overlapping [start, end] keep segments after removing dead air and fillers."""
    remove_ranges: list[tuple[float, float]] = []
    for s in silences:
        rs = s["start"] + pad_sec
        re_ = s["end"] - pad_sec
        if re_ > rs + 0.08:
            remove_ranges.append((max(0.0, rs), min(duration_sec, re_)))

    if cut_fillers:
        for w in words:
            cleaned = w["word"].strip(".,!?;:\"'").lower()
            if cleaned in FILLER_WORDS and (w["end"] - w["start"]) <= 0.85:
                remove_ranges.append((max(0.0, w["start"] - 0.015), min(duration_sec, w["end"] + 0.015)))

    # Merge overlapping removal intervals
    remove_ranges.sort(key=lambda r: r[0])
    merged: list[tuple[float, float]] = []
    for s, e in remove_ranges:
        if not merged or s > merged[-1][1]:
            merged.append((s, e))
        else:
            merged[-1] = (merged[-1][0], max(merged[-1][1], e))

    # Invert removal intervals into keep segments
    keeps: list[dict[str, float]] = []
    cursor = 0.0
    for s, e in merged:
        if s > cursor + 0.04:
            keeps.append({"start": round(cursor, 3), "end": round(s, 3)})
        cursor = max(cursor, e)
    if duration_sec > cursor + 0.04:
        keeps.append({"start": round(cursor, 3), "end": round(duration_sec, 3)})
    return keeps


def analyze_media(
    input_media: Path,
    output_json: Path,
    model_size: str = "base",
    language: str | None = None,
    backend: str = "auto",
    silence_db: float = DEFAULT_SILENCE_DB,
    silence_sec: float = DEFAULT_SILENCE_THRESHOLD_SEC,
    cut_fillers: bool = True,
) -> dict[str, Any]:
    """Run full audio analysis pipeline and write structured JSON report."""
    duration = probe_duration(input_media)
    silences = detect_silences_ffmpeg(input_media, silence_db=silence_db, min_duration_sec=silence_sec)

    with tempfile.TemporaryDirectory() as td:
        wav_path = extract_wav(input_media, Path(td) / "audio_16k.wav", sr=16000)
        peaks = detect_emphasis_peaks(wav_path)

        words: list[dict[str, Any]] = []
        detected_lang = language or "en"
        used_backend = "none"

        if backend in ("auto", "whisperx"):
            try:
                words, detected_lang = _transcribe_with_whisperx(wav_path, model_size=model_size, language=language)
                used_backend = "whisperx"
            except Exception as exc:
                if backend == "whisperx":
                    raise
                print(f"[analyze] WhisperX unavailable ({exc}); falling back to faster-whisper.")

        if used_backend == "none" and backend in ("auto", "faster-whisper"):
            words, detected_lang = _transcribe_with_faster_whisper(wav_path, model_size=model_size, language=language)
            used_backend = "faster-whisper"

    keep_edl = build_keep_edl(duration, silences, words, cut_fillers=cut_fillers)
    kept_total = sum(seg["end"] - seg["start"] for seg in keep_edl)

    payload: dict[str, Any] = {
        "source": str(input_media.resolve()),
        "backend": used_backend,
        "language": detected_lang,
        "duration_sec": round(duration, 3),
        "trimmed_duration_sec": round(kept_total, 3),
        "saved_sec": round(max(0.0, duration - kept_total), 3),
        "words": words,
        "silences": silences,
        "emphasis_peaks": peaks,
        "keep_edl": keep_edl,
    }
    output_json.parent.mkdir(parents=True, exist_ok=True)
    output_json.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return payload


def cut_media_with_edl(
    input_media: Path,
    edl_json: Path,
    output_media: Path,
    crossfade_ms: int = 20,
    fps: int = 60,
) -> Path:
    """Apply keep_edl segments with frame-accurate video cuts and micro audio fades."""
    data = json.loads(edl_json.read_text(encoding="utf-8"))
    keeps = data.get("keep_edl", [])
    if not keeps:
        raise ValueError("No keep_edl segments found in analysis JSON.")

    filter_parts: list[str] = []
    concat_inputs: list[str] = []
    fade_s = max(0.005, crossfade_ms / 1000.0)

    for idx, seg in enumerate(keeps):
        s = float(seg["start"])
        e = float(seg["end"])
        dur = max(0.04, e - s)
        f = min(fade_s, dur * 0.25)
        filter_parts.append(f"[0:v]trim=start={s}:end={e},setpts=PTS-STARTPTS,fps={fps}[v{idx}]")
        filter_parts.append(
            f"[0:a]atrim=start={s}:end={e},asetpts=PTS-STARTPTS,"
            f"afade=t=in:st=0:d={f:.4f},afade=t=out:st={max(0.0, dur - f):.4f}:d={f:.4f}[a{idx}]"
        )
        concat_inputs.append(f"[v{idx}][a{idx}]")

    n = len(keeps)
    filter_parts.append(f"{''.join(concat_inputs)}concat=n={n}:v=1:a=1[outv][outa]")
    filter_complex = ";".join(filter_parts)

    output_media.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(input_media),
        "-filter_complex",
        filter_complex,
        "-map",
        "[outv]",
        "-map",
        "[outa]",
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "17",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-ar",
        str(DEFAULT_SAMPLE_RATE),
        "-b:a",
        "192k",
        str(output_media),
    ]
    subprocess.run(cmd, check=True)
    return output_media
