# Cinematic Lighting, Audit Thresholds & Mastering Reference

## 1. Audit Metrics (`engine.cli cinematic-audit`)

| Metric | Target | Verified Example (`ExamSeason_Cinematic_1080p30.mp4`) | Meaning |
| --- | --- | --- | --- |
| `Black Toe Floor` | `0.02 – 0.05` | `0.0208` OK (was `0.1681` raw) | Lifted filmic shadow floor; avoids crushed `0.00` or milky gray |
| `Subject IRE (est.)` | `55 – 70 IRE` | `59.2 IRE` OK (was `46.4` raw) | Warm, healthy facial exposure |
| `Key:Shadow Ratio` | `4:1 – 8:1` (dramatic) / `2:1+` (soft doc) | `2.46:1` (was `1.86:1` raw) | Dimensional cheek sculpting |
| `BG Separation` | `>= 1.0 EV` | `2.25 EV` OK (was `0.02 EV` raw) | Subject pops cleanly off darker, cooler background |
| `Highlight Clip %` | `< 1.0%` | `0.0%` OK (was `0.1%` raw) | Smooth roll-off, no digital white blowout |

## 2. Pre-Grade: 4K HDR10 PQ → 1080p30 SDR BT.709

```powershell
ffmpeg -y -i input_4k_hdr.mp4 `
  -vf "scale=1920:1080:flags=lanczos,fps=30,zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p" `
  -c:v libx264 -preset fast -crf 12 -c:a pcm_s16le output\_edit\aroll_sdr_1080p30.mkv
```
Match output CFR (`30 fps`) to phone sources (~30–32.5 fps avg) to avoid wasted
duplicate frames and double CPU render time.

## 3. Native Multi-Threaded FFmpeg Relight Pipeline (CPU-Optimal)

Python per-frame `engine.cli relight` supports procedural drifting gobo masks
(`blinds | foliage | slash`) with 1/4-res blur optimization. For longer clips
(`> 30s`) on CPU-only machines, a native FFmpeg filtergraph runs ~3–4× faster
(1,327 frames in ~4m24s) by combining:
1. Split base video `[0:v]` into foreground `[fg]` and background `[bg]`.
2. Background: `gblur` (`f/1.4` bokeh) + cooler slate-teal tint + `-1.0 to -1.5 EV`
   exposure drop (`eq` / `colorbalance`).
3. Blend `[fg]` over `[bg]` using the RVM grayscale matte `[1:v]` (`alphamerge`
   + `overlay`).
4. Short-side exposure sculpting via feathered gradient mask (optional),
   `lut3d='assets/luts/cinematic_film.cube'` (or `cinematic_noir_amber.cube`).
5. Warm halation bloom (`split`, highlight threshold, blur, red-amber screen
   blend `2%–5%`) + radial negative-fill `vignette`.
6. Output lossless-ish `crf 12–14`, `bt709` color tags into
   `public/<slug>/aroll_cinematic.mp4`.

Always run `cinematic-audit` on the finished relit clip before rendering
Remotion.

## 4. `CinematicTalkingHead` Caption & Framing Rules

Reference implementation: `src/compositions/CinematicTalkingHead.tsx`.
- **Headroom safety:** `transformOrigin: '50% 24%'` on subtle beat punch-ins
  (`1.0x -> 1.10x`, drifting `+0.015` across each beat via `cinematicGlide`).
  Never apply `2.39:1` letterbox bars if the speaker's hair sits `< 10%` from
  the top edge.
- **Opening chapter slate:** Understated top-left hairline + wide-tracked
  uppercase tag (`COLLEGE CHRONICLES · VOL. 01`) + `Montserrat` title revealed
  with `CinematicMaskReveal`, fading gently between `2.4s–3.25s`.
- **Bottom gradient scrim:** Smooth dark vertical fade so subtitles stay crisp
  without harsh opaque black boxes.
- **Bilingual subtitle stack:**
  - Primary spoken line: warm off-white `#F4EFE6`, active word illuminated in
    tungsten amber `#E8B87D`.
  - Optional translation sub-line: subtle italic `Playfair Display`.
- **Timeline indicator:** Subtle hairline tungsten-gold progress bar along the
  very bottom edge + smooth `0.8s` fade-to-black tail.

## 5. 3-Layer Theatrical Audio Chain & Unified Grain

Reference implementation: `scripts/master_user_cinema.py` (or
`engine.cli composite --cinematic`).
- **Dialogue chain (`48 kHz` stereo):**
  `afftdn=nf=-24,highpass=f=80,equalizer=f=190:t=q:w=1.4:g=1.4,equalizer=f=6500:t=q:w=2.4:g=-2.8,acompressor=threshold=-18dB:ratio=3:attack=8:release=115:makeup=2.4,loudnorm=I=-14:TP=-1.5:LRA=8`
- **Ambient score bed:** Dark Fm9/Dbmaj7/Ebsus/Cm evolving low pad/cello drone
  at `-19 dB`, sidechain-ducked (`threshold=0.025:ratio=6:attack=45:release=450`)
  under dialogue.
- **Room tone:** `anoisesrc=c=pink:r=48000`, `lowpass=f=1600,highpass=f=85`,
  `volume=-47dB` (prevents dead silence across jump cuts).
- **SFX layer:** Resolve every cue through `SfxLibrary` (`pack_ayen_media`
  catalog) with auto lead-silence trim, peak-aligned `adelay`, gain safety, and
  HPF filters.
- **Mixdown & final safety:** `amix=...:normalize=0`, `0.85s` fade-out,
  `alimiter=limit=0.90`.
- **Unified temporal 35mm film grain:** `[0:v]noise=alls=4:allf=t+u[vout]`
  composited **over** video + captions + graphics together, encoded H.264
  `CRF 16`, `yuv420p`, `bt709` tags, `aac 256k`, `-movflags +faststart`.

## 6. Available `.cube` LUTs (`assets/luts/`)

- `cinematic_film.cube` — warm tungsten skin / cool slate shadows, lifted film toe
- `cinematic_noir_amber.cube` — deeper moody contrast, rich amber highlights
- Plus archetype LUTs: `clean_saas.cube`, `editorial_aura.cube`,
  `dark_3d_data.cube`, `kinetic_agency.cube`.

## 7. CLI Quick Reference

```powershell
# Cinematic composite shortcut (adds halation, 2.39:1 bars, -46 dB room tone, 8:1 ducking, pack SFX)
.venv\Scripts\python.exe -m engine.cli composite output\raw.mp4 -o output\cine.mp4 --archetype cinematic_film --cinematic --beat-sheet projects\<slug>\beat_sheet.json

# Individual flags when omitting 2.39:1 bars (tight headroom)
.venv\Scripts\python.exe -m engine.cli composite output\raw.mp4 -o output\cine.mp4 --archetype cinematic_film --halation --room-tone-db -47 --grain 4 --beat-sheet projects\<slug>\beat_sheet.json
```
