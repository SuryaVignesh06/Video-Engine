# Word-Speed Editing: Rules Taken From Real Edits

Measured frame by frame on four reference videos (twelve separate edits). The
source notes, including every line of on-screen text, are in
[reference-video-notes.md](./reference-video-notes.md). The working code is in
`src/motion-kit/` and the 12 kit templates in `templates/`.

Read this file before building any voice-led or talking-head graphic.

## 1. The ten rules

1. **The voice is the timeline.** A word appears when it is spoken, not before
   and not on a fixed stagger. Pass real word times to `Words` (`times={[...]}`).
   With no voice, use 0.14-0.17 s between words.
2. **One idea on screen.** Two to five words at a time. The small line sets up,
   the big line lands under it about 0.25 s later, left edges aligned.
3. **Size carries the meaning.** Big line is 2.5-3.5x the small line. A
   difference under 2x looks like a mistake.
4. **One accent.** One word per sentence changes style: serif italic, colour,
   marker, or pen circle. Pick one of the four.
5. **Every new thing comes from an old thing.** Line to ring, ring to funnel,
   dots to gear, shot to video player. If nothing connects, cut on a word.
6. **Move the camera, keep the object.** One strong object can hold 6-14 s if
   the camera visits a new side of it every 2-4 s.
7. **Containers first, content second.** Card opens, then text types 0.1-0.6 s
   later, icon last.
8. **The face is the anchor.** Slide the face away before a side graphic
   arrives. One word per scene may go behind the head, none across the mouth.
9. **Blur has a job.** It marks distance, speed, or a value not settled yet.
10. **Stop before the point.** A counter that stalls 0.35 s on the milestone, or
    a black slate with one word, beats any effect.

## 2. Timing table

| Move | Time | Curve |
| --- | --- | --- |
| Word in (rise 30-50% of its height, blur 6-12 px to 0) | 0.35-0.55 s | `EASE_OUT_EXPO` |
| Gap between words, no voice | 0.14-0.17 s | |
| Single-word frames in fast narration | 0.15-0.30 s each | cut |
| Word flying from lens to its mark | 0.55 s | `EASE_CAMERA_PULL` (0.08, 0.82, 0.17, 1) |
| Card, bubble or pill in | 0.45-0.60 s | `swiftSpring`, bounce 0.18-0.30 |
| Marker or bar wipe | 0.35-0.55 s | `EASE_OUT_EXPO` |
| Pen circle, strike or arrow | 0.45-0.70 s | slow-fast-slow |
| Counter to its value | 1.6-2.2 s | fast start, long tail |
| Dive or lunge | 0.50-0.75 s | blur only in the middle |
| Whip pan | 0.30-0.60 s | horizontal smear, no vertical blur |
| Negative or white flash | 2-4 frames | linear fade |
| Hold after the last word | 0.5-0.9 s | slow drift, never frozen |

Average shot: 1.2 s in fast narration, 2-4 s in talking-head explainers.

## 3. Depth text (words filmed in the room)

The After Effects recipe: 35 mm camera, words as 3D layers at different
distances, footage pushed far back and scaled up, camera pulling out with a fast
start and a long tail, depth of field on, aperture sets the blur.

The same in code (`DepthWord` in `src/templates/DepthText.tsx`):

```ts
const depth = z + cam;                  // cam grows while the camera pulls out
const scale = 1000 / depth;             // 1000 px focal length = 35 mm on 1920
const blur  = aperture * Math.abs(depth - focus) / depth;
```

- Spread the words over at least three depths, about 700 to 1200.
- Text behind the head needs the alpha clip. Order: footage, text, cut-out, text.
- Grade the room 1-1.5 stops under the face so light text glows by itself.
- To end a scene, move the focus to the last word instead of enlarging it.

## 4. Counters

- Tabular digits, whole frames, no decimals.
- Trailing digits stay blurred until the value settles. Leading digits stay sharp.
- Start at 15-55% of the final value, never at 0 when time is short.
- Name the unit within 0.5 s. A pen note works well.
- Show it full frame, pull back, then highlight. Three separate beats.

## 5. Cuts between scenes

| Seam | Use when |
| --- | --- |
| Hard cut on a word | default for narration |
| Zoom through (scale up, blur, next scene settles) | going into a detail |
| Push up, down or sideways | next step of the same list |
| 3x3 white tile shutter | photo-heavy openings, once per film |
| Black and white flip on each word | reversal: "but", "instead", "wrong" |
| Fade | only between two dark fields |

Never leave an empty frame between scenes: start the next object at the cut.

## 6. Sound

- One main sound per event, its loudest point on the frame the object lands.
  `Hit` in the motion kit does this alignment.
- Small sounds for small things: tick per digit, click per tick box, pop per
  card, thump per big word, impact once per scene.
- Do not give every word a sound. Give it to the word with the accent.

## 7. Check before delivery

- [ ] Frame 0 shows a subject.
- [ ] Every word is sharp for at least 0.4 s, or as long as it is spoken.
- [ ] Nothing important sits in the outer 5% of the frame.
- [ ] Handwriting is not cut off and does not cross other text.
- [ ] A shifted speaker never shows the edge of the footage.
- [ ] Only one accent per sentence and one accent colour per film.
- [ ] Numbers, names, logos and quotes are real or clearly placeholders.
- [ ] `node scripts/template-kit.mjs check <slug>` sheet has been looked at.
