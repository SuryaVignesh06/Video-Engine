---
name: cinematic-look
description: >-
  Colour grading, film LUTs, studio light on the face (split light, rembrandt, rim) and lens-like background blur for
  a clip of a person. Use whenever the user asks for cinematic, colour grade, LUT, film look, teal and orange, moody,
  black and white, split light, lighting on the face, dramatic light, blur the background, bokeh, portrait mode or
  "make my clip look professional", with or without motion graphics.
---

# Cinematic look: colour, light, background

One command does each of these. Never build a new grade by hand with ffmpeg filters: skin suffers and edges glow.

| They want | Run |
| --- | --- |
| Only the clip made cinematic, no graphics | `node scripts/film.mjs grade <name> "<clip>" --look film-print --blur soft` |
| A film with their clip and graphics | `node scripts/film.mjs person <name> "<clip>" --look film-print --blur soft` |
| To change a film that exists | `node scripts/film.mjs look <name> teal-orange --blur strong` |
| Split light or another light on the face, only when they say so | add `--light split` to any of these |
| Something taken away | `node scripts/film.mjs look <name> off --light off --blur off` |

Light and LUT take about 3 to 5 seconds per second of clip, quick looks nothing. Then `mockup`, look at the picture, `render`. Send the `-phone.mp4` copy when there is one: film grain makes big files. The original clip is only read. All of it runs on this computer.

## What the words mean

| They say | Use |
| --- | --- |
| cinematic, professional, "make it better" | `--look film-print --blur soft` |
| cinematic and dramatic, split light, "light on my face" | `--look teal-orange --light split` |
| movie, blockbuster | `--look teal-orange --blur soft` |
| warm, sunset, wedding, food | `--look golden-hour` |
| night, thriller, tech | `--look night-blue --blur soft` |
| serious, documentary, gritty | `--look bleach --blur soft` |
| soft, beauty, calm, lifestyle | `--look pastel --blur strong` |
| rich, luxury, nature | `--look emerald` |
| black and white | `--look silver`, with `--light split` it is a classic portrait |
| clean, corporate | `--look clean --blur soft` |
| portrait mode, blur the background | `--blur strong`, no look |
| natural, no change | nothing: the clip is shown as filmed |

### Looks

- **LUTs** (`assets/luts/*.cube`, made by `engine/film_luts.py`): `film-print`, `teal-orange`, `golden-hour`, `night-blue`, `bleach`, `pastel`, `emerald`, `silver`. Real 3D LUTs: rich colours get denser, highlights lose colour, skin has its own window. They also open in Premiere, Resolve and CapCut. The user's own file works too: `--look "path/to/file.cube"`.
- **Quick looks** (drawn while rendering, no waiting): `cinematic`, `warm`, `moody`, `clean`, `vintage`, `mono`.

### Light on the face

| `--light` | What it does | For |
| --- | --- | --- |
| `split` | Filmed from the dark side: the lamp stands beyond the face, only the far cheek and the ridge of the nose catch it, most of the face and the room fall into the dark | The cinematic one. Drama, hooks, strong statements, "dark side" |
| `split-half` | Exactly half lit, half dark, the line runs down the nose, the room stays readable | Posters, bold portraits, when `split` is too dark |
| `split-soft` | Half and half, gentle | Interviews, business |
| `rembrandt` | Light from the front side, shadow of the nose, dark cheek | Stories, documentary |
| `rim` | Face low, a thin edge of light around hair and shoulders | Intros, night |

`--side left|right` puts the lamp on that side of the picture. Without it `split` puts the lamp on the far side of a turned face, like films do; for a face straight to the camera the side that is already a little brighter is taken. The light finds the face in every frame and follows it when the head turns or tilts. It dims the room too and needs the background blurred softly.

### Background

`--blur soft` is a good lens, `--blur strong` a wide open one. The person is taken out before the room is blurred, so there is no glow around the head.

## Rules

1. **Only when asked.** No look, light or blur by default. "Cinematic" alone means colour and blur; light on the face is a strong effect and needs its own word: split light, dramatic, dark, light on my face. Offer it in one line if the clip is flat.
2. **Light and colour only.** Never reshape, smooth, slim, whiten or retouch a face or body. Never make skin lighter or darker as a goal: the lit half stays close to how it was filmed.
3. One look per film. Do not stack a LUT on a look.
4. Do not lift the dark side to "see more". One eye in the dark is the point of it. If they find it too dark, use `split-half`.
5. Bright room and they want drama: `--light split` with a dark LUT. A look alone cannot make a white room dark.
6. Graphics keep their brand colours. Only the footage is graded.

## Look before you send

Open the mockup and one full-size frame and check:

- Skin looks like skin: not orange, not grey, not green.
- The shadow line stays at the nose, also when the head turns.
- The eye on the dark side can still be seen.
- No white line around hair, ears or shoulders. A hand that comes in is sharp like the person.
- White on-screen text still reads on the graded picture.

If the light sits wrong: try the other `--side`, then `split-half`, then `split-soft`. If the tool says the face was not found (from behind, far away, mask, very dark), use a look without `--light`.

## What it cannot do

It is not a relight of a badly exposed clip: burnt white stays white. More than one person: blur works for all, the face light is made for one, so leave it off. Very fast head turns can let the shadow lag a frame or two.

## Where the code is

`engine/film_luts.py` (LUTs, prints a check of greys and skin), `engine/face_light.py` (finds the face, makes the light), `engine/look.py` (blur, puts light and LUT on), `src/motion-kit/look.tsx` (quick looks, corners, grain). The older `cinematic-video-mode` skill is only for hand-built edits with `engine.cli`.
