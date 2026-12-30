# Speaker Launch (`speaker-launch`)

![Mockup](./preview.png)

A real person framed with space for words. Thin sans and italic serif lines slide in on the spoken word. Black or white screens with moving coloured light carry the data shots.

- **You give:** a clip of a person talking. Their own voice is the sound
- **Best for:** You send a clip of a person talking. Words and graphics go beside, over and behind them, and full-screen graphics take over while the voice goes on
- **Sizes:** wide 1920x1080 and reel 1080x1920, 30 fps. Length follows the speech. `--4k` doubles the size.
- **Code:** [`src/templates/SpeakerLaunch.tsx`](../../src/templates/SpeakerLaunch.tsx), shared engine [`src/motion-kit/film.tsx`](../../src/motion-kit/film.tsx)
- **Studied from:** Founder ad with cut-out graphics (68.8 s, about 32 cuts, half person and half full-screen graphics)
- **Say:** "use speaker-launch on the clip I uploaded, reel"

## Scenes

| Wide | Reel |
| --- | --- |
| ![Storyboard](./storyboard.png) | ![Reel storyboard](./storyboard-reel.png) |

| kind | What you see | Use it for | Most items |
| --- | --- | --- | --- |
| `clip` (person) | The clip alone, edge to edge | Written by `film.mjs grade` | - |
| `person` (person) | Just the person, with captions word by word | A line that needs their face. Keep it under 3 s | - |
| `side` (person) | Lines of words slide in beside the head like a staircase. mood: left, right or both. " / " breaks a line | The workhorse. 3 to 7 words they really say | - |
| `behind` (person) | One giant word stands behind the head, cut out properly. sub = small line under | The strongest word in the film. Once, at most twice | - |
| `chips` (person) | Words with a strip of tiles that fills up | Naming 2 to 5 parts, tools or skills | 5 |
| `rows` (person) | A list beside the head, one row steps forward. value = which row, "Name\|note" | A funnel, a process, or the one that matters | 5 |
| `alert` (person) | The accent word gets a solid box, a ticket slides in with value and sub | A loss, a warning, a count that is true | - |
| `frames` (person) | White-framed pictures slide in beside the person | Their real work or screenshots | - |
| `title` | Full screen: words start far too big and settle. mood "light" for white | The claim, the turn, the name | - |
| `cards` | Full screen: up to 3 cards. "Label\|34%\|note" or "Label\|482\|180,240,482" draws the chart | Figures they gave you | 3 |
| `globe` | Full screen: a dotted globe rises, items land on it as pins | Places, channels, audience | 6 |
| `tile` (person) | Full screen: the person shrinks to a live tile in a row of others. "Top / *bottom*" | Where they fit in, tools they work with | 4 |
| `screen` | Full screen: a monitor plays images, or items as slides | Showing the work | 6 |
| `docs` | Full screen: pages stack up. "Title\|one line" | A method, a plan, what you get | 5 |
| `number` | Full screen: value counts up | One true figure | - |
| `end` | The button grows, is pressed, the name lands | Always last | - |

**Usual order:** `side > title > chips > behind > rows or cards > person > docs > side > end`. Drop any scene that has nothing true to say, and do not use the same order every time.

## Get the best out of it

- Change the picture every 2 to 3 seconds. Never two on-camera scenes of the same kind in a row.
- About half the film is the person, half is full screen. The voice never stops in between.
- On-screen words are words they say, in the same order: then each one lands as it is spoken.
- Show their face within the first 2 seconds and again right before the end.
- Borrow scenes from other templates for the full-screen half: "cursor-canvas/prompt", "boardroom/chart".

**Avoid**

- Text over the eyes or mouth
- Repeating the whole sentence on screen: pick the 3 to 7 words that matter
- Changing how the person looks. Colour, light and blur only when asked, faces are never retouched

## Fill it in

```powershell
node scripts/film.mjs person <name> "what I want to edit/<clip>.mp4" --reel
```

The clip is only read, never changed. The command finds every spoken word, trims long pauses, cuts the person out and writes a draft `projects/<name>/film.json`. Then make the draft good:

1. Read each scene's `said`. Choose the kind that shows that idea, and fill `text` with 1 to 7 of those words, in the order they are said.
2. Keep `clip` and `sec` in step: each scene starts where the last one ended. To cut a part of the speech, delete that scene. To move a cut, change `sec` here and `clip` in the next one.
3. Misheard words are fixed in `projects/<name>/person.json` (captions and timing read from it). For another language add `--lang te`, `--lang hi`, `--lang ta`.
4. Any scene can also be AI voice: leave out `clip` and write `say`. Person and script then share one film.

**Cinematic?** When they ask for it add `--look film-print --blur soft`, or later `node scripts/film.mjs look <name> film-print --blur soft`. Light on the face (`--light split`) only when they ask for it. All looks, LUTs and lights: [`cinematic-look`](../../.agents/skills/cinematic-look/SKILL.md).

Set `brand` (name, tagline, url, cta, logo, accent, accent2, ink).
