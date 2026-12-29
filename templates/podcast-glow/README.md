# Podcast Glow (`podcast-glow`)

![Mockup](./preview.png)

Violet night grade. Tall condensed titles glow behind the head, a glass pill carries the promise, and the host shrinks into a floating window.

- **Best for:** Podcast clips, coaching clips, fitness and education hooks
- **Format:** 16:9, 1920x1080, 30 fps, 16 s
- **Code:** [`src/templates/PodcastGlow.tsx`](../../src/templates/PodcastGlow.tsx) (reference copy: [`Template.tsx`](./Template.tsx))
- **Watch it:** [`preview.mp4`](./preview.mp4)
- **Studied from:** Pixallow raw-vs-edit podcast reel (16.8s, 720x960, 29.97fps)

## Use it

> Edit "what I want to edit/<clip>.mp4" using the "podcast-glow" template.

```powershell
# mockup with your own words (does not touch the template's own preview)
node scripts/render-template.mjs podcast-glow --still --props templates/podcast-glow/props.example.json --out output/podcast-glow/mockup.png

# full video
node scripts/render-template.mjs podcast-glow --render --props projects/<slug>/props.json --out output/<name>/<name>.mp4
```

## Scenes

![Storyboard](./storyboard.png)

| # | Scene | Time | What happens |
| --- | --- | --- | --- |
| 1 | `title` | 0-3.6 s | Condensed title glows behind the head, then the lower line rises word by word |
| 2 | `pill` | 3.6-6.2 s | Camera pushes aside, glass pill stretches out of a droplet |
| 3 | `ask` | 6.2-8.9 s | Question below, answer word behind the head |
| 4 | `pip` | 8.9-12.3 s | Host shrinks to a glowing window over footage, script plus condensed lockup |
| 5 | `card` | 12.3-16 s | A hand cursor drags open a card with a falling line |

Every scene is an exported component, so scenes from different templates can be mixed in one film.

## Motion rules

- Behind-head titles rise from 35% to 100% opacity in 0.7s and stay about as wide as 60% of the frame.
- Lower-third words rise half their height out of blur, one every 0.22-0.27s.
- When a side graphic appears, the camera slides the face away first. The zoom grows with the slide so no edge shows.
- The pill grows before its text. Text 0.65s later, icon 0.5s after that, then one light sweep.
- The card opens exactly under the cursor and stops when the cursor lets go.

**Avoid:** Script font for more than four words; glow on the lower-third and the title together; text across the mouth.

## Look

| Role | Value |
| --- | --- |
| accent | `#4A55F0` |
| pill | `#4A55F0 to #2B34B8` |
| title | `white to lilac gradient` |
| trend icon | `#5CFF9D` |
| card | `#2F6BFF to #0B2FB5` |

**Type:** Bebas Neue for power, Pinyon Script for the soft words

## Editable props

| Prop | What it takes |
| --- | --- |
| `speaker` | footage slot |
| `accent` | hex |
| `broll` | image or clip for the pool shot |
| `title` | one word, 5-9 letters |
| `lower` | line |
| `want` | line above the pill |
| `pill` | 2-3 words |
| `ask` | line |
| `askBig` | two words |
| `pip` | {script, big, tail} |
| `side` | 3 words |
| `card` | 1 word |
| `sfx` | `true` or `false` |

Only send the props you change. A nested object replaces the default object, so send it whole. Working example: [`props.example.json`](./props.example.json).

**Your footage:** put the clip and its alpha version in `public/<slug>/` and pass
`"speaker": { "bg": "<slug>/clip.mp4", "fg": "<slug>/clip_alpha.webm", "startSec": 0, "faceX": 0.5 }`. `faceX` is where the face sits, from 0 (left) to 1 (right). With `"fg": ""` the clip still plays, but nothing can go behind the head.

Names, numbers and claims in the preview are placeholders. Replace them with real ones.

The blue or purple palette is intentional, so run the QA gate with `--allow-blue-purple "template palette"`.
