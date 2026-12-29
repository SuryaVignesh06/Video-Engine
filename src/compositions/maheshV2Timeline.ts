/**
 * Mahesh Day 1 v2 — Light Editorial Theme, Reference-Matched Side-Anchored
 * 3-Tier Tenglish/English Captions, Icon Pill Stack, Glass Numeric Badges & Transitions.
 *
 * Logical canvas: 1920x1080 rendered at `--scale=2` => TRUE NATIVE 3840x2160 (4K 16:9)!
 */

export const V2_FPS = 30;
export const V2_LOGICAL_W = 1920;
export const V2_LOGICAL_H = 1080;
export const V2_CUT_DURATION = 39.602;
export const V2_END_CARD_DURATION = 3.0;
export const V2_TOTAL_DURATION = V2_CUT_DURATION + V2_END_CARD_DURATION; // 42.602s
export const V2_TOTAL_FRAMES = Math.round(V2_TOTAL_DURATION * V2_FPS); // 1278

export interface V2Palette {
  bg: string;
  bgEdge: string;
  surface: string;
  ink: string;
  sub: string;
  lime: string;
  limeDeep: string;
  limeGlow: string;
  coral: string;
  teal: string;
}

// Bright tactile daylight editorial palette inspired by reference video's lime accents
// adapted cleanly for a LIGHT theme (zero purple/blue AI slop!).
export const V2_PALETTE: V2Palette = {
  bg: '#F4F1EA',
  bgEdge: '#E6E0D3',
  surface: 'rgba(255, 255, 255, 0.78)',
  ink: '#161A14',
  sub: '#575E54',
  lime: '#C9F227',       // Signature reference chartreuse-lime pop!
  limeDeep: '#4B7D00',   // High-contrast lime for ink on alabaster
  limeGlow: 'rgba(182, 232, 20, 0.42)',
  coral: '#D94B38',      // Subtle editorial crimson for "Failures / Downs"
  teal: '#1F6E66',       // Grounded India/AI blueprint accent
};

export interface V2CaptionCard {
  id: string;
  startSec: number;
  endSec: number;
  side: 'left' | 'right';
  badge?: string;        // Glass-outlined reference number card e.g. "01"
  badgeSub?: string;     // Tiny label under number card e.g. "INTRO"
  topLine: string;       // Tier 1: small clean sans
  heroLine: string;      // Tier 2: BOLD phrase on lime highlighter swipe
  bottomLine: string;    // Tier 3: subtle context line (all Tenglish/English!)
  tone?: 'lime' | 'coral' | 'teal';
  showArrow?: boolean;
}

