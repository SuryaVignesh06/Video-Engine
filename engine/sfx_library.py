"""Smart SFX Library Resolver & Acoustic Analyzer for the Antigravity Video Engine.

Prioritizes the curated project SFX catalog (`assets/sfx/catalog.json`, default pack
`pack_ayen_media`) for every semantic cue (impacts, whooshes, whip-pans, risers,
glitches, UI snaps, beds), computing exact frame-accurate FFmpeg offsets (`trim_start_sec`
and `adelay_ms`) so sound peaks land on the exact visual edit frame.
"""

from __future__ import annotations

import json
import re
import subprocess
import tempfile
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np
import soundfile as sf

from engine.config import ROOT_DIR, SFX_CATALOG_PATH, SFX_DIR, SFX_PACK_DIR


@dataclass(frozen=True)
class ResolvedSfxCue:
    id: str
    path: Path
    pack: str
    category: str
    sync_mode: str
    trim_start_sec: float
    delay_ms: int
    gain_db: float
    recommended_filter: str
    description: str
    matched_from: str


class SfxLibrary:
    """Loads `assets/sfx/catalog.json` and resolves semantic or exact SFX cues."""

    def __init__(self, catalog_path: Path = SFX_CATALOG_PATH, root_dir: Path = ROOT_DIR) -> None:
        self.catalog_path = catalog_path
        self.root_dir = root_dir
        self._data: dict[str, Any] = {}
        self._by_id: dict[str, dict[str, Any]] = {}
        self._aliases: dict[str, str] = {}
        self._entries: list[dict[str, Any]] = []
        self.reload()

    def reload(self) -> None:
        if not self.catalog_path.exists():
            self._data = {"entries": [], "alias_map": {}}
            self._entries = []
            self._by_id = {}
            self._aliases = {}
            return
        self._data = json.loads(self.catalog_path.read_text(encoding="utf-8"))
        self._entries = sorted(
            self._data.get("entries", []),
            key=lambda e: (-int(e.get("priority", 0)), str(e.get("id", ""))),
        )
        self._by_id = {e["id"]: e for e in self._entries}
        self._aliases = {k.lower(): v for k, v in self._data.get("alias_map", {}).items()}

    @property
    def entries(self) -> list[dict[str, Any]]:
        return list(self._entries)

    def _tokenize(self, text: str) -> set[str]:
        return {t for t in re.split(r"[^a-z0-9]+", text.lower()) if t}

    def find_entry(self, query: str) -> dict[str, Any] | None:
        """Find the best catalog entry for an exact ID, alias, category, or descriptive query."""
        q = query.strip().lower()
        q_slug = re.sub(r"[^a-z0-9]+", "_", q).strip("_")

        # 1. Exact ID match
        if q_slug in self._by_id:
            return self._by_id[q_slug]

        # 2. Exact alias map match (maps all engine semantic cues -> primary pack)
        if q_slug in self._aliases and self._aliases[q_slug] in self._by_id:
            return self._by_id[self._aliases[q_slug]]

        # 3. Token / tag / category scoring weighted by pack priority
        q_tokens = self._tokenize(q)
        best_entry: dict[str, Any] | None = None
        best_score = 0.0
        for entry in self._entries:
            score = 0.0
            tags = {t.lower() for t in entry.get("tags", [])}
            cat = str(entry.get("category", "")).lower()
            subcat = str(entry.get("subcategory", "")).lower()
            desc_tokens = self._tokenize(entry.get("description", ""))
            id_tokens = self._tokenize(entry["id"])

            if q_slug in tags:
                score += 10.0
            if q_slug == cat or q_slug == subcat:
                score += 8.0
            for tok in q_tokens:
                if tok in id_tokens:
                    score += 5.0
                if tok in tags:
                    score += 4.0
                if tok in self._tokenize(cat) or tok in self._tokenize(subcat):
                    score += 3.0
                if tok in desc_tokens:
                    score += 1.0

            if score > 0.0:
                score += int(entry.get("priority", 0)) * 0.02
                if score > best_score:
                    best_score = score
                    best_entry = entry

        return best_entry

    def resolve(
        self,
        cue_name: str,
        target_time_sec: float,
        gain_db: float | None = None,
        allow_fallback_wav: bool = True,
    ) -> ResolvedSfxCue | None:
        """Resolve an SFX cue name to a frame-aligned file path, trim, delay, gain, and filter."""
        entry = self.find_entry(cue_name)
        if entry is not None:
            file_path = self.root_dir / entry["path"]
            if file_path.exists():
                metrics = entry.get("metrics", {})
                sync_mode = str(entry.get("sync_mode", "peak"))
                trim_s = float(entry.get("trim_start_sec", 0.0))
                peak_s = float(metrics.get("peak_time_sec", trim_s))

                # Compute exact pre-offset so the acoustic peak/onset lands right on target_time_sec
                if sync_mode == "peak":
                    offset_after_trim = max(0.0, peak_s - trim_s)
                    start_at_s = target_time_sec - offset_after_trim
                    if start_at_s < 0.0:
                        # Clip slightly deeper into the attack if target_time_sec is near 0.0s
                        trim_s = min(peak_s, trim_s + abs(start_at_s))
                        start_at_s = 0.0
                else:
                    start_at_s = max(0.0, target_time_sec)

                resolved_gain = float(entry.get("default_gain_db", -12.0)) if gain_db is None else float(gain_db)
                return ResolvedSfxCue(
                    id=entry["id"],
                    path=file_path,
                    pack=str(entry.get("pack", "pack_ayen_media")),
                    category=str(entry.get("category", "fx")),
                    sync_mode=sync_mode,
                    trim_start_sec=round(trim_s, 4),
                    delay_ms=max(0, int(round(start_at_s * 1000.0))),
                    gain_db=resolved_gain,
                    recommended_filter=str(entry.get("recommended_filter", "")),
                    description=str(entry.get("description", "")),
                    matched_from=cue_name,
                )

        # Fallback to direct procedural WAV inside `assets/sfx/` only if requested and not in catalog
        if allow_fallback_wav:
            wav = SFX_DIR / f"{cue_name}.wav"
            if wav.exists():
                return ResolvedSfxCue(
                    id=cue_name,
                    path=wav,
                    pack="procedural_fallback",
                    category="synth",
                    sync_mode="start",
                    trim_start_sec=0.0,
                    delay_ms=max(0, int(round(max(0.0, target_time_sec) * 1000.0))),
                    gain_db=-14.0 if gain_db is None else float(gain_db),
                    recommended_filter="",
                    description="Procedural fallback SFX",
                    matched_from=cue_name,
                )
        return None


