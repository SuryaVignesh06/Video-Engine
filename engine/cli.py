"""Unified CLI for the Antigravity Studio-Grade Video & Motion Graphics Engine."""

from __future__ import annotations

import json
import shutil
import subprocess
from pathlib import Path
from typing import Optional

import typer
from rich.console import Console
from rich.table import Table

from engine.audio_analysis import analyze_media, cut_media_with_edl
from engine.cinematic_lighting import audit_cinematic_frame, relight_video_cinematic
from engine.compositor import composite_master
from engine.config import LUTS_DIR, RVM_MODEL_PATH, SFX_CATALOG_PATH, SFX_DIR, SFX_PACK_DIR, ArchetypeId, ensure_dirs
from engine.lut_generator import generate_all_luts
from engine.sfx_generator import generate_sfx_pack
from engine.sfx_library import SfxLibrary, refresh_pack_metrics
from engine.storyboard import (
    ARCHETYPE_PRESETS,
    generate_beat_sheet_from_transcript,
    save_json,
)
from engine.subject_matte import generate_alpha_matte

app = typer.Typer(
    name="ag-video",
    help="Antigravity Studio-Grade Video & Motion Graphics Engine CLI.",
    no_args_is_help=True,
)
console = Console()


@app.command("init-assets")
def cmd_init_assets() -> None:
    """Generate procedural studio SFX pack and 3D .cube LUTs for all 4 archetypes."""
    ensure_dirs()
    sfx = generate_sfx_pack(SFX_DIR)
    luts = generate_all_luts(LUTS_DIR)
    console.print(f"[green]Generated {len(sfx)} SFX WAV files[/green] -> {SFX_DIR}")
    console.print(f"[green]Generated {len(luts)} 3D LUT .cube files[/green] -> {LUTS_DIR}")


@app.command("analyze")
def cmd_analyze(
    input_media: Path = typer.Argument(..., exists=True, help="Input A-roll video or audio file."),
    output_json: Path = typer.Option(..., "-o", "--output", help="Path to write transcript + EDL JSON."),
    model: str = typer.Option("base", help="Whisper model size (tiny, base, small, medium)."),
    language: Optional[str] = typer.Option(None, help="ISO language code (auto-detect if omitted)."),
    backend: str = typer.Option("auto", help="auto | whisperx | faster-whisper"),
    silence_db: float = typer.Option(-36.0, help="Silence threshold in dB."),
    silence_sec: float = typer.Option(0.35, help="Minimum silence gap duration in seconds."),
    keep_fillers: bool = typer.Option(False, help="Keep filler words (um, uh, erm) instead of cutting."),
) -> None:
    """Analyze A-roll audio: word timestamps, silences (>0.35s), emphasis peaks, keep EDL."""
    console.print(f"[cyan]Analyzing[/cyan] {input_media} (backend={backend}, model={model})...")
    report = analyze_media(
        input_media=input_media,
        output_json=output_json,
        model_size=model,
        language=language,
        backend=backend,
        silence_db=silence_db,
        silence_sec=silence_sec,
        cut_fillers=not keep_fillers,
    )
    console.print(
        f"[green]Done![/green] backend={report['backend']} words={len(report['words'])} "
        f"silences={len(report['silences'])} saved={report['saved_sec']:.2f}s -> {output_json}"
    )


@app.command("cut")
def cmd_cut(
    input_media: Path = typer.Argument(..., exists=True, help="Source A-roll video."),
    edl_json: Path = typer.Argument(..., exists=True, help="Analysis JSON produced by `analyze`."),
    output_media: Path = typer.Option(..., "-o", "--output", help="Output tightened A-roll video."),
    fps: int = typer.Option(60, help="Target frame rate."),
) -> None:
    """Auto-cut dead air (>0.35s) and filler words using the analysis keep EDL."""
    out = cut_media_with_edl(input_media, edl_json, output_media, fps=fps)
    console.print(f"[green]Trimmed A-roll written[/green] -> {out}")