// 100% Romanized Tenglish / English — exact 3-tier reference video caption style!
export const V2_CAPTIONS: V2CaptionCard[] = [
  // M1: 0.00 - 6.534 (side-right balanced against left icon stack!)
  {
    id: 'v2_c01',
    startSec: 0.12,
    endSec: 2.1,
    side: 'right',
    badge: '01',
    badgeSub: 'INTRO',
    topLine: 'Hi mama, myself',
    heroLine: 'MAHESH',
    bottomLine: '20 yr old average B.Tech student ni',
    tone: 'lime',
  },
  {
    id: 'v2_c02',
    startSec: 2.15,
    endSec: 4.25,
    side: 'right',
    badge: '01',
    badgeSub: 'DAY ONE',
    topLine: 'Average student from',
    heroLine: 'B.TECH TO AI',
    bottomLine: 'Zero shortcuts · building real',
    tone: 'lime',
  },
  {
    id: 'v2_c03',
    startSec: 4.3,
    endSec: 6.45,
    side: 'right',
    topLine: 'First time na journey share cheyadaniki',
    heroLine: 'CAMERA MUNDUKU',
    bottomLine: 'Step one starts right here',
    tone: 'lime',
    showArrow: true,
  },

  // 2: 6.534 - 13.201 (profile looking right -> captions sit cleanly on RIGHT!)
  {
    id: 'v2_c04',
    startSec: 6.62,
    endSec: 8.48,
    side: 'right',
    badge: '02',
    badgeSub: 'HONESTY',
    topLine: 'Nijam cheppalante koncham',
    heroLine: 'NERVOUS GAANE UNDI',
    bottomLine: 'Honestly, it feels scary at first',
    tone: 'coral',
  },
  {
    id: 'v2_c05',
    startSec: 8.54,
    endSec: 11.2,
    side: 'right',
    topLine: 'Kothaga start cheste',
    heroLine: 'EM ANUKUNTARU?',
    bottomLine: 'Chusevaallu em anukuntaru ani',
    tone: 'coral',
  },
  {
    id: 'v2_c06',
    startSec: 11.26,
    endSec: 13.12,
    side: 'right',
    topLine: 'Navvutara ane thoughts',
    heroLine: 'CHAALA SAARLU VACHAYI',
    bottomLine: 'Still, I refused to stay silent',
    tone: 'coral',
  },

  // M3: 13.201 - 16.834 (turning point!)
  {
    id: 'v2_c07',
    startSec: 13.28,
    endSec: 15.16,
    side: 'left',
    badge: '03',
    badgeSub: 'SHIFT',
    topLine: 'Inni rojulu just',
    heroLine: 'AALOCHINCHADAME',
    bottomLine: 'Overthinking kept me waiting',
    tone: 'teal',
  },
  {
    id: 'v2_c08',
    startSec: 15.2,
    endSec: 16.78,
    side: 'right',
    badge: '03',
    badgeSub: 'ACTION',
    topLine: 'Ippudu direct ga',
    heroLine: 'IMPLEMENT CHEDDAM',
    bottomLine: 'Fixed my mind · no more waiting',
    tone: 'lime',
    showArrow: true,
  },

  // M4: 16.834 - 22.968 (AI Startup dream!)
  {
    id: 'v2_c09',
    startSec: 16.92,
    endSec: 20.08,
    side: 'left',
    badge: '04',
    badgeSub: 'THE DREAM',
    topLine: 'Naaku eppudu oka dream undedi',
    heroLine: 'AI COMPANY',
    bottomLine: 'Naakantu oka company build cheyalani',
    tone: 'teal',
  },
  {
    id: 'v2_c10',
    startSec: 20.16,
    endSec: 22.9,
    side: 'right',
    badge: '04',
    badgeSub: 'INDIA',
    topLine: 'Anduke ippudu India nunchi',
    heroLine: 'AI STARTUP',
    bottomLine: 'Building from ground zero',
    tone: 'lime',
    showArrow: true,
  },

  // M5: 22.968 - 29.835 (ups & downs / failures)
  {
    id: 'v2_c11',
    startSec: 23.04,
    endSec: 24.58,
    side: 'left',
    badge: '05',
    badgeSub: 'REALITY',
    topLine: 'Ee journey lo chaala',
    heroLine: 'UPS & DOWNS',
    bottomLine: 'Real highs and heavy lows',
    tone: 'lime',
  },
  {
    id: 'v2_c12',
    startSec: 24.64,
    endSec: 26.22,
    side: 'right',
    topLine: 'Konthamandi naatho',
    heroLine: 'TRAVEL CHESARU',
    bottomLine: 'Some walked right beside me',
    tone: 'teal',
  },
  {
    id: 'v2_c13',
    startSec: 26.28,
    endSec: 27.74,
    side: 'left',
    topLine: 'Konthamandi madhyalo',
    heroLine: 'VADHILESI VELLIPOYARU',
    bottomLine: 'Some left halfway through',
    tone: 'coral',
  },
  {
    id: 'v2_c14',
    startSec: 27.8,
    endSec: 29.75,
    side: 'right',
    badge: '05',
    badgeSub: 'RESILIENCE',
    topLine: 'Money problems, setbacks',
    heroLine: 'FAILURES FACE CHESANU',
    bottomLine: 'Every single one shaped me',
    tone: 'coral',
  },

  // M6: 29.835 - 37.102 (THE JERSEY TRAIN STATION DROP!)
  {
    id: 'v2_c15',
    startSec: 29.92,
    endSec: 32.16,
    side: 'left',
    badge: '06',
    badgeSub: 'THE DROP',
    topLine: 'Idhantha success story kaadhu',
    heroLine: 'JUST BEGINNING',
    bottomLine: 'This is only chapter one',
    tone: 'lime',
    showArrow: true,
  },
  {
    id: 'v2_c16',
    startSec: 32.26,
    endSec: 35.62,
    side: 'right',
    badge: '06',
    badgeSub: 'OPEN LOG',
    topLine: 'Experiences · Failures · Progress',
    heroLine: 'MEETHO SHARE CHESTANU',
    bottomLine: 'Documenting every step in public',
    tone: 'lime',
  },
  {
    id: 'v2_c17',
    startSec: 35.68,
    endSec: 37.04,
    side: 'left',
    topLine: 'Mee support untadhani',
    heroLine: 'ANUKUNTUNNANU',
    bottomLine: 'Build this journey together',
    tone: 'lime',
  },

  // Last: 37.102 - 39.602
  {
    id: 'v2_c18',
    startSec: 37.15,
    endSec: 38.35,
    side: 'right',
    badge: '01',
    badgeSub: 'DAY',
    topLine: 'So, this is',
    heroLine: 'DAY ONE',
    bottomLine: 'Remember where it started',
    tone: 'lime',
    showArrow: true,
  },
  {
    id: 'v2_c19',
    startSec: 38.38,
    endSec: 39.55,
    side: 'right',
    topLine: 'See you in the',
    heroLine: 'NEXT VIDEO',
    bottomLine: 'Follow the 365-day AI build',
    tone: 'lime',
  },
];

