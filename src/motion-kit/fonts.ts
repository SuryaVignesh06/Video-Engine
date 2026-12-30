import { loadFont as loadInterTight } from '@remotion/google-fonts/InterTight';
import { loadFont as loadInstrumentSerif } from '@remotion/google-fonts/InstrumentSerif';
import { loadFont as loadBebas } from '@remotion/google-fonts/BebasNeue';
import { loadFont as loadReenie } from '@remotion/google-fonts/ReenieBeanie';
import { loadFont as loadHost } from '@remotion/google-fonts/HostGrotesk';
import { loadFont as loadSourceSerif } from '@remotion/google-fonts/SourceSerif4';
import { FONT_FAMILIES } from '../design-system/fonts';

const latin = ['latin'] as ['latin'];

/** The five voices measured in the reference set, plus the two already in the engine. */
export const KIT_FONTS = {
  /** Tight grotesque: 80% of all on-screen words. Always -0.045em tracking. */
  sans: loadInterTight('normal', { weights: ['300', '400', '500', '600', '700', '800'], subsets: latin }).fontFamily,
  /** Emotional / emphasised word. Always italic, always 1.2-1.6x the sans size. */
  serif: loadInstrumentSerif('italic', { weights: ['400'], subsets: latin }).fontFamily,
  /** Condensed caps for podcast titles that sit behind the speaker. */
  condensed: loadBebas('normal', { weights: ['400'], subsets: latin }).fontFamily,
  /** Pen notes, always with a squiggle or circle. */
  hand: loadReenie('normal', { weights: ['400'], subsets: latin }).fontFamily,
  /** Wide neutral grotesque for documentary narration. */
  narrator: loadHost('normal', { weights: ['400', '500', '600'], subsets: latin }).fontFamily,
  /** Newspaper / press-release body. */
  article: loadSourceSerif('normal', { weights: ['400', '700'], subsets: latin }).fontFamily,
  script: FONT_FAMILIES.pinyon,
} as const;
