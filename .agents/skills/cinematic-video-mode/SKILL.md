---
name: cinematic-video-mode
description: >-
  Use this skill when editing, color-grading, digitally relighting, auditing, or
  captioning talking-head or brand videos in theatrical film/cinema style inside
  the Antigravity Video Editing Engine. Covers short-side Rembrandt sculpting,
  negative fill, f/1.4 matte bokeh separation, gobo shadow parallax, HDR10-to-SDR
  tone-mapping, `cinematic-audit` thresholds, `CinematicTalkingHead` bilingual
  cinema auto-captions, weighted zero-bounce motion physics, 3-layer -14 LUFS
  audio mastering with `pack_ayen_media` SFX, and unified 35mm film grain.
---

# Cinematic Lighting, Editing & Motion Graphics Mode

> For a clip of a person use the newer [`cinematic-look`](../cinematic-look/SKILL.md) first: one command for LUT, split light that follows the face and clean background blur. This page is for hand-built edits with `engine.cli`.

Transform standard A-roll footage into **theatrical, film-grade productions**
where footage, lighting, sound, captions, and motion graphics obey the exact
same physical camera lens and lighting rules. Zero bright-white SaaS popups,
zero bouncy springs, zero muddy gray shadows.

Detailed FFmpeg recipes, filter graphs, and caption/audio specs:
[lighting-audit-and-master.md](./references/lighting-audit-and-master.md).
General engine architecture & SFX catalog:
[antigravity-video-engine SKILL.md](../antigravity-video-engine/SKILL.md).

## 1. Non-Negotiable Cinematic Laws

1. **Lighting & Contrast Targets (Post-Grade + Audit):**
   - **Short-side sculpting:** Identify natural key light from eye catchlights;
     deepen the shadow side by `-0.3` to `-0.7` EV (`--shadow-side left|right`).
   - **Rembrandt ratio:** Aim for natural dimensional contrast (`2.4:1+` on
     soft documentary setups up to `4:1–8:1` for dramatic cinema).
   - **Negative fill & toe:** Anchor black floor at **`0.02–0.05`** (lifted
     film toe, never crushed `0.00` or milky gray `> 0.10`) + `-10%` to `-20%`
     radial edge vignette.
   - **Background separation:** Drop Layer 0 (matte BG) **`>= 1.0 EV`** darker
     (`1.0–1.5 EV` target, `4500K–5600K` cooler slate/teal) with optional `f/1.4`
     bokeh blur and subtle `8%–18%` drifting gobo shadow texture.
   - **Skin & highlight protection:** Subject skin at **`55–70 IRE`**, highlight
     clipping **`< 1.0%`**, warm halation bloom **`2%–5%`**.
2. **Framing & Headroom Safety Rule:**
   - Lock eyes on the upper-third line. Punch-ins use clean motivated
     `1.0x -> 1.10x–1.12x` settles anchored around the speaker's upper face
     (e.g., `transformOrigin: '50% 24%'`) with subtle handheld micro-sway
     (`0.2px–0.5px`).
   - **Letterbox guard:** Apply `2.39:1` scope bars **only** when speaker hair
     has generous top headroom (`>= 14%`). On tight-framed shots (hair `< 10%`
     from top edge), keep clean `16:9` framing with a bottom dark gradient
     scrim so hair is never cropped.
3. **Filmic Motion Graphics & Subtitles:**
   - Match warm practical key tones: off-white **`#F4EFE6`**, obsidian smoked
     glass **`rgba(12,12,16,0.65)`**, warm tungsten gold **`#D6A76C` /
     `#E8B87D`**, slate teal **`#6C8EA4`**.
   - **Weighted zero-bounce physics:** `CINEMATIC_DECEL = cubic-bezier(0.16, 1, 0.3, 1)`
     over `0.6s–1.2s` via `cinematicGlide()`, mask wipes (`CinematicMaskReveal`),
     subtle slow drift (`1–3px/sec`). Never elastic bounce.
   - **Cinema auto-captions (`CinematicTalkingHead`):** Lower-center over a
     soft bottom gradient scrim — crisp primary line (`#F4EFE6` with active
     word highlight `#E8B87D`) plus optional delicate italic `Playfair Display`
     English translation underneath for bilingual/mixed-language footage.
4. **3-Layer Theatrical Audio + Unified Grain:**
   - Dialogue denoised/HPF/warmed/de-essed/compressed → `-14 LUFS` target.
   - Seamless pink-noise room tone bed (`-46` to `-47 dB`) under jump cuts.
   - Ducked dark ambient cello/pad/piano score (`-19 dB` base, sidechain ducked
     to `-22` to `-26 dB` under speech).
   - Frame-locked `pack_ayen_media` SFX cues (`ground_crack`, `ground_pulse`,
     `storm_wall`, `sand_shift`, `shield_flicker`, `worm_rise`, `rotor_pulse`).
   - Apply **one unified temporal 35mm grain pass** (`noise=alls=4:allf=t+u`)
     *over* footage + graphics + captions together in FFmpeg.

## 2. Production Workflow

1. **Probe & tone-map HDR10 first** if source is `bt2020nc / smpte2084`
   (see [lighting-audit-and-master.md](./references/lighting-audit-and-master.md)).
2. **Audit raw clip:**
   ```powershell
   .venv\Scripts\python.exe -m engine.cli cinematic-audit input_sdr.mkv --at 1.5
   ```
3. **Transcribe & cut retakes/dead air** (ElevenLabs `scribe_v3` for mixed
   languages; verify proper nouns by ear). Keep `0.2s–0.5s` micro-pauses on
   emotional lines and J/L-cut cadence (`pcm_s16le` lossless `.mkv` cut).
4. **Matte the cut clip only:**
   ```powershell
   .venv\Scripts\python.exe -m engine.cli matte output\_edit\cut_video.mkv -o output\_edit\cut_matte.mp4 --feather 7
   ```
5. **Relight & grade:**
   - **Fast production path (recommended for >30s CPU renders):** Native
     multi-threaded FFmpeg bokeh + relight + `cinematic_film.cube` LUT + warm
     halation + negative-fill vignette (~4.5 min for 1,327 1080p frames; recipe
     in [lighting-audit-and-master.md](./references/lighting-audit-and-master.md)).
   - **Engine CLI path (short clips / procedural drifting gobo):**
     ```powershell
     .venv\Scripts\python.exe -m engine.cli relight input_sdr.mkv -o public\<slug>\aroll_cinematic.mp4 --matte output\_edit\cut_matte.mp4 --shadow-side left --gobo blinds --bg-blur 15
     ```
6. **Mandatory post-grade audit** (verify ALL metrics pass before Remotion):
   ```powershell
   .venv\Scripts\python.exe -m engine.cli cinematic-audit public\<slug>\aroll_cinematic.mp4 --matte output\_edit\cut_matte.mp4 --at 4.0
   ```
7. **Render Remotion (`CinematicTalkingHead` or `CinematicShowcase`)** and run
   `composite --cinematic` (or `scripts/master_user_cinema.py` for bespoke
   3-layer mixes with unified grain).
8. **QA Gate:** Verify `ffprobe` (`1920×1080`, `bt709`, `48 kHz` AAC), `ebur128`
   loudness + true peak (`<= -0.1 dBFS`), and visually inspect opening, mid,
   punch-in, and closing frames with `read_file` before cleaning temp files.
