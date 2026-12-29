/**
 * Cohesive 6-key studio palettes, WCAG contrast helpers, and finishing presets
 * ported from `alchaincyf/huashu-art-motion` for Antigravity Remotion templates.
 *
 * Every scene in a film shares ONE 6-key palette (`bg`, `surface`, `ink`, `sub`,
 * `accent`, `accent2`) and derives secondary shades via `mixHex()` / `hexAlpha()`
 * so mixed techniques stay visually unified with zero stray AI-slop hues.
 */

export const PALETTE_KEYS = ['bg', 'surface', 'ink', 'sub', 'accent', 'accent2'] as const;
export type PaletteKey = (typeof PALETTE_KEYS)[number];

export interface PaletteTokens {
  bg: string;
  surface: string;
  ink: string;
  sub: string;
  accent: string;
  accent2: string;
}

export interface ResolvedPalette extends PaletteTokens {
  name: string;
}

export const PALETTES = {
  paper: {
    bg: '#F3EDE2',
    surface: '#FBF8F2',
    ink: '#1B1A17',
    sub: '#6B655B',
    accent: '#C8402F',
    accent2: '#2F5D62',
  },
  poster: {
    bg: '#FFD23F',
    surface: '#FFF6D6',
    ink: '#111111',
    sub: '#4A4433',
    accent: '#FF5A36',
    accent2: '#14213D',
  },
  ink: {
    bg: '#121417',
    surface: '#1E2226',
    ink: '#F2EFE8',
    sub: '#A39E93',
    accent: '#F2B33D',
    accent2: '#5FB3A1',
  },
  navy: {
    bg: '#0D1B2A',
    surface: '#16293D',
    ink: '#EEF3F6',
    sub: '#8FA3B3',
    accent: '#5CC8E0',
    accent2: '#F2A93B',
  },
  bauhaus: {
    bg: '#EFE9DD',
    surface: '#FFFFFF',
    ink: '#111111',
    sub: '#555555',
    accent: '#D62828',
    accent2: '#1D4E89',
  },
  snow: {
    bg: '#E9EEF0',
    surface: '#FFFFFF',
    ink: '#1F2A30',
    sub: '#5E6B72',
    accent: '#D9482B',
    accent2: '#3E7C8C',
  },
  wood: {
    bg: '#EDE3D1',
    surface: '#F7F1E6',
    ink: '#2B2622',
    sub: '#7A6E62',
    accent: '#C4552D',
    accent2: '#3F5B4B',
  },
  chalk: {
    bg: '#23302B',
    surface: '#2E3D37',
    ink: '#F1EFE6',
    sub: '#A9B3AA',
    accent: '#F4D35E',
    accent2: '#E87D5A',
  },
} as const satisfies Record<string, PaletteTokens>;

export type PaletteId = keyof typeof PALETTES;

const HEX_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

