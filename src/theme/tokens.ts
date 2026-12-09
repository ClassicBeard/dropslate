import type { AccentPresetId, RegionCode, UkProductCategory } from '../types/release';

export interface AccentPreset {
  id: AccentPresetId;
  name: string;
  subtitle: string;
  darkAccent: string;
  lightAccent: string;
  isPro: boolean;
}

export const ACCENT_PRESETS: AccentPreset[] = [
  {
    id: 'cobalt',
    name: 'Classic Cobalt',
    subtitle: 'Default collector blue',
    darkAccent: '#3B82F6',
    lightAccent: '#2563EB',
    isPro: false,
  },
  {
    id: 'crimson',
    name: 'JP Crimson',
    subtitle: 'Japanese pack rose',
    darkAccent: '#F43F5E',
    lightAccent: '#E11D48',
    isPro: true,
  },
  {
    id: 'gold',
    name: 'Imperial Gold',
    subtitle: 'Anniversary amber',
    darkAccent: '#F59E0B',
    lightAccent: '#D97706',
    isPro: true,
  },
  {
    id: 'emerald',
    name: 'Emerald Ray',
    subtitle: 'Delta jade green',
    darkAccent: '#10B981',
    lightAccent: '#059669',
    isPro: true,
  },
  {
    id: 'violet',
    name: 'Royal Violet',
    subtitle: 'UK Drop purple',
    darkAccent: '#8B5CF6',
    lightAccent: '#7C3AED',
    isPro: true,
  },
];

export function getAccentPreset(id: AccentPresetId): AccentPreset {
  return ACCENT_PRESETS.find((p) => p.id === id) ?? ACCENT_PRESETS[0];
}

export interface ColorPalette {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceSubtle: string;
  border: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  success: string;
  warning: string;
  danger: string;
  tabBarBg: string;
  tabBarBorder: string;
  overlay: string;
}

export const DARK_PALETTE: ColorPalette = {
  background: '#0B0E14',
  surface: '#141923',
  surfaceElevated: '#1B2230',
  surfaceSubtle: '#10151E',
  border: '#232B3A',
  borderStrong: '#334155',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#8B98AB',
  accent: '#3B82F6',
  accentSoft: 'rgba(59, 130, 246, 0.16)',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#F43F5E',
  tabBarBg: '#0E121A',
  tabBarBorder: '#1E2636',
  overlay: 'rgba(5, 8, 13, 0.72)',
};

export const LIGHT_PALETTE: ColorPalette = {
  background: '#F4F6FA',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceSubtle: '#EEF2F7',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  textPrimary: '#0F172A',
  textSecondary: '#334155',
  textMuted: '#64748B',
  accent: '#2563EB',
  accentSoft: 'rgba(37, 99, 235, 0.10)',
  success: '#059669',
  warning: '#D97706',
  danger: '#E11D48',
  tabBarBg: '#FFFFFF',
  tabBarBorder: '#E2E8F0',
  overlay: 'rgba(15, 23, 42, 0.45)',
};

export interface RegionStyle {
  code: RegionCode;
  label: string;
  shortLabel: string;
  color: string;
  softDark: string;
  softLight: string;
}

export const REGION_META: Record<RegionCode, RegionStyle> = {
  EN: {
    code: 'EN',
    label: 'English',
    shortLabel: 'EN',
    color: '#3B82F6',
    softDark: 'rgba(59, 130, 246, 0.18)',
    softLight: 'rgba(59, 130, 246, 0.12)',
  },
  JP: {
    code: 'JP',
    label: 'Japanese',
    shortLabel: 'JP',
    color: '#F43F5E',
    softDark: 'rgba(244, 63, 94, 0.18)',
    softLight: 'rgba(244, 63, 94, 0.11)',
  },
  'CN-S': {
    code: 'CN-S',
    label: 'Simplified CN',
    shortLabel: 'CN-S',
    color: '#F59E0B',
    softDark: 'rgba(245, 158, 11, 0.18)',
    softLight: 'rgba(245, 158, 11, 0.13)',
  },
  'CN-T': {
    code: 'CN-T',
    label: 'Traditional CN',
    shortLabel: 'CN-T',
    color: '#10B981',
    softDark: 'rgba(16, 185, 129, 0.18)',
    softLight: 'rgba(16, 185, 129, 0.12)',
  },
};

export const UK_DROP_STYLE = {
  label: 'UK Drop',
  shortLabel: 'UK',
  color: '#8B5CF6',
  softDark: 'rgba(139, 92, 246, 0.18)',
  softLight: 'rgba(139, 92, 246, 0.12)',
};

export const UK_CATEGORY_LABELS: Record<UkProductCategory, string> = {
  etb: 'ETB',
  'pc-exclusive': 'PC UK Exclusive',
  'booster-bundle': 'Booster Bundle',
  'booster-box': 'Booster Box',
  collection: 'Collection',
  tin: 'Tin',
  deck: 'Battle Deck',
  prerelease: 'Prerelease',
};

export const FONTS = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;

export const RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;
