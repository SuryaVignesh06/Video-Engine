# Boardroom (`boardroom`)

![Mockup](./preview.png)

Cool paper white, deep ink and one hot colour in flat blocks. Big type set hard left, hairlines, figures that count, sheets that change as six sliding columns.

- **You give:** a script or just the subject. The voice is made for you, or use your own recording
- **Best for:** Company profiles, reports, investor and client updates, B2B services, consulting, real estate, finance; made for 16:9
- **Sizes:** wide 1920x1080 and reel 1080x1920, 30 fps. Length follows the scenes. `--4k` doubles the size.
- **Code:** [`src/templates/Boardroom.tsx`](../../src/templates/Boardroom.tsx), shared engine [`src/motion-kit/film.tsx`](../../src/motion-kit/film.tsx)
- **Studied from:** Original design: Swiss grid and annual-report layout
- **Say:** "boardroom film for our construction company, 16:9"

## Scenes

| Wide | Reel |
| --- | --- |
| ![Storyboard](./storyboard.png) | ![Reel storyboard](./storyboard-reel.png) |

| kind | What you see | Use it for | Most items |
| --- | --- | --- | --- |
| `cover` | Title bottom left, picture or colour blocks right. sub = small line | Open | - |
| `statement` | Huge words on dark ink with a bar of accent | The point, the promise | - |
| `agenda` | Numbered rows, a block of colour moves down them | What is coming, services, steps | 6 |
| `figures` | Up to 4 colour panels. "Label\|1,240" | Results that are true | 4 |
| `chart` | Bars from zero, last one lit. "Q1\|180" | Growth or change over time | 8 |
| `compare` | The sheet splits. "old\|new", sub "Before\|Now" | Before and after, us and them | 5 |
| `timeline` | A line runs through the years. "2021\|First client" | History, roadmap | 6 |
| `photo` | Picture with a block of words over the corner | People, places, product | - |
| `quote` | Exact words somebody said, sub = who | Only with a real quote | - |
| `number` | One figure across the sheet | One true figure | - |
| `end` | Name, line, call to action, web address | Always last | - |

**Usual order:** `cover > statement > agenda > figures > chart or timeline > compare > photo > end`. Drop any scene that has nothing true to say, and do not use the same order every time.

## Get the best out of it

- One hot colour. Everything else is ink, paper and one cool tone.
- Real photos in images lift this more than anything else.
- Numbers only as the user gave them, with their unit.

**Avoid**

- Rounded, bubbly brands: use glass-launch or cutout-pop
- Two data sheets in a row without a sentence between them

## Fill it in

```powershell
node scripts/film.mjs new <name> boardroom --wide --script my-script.txt
```

`--script` splits the text into scenes with the words, spoken line and length filled in. Leave it out to start from the sample. Then edit `projects/<name>/film.json`: set `brand`, and give each scene the kind that shows its idea, with `items` and `images`.

Each scene has `kind`, `text` (with `*stars*` round the accent word) and `sec`. `say` is the spoken line: `film.mjs voice` records it, sets `sec` and lands each word when it is spoken. Scenes from other scene-list templates work here too, for example `"kind": "dark-keynote/bento"`.