export function hexToRgb(hex: string): [number, number, number] {
  let clean = String(hex).trim().replace(/^#/, '');
  if (clean.length === 3) {
    clean = clean
      .split('')
      .map((ch) => ch + ch)
      .join('');
  }
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex(rgb: [number, number, number]): string {
  return (
    '#' +
    rgb
      .map((v) =>
        Math.round(Math.max(0, Math.min(255, v)))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
      .toUpperCase()
  );
}

/** Linearly blend hex `a` -> `b` by factor `t` (0..1). */
export function mixHex(a: string, b: string, t: number): string {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  return rgbToHex([
    x[0] + (y[0] - x[0]) * t,
    x[1] + (y[1] - x[1]) * t,
    x[2] + (y[2] - x[2]) * t,
  ]);
}

/** Return `rgba(r,g,b,alpha)` string from any `#rgb` / `#rrggbb` color. */
export function hexAlpha(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const srgbToLinear = (channel: number): number => {
  const x = channel / 255;
  return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
};

/** WCAG 2.1 relative luminance (0..1). */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map(srgbToLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.1 contrast ratio (1..21). */
export function wcagContrast(a: string, b: string): number {
  const lumA = relativeLuminance(a);
  const lumB = relativeLuminance(b);
  return (Math.max(lumA, lumB) + 0.05) / (Math.min(lumA, lumB) + 0.05);
}

/** Returns true for dark-ground palettes (`ink`, `navy`, `chalk`, etc.). */
export function isDarkPalette(palette: Pick<PaletteTokens, 'bg'>): boolean {
  return relativeLuminance(palette.bg) < 0.2;
}

/** Picks the highest-contrast text color candidate over background `bg`. */
export function bestInkOn(bg: string, candidates: readonly string[]): string {
  if (candidates.length === 0) {
    throw new Error('bestInkOn requires at least one candidate color.');
  }
  return candidates.reduce((best, curr) =>
    wcagContrast(bg, curr) > wcagContrast(bg, best) ? curr : best,
  );
}

/**
 * Resolve a palette id, partial override (`{ name, accent }`), or full 6-key
 * custom palette object. Throws descriptive errors on invalid keys/hex values.
 */
export function resolvePalette(
  theme: PaletteId | (Partial<PaletteTokens> & { name?: PaletteId }) | PaletteTokens,
): ResolvedPalette {
  let out: Record<string, string>;
  if (typeof theme === 'string') {
    if (!(theme in PALETTES)) {
      throw new Error(`Unknown palette "${theme}". Available: ${Object.keys(PALETTES).join(', ')}`);
    }
    out = { name: theme, ...PALETTES[theme] };
  } else if (theme && typeof theme === 'object') {
    const unknown = Object.keys(theme).filter(
      (k) => k !== 'name' && !(PALETTE_KEYS as readonly string[]).includes(k),
    );
    if (unknown.length > 0) {
      throw new Error(`Unknown palette keys: ${unknown.join(', ')}`);
    }
    if ('name' in theme && theme.name != null) {
      if (!(theme.name in PALETTES)) {
        throw new Error(
          `Unknown palette name "${theme.name}". Available: ${Object.keys(PALETTES).join(', ')}`,
        );
      }
      out = { name: theme.name, ...PALETTES[theme.name], ...(theme as Record<string, string>) };
    } else {
      const missing = PALETTE_KEYS.filter((k) => !(k in theme) || (theme as Record<string, unknown>)[k] == null);
      if (missing.length > 0) {
        throw new Error(`Custom palette missing required keys: ${missing.join(', ')}`);
      }
      out = { name: 'custom', ...(theme as Record<string, string>) };
    }
  } else {
    throw new Error('Theme must be a palette id or 6-key palette object.');
  }

  for (const key of PALETTE_KEYS) {
    if (!HEX_RE.test(out[key])) {
      throw new Error(`Invalid hex color for "${key}": ${JSON.stringify(out[key])}`);
    }
    out[key] = rgbToHex(hexToRgb(out[key]));
  }

  return out as unknown as ResolvedPalette;
}

/* -------------------------------------------------------------------------- */
/*  Unified Optical Finish Presets (vignette, bloom, grain, contrast, warm)   */
/* -------------------------------------------------------------------------- */

export interface FinishParams {
  vignette: number;
  bloom: number;
  grain: number;
  contrast: number;
  saturate: number;
  warm: number;
}

export const FINISH_PRESETS = {
  clean: { vignette: 0, bloom: 0, grain: 0, contrast: 1, saturate: 1, warm: 0 },
  soft: { vignette: 0.2, bloom: 0.1, grain: 0.035, contrast: 1, saturate: 1, warm: 0 },
  film: { vignette: 0.34, bloom: 0.12, grain: 0.07, contrast: 1, saturate: 1, warm: 0.04 },
  punch: { vignette: 0.16, bloom: 0.08, grain: 0, contrast: 1.07, saturate: 1.1, warm: 0 },
} as const satisfies Record<string, FinishParams>;

export type FinishPresetId = keyof typeof FINISH_PRESETS;

export function resolveFinish(
  finish: FinishPresetId | (Partial<FinishParams> & { preset?: FinishPresetId }),
): FinishParams {
  if (typeof finish === 'string') {
    if (!(finish in FINISH_PRESETS)) {
      throw new Error(
        `Unknown finish preset "${finish}". Available: ${Object.keys(FINISH_PRESETS).join(', ')}`,
      );
    }
    return { ...FINISH_PRESETS[finish] };
  }
  const base = finish.preset ? FINISH_PRESETS[finish.preset] : FINISH_PRESETS.clean;
  return {
    vignette: finish.vignette ?? base.vignette,
    bloom: finish.bloom ?? base.bloom,
    grain: finish.grain ?? base.grain,
    contrast: finish.contrast ?? base.contrast,
    saturate: finish.saturate ?? base.saturate,
    warm: finish.warm ?? base.warm,
  };
}