def analyze_audio_file(audio_path: Path) -> dict[str, Any]:
    """Compute acoustic fingerprint metrics (envelope, peak offset, bands, stereo width)."""
    probe_raw = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration,bit_rate:stream=codec_name,sample_rate,channels",
            "-of",
            "json",
            str(audio_path),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    info = json.loads(probe_raw.stdout)
    stream = info["streams"][0]
    fmt = info["format"]

    with tempfile.TemporaryDirectory() as td:
        wav = Path(td) / "tmp.wav"
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(audio_path), "-ar", "48000", "-ac", "2", str(wav)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        x, sr = sf.read(str(wav), dtype="float32")

    if x.ndim == 1:
        x = np.stack([x, x], axis=-1)
    mono = x.mean(axis=1)
    dur = len(mono) / sr
    peak = float(np.max(np.abs(mono)))
    rms = float(np.sqrt(np.mean(mono**2) + 1e-12))
    peak_db = 20.0 * np.log10(max(peak, 1e-9))
    rms_db = 20.0 * np.log10(max(rms, 1e-9))

    win = max(1, int(sr * 0.01))
    n_w = len(mono) // win
    env = np.sqrt(np.mean(mono[: n_w * win].reshape(n_w, win) ** 2, axis=1) + 1e-12)
    peak_t = float(int(np.argmax(env)) * 0.01)
    active = np.where(env >= float(np.max(env)) * 0.08)[0]
    lead_sil = float(active[0] * 0.01) if len(active) else 0.0
    trail_end = float((active[-1] + 1) * 0.01) if len(active) else dur
    eff_dur = max(0.01, trail_end - lead_sil)
    attack_s = max(0.0, peak_t - lead_sil)

    q_edges = np.linspace(active[0], active[-1] + 1, 5).astype(int) if len(active) else np.linspace(0, n_w, 5).astype(int)
    tot_e = float(np.sum(env[q_edges[0] : q_edges[-1]] ** 2) + 1e-12)
    quarters = [round(float(np.sum(env[q_edges[q] : max(q_edges[q] + 1, q_edges[q + 1])] ** 2) / tot_e), 2) for q in range(4)]

    spec = np.abs(np.fft.rfft(mono * np.hanning(len(mono)))) ** 2
    freqs = np.fft.rfftfreq(len(mono), 1.0 / sr)
    spec_sum = float(np.sum(spec) + 1e-12)
    centroid = float(np.sum(freqs * spec) / spec_sum)
    cdf = np.cumsum(spec) / spec_sum
    rolloff_85 = float(freqs[np.searchsorted(cdf, 0.85)])

    def band(lo: float, hi: float) -> float:
        m = (freqs >= lo) & (freqs < hi)
        return round(float(np.sum(spec[m]) / spec_sum), 3)

    corr = float(np.corrcoef(x[:, 0], x[:, 1])[0, 1]) if np.std(x[:, 0]) > 1e-6 and np.std(x[:, 1]) > 1e-6 else 1.0
    return {
        "codec": stream.get("codec_name", ""),
        "sample_rate": int(stream.get("sample_rate", sr)),
        "channels": int(stream.get("channels", 2)),
        "bitrate_kbps": int(round(float(fmt.get("bit_rate", 0)) / 1000.0)),
        "duration_sec": round(dur, 3),
        "lead_silence_sec": round(lead_sil, 3),
        "trail_end_sec": round(trail_end, 3),
        "effective_duration_sec": round(eff_dur, 3),
        "peak_time_sec": round(peak_t, 3),
        "attack_sec": round(attack_s, 3),
        "attack_ratio": round(attack_s / eff_dur, 2),
        "peak_dbfs": round(peak_db, 2),
        "rms_dbfs": round(rms_db, 2),
        "crest_db": round(peak_db - rms_db, 2),
        "spectral_centroid_hz": round(centroid, 1),
        "rolloff_85_hz": round(rolloff_85, 1),
        "stereo_correlation": round(corr, 3),
        "bands": {
            "sub_20_80": band(20, 80),
            "bass_80_250": band(80, 250),
            "mid_250_2k": band(250, 2000),
            "pres_2k_6k": band(2000, 6000),
            "air_6k_20k": band(6000, 20000),
        },
        "energy_quarters": quarters,
    }


