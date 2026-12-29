# Art Style Recipes & 9 Explainer Animation Grammars

Distilled from `alchaincyf/huashu-art-motion` (`references/风格配方/INDEX.md` &
`09-视频动画语法.md`), mapped to our Remotion + TypeScript + Canvas/SVG/Three.js
engine. Always recompose fresh for the user's subject — never copy reference
room layouts.

## 1. Nine Explainer Animation Grammars

| Grammar | Core Visual Language | Camera Tone | Best For | Closest Workspace Template |
| --- | --- | --- | --- | --- |
| **`y1` Kurzgesagt** | Bold flat vector worlds, crisp shadows, `k75` easing, rich scale zooms | Smooth wide ↔ macro | Science, systems, big-picture explainers | `EngineShowcase` |
| **`y2` Vox Collage** | Tactile paper table, printed cutouts (`12fps` step), dashed arrows, highlighter wipes, `longTail` pan | Investigative desk glides | Journalism, essays, founder breakdowns, history | `founder-paper-cutout` / `BeyondOneCollageReel` |
| **`y3` Whiteboard** | Ink strokes drawing live on warm paper, `smooth5` easing, concrete metaphors | Steady hold while drawing, glide to next cluster | Mechanisms, step-by-step teaching, process flows | Custom SVG `strokeDashoffset` |
| **`y4` Storytime** | Expressive warm scenes, `24fps` stepped reactions, VO-driven punch-ins | Steady + crisp beat cut-ins | Personal anecdotes, comedic hooks, creator stories | `diwali-zspace-cinema` |
| **`y5` Kinetic Type** | Giant high-contrast typography, `slamScale` + `springHz`, beat-locked cuts | Whip pans, color-field flips | Hooks, agency reels, manifestos, brand intros | `kinetic-agency-reel` / `monochrome-growth-editorial` |
| **`y6` Presenter Explainer** | Talking-head A-roll + floating HUD cards, split-screen, above-head hooks | Steady A-roll + motivated `1.1×` emphasis | Reels/Shorts tutorials, educational talking-head | `creator-talking-head-hud` |
| **`t1` 3Blue1Brown** | Dark slate/chalk board, `smooth5` mathematical morphs, glowing focal curves | Slow calm glides, holds to read | Math, AI/ML concepts, algorithms, logic derivations | `dark_3d_data` archetype |
| **`t2` Keynote UI** | Airy Apple/Linear bento grids, macro cursor clicks, 3D tilted device planes | Screen-studio zoom (`1.6–3×`) | SaaS demos, product launches, ecosystem tours | `apple-ecosystem-ui` |
| **`t3` Finance Chart** | Clean tabular numerals, zero-baseline bar/line draws, event callout pins | Steady hold while data draws | Growth metrics, earnings, comparisons, ROI | `DataTicker` + `t3` palette sync |

## 2. Fine-Art Material Layers (Transferable to Any Subject)

Best for giving a brand film, explainer, or essay an **unmistakable handcrafted
signature** (every layer—background, props, typography—shares the medium!):

| Style | Core Procedural Renderer / Technique | Living Motif Motion | Avoid This Pitfall |
| --- | --- | --- | --- |
| **Post-Impressionism (Van Gogh)** | Directional flow-field brush strokes (3 passes) + impasto ridges | Swirling skies, halo rings pulsing, flame-like stroke flicker | Heavy per-frame compute — cache static bg layers |
| **Impressionism (Monet / Renoir)** | Short pastel dabs, broken water reflections, warm/cool color bounce | Shimmering water ripples, swaying foliage, drifting clouds | Don't shatter faces/hands with oversized dabs |
| **Pointillism (Seurat)** | Optical color mixing: juxtaposed complementary pure dots | Gentle luminance breathing, dot crystallization transitions | Avoid overly rigid mathematical grids |
| **Ghibli Watercolor** | Transparent pigment washes, wet-edge blooms, crescent cel shadows | Wind-billowed curtains, rippling grass fields, dappled leaf light | Keep foreground characters painted with matching edge softness |
| **Chinese Ink Wash (`Shui-Mo`)** | Tapered brush dry-stroke (`feibai`), blurred ink bleed, generous negative space + red seal | Self-writing opening strokes, spreading ink wash | Never pair stiff sharp vector characters with soft ink |
| **Pop Art (Lichtenstein)** | Halftone Ben-Day dot pattern, thick uniform black ink outlines | 4-panel Warhol color flips, jittering onomatopoeia bursts | Use punchy restraint — 1 hero palette flip per beat |
| **8-Bit Pixel Art** | Low-res crisp canvas (`240×135` scaled nearest-neighbor), strict 14-color palette | `12–15fps` stepped idle bounce, blinking HUD hearts/icons | Keep 1px outlines clean; zero smooth anti-aliased text |
| **Constructivism** | Angled red wedge + stark black circle + 45° halftone grayscale cutouts | Stamped kinetic manifesto text jumping on beat | Keep geometry bold & diagonal |
| **Bauhaus** | Primary red/yellow/blue pure geometry, modular grids, articulated geometric forms | Rotating compass arms, color-swapping Mondrian blocks | Strict grid alignment |
| **Matisse Paper Cutouts** | Scissor-cut organic silhouettes, subtle pin drop shadows, flat saturated gouache | Gently drifting paper shapes, swaying kelp motifs | Don't muddy crisp cutouts with heavy brush textures |
| **Klimt Gold Leaf / Illuminated** | Brushed metallic gold foil (`#D4A84B/#F7E3A8/#5C3D12`), spiral & eye motifs | Diagonal specular sheen sweep, twinkling dust/gold flakes | Ensure matte shadow contrast so gold truly gleams |
| **Rembrandt Chiaroscuro** | Single directional painted light map multiplied over deep warm shadows | Drifting volumetric dust shafts, slow candle/cloud light shift | Sculpt faces dimensionally (see `cinematic-video-mode`) |
| **Shinkai Light / Golden Hour** | Crisp cumulus clouds, volumetric god-rays, lens bloom, hard cel rim light | Rising light motes, sweeping diagonal sunbeam | Keep interior detail density high enough behind subjects |
| **Haring / Rubberhose / Shadow Puppet** | Thick uniform line / 1930s pie-eye noodle limbs / translucent carved leather | `8–12fps` stepped dancing/flicker, projector flicker | Never overuse random film-scratch noise over readability |
| **Dali Surreal / Hopper Realism** | Soft melting warp & long sheared shadows / crisp hard-edge sunlit wall blocks | Slow drifting sunlight polygon moving across wall/subject | Keep lighting geometry physically consistent |
| **Contemporary Flat Editorial** | Grainy stipple density shading, zero-stroke organic color blocks | Damped secondary follow-through, crisp micro-acting | Avoid soulless corporate clip-art poses |

## 3. Era / Research Expansion List (Cross-Scene Extraction Rule)

Additional researched style directions (Cave art, Egyptian mural, Greek
black-figure, Roman mosaic, Gothic manuscript, Renaissance sfumato, Art Nouveau,
Cubism, Dunhuang mineral fresco, Kusama dots, Picasso Blue Period, Vaporwave,
Early Raytrace CGI, Giotto, Piero, Raphael, Michelangelo, Guardi, Lorenzetti,
Cortona, Pissarro, Sisley, Gauguin, Chagall, Ma Yuan, Persian miniature, South
Park paper-cut, Pixar 3D family, Rick & Morty SVG cartoon):
- Before using any new style, study **3–5 distinct works** for **stroke,
  palette, lighting, and spatial rules** — never trace one painting's literal
  layout. Test 1 representative frame first before building the full timeline.