@app.command("storyboard")
def cmd_storyboard(
    analysis_json: Path = typer.Argument(..., exists=True, help="Analysis JSON from `analyze`."),
    output_dir: Path = typer.Option(..., "-o", "--output-dir", help="Project output folder."),
    title: str = typer.Option("Antigravity Edit", help="Project title."),
    archetype: str = typer.Option(
        "editorial_aura",
        help="clean_saas | editorial_aura | dark_3d_data | kinetic_agency",
    ),
    target_beat_sec: float = typer.Option(3.0, help="Target visual reset cadence (2.5–4.0s)."),
    vertical: bool = typer.Option(False, help="Use 9:16 (1080x1920) layout instead of 16:9."),
) -> None:
    """Generate Style Token JSON + Storyboard Beat Sheet JSON from transcript."""
    if archetype not in ARCHETYPE_PRESETS:
        raise typer.BadParameter(f"Unknown archetype: {archetype}. Choose from {list(ARCHETYPE_PRESETS)}")
    arch_id: ArchetypeId = archetype  # type: ignore[assignment]
    transcript = json.loads(analysis_json.read_text(encoding="utf-8"))
    width, height = (1080, 1920) if vertical else (1920, 1080)
    sheet = generate_beat_sheet_from_transcript(
        transcript_json=transcript,
        project_title=title,
        archetype=arch_id,
        target_beat_sec=target_beat_sec,
        width=width,
        height=height,
    )
    tokens_path = save_json(ARCHETYPE_PRESETS[arch_id], output_dir / "style_tokens.json")
    sheet_path = save_json(sheet, output_dir / "beat_sheet.json")
    console.print(f"[green]Style tokens[/green] -> {tokens_path}")
    console.print(f"[green]Beat sheet ({len(sheet.beats)} beats)[/green] -> {sheet_path}")


@app.command("matte")
def cmd_matte(
    input_video: Path = typer.Argument(..., exists=True, help="Source talking-head video."),
    output_matte: Path = typer.Option(..., "-o", "--output", help="Output grayscale alpha matte MP4."),
    output_rgba: Optional[Path] = typer.Option(None, "--rgba", help="Optional VP9 WebM RGBA cutout."),
    downsample: Optional[float] = typer.Option(None, help="Override RVM downsample ratio (0.125–1.0)."),
    feather: int = typer.Option(3, help="Edge feather kernel size (odd int)."),
    max_frames: Optional[int] = typer.Option(None, help="Limit frames (useful for preview tests)."),
) -> None:
    """Generate temporally smooth subject alpha matte via Robust Video Matting ONNX."""
    console.print(f"[cyan]Matting subject[/cyan] in {input_video}...")
    stats = generate_alpha_matte(
        input_video=input_video,
        output_matte=output_matte,
        output_rgba=output_rgba,
        downsample_ratio=downsample,
        edge_feather=feather,
        max_frames=max_frames,
    )
    console.print(
        f"[green]Matte complete[/green] ({stats['frames_processed']} frames @ "
        f"dsr={stats['downsample_ratio']}) -> {output_matte}"
    )


