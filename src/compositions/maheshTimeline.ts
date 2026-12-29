/**
 * Exact frame-locked timeline for Mahesh's Day 1 AI Startup film (1920x1080 @ 30fps).
 * Every timestamp is derived from `output/_m_edit/cut_meta.json` + ElevenLabs `scribe_v3`
 * word timestamps (with ear-verified Telugu correction on M5: `ఈ జర్నీలో`).
 */

export const MAHESH_FPS = 30;
export const MAHESH_WIDTH = 1920;
export const MAHESH_HEIGHT = 1080;
export const MAHESH_CUT_DURATION = 39.602;
export const MAHESH_END_CARD_DURATION = 3.0;
export const MAHESH_TOTAL_DURATION = MAHESH_CUT_DURATION + MAHESH_END_CARD_DURATION; // 42.602s
export const MAHESH_TOTAL_FRAMES = Math.round(MAHESH_TOTAL_DURATION * MAHESH_FPS); // 1278

export interface ShotWindow {
  id: 'M1' | '2' | 'M3' | 'M4' | 'M5' | 'M6' | 'Last' | 'END';
  chapter: string;
  startSec: number;
  endSec: number;
  zoomFrom: number;
  zoomTo: number;
}

export const MAHESH_SHOTS: ShotWindow[] = [
  { id: 'M1', chapter: '01 · INTRO', startSec: 0.0, endSec: 6.534, zoomFrom: 1.0, zoomTo: 1.06 },
  { id: '2', chapter: '02 · HONESTY', startSec: 6.534, endSec: 13.201, zoomFrom: 1.04, zoomTo: 1.09 },
  { id: 'M3', chapter: '03 · ACTION', startSec: 13.201, endSec: 16.834, zoomFrom: 1.0, zoomTo: 1.06 },
  { id: 'M4', chapter: '04 · THE DREAM', startSec: 16.834, endSec: 22.968, zoomFrom: 1.0, zoomTo: 1.08 },
  { id: 'M5', chapter: '05 · THE COST', startSec: 22.968, endSec: 29.835, zoomFrom: 1.05, zoomTo: 1.1 },
  { id: 'M6', chapter: '06 · DAY ONE', startSec: 29.835, endSec: 37.102, zoomFrom: 1.08, zoomTo: 1.0 },
  { id: 'Last', chapter: '07 · BEGIN', startSec: 37.102, endSec: 39.602, zoomFrom: 1.0, zoomTo: 1.05 },
  { id: 'END', chapter: 'DAY 001', startSec: 39.602, endSec: 42.602, zoomFrom: 1.0, zoomTo: 1.0 },
];

export interface BilingualCaption {
  id: string;
  startSec: number;
  endSec: number;
  primary: string;        // Spoken Telugu+English mix (or English on pure-EN beats)
  secondary: string;      // Crisp translation (English for Telugu lines; Telugu for EN lines)
  highlight?: string;     // Keyword highlighted in warm Jersey gold #F2B33D
  tone?: 'gold' | 'crimson' | 'neutral';
}

