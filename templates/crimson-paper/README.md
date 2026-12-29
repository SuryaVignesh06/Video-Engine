# Crimson Paper (`crimson-paper`)

![Mockup](./preview.png)

Ivory paper and oxblood ink, nothing else. Portrait on a red block, engraved building, flag labels and handwriting.

- **Best for:** Personal brand intros, finance, law, education, editorial biographies
- **Format:** 16:9, 1920x1080, 30 fps, 18 s
- **Code:** [`src/templates/CrimsonPaper.tsx`](../../src/templates/CrimsonPaper.tsx) (reference copy: [`Template.tsx`](./Template.tsx))
- **Watch it:** [`preview.mp4`](./preview.mp4)
- **Studied from:** Klickpin 9-up wall of VSL/YouTube intros, cell 3 (ivory and oxblood) (35.6s, 24fps, music only)

## Use it

> Edit "what I want to edit/<clip>.mp4" using the "crimson-paper" template.

```powershell
# mockup with your own words (does not touch the template's own preview)
node scripts/render-template.mjs crimson-paper --still --props templates/crimson-paper/props.example.json --out output/crimson-paper/mockup.png

# full video
node scripts/render-template.mjs crimson-paper --render --props projects/<slug>/props.json --out output/<name>/<name>.mp4
```

## Scenes

![Storyboard](./storyboard.png)

| # | Scene | Time | What happens |
| --- | --- | --- | --- |
| 1 | `portrait` | 0-3 s | Portrait rises out of a red block while a pen writes and circles the number |
| 2 | `tags` | 3-6 s | Engraved institution, avatar slides over, flag labels snap square |
| 3 | `proof` | 6-9.6 s | Prints slide into a grid, each fact re-frames a face |
| 4 | `split` | 9.6-15.1 s | Two ideas part around a rule, camera picks one, pen note and brackets |
| 5 | `closer` | 15.1-18 s | Headline holds still while blurred sheets fall past the lens |

Every scene is an exported component, so scenes from different templates can be mixed in one film.

## Motion rules

- Two colours. Photos are pressed into the palette with greyscale plus sepia.
- Labels enter pale and 7 degrees off axis, then snap square and saturate in 0.45s.
- Text types at 24-34 characters a second, never fades in.
- The pen says what the type cannot: one circle, one note, one arrow per scene.
- Falling sheets are foreground only. They may cross the headline for under 0.3s.

**Avoid:** A third colour; drop shadows on the paper itself; handwriting longer than one line.

## Look

| Role | Value |
| --- | --- |
| paper | `#FBFBEA to #DEDFC8` |
| ink | `#790004` |
| engraving | `#6E6A4E at 30%` |

**Type:** InterTight 700 for facts, Reenie Beanie for feelings

## Editable props

| Prop | What it takes |
| --- | --- |
| `portrait` | PNG cut-out |
| `photos` | 3 images |
| `penLine` | three parts, middle one is circled |
| `name` | text |
| `role` | text |
| `tags` | up to 3 |
| `proof` | up to 3 x {big, small} |
| `skills` | two lines |
| `skillLabels` | two labels |
| `penNote` | one line |
| `closer` | small + big |
| `sfx` | `true` or `false` |

Only send the props you change. A nested object replaces the default object, so send it whole. Working example: [`props.example.json`](./props.example.json).

Names, numbers and claims in the preview are placeholders. Replace them with real ones.
