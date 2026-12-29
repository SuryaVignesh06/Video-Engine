# Big Number (`big-number`)

![Mockup](./preview.png)

Violet dark field with one number that fills the screen, pulls back, lights up and gets a pen note. Ends by pulling the shot into a video player.

- **Best for:** Authority intros, milestones, channel trailers
- **Format:** 16:9, 1920x1080, 30 fps, 17 s
- **Code:** [`src/templates/BigNumber.tsx`](../../src/templates/BigNumber.tsx) (reference copy: [`Template.tsx`](./Template.tsx))
- **Watch it:** [`preview.mp4`](./preview.mp4)
- **Studied from:** Klickpin 9-up wall of VSL/YouTube intros, cell 7 (violet statistic) (35.6s, 24fps, music only)

## Use it

> Edit "what I want to edit/<clip>.mp4" using the "big-number" template.

```powershell
# mockup with your own words (does not touch the template's own preview)
node scripts/render-template.mjs big-number --still --props templates/big-number/props.example.json --out output/big-number/mockup.png

# full video
node scripts/render-template.mjs big-number --render --props projects/<slug>/props.json --out output/<name>/<name>.mp4
```

## Scenes

![Storyboard](./storyboard.png)

| # | Scene | Time | What happens |
| --- | --- | --- | --- |
| 1 | `intro` | 0-2.2 s | Sentence runs behind the head |
| 2 | `hero` | 2.2-6.8 s | Avatars, digit wave, pull back, highlight, pen note, icons |
| 3 | `pills` | 6.8-10.2 s | Six proof pills tumble into a grid |
| 4 | `player` | 10.2-17 s | Side lockup, then the whole shot becomes a video page |

Every scene is an exported component, so scenes from different templates can be mixed in one film.

## Motion rules

- Digits arrive as a wave from below, 0.06s apart, each turning a few degrees.
- Fill the frame first, pull back to 70% second, highlight third. Never all together.
- Pen note names what the number counts. Icons orbit the note, not the number.
- Pills come 0.3s apart, left to right, top row first.
- The player pull-out ends the intro: 0.9s, then the title types.

**Avoid:** Two hero numbers; a number without a unit; a real platform logo in the player.

## Look

| Role | Value |
| --- | --- |
| accent | `#5B3FC4` |
| field | `#07040F, glow #2B1A56` |
| pills | `#FFFFFF to #E4E1F2` |
| player | `#0E0F0E` |

**Type:** InterTight 700, number up to 330px

## Editable props

| Prop | What it takes |
| --- | --- |
| `speaker` | footage slot |
| `accent` | hex |
| `avatar` | image |
| `intro` | line |
| `lead` | line |
| `number` | text, up to 12 characters |
| `pen` | 2 words |
| `pills` | 6 x {title, note} |
| `side` | {top, mid, number} |
| `videoTitle` | line |
| `channel` | text |
| `sfx` | `true` or `false` |

Only send the props you change. A nested object replaces the default object, so send it whole. Working example: [`props.example.json`](./props.example.json).

**Your footage:** put the clip and its alpha version in `public/<slug>/` and pass
`"speaker": { "bg": "<slug>/clip.mp4", "fg": "<slug>/clip_alpha.webm", "startSec": 0, "faceX": 0.5 }`. `faceX` is where the face sits, from 0 (left) to 1 (right). With `"fg": ""` the clip still plays, but nothing can go behind the head.

Names, numbers and claims in the preview are placeholders. Replace them with real ones.

The blue or purple palette is intentional, so run the QA gate with `--allow-blue-purple "template palette"`.
