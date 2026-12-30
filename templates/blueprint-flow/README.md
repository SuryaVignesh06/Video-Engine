# Blueprint Flow (`blueprint-flow`)

![Mockup](./preview.png)

Strong blue drawing paper with a white grid. Lines draw themselves, plates fill as they are reached, a yellow dot leads the eye, and the camera travels from one part of the drawing to the next.

- **You give:** a script or just the subject. The voice is made for you, or use your own recording
- **Best for:** Explaining how something works: processes, logistics, software, engineering, education, onboarding; made for 16:9
- **Sizes:** wide 1920x1080 and reel 1080x1920, 30 fps. Length follows the scenes. `--4k` doubles the size.
- **Code:** [`src/templates/BlueprintFlow.tsx`](../../src/templates/BlueprintFlow.tsx), shared engine [`src/motion-kit/film.tsx`](../../src/motion-kit/film.tsx)
- **Studied from:** Original design: one large technical drawing the camera travels over
- **Say:** "blueprint-flow on how our delivery works"

## Scenes

| Wide | Reel |
| --- | --- |
| ![Storyboard](./storyboard.png) | ![Reel storyboard](./storyboard-reel.png) |

| kind | What you see | Use it for | Most items |
| --- | --- | --- | --- |
| `question` | Words inside a measured frame | Open with the question people ask | - |
| `flow` | Stops in a row, the camera follows a dot, then pulls back | A process | 5 |
| `loop` | A circle that keeps turning through its items | A cycle | 6 |
| `layers` | A stack opens up. Top item first | What sits underneath | 5 |
| `split` | One box feeds many. text = the box | One source, many places | 6 |
| `chart` | A plotted line with the last point called out. "Mon\|9" | Change over time | 8 |
| `checks` | Boxes ticked by hand | What you get | 5 |
| `number` | A figure with a dimension line | One true figure | - |
| `end` | Name in a drawn frame, button fills | Always last | - |

**Usual order:** `question > flow > layers or split > loop > chart > checks > end`. Drop any scene that has nothing true to say, and do not use the same order every time.

## Get the best out of it

- Say the step as the dot reaches it.
- Items are 1 or 2 words. The voice carries the detail.
- ink is the paper colour here: keep it strong and mid-dark.

**Avoid**

- A light ink colour: white lines need contrast
- Feelings and stories: use pixel-story

## Fill it in

```powershell
node scripts/film.mjs new <name> blueprint-flow --wide --script my-script.txt
```

`--script` splits the text into scenes with the words, spoken line and length filled in. Leave it out to start from the sample. Then edit `projects/<name>/film.json`: set `brand`, and give each scene the kind that shows its idea, with `items` and `images`.

Each scene has `kind`, `text` (with `*stars*` round the accent word) and `sec`. `say` is the spoken line: `film.mjs voice` records it, sets `sec` and lands each word when it is spoken. Scenes from other scene-list templates work here too, for example `"kind": "dark-keynote/bento"`.
