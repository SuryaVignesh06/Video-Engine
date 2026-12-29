# SFX Catalog, ElevenLabs Workflows, HDR10 & Windows Gotchas

## 1. Primary SFX Library — `pack_ayen_media` (`assets/sfx/catalog.json`)

Every semantic cue in `engine/compositor.py`, `engine/storyboard.py`, and
custom mastering scripts resolves through `engine/sfx_library.py` (`SfxLibrary`)
with **automatic leading-silence trimming, peak-aligned `adelay`, calibrated
gain, and per-asset HPF safety filters**. Re-index with:
```powershell
.venv\Scripts\python.exe -m engine.cli sfx-index
```

| ID | Category | Trim Lead (s) | Sync / Peak (s) | Default Gain | Safety Filter | Centroid / Key Note | Mapped Semantic Aliases |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `ground_crack` | `impact` | `0.36` | `peak` (`0.47`) | `-12.0 dB` | `highpass=f=24` | `83.5 Hz`, 77.8% sub, tight 80ms crack | `sub_impact`, `impact`, `boom`, `drop`, `beat_drop`, `chapter_title`, `logo_hit`, `heavy_hit`, `reveal_heavy` |
| `ground_pulse` | `impact` | `0.30` | `peak` (`0.56`) | `-11.0 dB` | `highpass=f=28` | `227.9 Hz`, tight low-mid thump | `punch_in`, `beat_thump`, `pulse`, `card_land`, `emphasis`, `stat_pop`, `ui_pop`, `cut_accent`, `pop` |
| `rotor_pulse` | `texture` | `0.32` | `start` (`0.47`) | `-18.5 dB` | `highpass=f=32` | **Hot RMS `-5.9 dBFS`, `16.3 Hz` infra-sub!** Always keep HPF + low gain | `tension_bed`, `drone`, `rumble`, `pulse_bed`, `suspense`, `kinetic_build`, `atmosphere` |
| `sand_shift` | `whoosh` | `0.31` | `peak` (`0.47`) | `-11.5 dB` | `highpass=f=35` | `176.9 Hz`, warm organic granular sweep | `whoosh_soft`, `whoosh`, `slide`, `wipe`, `card_shift`, `text_reveal`, `broll_sweep`, `transition_soft` |
| `shield_flicker` | `ui_glitch` | `0.72` | `start` (`0.75`) | `-14.5 dB` | `highpass=f=120` | **`0.0 dBFS` peak, `4.56 kHz` centroid**, 10ms transient | `glitch`, `flicker`, `electric`, `ui_flicker`, `shutter_snap`, `strobe_hit`, `highlight_snap`, `ui_click`, `toggle_flip`, `data_tick`, `click` |
| `storm_wall` | `whoosh` | `0.28` | `peak` (`1.25`) | `-11.0 dB` | `highpass=f=30` | Widest stereo (`corr 0.779`), 0.93s build | `whip_pan`, `whoosh_heavy`, `transition`, `transition_wall`, `scene_swap`, `cinematic_sweep`, `swell`, `end_shimmer` |
| `worm_rise` | `riser` | `0.78` | `peak` (`1.16`) | `-12.5 dB` | `highpass=f=24` | `117.1 Hz`, 71.1% sub, `-0.31 dBFS` crest | `riser`, `riser_sub`, `swell_impact`, `reveal_rise`, `anticipation`, `title_drop`, `hook_build`, `build_up` |

Fallback WAVs in `assets/sfx/*.wav` (9 files) are only used if a catalog entry
is missing.

## 2. HDR10 PQ (`bt2020nc / smpte2084`) → SDR BT.709 Tone-Mapping

Phone 4K HDR10 footage looks flat/milky gray unless tone-mapped before grading
or Remotion rendering:
```powershell
ffmpeg -y -i input_hdr.mp4 `
  -vf "scale=1920:1080:flags=lanczos,fps=30,zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p" `
  -c:v libx264 -preset fast -crf 12 -c:a pcm_s16le output\_edit\aroll_sdr_1080p30.mkv
```
Always use lossless `pcm_s16le` audio in intermediate `.mkv` cuts so audio is
never double-lossy-encoded before final `-14 LUFS` mastering.

## 3. ElevenLabs Integration (`@elevenlabs/elevenlabs-js`)

- Key lives in `.env` — **never read, print, or cat `.env`**. Load via
  `import "dotenv/config";`.
- **Speech-to-Text (`scribe_v3`):** Best for mixed languages (e.g., Telugu +
  English) or fast accurate word timestamps (`scripts/transcribe_user_video.mjs`):
  - `modelId: "scribe_v3"`, `timestampsGranularity: "word"`, `languageCode: "tel"`,
    `requestOptions: { additionalBodyParameters: { secondary_language_codes: ["eng"] } }`.
  - Always spot-check proper nouns by listening to extracted MP3 audio with
    `read_file` (e.g., slang/English loanwords sometimes transliterate weirdly).
- **Text-to-Speech (`eleven_v4`):** Premade voices confirmed working:
  `EXAVITQu4vr4xnSDxMaL` (Sarah, female), `JBFqnCBsd6RMkjVDRZzb` (George, male).
- **Music API caveat:** `music.compose` returns HTTP `402 paid_plan_required` on
  free tier — generate procedural beds via `engine/score_generator.py`,
  `engine/beat_score_v2.py`, or the ambient Fm9 pad in
  `scripts/master_user_cinema.py`.

## 4. Machine Profile & Production Gotchas (Windows / Intel Arc)

- **Hardware:** Intel Arc Graphics (no CUDA), 22 CPU threads, 15.4 GB RAM.
  `faster-whisper` runs CPU `int8`. RVM ONNX runs CPU (`dsr=0.25` for 1080p cuts;
  matting a 44s clip takes ~7m — **always cut before matting**).
- **PowerShell 5.1:** Never use `&&` or `||`; separate commands with `;` and
  check `$LASTEXITCODE`. Avoid complex inline `python -c` quotes with `@{}` —
  write `.py` helper scripts under `scripts/`.
- **FFmpeg 8.1 specifics:**
  - `silenceremove` uses `stop_silence=0.16` (not legacy `leave_silence`).
  - Default Windows `drawtext` lacks fontconfig — omit `drawtext` on contact
    sheets.
  - Never pass `stderr=subprocess.PIPE` to long-running FFmpeg `Popen` on
    Windows (deadlocks when buffer fills) — redirect to a temp `.ffmpeg.log`
    file (already fixed in `engine/subject_matte.py` and
    `engine/cinematic_lighting.py`).
- **PyAV v19 + `faster-whisper 1.2.1`:** Pass `soundfile.read(..., dtype="float32")`
  `np.ndarray` directly to `model.transcribe()` (fixed in `engine/audio_analysis.py`).
- **Remotion speed:** Avoid heavy full-frame SVG `<feTurbulence>` grain inside
  React DOM — add unified temporal 35mm grain in FFmpeg (`noise=alls=4:allf=t+u`)
  during the master pass instead.
- **Standalone scripts:** Add `sys.path.insert(0, str(Path(__file__).resolve().parent.parent))`
  before importing `engine.*`.
- **Remotion Zod pin:** Keep `zod` pinned exact at `4.6.7` to match
  `@remotion/zod-types@4.0.551`.
