# Purple Climb (`purple-climb`)

![Mockup](./preview.png)

Deep plum night. The camera rides the tip of a growth line, a job title is struck out by hand and a light-drawn key turns.

- **Best for:** Growth stories, agency and freelancer journeys, before and after
- **Format:** 16:9, 1920x1080, 30 fps, 19 s
- **Code:** [`src/templates/PurpleClimb.tsx`](../../src/templates/PurpleClimb.tsx) (reference copy: [`Template.tsx`](./Template.tsx))
- **Watch it:** [`preview.mp4`](./preview.mp4)
- **Studied from:** Klickpin 9-up wall of VSL/YouTube intros, cell 5 (purple growth line) (35.6s, 24fps, music only)

## Use it

> Edit "what I want to edit/<clip>.mp4" using the "purple-climb" template.

```powershell
# mockup with your own words (does not touch the template's own preview)
node scripts/render-template.mjs purple-climb --still --props templates/purple-climb/props.example.json --out output/purple-climb/mockup.png

# full video
node scripts/render-template.mjs purple-climb --render --props projects/<slug>/props.json --out output/<name>/<name>.mp4
```

## Scenes

![Storyboard](./storyboard.png)

| # | Scene | Time | What happens |
| --- | --- | --- | --- |
| 1 | `hook` | 0-2.3 s | Two-line lockup beside the face with bloom |
| 2 | `profile` | 2.2-6 s | Profile, macro push, old title struck out and rewritten |
| 3 | `path` | 6-12.2 s | Camera locked to the line tip, pull back, second line overtakes |
| 4 | `bars` | 12.2-16.6 s | Bars sprout in time with the counter, then the time frame is circled |
| 5 | `key` | 16.6-19 s | Key turns once, its label arrives |

Every scene is an exported component, so scenes from different templates can be mixed in one film.

## Motion rules

- The tip of the line stays nearly still on screen. The world moves under it.
- Pull back only after the first value lands, then show the axes.
- Second line starts slower and ends higher. Dim the first line to 55%.
- Bars are 0.14s apart with one tick each.
- Strike-through draws in 0.45s, the pen writes the correction 0.4s later.

**Avoid:** Two bloom elements at once; axis numbers nobody will read; growth numbers that are not real.

## Look

| Role | Value |
| --- | --- |
| night | `#0B000F` |
| glow | `#310A3B` |
| accent | `#C04BD0` |
| light | `#E9CFEA` |

**Type:** InterTight 700, Reenie Beanie for the correction

## Editable props

| Prop | What it takes |
| --- | --- |
| `speaker` | footage slot |
| `accent` | hex, recolours glow and bars only, the ground stays plum |
| `hook` | small + big |
| `profile` | {handle, strike, keep, pen, stats[3], bio[3], link} |
| `first` | number |
| `second` | number |
| `payoff` | small + big |
| `bars` | {value, pen, small, big} |
| `keyWord` | 1-2 words |
| `sfx` | `true` or `false` |

Only send the props you change. A nested object replaces the default object, so send it whole. Working example: [`props.example.json`](./props.example.json).

**Your footage:** put the clip and its alpha version in `public/<slug>/` and pass
`"speaker": { "bg": "<slug>/clip.mp4", "fg": "<slug>/clip_alpha.webm", "startSec": 0, "faceX": 0.5 }`. `faceX` is where the face sits, from 0 (left) to 1 (right). With `"fg": ""` the clip still plays, but nothing can go behind the head.

Names, numbers and claims in the preview are placeholders. Replace them with real ones.

The blue or purple palette is intentional, so run the QA gate with `--allow-blue-purple "template palette"`.
