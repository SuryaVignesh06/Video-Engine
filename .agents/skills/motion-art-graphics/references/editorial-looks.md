# Editorial Looks: Twelve Worlds You Can Name

Each look is a complete world: ground, ink, one accent, one type pair, one
physical material. Choose one per film. All of them exist as working templates
(`templates/INDEX.md`), so start from the code and change the words.

## 1. Choose a look

| If the film is about | Use | Because |
| --- | --- | --- |
| a personal hook on camera | `depth-text` | words share the room with the speaker |
| a story with a turning point | `founder-story` | cuts at word speed, prints, one violet |
| a podcast or coaching clip | `podcast-glow` | condensed glow behind the head |
| a funny or painful everyday story | `chat-pop` | bubbles, folder, map, list |
| an expensive offer | `dark-funnel` | silver line work, one green dot |
| a serious biography or finance | `crimson-paper` | two inks, engraving, handwriting |
| income, mistakes, "do this instead" | `money-card` | cards, cross and tick, hidden answers |
| growth over time | `purple-climb` | camera rides the line |
| A against B | `versus-gauge` | one dial for the whole argument |
| one huge achievement | `big-number` | number fills the frame, then gets named |
| a price or a package | `offer-blue` | one hue in three tints |
| a messy process that needs one system | `orbit-system` | orbits, then one circuit |

## 2. Material recipes

**Studio wall (white films).** Never flat white. Radial from `#FBFBFA` in the
centre to a grey corner. One soft shadow direction.

**Dark field (night films).** Near-black with a slight hue, one wide off-centre
glow. No stars, no grid, no particles.

**Two-ink print.** Greyscale, contrast up a little, sepia 18-42%, then set on a
solid block of the ink colour. The subject may break the top edge of the block.

**Engraving.** Line work only at 24-30% opacity in a warm grey. It gives a place
or an institution without a stock photo.

**Print and polaroid.** White border, small rotation up to 6 degrees, shadow
wider than it is dark. Enters overexposed and cools in 0.4 s. Behind it, the same
photo blown up, blurred and black-and-white.

**Pen.** One line weight in the whole film. It circles, strikes, points or adds
three to five words. Use `Pen`, `PenCircle`, `Squiggle` and `TypeOn` with the
hand font. The pen is the emotion, the type is the fact.

**Marker.** Solid block behind one to three words, drawn left to right,
stop-start like a hand. The text is readable before the marker arrives.

**Glass.** Only over footage. Light border on top, inner highlight, faint tint of
the accent. Never on a white wall.

**Ghost word.** The key word at 5-6% ink, four to six times bigger, moving slowly
against the foreground.

**Giant word behind the head.** Soft by 2 px, slightly glowing, 60-80% of the
frame width. The head covers one or two letters, never the first.

## 3. Type pairs

| Voice | Fact | Feeling |
| --- | --- | --- |
| Modern | InterTight 600-700, -0.05em | Instrument Serif italic, 1.2-1.6x |
| Narrator | Host Grotesk 500-600 | the same font in the accent colour |
| Power | Bebas Neue | Pinyon Script, up to four words |
| Paper | InterTight 700 in the ink colour | Reenie Beanie |
| Press | Source Serif 4 | marker in the accent colour |

Fonts are in `KIT_FONTS` (`src/motion-kit/fonts.ts`). Never more than two in one
scene.

## 4. Composition

- Small line, big line, left edges aligned. Centre the pair, not each line.
- Leave one side of the frame empty for the next object, not for decoration.
- Shots alternate between full frame, close and wide. Never the same twice.
- Keep a persistent item (subtitle, dial, timeline) in the same place for the
  whole film.
- In a set of three, two are alike and the third breaks the pattern.

## 5. Purple and blue

The studio rule against blue-purple gradients is about the default look nobody
chose. Purple, violet and blue are fine when they come from the brand or from a
named template, with one hue, a dark or white ground, and a reason. Then run the
QA gate with `--allow-blue-purple "template palette"` and say so.

## 6. Mixing templates

Every scene is exported, so scenes can be combined. When you do:

1. One ground family and one accent for the whole film.
2. One type pair.
3. At most three source templates.
4. A real seam between them (see section 5 of
   [word-speed-editing.md](../../motion-graphics/references/word-speed-editing.md)).
