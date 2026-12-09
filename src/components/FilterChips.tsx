import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { FONTS, RADII, REGION_META, SPACING } from '../theme/tokens';
import type { RegionFilter } from '../types/release';
import { triggerSelectionHaptic } from '../utils/haptics';

interface ChipOption<T extends string> {
  value: T;
  label: string;
  dotColor?: string;
}

interface FilterChipsProps<T extends string> {
  options: ChipOption<T>[];
  selected: T;
  onSelect: (value: T) => void;
  contentPaddingHorizontal?: number;
}

export function FilterChips<T extends string>({
  options,
  selected,
  onSelect,
  contentPaddingHorizontal = SPACING.lg,
}: FilterChipsProps<T>) {
  const { colors, isDark } = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[
        styles.container,
        { paddingHorizontal: contentPaddingHorizontal },
      ]}
    >
      {options.map((opt) => {
        const active = opt.value === selected;
        const activeBg = opt.dotColor
          ? `${opt.dotColor}${isDark ? '29' : '1F'}`
          : colors.accentSoft;
        const activeBorder = opt.dotColor ?? colors.accent;
        const activeText = opt.dotColor ?? colors.accent;

        return (
          <Pressable
            key={opt.value}
            onPress={() => {
              triggerSelectionHaptic();
              onSelect(opt.value);
            }}
            style={({ pressed }) => [
              styles.chip,
              {
                backgroundColor: active ? activeBg : colors.surface,
                borderColor: active ? activeBorder : colors.border,
                opacity: pressed ? 0.78 : 1,
              },
            ]}
          >
            {opt.dotColor ? (
              <View style={[styles.dot, { backgroundColor: opt.dotColor }]} />
            ) : null}
            <Text
              style={[
                styles.label,
                {
                  color: active ? activeText : colors.textSecondary,
                  fontFamily: active ? FONTS.bold : FONTS.medium,
                },
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export const REGION_FILTER_OPTIONS: ChipOption<RegionFilter>[] = [
  { value: 'ALL', label: 'All Regions' },
  { value: 'EN', label: 'English', dotColor: REGION_META.EN.color },
  { value: 'JP', label: 'Japanese', dotColor: REGION_META.JP.color },
  { value: 'CN-S', label: 'Simplified CN', dotColor: REGION_META['CN-S'].color },
  { value: 'CN-T', label: 'Traditional CN', dotColor: REGION_META['CN-T'].color },
];

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  label: {
    fontSize: 13,
  },
});
