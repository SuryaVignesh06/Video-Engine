# Money Card (`money-card`)

![Mockup](./preview.png)

Clean white and black interface cards. A counter card, a wrong-versus-right pair, yellow captions, a torn paper bundle and answers that reveal one by one.

- **Best for:** Business coaching, creator income, marketing offers
- **Format:** 16:9, 1920x1080, 30 fps, 19 s
- **Code:** [`src/templates/MoneyCard.tsx`](../../src/templates/MoneyCard.tsx) (reference copy: [`Template.tsx`](./Template.tsx))
- **Watch it:** [`preview.mp4`](./preview.mp4)
- **Studied from:** Klickpin 9-up wall of VSL/YouTube intros, cell 4 (white and black UI) (35.6s, 24fps, music only)

## Use it

> Edit "what I want to edit/<clip>.mp4" using the "money-card" template.

```powershell
# mockup with your own words (does not touch the template's own preview)
node scripts/render-template.mjs money-card --still --props templates/money-card/props.example.json --out output/money-card/mockup.png

# full video
node scripts/render-template.mjs money-card --render --props projects/<slug>/props.json --out output/<name>/<name>.mp4
```

## Scenes

![Storyboard](./storyboard.png)

| # | Scene | Time | What happens |
| --- | --- | --- | --- |
| 1 | `counter` | 0-3 s | Card counts up on black, camera lunges, number flashes red |
| 2 | `verdict` | 3-6.6 s | Wrong pill, then right pill, words dropping in from above and below |
| 3 | `proof` | 6.6-9.2 s | Two clips in a panel with a yellow caption bar |
| 4 | `secret` | 9.1-12.2 s | Torn paper bundle, two words circled in pen |
| 5 | `search` | 12.2-15.1 s | Question types into a search bar under a selected amount |
| 6 | `options` | 15.1-19 s | Blurred answers sharpen one at a time, the last one wins |

Every scene is an exported component, so scenes from different templates can be mixed in one film.

## Motion rules

- Words alternate direction: odd from below, even from above, 0.12s apart, inside a masked pill.
- The lunge zoom happens once, 0.5s. The red flash comes when the counter stops.
- Wrong answers turn dark, the right answer turns blue and grows 5%.
- Hide the answers behind blur until their turn so the viewer keeps guessing.
- Progress bar goes red to green and stops short of the goal.

**Avoid:** More than one yellow caption at a time; fake bank or payment screens with a real logo; income figures that are not true.

## Look

| Role | Value |
| --- | --- |
| ground | `studio white / #0B0C0B` |
| pill | `#020202` |
| soft shapes | `#C0D8F8 on #E9EFFC` |
| caption | `#FFD91C` |
| secret | `#7A1E88` |
| answer | `#1E62E8 to #0E3FB4` |

**Type:** InterTight 600-700, tabular numbers

## Editable props

| Prop | What it takes |
| --- | --- |
| `speaker` | footage slot |
| `card` | {label, value, goalLabel, goal, progress 0-1, chip, button} |
| `wrong` | line |
| `right` | line |
| `caption` | line, *bold part* |
| `secret` | 2 words |
| `secretLine` | line |
| `badge` | text |
| `search` | question |
| `options` | 3 x {title, note}, last is the answer |
| `sfx` | `true` or `false` |

Only send the props you change. A nested object replaces the default object, so send it whole. Working example: [`props.example.json`](./props.example.json).

**Your footage:** put the clip and its alpha version in `public/<slug>/` and pass
`"speaker": { "bg": "<slug>/clip.mp4", "fg": "<slug>/clip_alpha.webm", "startSec": 0, "faceX": 0.5 }`. `faceX` is where the face sits, from 0 (left) to 1 (right). With `"fg": ""` the clip still plays, but nothing can go behind the head.

Names, numbers and claims in the preview are placeholders. Replace them with real ones.