// Reference-matched stacked glass icon pills on the left side during M1 opening!
export interface PillItem {
  id: string;
  label: string;
  sub: string;
  delaySec: number;
  icon: 'student' | 'brain' | 'code' | 'rocket' | 'cam';
}

export const V2_INTRO_PILLS: PillItem[] = [
  { id: 'p1', label: '20 Yrs', sub: 'B.Tech', delaySec: 0.35, icon: 'student' },
  { id: 'p2', label: 'AI Vision', sub: 'Dream', delaySec: 0.95, icon: 'brain' },
  { id: 'p3', label: 'Builder', sub: 'India', delaySec: 1.55, icon: 'code' },
  { id: 'p4', label: 'Startup', sub: 'Zero->1', delaySec: 2.15, icon: 'rocket' },
  { id: 'p5', label: 'Day 01', sub: 'Public', delaySec: 2.75, icon: 'cam' },
];

export const V2_SFX_CUES: Array<[string, number, number]> = [
  // Crisp UI pops matching stacked reference icon pills
  ['shield_flicker', 0.38, -19.0],
  ['shield_flicker', 0.98, -19.5],
  ['shield_flicker', 1.58, -19.5],
  ['shield_flicker', 2.18, -19.5],
  ['shield_flicker', 2.78, -19.0],
  // Dynamic transitions + chapter badge hits
  ['sand_shift', 0.15, -15.0],
  ['storm_wall', 6.45, -13.0],       // Whip-slide into M2 profile!
  ['ground_pulse', 6.62, -14.5],     // 02 badge land
  ['rotor_pulse', 7.80, -24.0],      // Subtle doubt tension
  ['shield_flicker', 13.20, -13.0],  // Lime bar shutter cut into M3!
  ['ground_pulse', 15.20, -10.5],    // IMPLEMENT CHEDDAM!
  ['storm_wall', 16.80, -12.5],      // Zoom-through into M4 AI Startup
  ['sand_shift', 20.16, -15.0],
  ['ground_pulse', 22.97, -12.0],    // Split shutter wipe into M5
  ['ground_crack', 27.80, -11.5],    // Failures!
  ['worm_rise', 29.68, -11.0],       // Build into Jersey Train Station Drop!
  ['ground_crack', 29.88, -10.0],    // M6 sunlit burst + Train Station orchestral roar!
  ['sand_shift', 32.26, -14.0],
  ['shield_flicker', 37.10, -13.5],  // Flash cut to Last!
  ['ground_crack', 37.14, -9.8],     // DAY ONE!
  ['sand_shift', 39.60, -14.0],      // Light-curtain End Card slide
  ['storm_wall', 40.00, -16.5],
];
