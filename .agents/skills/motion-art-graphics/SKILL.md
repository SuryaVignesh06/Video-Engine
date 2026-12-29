---
name: motion-art-graphics
description: >-
  Use this skill when creating artistic, editorial, stylized, illustrated, or
  explainer animations in code — including fine-art traditions (Van Gogh
  impasto, Monet ripples, Bauhaus, Constructivism, Ink Wash, Klimt gold leaf,
  Matisse cutouts, Ghibli watercolor, 8-bit pixel, Rembrandt chiaroscuro,
  Pop Art, Vaporwave, Shinkai light, etc.) and 9 explainer animation grammars
  (3Blue1Brown, Keynote UI, Finance Chart, Kurzgesagt, Vox Collage, Whiteboard,
  Storytime, Kinetic Type, Presenter Explainer). Distilled from
  `alchaincyf/huashu-art-motion` and adapted natively to Remotion 4 + TypeScript
  + `src/design-system/palettes.ts` + FFmpeg QA.
---

# Motion Art Graphics & Explainer Grammars

Create **living, handcrafted, style-faithful code animations** — never static
image slideshows, never mixed-style collages, never generic AI blue-purple
gradients. Every style defines brushstrokes/textures, palette logic, lighting,
spatial depth, and continuous living motifs.

## Reference Library (Progressive Disclosure)

- 36 implemented + 17 research fine-art style recipes & all 9 explainer
  grammars mapped to our templates:
  [art-styles-and-explainer-grammars.md](./references/art-styles-and-explainer-grammars.md)
- **Twelve named editorial looks** (which one to pick, paper, print, pen,
  marker, glass and engraving recipes, type pairs, mixing rules):
  [editorial-looks.md](./references/editorial-looks.md)
- All 8 cohesive 6-key palettes, WCAG contrast helpers, camera-as-punctuation
  durations, finishing presets, and anti-slideshow QA rules:
  [palettes-camera-and-qa.md](./references/palettes-camera-and-qa.md)
- Commercial launch films & punch-up rhythm:
  [motion-graphics SKILL.md](../motion-graphics/SKILL.md)
- Theatrical live-action lighting & cinema captions:
  [cinematic-video-mode SKILL.md](../cinematic-video-mode/SKILL.md)

## 1. Lock 3 Lines BEFORE Writing Any Code

Every film starts with a short **Storyboard Shot Table** (`Time | Concrete Object (Noun) | Action (Verb) | Camera Move | On-Screen Text (≤ 8 words) | Technique`), preceded by a strict **3-line Style Lock**:
1. **Art Style:** One single sentence — *whole film uses this single visual language*.
2. **Palette:** One named 6-key palette from `src/design-system/palettes.ts`
   (`paper`, `poster`, `ink`, `navy`, `bauhaus`, `snow`, `wood`, `chalk`) or
   3–6 explicit hex codes, or the palette of a named template in `templates/` —
   **zero unmotivated blue-purple / neon-violet gradients**.
3. **Character Policy:** Either `none`, `hands & silhouettes only`, real/AI
   generated frame cutouts, or explicit flat-cartoon SVG (only for South Park /
   Rick & Morty style briefs). Never generic coded stick-people or smiley faces
   on coins/balls/icons.

## 2. Six Failure Modes to Eliminate (Check Before Build & Before Delivery)

1. **PPT Flip-Deck:** Fixed headers/page numbers, bullet fade-ins, identical
   camera move on every shot, ending on a centered quote card.
   *Fix:* Remove slide chrome; one visual event per shot; vary camera moves;
   end on a concrete physical action of the main subject/object.
2. **Copying Demo Layouts:** Reusing reference coordinates/rooms/characters.
   *Fix:* Extract *rendering method, brushwork, palette, and motion law* —
   recompose fresh for the user's subject.
3. **Abstract Words With No Concrete Object:** A row with only text + generic
   icon. *Fix:* Every shot needs a concrete **noun + verb** (if you can't draw
   an object doing something, rewrite the beat).
4. **Dead Background / Empty Frame:** Large flat void with a tiny center widget,
   or `≥ 0.3 s` empty/solid frames mid-film. *Fix:* Subject fills `≥ 50%` of
   frame; background reflects the world; keep protagonist/hero object in frame.
5. **Re-drawing Real Material in Code:** Fake UI rectangles when real
   screenshots, photos, or footage exist. *Fix:* Frame real material full-bleed
   or as printed collage cards; code handles annotation, highlighting, camera.
6. **Instant AI Slop Look:** Blue-purple gradients, starry violet voids, neon
   cyan/purple, mixing 5 unrelated art styles in one film, smiling blobs.
   *Fix:* One palette + one medium pass across *every* layer — characters and
   props must share the same grain/stroke/light as the background.

## 3. Director Rules: Camera & Living Art

- **Camera is punctuation, not decoration.** Ask 3 questions before every move:
  *(1) Where should the eye look? (2) Is this a transition or an accent?
  (3) What was the previous camera move?*
- **Hold still when readable.** If real footage, a drawing line, or text is
  already animating/being read, keep the camera steady.
- **Slow for transitions, fast for accents:**
  - Transitions: `push 0.9 s`, `glide 0.7 s`, `pull 1.1 s` (`CAMERA_TIMING`).
  - Accents (rationed!): `punch 0.28 s`, `pan 0.30 s`, `slam 0.17 s` — save
    strictly for reveals, reversals, key stats, and punchlines.
  - **Come-and-go rule:** Never run 3 consecutive zoom-ins! Pull out, pan, or
    hard-cut scale between pushes.
- **Living Art Exception:** In fine-art scenes (Van Gogh, Monet, Ink Wash,
  Klimt, Ghibli), *the painting itself must stay alive*: **1 primary action +
  2 looping motif motions per scene** (swirling sky, flickering candlelight,
  drifting lotus/dust, rippling water, shimmering gold leaf) — never static
  images crossfading!
- **Real-material rule:** When moving collage cutouts/paper/hand-drawn strokes
  inside a `60fps` film, quantize prop motion to `12fps` (`stepTime(f, fps, 12)`)
  or `24fps` while keeping camera pans silky smooth at `60fps`.
- **Single-clip grammar limit:** Keep any single parametric explainer section
  under **`8 s`**; split longer concepts into fresh compositions/scales. Use at
  most **2 explainer grammars** inside one cohesive film sharing one palette.

## 4. Build & QA Workflow

1. Write the 3-line lock + shot table (`2–6 s`/shot; text-dominant shots `≤ 30%`;
   opening 3 s = concrete mini-scene, *not* a static title card).
2. If exploring a brand-new visual direction, pitch **3 different compositions**
   (not recolors) before committing.
3. Build in JavaScript/TypeScript Remotion (`src/templates/` or
   `src/compositions/`) using `src/design-system/palettes.ts` (one 6-key theme
   for *every* scene) + `src/design-system/physics.ts` + unified `FINISH_PRESETS`
   (`soft`, `film`, `punch`, `clean`).
4. Apply subtle optical finishing (`noise=alls=4:allf=t+u` + warm halation) in
   one unified FFmpeg pass so background, props, characters, and typography live
   in the exact same physical medium.
5. Run `npm run typecheck`, inspect key stills (`read_file`), and run
   **`node scripts/qa_gate.mjs output/<name>/<name>.mp4`** (flags empty mid-film
   frames, blue-purple AI-slop ratio `> 30%`, static holds, loudness/peak, and
   writes a visual contact sheet). Watch mentally at 1× for rhythm & cohesion.