@app.command("composite")
def cmd_composite(
    input_video: Path = typer.Argument(..., exists=True, help="Rendered Remotion video."),
    output_video: Path = typer.Option(..., "-o", "--output", help="Final mastered output MP4."),
    archetype: str = typer.Option("editorial_aura", help="LUT archetype preset."),
    grain: int = typer.Option(5, help="35mm film grain strength (0 disables, 4–7 = ~2%–4%)."),
    vignette: float = typer.Option(0.38, help="Optical vignette angle (0 disables)."),
    rgb_shift: int = typer.Option(0, help="Subtle chromatic aberration in pixels."),
    cinematic: bool = typer.Option(False, "--cinematic", help="Enable cinema mode: halation bloom, 2.39:1 scope bars, room tone, deeper ducking."),
    letterbox: bool = typer.Option(False, "--letterbox", help="Apply 2.39:1 widescreen cinema matte bars."),
    halation: bool = typer.Option(False, "--halation", help="Apply warm 35mm highlight bloom / halation."),
    room_tone_db: Optional[float] = typer.Option(None, "--room-tone-db", help="Subtle pink room-tone bed level (e.g., -46.0)."),
    bgm: Optional[Path] = typer.Option(None, help="Optional background music track for auto-ducking."),
    beat_sheet: Optional[Path] = typer.Option(None, help="Optional beat_sheet.json for frame-locked SFX cues."),
    fps: int = typer.Option(60, help="Output framerate."),
    qsv: bool = typer.Option(False, help="Use Intel QuickSync h264_qsv hardware encoder."),
) -> None:
    """Run final FFmpeg master pass: LUT grade, film grain, halation, -14 LUFS norm, BGM ducking, SFX mix."""
    if archetype not in ARCHETYPE_PRESETS:
        raise typer.BadParameter(f"Unknown archetype: {archetype}")
    out = composite_master(
        base_video=input_video,
        output_video=output_video,
        archetype=archetype,  # type: ignore[arg-type]
        grain_strength=grain,
        vignette_angle=vignette,
        chromatic_aberration_px=rgb_shift,
        letterbox_239=letterbox or cinematic,
        halation_bloom=halation or cinematic,
        room_tone_db=-46.0 if (cinematic and room_tone_db is None) else room_tone_db,
        bgm_path=bgm,
        bgm_duck_ratio=8.0 if cinematic else 6.0,
        beat_sheet_json=beat_sheet,
        fps=fps,
        use_qsv=qsv,
    )
    console.print(f"[green]Mastered video written[/green] -> {out}")


@app.command("relight")
def cmd_relight(
    input_video: Path = typer.Argument(..., exists=True, help="Raw talking-head A-roll video."),
    output_video: Path = typer.Option(..., "-o", "--output", help="Digitally relit cinematic video."),
    matte: Optional[Path] = typer.Option(None, "--matte", help="Optional RVM grayscale alpha matte MP4 for subject/BG separation."),
    shadow_side: str = typer.Option("left", help="Short-side shadow sculpting side: left | right."),
    shadow_stops: float = typer.Option(0.5, help="Shadow-side Power Window darkening in stops (0.3–0.7)."),
    bg_drop_stops: float = typer.Option(1.2, help="Background darkening in stops relative to subject (1.0–1.5)."),
    gobo: str = typer.Option("blinds", help="Background gobo shadow texture: blinds | foliage | slash | none."),
    gobo_opacity: float = typer.Option(0.14, help="Gobo shadow opacity (0.08–0.18)."),
    bg_blur: int = typer.Option(0, help="Subtle background bokeh blur kernel size (e.g., 15 or 21 when matte is used)."),
    halation: float = typer.Option(0.04, help="Digital halation bloom strength (0.02–0.05)."),
    max_frames: Optional[int] = typer.Option(None, help="Limit frames for quick preview tests."),
) -> None:
    """Apply physical cinema relighting rules in post (short-side sculpt, BG drop, bokeh, gobo, negative fill, halation)."""
    stats = relight_video_cinematic(
        input_video=input_video,
        output_video=output_video,
        matte_video=matte,
        shadow_side="right" if shadow_side == "right" else "left",
        shadow_stops=shadow_stops,
        bg_drop_stops=bg_drop_stops,
        gobo_style=gobo if gobo in ("blinds", "foliage", "slash", "none") else "blinds",  # type: ignore[arg-type]
        gobo_opacity=gobo_opacity,
        bg_blur_px=bg_blur,
        halation_strength=halation,
        max_frames=max_frames,
    )
    console.print(
        f"[green]Relit {stats['frames']} frames[/green] "
        f"(matte={stats['matte_used']}, bg_drop=-{stats['bg_drop_stops']} EV, gobo={stats['gobo_style']}) -> {output_video}"
    )


