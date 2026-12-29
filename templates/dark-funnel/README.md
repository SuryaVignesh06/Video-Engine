# Dark Funnel (`dark-funnel`)

![Mockup](./preview.png)

Near-black with silver line work and a single green dot. A line becomes a ring, the ring becomes a funnel and the camera dives in.

- **Best for:** Premium offers, finance, B2B sales explainers
- **Format:** 16:9, 1920x1080, 30 fps, 17 s
- **Code:** [`src/templates/DarkFunnel.tsx`](../../src/templates/DarkFunnel.tsx) (reference copy: [`Template.tsx`](./Template.tsx))
- **Watch it:** [`preview.mp4`](./preview.mp4)
- **Studied from:** Klickpin 9-up wall of VSL/YouTube intros, cell 2 (near-black silver) (35.6s, 24fps, music only)

## Use it

> Edit "what I want to edit/<clip>.mp4" using the "dark-funnel" template.

```powershell
# mockup with your own words (does not touch the template's own preview)
node scripts/render-template.mjs dark-funnel --still --props templates/dark-funnel/props.example.json --out output/dark-funnel/mockup.png

# full video
node scripts/render-template.mjs dark-funnel --render --props projects/<slug>/props.json --out output/<name>/<name>.mp4
```

## Scenes

![Storyboard](./storyboard.png)

| # | Scene | Time | What happens |
| --- | --- | --- | --- |
| 1 | `promise` | 0-1.9 s | Small line, then the big line under it |
| 2 | `chart` | 1.7-4.5 s | Counter with soft trailing digits, light runs along the ridge |
| 3 | `orbit` | 4.5-6.8 s | People drift on two orbits, green dot goes live |
| 4 | `rings` | 6.8-13.3 s | Line, ring, funnel, dive, two orbs and their amounts |
| 5 | `nos` | 13.3-17 s | Three objections slide in from alternating sides |

Every scene is an exported component, so scenes from different templates can be mixed in one film.

## Motion rules

- One colour only, and it means "live". Everything else is grey.
- The chart is visible as a shadow from the first frame. Light reveals it, it does not grow.
- Counter digits stay blurred from the right until the value settles, 1.7s.
- Each shape is made from the previous one: line to ring to funnel to inside.
- The dive takes 0.75s with blur only in the middle of the move.

**Avoid:** Neon colours; a second accent; income claims the client cannot prove.

## Look

| Role | Value |
| --- | --- |
| field | `#0A0C0B` |
| silver | `#FFFFFF to #BFC3C3` |
| lines | `#D9DEDC` |
| live dot | `#22D34F` |

**Type:** InterTight 700, small line at 58px over a big line at 190px, left edges aligned

## Editable props

| Prop | What it takes |
| --- | --- |
| `speaker` | footage slot |
| `promise` | small + big line |
| `chart` | {label, value, ticks[7]} |
| `orbit` | small + big |
| `funnel` | small + big |
| `inside` | small + big |
| `amounts` | two numbers |
| `nos` | 3 x {title, note} |
| `sfx` | `true` or `false` |

Only send the props you change. A nested object replaces the default object, so send it whole. Working example: [`props.example.json`](./props.example.json).

**Your footage:** put the clip and its alpha version in `public/<slug>/` and pass
`"speaker": { "bg": "<slug>/clip.mp4", "fg": "<slug>/clip_alpha.webm", "startSec": 0, "faceX": 0.5 }`. `faceX` is where the face sits, from 0 (left) to 1 (right). With `"fg": ""` the clip still plays, but nothing can go behind the head.

Names, numbers and claims in the preview are placeholders. Replace them with real ones.