export const MAHESH_CAPTIONS: BilingualCaption[] = [
  // M1: 0.00 - 6.534 (offset = -0.30)
  {
    id: 'c01',
    startSec: 0.08,
    endSec: 1.85,
    primary: 'హాయ్ మామా, My self మహేష్.',
    secondary: "Hey bro — I'm Mahesh.",
    highlight: 'మహేష్.',
    tone: 'gold',
  },
  {
    id: 'c02',
    startSec: 1.9,
    endSec: 4.15,
    primary: "I'm a 20 year old average B.Tech student ని.",
    secondary: '20 ఏళ్ల ఒక సాధారణ B.Tech విద్యార్థిని.',
    highlight: 'B.Tech',
    tone: 'neutral',
  },
  {
    id: 'c03',
    startSec: 4.18,
    endSec: 6.45,
    primary: 'ఫస్ట్ టైమ్ నా జర్నీని share చేస్కోడానికి కెమెరా ముందుకొచ్చినా.',
    secondary: 'Stepping in front of the camera for the first time.',
    highlight: 'జర్నీని',
    tone: 'gold',
  },

  // 2: 6.534 - 13.201 (srcStart=2.48 -> t = 6.534 + src - 2.48 = src + 4.054)
  {
    id: 'c04',
    startSec: 6.58,
    endSec: 8.38,
    primary: 'నిజం చెప్పాలంటే కొంచెం nervous గానే ఉంది కానీ...',
    secondary: "Honestly, I'm a little nervous right now...",
    highlight: 'nervous',
    tone: 'neutral',
  },
  {
    id: 'c05',
    startSec: 8.4,
    endSec: 11.2,
    primary: 'మనం ఏదైనా కొత్తగా start చేస్తే చూసేవాళ్ళు ఏమనుకుంటారు,',
    secondary: 'When you start something new — what will people think?',
    highlight: 'ఏమనుకుంటారు,',
    tone: 'neutral',
  },
  {
    id: 'c06',
    startSec: 11.22,
    endSec: 13.14,
    primary: 'నవ్వుతారా అనే thoughts చాలాసార్లు నాకు వచ్చాయి.',
    secondary: 'Will they laugh? Those thoughts hit me many times.',
    highlight: 'నవ్వుతారా',
    tone: 'neutral',
  },

  // M3: 13.201 - 16.834 (srcStart=0.28 -> t = src + 12.921)
  {
    id: 'c07',
    startSec: 13.24,
    endSec: 15.16,
    primary: 'కానీ ఇన్ని రోజులు just ఆలోచించడమే చేశాను.',
    secondary: 'For so long, I only kept overthinking.',
    highlight: 'ఆలోచించడమే',
    tone: 'neutral',
  },
  {
    id: 'c08',
    startSec: 15.18,
    endSec: 16.78,
    primary: 'ఇప్పుడు implement చేద్దామని fix అయ్యాను.',
    secondary: "Today, I'm locked in to build it for real.",
    highlight: 'implement',
    tone: 'gold',
  },

  // M4: 16.834 - 22.968 (srcStart=0.24 -> t = src + 16.594)
  {
    id: 'c09',
    startSec: 16.88,
    endSec: 20.1,
    primary: 'నాకు ఎప్పుడూ ఒక dream ఉండేది — నాకంటూ ఒక AI company ని build చేయాలని.',
    secondary: 'I always dreamed of building my own AI company.',
    highlight: 'dream',
    tone: 'gold',
  },
  {
    id: 'c10',
    startSec: 20.18,
    endSec: 22.92,
    primary: 'అందుకే ఇప్పుడు India నుంచి ఒక AI startup ని build చేయడానికి...',
    secondary: 'So now, building an AI startup right from India...',
    highlight: 'AI startup',
    tone: 'gold',
  },

  // M5: 22.968 - 29.835 (srcStart=0.00 -> t = src + 22.968)
  {
    id: 'c11',
    startSec: 22.98,
    endSec: 24.55,
    primary: 'ఈ జర్నీలో చాలా ups and downs చూశాను.',
    secondary: 'In this journey, I saw real ups and downs.',
    highlight: 'ups and downs',
    tone: 'gold',
  },
  {
    id: 'c12',
    startSec: 24.6,
    endSec: 26.2,
    primary: 'కొంతమంది నాతో travel చేశారు.',
    secondary: 'Some people walked beside me.',
    highlight: 'travel',
    tone: 'neutral',
  },
  {
    id: 'c13',
    startSec: 26.25,
    endSec: 27.72,
    primary: 'కొంతమంది మధ్యలో వదిలేసి వెళ్లిపోయారు.',
    secondary: 'Some left halfway through.',
    highlight: 'వదిలేసి',
    tone: 'crimson',
  },
  {
    id: 'c14',
    startSec: 27.78,
    endSec: 29.76,
    primary: 'Failures, money problems అన్నీ face చేశాను.',
    secondary: 'Failures, money problems — I faced every one.',
    highlight: 'Failures,',
    tone: 'crimson',
  },

  // M6: 29.835 - 37.102 (srcStart=0.94 -> t = src + 28.895)
  {
    id: 'c15',
    startSec: 29.88,
    endSec: 32.15,
    primary: 'ఇదంతా నా success story కాదు — just beginning.',
    secondary: "This isn't a success story — it's just the beginning.",
    highlight: 'beginning.',
    tone: 'gold',
  },
  {
    id: 'c16',
    startSec: 32.25,
    endSec: 35.65,
    primary: 'ఈ జర్నీలో నా experiences, failures, progress అన్నీ మీతో share చేసుకుంటాను.',
    secondary: "I'll share every lesson, failure, and win with you.",
    highlight: 'progress',
    tone: 'gold',
  },
  {
    id: 'c17',
    startSec: 35.72,
    endSec: 37.06,
    primary: 'మీ support ఉంటదని అనుకుంటున్నాను.',
    secondary: "I hope I'll have your support along the way.",
    highlight: 'support',
    tone: 'gold',
  },

  // Last: 37.102 - 39.602 (srcStart=5.84 -> t = src + 31.262)
  {
    id: 'c18',
    startSec: 37.12,
    endSec: 38.35,
    primary: 'So, this is Day 1.',
    secondary: 'ఇది మొదటి రోజు.',
    highlight: 'Day 1.',
    tone: 'gold',
  },
  {
    id: 'c19',
    startSec: 38.38,
    endSec: 39.55,
    primary: 'See you in the next video.',
    secondary: 'వచ్చే వీడియోలో కలుద్దాం.',
    highlight: 'next video.',
    tone: 'gold',
  },
];

export const MAHESH_SFX_CUES = [
  { name: 'sand_shift', timeSec: 0.15, gainDb: -14.5 },
  { name: 'ground_pulse', timeSec: 1.55, gainDb: -16.0 },
  { name: 'sand_shift', timeSec: 6.53, gainDb: -13.5 },
  { name: 'rotor_pulse', timeSec: 7.4, gainDb: -22.5 },
  { name: 'shield_flicker', timeSec: 13.2, gainDb: -14.0 },
  { name: 'ground_pulse', timeSec: 15.22, gainDb: -10.5 }, // "IMPLEMENT!"
  { name: 'storm_wall', timeSec: 16.83, gainDb: -12.5 },  // AI Startup Dream
  { name: 'sand_shift', timeSec: 20.18, gainDb: -15.0 },
  { name: 'ground_pulse', timeSec: 22.97, gainDb: -12.0 }, // M5 turn
  { name: 'ground_crack', timeSec: 27.82, gainDb: -11.5 }, // "Failures!"
  { name: 'worm_rise', timeSec: 29.75, gainDb: -11.5 },    // Build into Jersey Drop!
  { name: 'ground_crack', timeSec: 29.9, gainDb: -11.0 },  // "JUST BEGINNING!"
  { name: 'sand_shift', timeSec: 32.3, gainDb: -14.5 },
  { name: 'ground_crack', timeSec: 37.15, gainDb: -10.0 }, // "SO THIS IS DAY 1!"
  { name: 'shield_flicker', timeSec: 39.6, gainDb: -15.5 }, // End card lock
  { name: 'storm_wall', timeSec: 40.0, gainDb: -16.5 },
] as const;
