# Offer Blue (`offer-blue`)

![Mockup](./preview.png)

White wall and a single blue in three tints. A checkout button, payment pings, a price ladder, a three-step loop and a pyramid.

- **Best for:** Offer breakdowns, pricing lessons, coaching and course promos
- **Format:** 16:9, 1920x1080, 30 fps, 20 s
- **Code:** [`src/templates/OfferBlue.tsx`](../../src/templates/OfferBlue.tsx) (reference copy: [`Template.tsx`](./Template.tsx))
- **Watch it:** [`preview.mp4`](./preview.mp4)
- **Studied from:** Klickpin 9-up wall of VSL/YouTube intros, cell 8 (white with one blue) (35.6s, 24fps, music only)

## Use it

> Edit "what I want to edit/<clip>.mp4" using the "offer-blue" template.

```powershell
# mockup with your own words (does not touch the template's own preview)
node scripts/render-template.mjs offer-blue --still --props templates/offer-blue/props.example.json --out output/offer-blue/mockup.png

# full video
node scripts/render-template.mjs offer-blue --render --props projects/<slug>/props.json --out output/<name>/<name>.mp4
```

## Scenes

![Storyboard](./storyboard.png)

| # | Scene | Time | What happens |
| --- | --- | --- | --- |
| 1 | `button` | 0-3.1 s | Amount climbs, stalls on the milestone, flashes green, climbs again |
| 2 | `pings` | 3.1-5.8 s | Payment notices land at different distances from the lens |
| 3 | `caption` | 5.8-8.2 s | Full-sentence caption, one word gets the blue block |
| 4 | `ladder` | 8.2-11 s | Prices ride one line, the current price is always in the centre |
| 5 | `loop` | 11-14.3 s | Three arcs draw a loop around "3 steps", pen adds why |
| 6 | `bar` | 14.3-16 s | Title bar for the next chapter |
| 7 | `pyramid` | 16-20 s | Slanted slabs drop in from the base, labels, then the audience |

Every scene is an exported component, so scenes from different templates can be mixed in one film.

## Motion rules

- One hue. Rank by tint: darkest is the base, lightest is the top.
- The counter stops at the milestone for 0.35s before it goes on. The stop is the point.
- Notices: near ones are large and blurred, far ones small and sharp.
- Ladder camera moves one step per price, passed prices shrink by a fifth and lose 42% opacity a step.
- The pyramid builds from the bottom up, labels come from the top down.

**Avoid:** Red or green anywhere except the one flash; a real payment brand on fake notices; more than five prices.

## Look

| Role | Value |
| --- | --- |
| blue | `#1B57C4` |
| light | `#3E8DEE` |
| deep | `#133F8B` |
| flash | `#27F06A` |

**Type:** InterTight 600-700

## Editable props

| Prop | What it takes |
| --- | --- |
| `speaker` | footage slot |
| `button` | {over, label, value, stopAt, cta} |
| `pings` | {app, text} |
| `caption` | line, *highlight* |
| `ladder` | 3-5 numbers |
| `loop` | {over, title, pen} |
| `bar` | line |
| `pyramid` | 3 labels, top to bottom |
| `people` | up to 3 |
| `sfx` | `true` or `false` |

Only send the props you change. A nested object replaces the default object, so send it whole. Working example: [`props.example.json`](./props.example.json).

**Your footage:** put the clip and its alpha version in `public/<slug>/` and pass
`"speaker": { "bg": "<slug>/clip.mp4", "fg": "<slug>/clip_alpha.webm", "startSec": 0, "faceX": 0.5 }`. `faceX` is where the face sits, from 0 (left) to 1 (right). With `"fg": ""` the clip still plays, but nothing can go behind the head.

Names, numbers and claims in the preview are placeholders. Replace them with real ones.
