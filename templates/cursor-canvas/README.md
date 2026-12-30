# Cursor Canvas (`cursor-canvas`)

![Mockup](./preview.png)

A quiet grey canvas. Named, coloured cursors carry in the words, type the brief, press the button, talk to each other and build the page.

- **You give:** a script or just the subject. The voice is made for you, or use your own recording
- **Best for:** You send a script. Design tools, AI tools, agencies, websites and team products; anything made together on a screen
- **Sizes:** wide 1920x1080 and reel 1080x1920, 30 fps. Length follows the scenes. `--4k` doubles the size.
- **Code:** [`src/templates/CursorCanvas.tsx`](../../src/templates/CursorCanvas.tsx), shared engine [`src/motion-kit/film.tsx`](../../src/motion-kit/film.tsx)
- **Studied from:** Design-plugin launch film played entirely by named cursors (70 s), plus the "Introducing" selection-box image
- **Say:** "cursor-canvas for my design tool, script attached"

## Scenes

| Wide | Reel |
| --- | --- |
| ![Storyboard](./storyboard.png) | ![Reel storyboard](./storyboard-reel.png) |

| kind | What you see | Use it for | Most items |
| --- | --- | --- | --- |
| `title` | Cursors carry the words in, one word gets picked up and nudged | Open, or a big statement | - |
| `brief` | A picture is dropped, the brief types itself beside it. " / " starts a line | The job, the problem, the situation | 1 |
| `prompt` | A dark tool window, the camera dives into the box, sub is typed and sent | AI and search products, or asking for something | 3 |
| `result` | What came out. text = the button that gets pressed. 2 images = before and after | Right after prompt | 1 |
| `board` | A wall of pictures swept up in one selection | Range of work, moods, products | 6 |
| `page` | A web page builds itself: text = giant name, sub = line, items = 3 blocks | Websites, launches, the brand moment | 3 |
| `tools` | A panel of tools, one is pressed. value = which | Features | 8 |
| `chat` | The cursors talk to each other, one line per item | Teamwork, objections, humour | 4 |
| `notes` | Sticky notes are dropped in a row | Three benefits or three problems | 5 |
| `number` | A selected figure counts up | One true figure | - |
| `end` | Name typed, button pressed, the canvas lights up | Always last | - |

**Usual order:** `title > brief > prompt > result > page > chat > tools or board > notes > end`. Drop any scene that has nothing true to say, and do not use the same order every time.

## Get the best out of it

- Every change is done by a cursor. If nothing carries it, cut it.
- Scenes run 2 to 3.5 s with a fast smear between them.
- Real screenshots and product photos in images beat drawn art every time.

**Avoid**

- Made-up people on the cursors. Use "You", roles, or names the user gave
- More than 4 cursors
- A pale accent colour: the button must glow

## Fill it in

```powershell
node scripts/film.mjs new <name> cursor-canvas --wide --script my-script.txt
```

`--script` splits the text into scenes with the words, spoken line and length filled in. Leave it out to start from the sample. Then edit `projects/<name>/film.json`: set `brand`, and give each scene the kind that shows its idea, with `items` and `images`.

Each scene has `kind`, `text` (with `*stars*` round the accent word) and `sec`. `say` is the spoken line: `film.mjs voice` records it, sets `sec` and lands each word when it is spoken. Scenes from other scene-list templates work here too, for example `"kind": "dark-keynote/bento"`.
