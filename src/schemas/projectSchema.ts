import { z } from 'zod';

export const ArchetypeIdSchema = z.enum([
  'clean_saas',
  'editorial_aura',
  'dark_3d_data',
  'kinetic_agency',
  'cinematic_film',
]);

export const SfxCueSchema = z.object({
  name: z.string(),
  timeSec: z.number(),
  gainDb: z.number().default(-14),
});

export const StoryboardBeatSchema = z.object({
  id: z.string(),
  startSec: z.number(),
  endSec: z.number(),
  aRollState: z.enum(['full', 'punch_in', 'pip', 'hidden']),
  zoomScale: z.number().default(1),
  behindSubjectTitle: z.string().nullable().optional(),
  behindSubjectSubtitle: z.string().nullable().optional(),
  foregroundUi: z
    .enum(['none', 'glass_stat', 'waveform', 'cursor_cta', 'caption_focus', 'word_wall'])
    .default('caption_focus'),
  metricLabel: z.string().nullable().optional(),
  metricValue: z.string().nullable().optional(),
  captionText: z.string(),
  transition: z.enum(['cut', 'whip_pan', 'macro_zoom', 'aura_morph', 'mask_wipe']).default('cut'),
  audioLeadSec: z.number().optional(),
  audioTailSec: z.number().optional(),
  microPauseSec: z.number().optional(),
  goboStyle: z.enum(['none', 'blinds', 'foliage', 'slash']).optional(),
  letterbox: z.boolean().optional(),
  sfx: z.array(SfxCueSchema).default([]),
});

export const BeatSheetSchema = z.object({
  projectTitle: z.string(),
  archetype: ArchetypeIdSchema,
  fps: z.number().default(60),
  width: z.number().default(1920),
  height: z.number().default(1080),
  totalDurationSec: z.number(),
  aRollPath: z.string().nullable().optional(),
  mattePath: z.string().nullable().optional(),
  beats: z.array(StoryboardBeatSchema),
});

export const ShowcasePropsSchema = z.object({
  brandName: z.string().default('ANTIGRAVITY'),
  metricStart: z.number().default(94536),
  metricEnd: z.number().default(813254),
});

export type ArchetypeId = z.infer<typeof ArchetypeIdSchema>;
export type StoryboardBeat = z.infer<typeof StoryboardBeatSchema>;
export type BeatSheet = z.infer<typeof BeatSheetSchema>;
export type ShowcaseProps = z.infer<typeof ShowcasePropsSchema>;
