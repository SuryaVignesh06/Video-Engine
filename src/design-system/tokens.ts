import type { ArchetypeId } from '../schemas/projectSchema';

export interface StyleTokens {
  archetype: ArchetypeId;
  name: string;
  isDark: boolean;
  colors: {
    background: string;
    surface: string;
    surfaceBorder: string;
    textPrimary: string;
    textMuted: string;
    accentPrimary: string;
    accentSecondary: string;
    accentTertiary: string;
    gradientStops: string[];
  };
  typography: {
    displayFont: string;
    bodyFont: string;
    serifFont: string;
    monoFont: string;
    trackingDisplay: string;
  };
  surface: {
    borderRadiusCard: number;
    glassBlurPx: number;
    shadowStyle: string;
    glowIntensity: number;
    grainOpacity: number;
  };
  motion: {
    springStiffness: number;
    springDamping: number;
    springMass: number;
    transitionStyle: 'whip_pan' | 'macro_zoom' | 'aura_morph' | 'hard_beat_cut';
  };
}

export const ARCHETYPES: Record<ArchetypeId, StyleTokens> = {
  clean_saas: {
    archetype: 'clean_saas',
    name: 'Clean Tactile SaaS & UI Storytelling',
    isDark: false,
    colors: {
      background: '#FAFAFA',
      surface: '#FFFFFF',
      surfaceBorder: 'rgba(17, 24, 39, 0.08)',
      textPrimary: '#111827',
      textMuted: '#6B7280',
      accentPrimary: '#2563EB',
      accentSecondary: '#FF5A1F',
      accentTertiary: '#10B981',
      gradientStops: ['#2563EB', '#10B981', '#FF5A1F'],
    },
    typography: {
      displayFont: 'Plus Jakarta Sans',
      bodyFont: 'Inter',
      serifFont: 'Playfair Display',
      monoFont: 'JetBrains Mono',
      trackingDisplay: '-0.03em',
    },
    surface: {
      borderRadiusCard: 22,
      glassBlurPx: 20,
      shadowStyle: '0 20px 40px -15px rgba(0, 0, 0, 0.08)',
      glowIntensity: 0.22,
      grainOpacity: 0.025,
    },
    motion: {
      springStiffness: 220,
      springDamping: 24,
      springMass: 0.9,
      transitionStyle: 'macro_zoom',
    },
  },
  editorial_aura: {
    archetype: 'editorial_aura',
    name: 'High-Fashion Editorial & Tactile Aura',
    isDark: true,
    colors: {
      background: '#050507',
      surface: 'rgba(20, 20, 24, 0.75)',
      surfaceBorder: 'rgba(255, 255, 255, 0.12)',
      textPrimary: '#FAFAFA',
      textMuted: '#A1A1AA',
      accentPrimary: '#3B82F6',
      accentSecondary: '#EC4899',
      accentTertiary: '#F97316',
      gradientStops: ['#2563EB', '#EC4899', '#F97316', '#A78BFA'],
    },
    typography: {
      displayFont: 'Syne',
      bodyFont: 'Inter',
      serifFont: 'Playfair Display',
      monoFont: 'JetBrains Mono',
      trackingDisplay: '-0.04em',
    },
    surface: {
      borderRadiusCard: 20,
      glassBlurPx: 24,
      shadowStyle: '0 28px 64px -20px rgba(0, 0, 0, 0.7)',
      glowIntensity: 0.72,
      grainOpacity: 0.035,
    },
    motion: {
      springStiffness: 190,
      springDamping: 22,
      springMass: 0.95,
      transitionStyle: 'aura_morph',
    },
  },
  dark_3d_data: {
    archetype: 'dark_3d_data',
    name: '3D Dark-Space Data & Glassmorphism',
    isDark: true,
    colors: {
      background: '#0B0719',
      surface: 'rgba(22, 14, 48, 0.78)',
      surfaceBorder: 'rgba(167, 139, 250, 0.22)',
      textPrimary: '#F8FAFC',
      textMuted: '#94A3B8',
      accentPrimary: '#7C3AED',
      accentSecondary: '#10B981',
      accentTertiary: '#38BDF8',
      gradientStops: ['#7C3AED', '#38BDF8', '#10B981'],
    },
    typography: {
      displayFont: 'Plus Jakarta Sans',
      bodyFont: 'Inter',
      serifFont: 'Playfair Display',
      monoFont: 'JetBrains Mono',
      trackingDisplay: '-0.025em',
    },
    surface: {
      borderRadiusCard: 20,
      glassBlurPx: 24,
      shadowStyle: '0 24px 60px -15px rgba(124, 58, 237, 0.35)',
      glowIntensity: 0.65,
      grainOpacity: 0.03,
    },
    motion: {
      springStiffness: 200,
      springDamping: 23,
      springMass: 0.9,
      transitionStyle: 'macro_zoom',
    },
  },
  cinematic_film: {
    archetype: 'cinematic_film',
    name: 'Cinematic Film & Motivated Lighting',
    isDark: true,
    colors: {
      background: '#0D0D10',
      surface: 'rgba(12, 12, 16, 0.65)',
      surfaceBorder: 'rgba(244, 239, 230, 0.10)',
      textPrimary: '#F4EFE6',
      textMuted: '#A6A095',
      accentPrimary: '#D6A76C', // Warm tungsten practical 3000K
      accentSecondary: '#6C8EA4', // Cool ambient slate 5200K
      accentTertiary: '#8C6D46',
      gradientStops: ['#0D0D10', '#1E2A33', '#D6A76C'],
    },
    typography: {
      displayFont: 'Montserrat',
      bodyFont: 'Inter',
      serifFont: 'Playfair Display',
      monoFont: 'JetBrains Mono',
      trackingDisplay: '0.16em',
    },
    surface: {
      borderRadiusCard: 8,
      glassBlurPx: 20,
      shadowStyle: '0 24px 60px -18px rgba(0, 0, 0, 0.78)',
      glowIntensity: 0.28,
      grainOpacity: 0.032,
    },
    motion: {
      springStiffness: 110,
      springDamping: 28,
      springMass: 1.2,
      transitionStyle: 'aura_morph',
    },
  },
  kinetic_agency: {
    archetype: 'kinetic_agency',
    name: 'Kinetic Agency Showreel & High-Energy Cuts',
    isDark: true,
    colors: {
      background: '#09090B',
      surface: 'rgba(24, 24, 27, 0.85)',
      surfaceBorder: 'rgba(255, 255, 255, 0.14)',
      textPrimary: '#FFFFFF',
      textMuted: '#D4D4D8',
      accentPrimary: '#22C55E',
      accentSecondary: '#F97316',
      accentTertiary: '#38BDF8',
      gradientStops: ['#22C55E', '#F97316', '#38BDF8'],
    },
    typography: {
      displayFont: 'Syne',
      bodyFont: 'Inter',
      serifFont: 'Playfair Display',
      monoFont: 'JetBrains Mono',
      trackingDisplay: '-0.04em',
    },
    surface: {
      borderRadiusCard: 16,
      glassBlurPx: 18,
      shadowStyle: '0 24px 50px -18px rgba(0, 0, 0, 0.65)',
      glowIntensity: 0.5,
      grainOpacity: 0.032,
    },
    motion: {
      springStiffness: 260,
      springDamping: 20,
      springMass: 0.8,
      transitionStyle: 'whip_pan',
    },
  },
};