def refresh_pack_metrics(pack_dir: Path = SFX_PACK_DIR, catalog_path: Path = SFX_CATALOG_PATH) -> int:
    """Re-analyze every audio file in `pack_dir` and update metrics inside `catalog.json`."""
    data = json.loads(catalog_path.read_text(encoding="utf-8"))
    by_id = {e["id"]: e for e in data.get("entries", [])}
    updated = 0
    for ext in ("*.mp3", "*.wav", "*.flac", "*.ogg"):
        for f in sorted(pack_dir.glob(ext)):
            metrics = analyze_audio_file(f)
            rel = f.resolve().relative_to(ROOT_DIR.resolve()).as_posix()
            if f.stem in by_id:
                by_id[f.stem]["path"] = rel
                by_id[f.stem]["metrics"] = metrics
            else:
                # Auto-classify brand-new dropped SFX files
                is_bright = metrics["spectral_centroid_hz"] > 1800
                is_rise = metrics["attack_ratio"] > 0.38
                cat = "ui_glitch" if is_bright else ("riser" if is_rise else "impact")
                by_id[f.stem] = {
                    "id": f.stem,
                    "pack": pack_dir.name,
                    "priority": 100,
                    "original_name": f.name,
                    "path": rel,
                    "category": cat,
                    "subcategory": cat,
                    "description": f"Auto-indexed SFX ({metrics['effective_duration_sec']}s, centroid {metrics['spectral_centroid_hz']} Hz).",
                    "tags": [cat, f.stem],
                    "sync_mode": "start" if is_bright else "peak",
                    "trim_start_sec": round(max(0.0, metrics["lead_silence_sec"] - 0.03), 3),
                    "default_gain_db": -16.0 if metrics["rms_dbfs"] > -10.0 else -12.0,
                    "recommended_filter": "highpass=f=32" if metrics["spectral_centroid_hz"] < 60 else "highpass=f=28",
                    "metrics": metrics,
                }
            updated += 1
    data["entries"] = sorted(by_id.values(), key=lambda e: (-int(e.get("priority", 0)), e["id"]))
    catalog_path.write_text(json.dumps(data, indent=2), encoding="utf-8")
    return updated
