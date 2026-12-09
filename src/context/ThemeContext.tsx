import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DARK_PALETTE,
  LIGHT_PALETTE,
  getAccentPreset,
  type ColorPalette,
} from '../theme/tokens';
import type { AccentPresetId, ThemePreference } from '../types/release';

const THEME_KEY = '@dropslate/theme_preference_v1';
const ACCENT_KEY = '@dropslate/accent_preset_v1';

interface ThemeContextValue {
  preference: ThemePreference;
  accentPreset: AccentPresetId;
  isDark: boolean;
  colors: ColorPalette;
  setPreference: (pref: ThemePreference) => void;
  setAccentPreset: (preset: AccentPresetId) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('dark');
  const [accentPreset, setAccentPresetState] = useState<AccentPresetId>('cobalt');

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(THEME_KEY).catch(() => null),
      AsyncStorage.getItem(ACCENT_KEY).catch(() => null),
    ]).then(([storedTheme, storedAccent]) => {
      if (storedTheme === 'dark' || storedTheme === 'light' || storedTheme === 'system') {
        setPreferenceState(storedTheme);
      }
      if (
        storedAccent === 'cobalt' ||
        storedAccent === 'crimson' ||
        storedAccent === 'gold' ||
        storedAccent === 'emerald' ||
        storedAccent === 'violet'
      ) {
        setAccentPresetState(storedAccent);
      }
    });
  }, []);

  const setPreference = useCallback((pref: ThemePreference) => {
    setPreferenceState(pref);
    AsyncStorage.setItem(THEME_KEY, pref).catch(() => {});
  }, []);

  const setAccentPreset = useCallback((preset: AccentPresetId) => {
    setAccentPresetState(preset);
    AsyncStorage.setItem(ACCENT_KEY, preset).catch(() => {});
  }, []);

  const isDark = useMemo(() => {
    if (preference === 'system') {
      return systemScheme !== 'light';
    }
    return preference === 'dark';
  }, [preference, systemScheme]);

  const toggleTheme = useCallback(() => {
    setPreference(isDark ? 'light' : 'dark');
  }, [isDark, setPreference]);

  const colors = useMemo<ColorPalette>(() => {
    const base = isDark ? DARK_PALETTE : LIGHT_PALETTE;
    const preset = getAccentPreset(accentPreset);
    const activeAccent = isDark ? preset.darkAccent : preset.lightAccent;
    return {
      ...base,
      accent: activeAccent,
      accentSoft: `${activeAccent}${isDark ? '29' : '1A'}`,
    };
  }, [isDark, accentPreset]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      preference,
      accentPreset,
      isDark,
      colors,
      setPreference,
      setAccentPreset,
      toggleTheme,
    }),
    [preference, accentPreset, isDark, colors, setPreference, setAccentPreset, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