@app.command("cinematic-audit")
def cmd_cinematic_audit(
    input_video: Path = typer.Argument(..., exists=True, help="Video to audit against cinematic lighting rules."),
    matte: Optional[Path] = typer.Option(None, "--matte", help="Optional alpha matte MP4 for exact subject/BG measurement."),
    at: float = typer.Option(0.5, "--at", help="Timestamp in seconds to sample."),
) -> None:
    """Audit exposure, black toe (0.02–0.05), skin IRE (55–70), Rembrandt ratio, and subject/BG separation."""
    res = audit_cinematic_frame(input_video, matte_video=matte, sample_sec=at)
    table = Table(title=f"Cinematic Lighting Audit — {res['video']} @ {at:.2f}s")
    table.add_column("Metric", style="cyan")
    table.add_column("Measured")
    table.add_column("Target")
    table.add_column("Status")
    table.add_row("Black Toe Floor", str(res["black_toe_floor"]), "0.02 – 0.05", "[green]OK[/green]" if res["black_toe_ok"] else "[yellow]CHECK[/yellow]")
    table.add_row("Subject IRE (est.)", f"{res['subject_ire_est']} IRE", "55 – 70 IRE", "[green]OK[/green]" if res["skin_ire_ok"] else "[yellow]CHECK[/yellow]")
    table.add_row("Key:Shadow Ratio", f"{res['key_to_shadow_ratio']}:1", "4:1 – 8:1", "[cyan]INFO[/cyan]")
    table.add_row("BG Separation", f"{res['bg_separation_stops']} EV", ">= 1.0 EV", "[green]OK[/green]" if res["bg_separation_ok"] else "[yellow]CHECK[/yellow]")
    table.add_row("Highlight Clip %", f"{res['clipped_pct']}%", "< 1.0%", "[green]OK[/green]" if res["clipped_pct"] < 1.0 else "[yellow]CHECK[/yellow]")
    console.print(table)


@app.command("sfx-list")
def cmd_sfx_list() -> None:
    """List every indexed SFX in the engine catalog with acoustic & sync metadata."""
    lib = SfxLibrary()
    table = Table(title=f"Engine SFX Catalog ({SFX_CATALOG_PATH.name})")
    table.add_column("ID", style="cyan")
    table.add_column("Category")
    table.add_column("Sync / Trim")
    table.add_column("Peak / Centroid")
    table.add_column("Gain / Filter")
    table.add_column("Best For", style="dim")

    for e in lib.entries:
        m = e.get("metrics", {})
        table.add_row(
            e["id"],
            f"{e['category']}\n[dim]{e['subcategory']}[/dim]",
            f"{e['sync_mode']} | trim {e['trim_start_sec']}s\n[dim]peak {m.get('peak_time_sec', 0)}s / eff {m.get('effective_duration_sec', 0)}s[/dim]",
            f"{m.get('peak_dbfs', 0)} dBFS\n[dim]{m.get('spectral_centroid_hz', 0)} Hz[/dim]",
            f"{e['default_gain_db']} dB\n[dim]{e.get('recommended_filter') or '-'}[/dim]",
            ", ".join(e.get("tags", [])[:5]),
        )
    console.print(table)


@app.command("sfx-match")
def cmd_sfx_match(
    query: str = typer.Argument(..., help="Semantic SFX cue (e.g., whoosh, impact, whip_pan, riser, glitch, ui_click)."),
    at: float = typer.Option(2.0, "--at", help="Target video edit timestamp in seconds."),
) -> None:
    """Show which catalog SFX resolves for a cue and its exact frame-locked FFmpeg offsets."""
    lib = SfxLibrary()
    resolved = lib.resolve(query, target_time_sec=at)
    if resolved is None:
        console.print(f"[red]No SFX matched[/red] '{query}'")
        raise typer.Exit(1)
    console.print(
        f"[green]Matched[/green] '{query}' -> [cyan]{resolved.id}[/cyan] ({resolved.pack})\n"
        f"  file:    {resolved.path}\n"
        f"  sync:    {resolved.sync_mode} @ {at:.3f}s  ->  trim={resolved.trim_start_sec:.3f}s, adelay={resolved.delay_ms}ms\n"
        f"  master:  gain={resolved.gain_db:.1f} dB, filter={resolved.recommended_filter or 'none'}\n"
        f"  detail:  {resolved.description}"
    )


