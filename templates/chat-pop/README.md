# Chat Pop (`chat-pop`)

![Mockup](./preview.png)

Bright studio wall with one messaging blue. The story is told through chat bubbles, a folder, a map and a to-do list.

- **Best for:** Relatable stories, student and creator pain points, playful explainers
- **Format:** 16:9, 1920x1080, 30 fps, 17 s
- **Code:** [`src/templates/ChatPop.tsx`](../../src/templates/ChatPop.tsx) (reference copy: [`Template.tsx`](./Template.tsx))
- **Watch it:** [`preview.mp4`](./preview.mp4)
- **Studied from:** Klickpin 9-up wall of VSL/YouTube intros, cell 1 (white and blue chat) (35.6s, 24fps, music only)

## Use it

> Edit "what I want to edit/<clip>.mp4" using the "chat-pop" template.

```powershell
# mockup with your own words (does not touch the template's own preview)
node scripts/render-template.mjs chat-pop --still --props templates/chat-pop/props.example.json --out output/chat-pop/mockup.png

# full video
node scripts/render-template.mjs chat-pop --render --props projects/<slug>/props.json --out output/<name>/<name>.mp4
```

## Scenes

![Storyboard](./storyboard.png)

| # | Scene | Time | What happens |
| --- | --- | --- | --- |
| 1 | `bubbles` | 0-3 s | Good-news bubble with confetti, then the panic reply pushes it up |
| 2 | `folder` | 3-5.9 s | Folder opens, every new row pushes the card taller |
| 3 | `route` | 5.9-8.9 s | Sentence and map route grow together, a pen circles the word that hurts |
| 4 | `chant` | 8.9-10.7 s | Same word, three hits, three places around the speaker |
| 5 | `bar` | 10.7-12.9 s | Solid bar wipes on, words follow it |
| 6 | `list` | 12.9-17 s | List types itself, dotted rule draws, box fills |

Every scene is an exported component, so scenes from different templates can be mixed in one film.

## Motion rules

- Bubbles spring from the tail corner (0.5s, bounce 0.28). Older bubbles move up, they never fade.
- Containers grow before their content arrives: 0.45s to open, 0.1s later the row types.
- Confetti is one burst with drag, gone in 1.6s.
- Pen circle draws 0.4s after the sentence ends, on one word only.
- The list scrolls so the line being typed stays at the same height.

**Avoid:** Copying a real app interface with its logo; confetti twice; more than three rows.

## Look

| Role | Value |
| --- | --- |
| accent | `#237FF2` |
| folder | `#B9C3FA to #6E7DF0` |
| bar | `#0B1FC4` |
| wall | `#E9EAEA` |

**Type:** InterTight 500-600, sentence case in the UI, 800 caps for shouts

## Editable props

| Prop | What it takes |
| --- | --- |
| `speaker` | footage slot |
| `accent` | hex |
| `bubbles` | two messages, \n for a line break |
| `folder` | {kicker, title, note, rows[3]} |
| `route` | line, *circled word* |
| `chant` | 1 word |
| `bar` | caps line |
| `checklist` | 3 lines |
| `sfx` | `true` or `false` |

Only send the props you change. A nested object replaces the default object, so send it whole. Working example: [`props.example.json`](./props.example.json).

**Your footage:** put the clip and its alpha version in `public/<slug>/` and pass
`"speaker": { "bg": "<slug>/clip.mp4", "fg": "<slug>/clip_alpha.webm", "startSec": 0, "faceX": 0.5 }`. `faceX` is where the face sits, from 0 (left) to 1 (right). With `"fg": ""` the clip still plays, but nothing can go behind the head.

Names, numbers and claims in the preview are placeholders. Replace them with real ones.
