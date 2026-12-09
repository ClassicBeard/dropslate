import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { FONTS, RADII, REGION_META, UK_CATEGORY_LABELS, UK_DROP_STYLE } from '../theme/tokens';
import type { RegionCode, UkProductCategory } from '../types/release';

interface RegionBadgeProps {
  region?: RegionCode;
  isUkDrop?: boolean;
  compact?: boolean;
}

export function RegionBadge({ region, isUkDrop, compact = false }: RegionBadgeProps) {
  const { isDark } = useTheme();

  if (isUkDrop) {
    return (
      <View
        style={[
          styles.badge,
          {
            backgroundColor: isDark ? UK_DROP_STYLE.softDark : UK_DROP_STYLE.softLight,
            borderColor: `${UK_DROP_STYLE.color}40`,
          },
        ]}
      >
        <View style={[styles.dot, { backgroundColor: UK_DROP_STYLE.color }]} />
        <Text style={[styles.text, { color: UK_DROP_STYLE.color }]}>
          {compact ? UK_DROP_STYLE.shortLabel : UK_DROP_STYLE.label}
        </Text>
      </View>
    );
  }

  if (!region) return null;
  const meta = REGION_META[region];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: isDark ? meta.softDark : meta.softLight,
          borderColor: `${meta.color}40`,
        },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: meta.color }]} />
      <Text style={[styles.text, { color: meta.color }]}>
        {compact ? meta.shortLabel : meta.label}
      </Text>
    </View>
  );
}

export function CodeBadge({ code }: { code: string }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.codeBadge,
        {
          backgroundColor: colors.surfaceSubtle,
          borderColor: colors.border,
        },
      ]}
    >
      <Text style={[styles.codeText, { color: colors.textSecondary }]}>{code}</Text>
    </View>
  );
}

export function CategoryBadge({ category }: { category: UkProductCategory }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.codeBadge,
        {
          backgroundColor: colors.surfaceSubtle,
          borderColor: colors.border,
        },
      ]}
    >
      <Text style={[styles.codeText, { color: colors.textSecondary }]}>
        {UK_CATEGORY_LABELS[category]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    letterSpacing: 0.3,
  },
  codeBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: RADII.sm,
    borderWidth: 1,
  },
  codeText: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
    letterSpacing: 0.2,
    fontVariant: ['tabular-nums'],
  },
});
