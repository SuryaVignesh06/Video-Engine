import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadPlusJakarta } from '@remotion/google-fonts/PlusJakartaSans';
import { loadFont as loadSyne } from '@remotion/google-fonts/Syne';
import { loadFont as loadPlayfair } from '@remotion/google-fonts/PlayfairDisplay';
import { loadFont as loadJetBrains } from '@remotion/google-fonts/JetBrainsMono';
import { loadFont as loadDMSans } from '@remotion/google-fonts/DMSans';
import { loadFont as loadPoppins } from '@remotion/google-fonts/Poppins';
import { loadFont as loadBricolage } from '@remotion/google-fonts/BricolageGrotesque';
import { loadFont as loadMontserrat } from '@remotion/google-fonts/Montserrat';
import { loadFont as loadPinyonScript } from '@remotion/google-fonts/PinyonScript';
import { loadFont as loadCaveat } from '@remotion/google-fonts/Caveat';
import { loadFont as loadNotoSansTelugu } from '@remotion/google-fonts/NotoSansTelugu';
import { loadFont as loadTiroTelugu } from '@remotion/google-fonts/TiroTelugu';

export const inter = loadInter('normal', { weights: ['400', '500', '600', '700'], subsets: ['latin'] });
export const plusJakarta = loadPlusJakarta('normal', { weights: ['500', '600', '700', '800'], subsets: ['latin'] });
export const syne = loadSyne('normal', { weights: ['600', '700', '800'], subsets: ['latin'] });
export const playfair = loadPlayfair('italic', { weights: ['500', '600', '700'], subsets: ['latin'] });
export const jetbrains = loadJetBrains('normal', { weights: ['400', '500', '600'], subsets: ['latin'] });
export const dmSans = loadDMSans('normal', { weights: ['400', '500', '600', '700', '800'], subsets: ['latin'] });
export const poppins = loadPoppins('normal', { weights: ['400', '500', '600', '700', '800'], subsets: ['latin'] });
export const bricolage = loadBricolage('normal', { weights: ['600', '700', '800'], subsets: ['latin'] });
export const montserrat = loadMontserrat('normal', { weights: ['400', '500', '600', '700'], subsets: ['latin'] });
export const pinyonScript = loadPinyonScript('normal', { weights: ['400'], subsets: ['latin'] });
export const caveat = loadCaveat('normal', { weights: ['400', '500', '600'], subsets: ['latin'] });
export const notoSansTelugu = loadNotoSansTelugu('normal', { weights: ['500', '600', '700', '800'], subsets: ['telugu', 'latin'] });
export const tiroTelugu = loadTiroTelugu('italic', { weights: ['400'], subsets: ['telugu', 'latin'] });
export const tiroTeluguNormal = loadTiroTelugu('normal', { weights: ['400'], subsets: ['telugu', 'latin'] });

export const FONT_FAMILIES = {
  inter: inter.fontFamily,
  plusJakarta: plusJakarta.fontFamily,
  syne: syne.fontFamily,
  playfair: playfair.fontFamily,
  jetbrains: jetbrains.fontFamily,
  dmSans: dmSans.fontFamily,
  poppins: poppins.fontFamily,
  bricolage: bricolage.fontFamily,
  montserrat: montserrat.fontFamily,
  pinyon: pinyonScript.fontFamily,
  caveat: caveat.fontFamily,
  notoTelugu: notoSansTelugu.fontFamily,
  tiroTelugu: tiroTelugu.fontFamily,
  tiroTeluguNormal: tiroTeluguNormal.fontFamily,
} as const;