@app.command("sfx-index")
def cmd_sfx_index(
    pack_dir: Path = typer.Option(SFX_PACK_DIR, "--pack-dir", help="SFX folder to re-analyze and update."),
) -> None:
    """Re-analyze all audio files in a pack folder and refresh catalog.json metrics."""
    count = refresh_pack_metrics(pack_dir=pack_dir, catalog_path=SFX_CATALOG_PATH)
    console.print(f"[green]Re-indexed {count} SFX files[/green] -> {SFX_CATALOG_PATH}")


@app.command("doctor")
def cmd_doctor() -> None:
    """Verify every dependency of the Antigravity video engine."""
    table = Table(title="Antigravity Video Engine Diagnostics")
    table.add_column("Component", style="cyan")
    table.add_column("Status")
    table.add_column("Detail", style="dim")

    for tool in ("ffmpeg", "ffprobe", "node", "npm"):
        p = shutil.which(tool)
        table.add_row(tool, "[green]OK[/green]" if p else "[red]MISSING[/red]", p or "-")

    for mod_name in ("onnxruntime", "cv2", "scipy", "soundfile", "faster_whisper", "whisperx", "torch", "torchaudio"):
        try:
            mod = __import__(mod_name)
            ver = getattr(mod, "__version__", "installed")
            table.add_row(f"py:{mod_name}", "[green]OK[/green]", str(ver))
        except Exception as exc:
            table.add_row(f"py:{mod_name}", "[yellow]MISSING[/yellow]", str(exc)[:60])

    rvm_ok = RVM_MODEL_PATH.exists() and RVM_MODEL_PATH.stat().st_size > 1_000_000
    table.add_row(
        "model:RVM_ONNX",
        "[green]OK[/green]" if rvm_ok else "[red]MISSING[/red]",
        f"{RVM_MODEL_PATH.stat().st_size / 1e6:.1f} MB" if RVM_MODEL_PATH.exists() else "Not found",
    )

    sfx_count = len(list(SFX_DIR.glob("*.wav"))) if SFX_DIR.exists() else 0
    lib = SfxLibrary()
    pack_count = len([e for e in lib.entries if (SFX_PACK_DIR / Path(e["path"]).name).exists()])
    lut_count = len(list(LUTS_DIR.glob("*.cube"))) if LUTS_DIR.exists() else 0
    table.add_row(
        "assets:SFX_Pack",
        "[green]OK[/green]" if pack_count >= 7 else "[yellow]PARTIAL[/yellow]",
        f"{pack_count} primary SFX indexed in catalog.json",
    )
    table.add_row("assets:SFX_Synth", "[green]OK[/green]" if sfx_count >= 9 else "[yellow]PARTIAL[/yellow]", f"{sfx_count} fallback WAVs")
    table.add_row("assets:LUTs", "[green]OK[/green]" if lut_count >= 4 else "[yellow]PARTIAL[/yellow]", f"{lut_count} .cube LUTs")

    # Verify FFmpeg filters quick probe
    try:
        out = subprocess.run(["ffmpeg", "-hide_banner", "-version"], capture_output=True, text=True, check=True)
        first = out.stdout.splitlines()[0]
        table.add_row("ffmpeg:version", "[green]OK[/green]", first[:64])
    except Exception as exc:
        table.add_row("ffmpeg:version", "[red]ERR[/red]", str(exc))

    console.print(table)


if __name__ == "__main__":
    app()
