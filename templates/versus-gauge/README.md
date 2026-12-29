# Versus Gauge (`versus-gauge`)

![Mockup](./preview.png)

A two-sided dial closes around the speaker. The camera argues for A, then B, then asks the viewer.

- **Best for:** Comparisons, A-or-B questions, "which one wins" hooks
- **Format:** 16:9, 1920x1080, 30 fps, 17 s
- **Code:** [`src/templates/VersusGauge.tsx`](../../src/templates/VersusGauge.tsx) (reference copy: [`Template.tsx`](./Template.tsx))
- **Watch it:** [`preview.mp4`](./preview.mp4)
- **Studied from:** Klickpin 9-up wall of VSL/YouTube intros, cell 6 (blue gauge) (35.6s, 24fps, music only)

## Use it

> Edit "what I want to edit/<clip>.mp4" using the "versus-gauge" template.

```powershell
# mockup with your own words (does not touch the template's own preview)
node scripts/render-template.mjs versus-gauge --still --props templates/versus-gauge/props.example.json --out output/versus-gauge/mockup.png

# full video
node scripts/render-template.mjs versus-gauge --render --props projects/<slug>/props.json --out output/<name>/<name>.mp4
```

## Scenes

![Storyboard](./storyboard.png)

| # | Scene | Time | What happens |
| --- | --- | --- | --- |
| 1 | `dial-open` | 0-2 s | Two wedges fly in around the live speaker and close like a door |
| 2 | `dial-a` | 2-6 s | Camera slides to A, claim, but, five icons |
| 3 | `dial-b` | 6-9.6 s | Camera swings to B, claim and but |
| 4 | `dial-question` | 9.6-14.2 s | Back to centre, counters race, the big word lands with falling notes |
| 5 | `verdict` | 14.2-17 s | Back to the speaker for the answer |

Every scene is an exported component, so scenes from different templates can be mixed in one film.

## Motion rules

- One object for 14 seconds. The camera moves, the dial does not change.
- The needle overshoots and settles every time the camera lands.
- The side not being discussed drops to 62% opacity.
- Icons pop 0.3s apart, one for each spoken item.
- Give both sides one strength and one weakness, in that order.

**Avoid:** More than two sides; showing the answer before the question; notes falling for longer than 1.5s.

## Look

| Role | Value |
| --- | --- |
| dial | `#0B2BC8 to #F2F6FC` |
| night | `#03050D` |
| ink | `#0A1E63` |
| winner | `#7FB0FF` |

**Type:** InterTight 700, claim at 92px over a 46px "but"

## Editable props

| Prop | What it takes |
| --- | --- |
| `speaker` | footage slot |
| `a` | {name, claim, but} |
| `b` | {name, claim, but} |
| `question` | small line + big word |
| `money` | two numbers, second one is highlighted |
| `verdict` | line |
| `sfx` | `true` or `false` |

Only send the props you change. A nested object replaces the default object, so send it whole. Working example: [`props.example.json`](./props.example.json).

**Your footage:** put the clip and its alpha version in `public/<slug>/` and pass
`"speaker": { "bg": "<slug>/clip.mp4", "fg": "<slug>/clip_alpha.webm", "startSec": 0, "faceX": 0.5 }`. `faceX` is where the face sits, from 0 (left) to 1 (right). With `"fg": ""` the clip still plays, but nothing can go behind the head.

Names, numbers and claims in the preview are placeholders. Replace them with real ones.
