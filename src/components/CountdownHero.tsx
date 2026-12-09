import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Bell, BellRing, ChevronRight, Sparkles } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { useWatchlist } from '../context/WatchlistContext';
import { FONTS, RADII, SPACING } from '../theme/tokens';
import type { ReleaseItem } from '../types/release';
import { formatGbp, formatUkLongDate, getCountdownParts } from '../utils/dates';
import { CodeBadge, RegionBadge } from './RegionBadge';

interface CountdownHeroProps {
  item: ReleaseItem;
  onPress: () => void;
}

export function CountdownHero({ item, onPress }: CountdownHeroProps) {
  const { colors, isDark } = useTheme();
  const { isWatched, toggleWatch } = useWatchlist();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const watched = isWatched(item.id);
  const parts = getCountdownParts(item.releaseDate, now);

  const gradientColors: [string, string] = isDark
    ? [`${item.accentColor}30`, '#131823']
    : [`${item.accentColor}1E`, '#FFFFFF'];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.wrapper,
        {
          borderColor: `${item.accentColor}${isDark ? '55' : '40'}`,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <View style={styles.topRow}>
          <View style={styles.topLeft}>
            <View style={styles.eyebrowRow}>
              <Sparkles size={13} color={item.accentColor} />
              <Text style={[styles.eyebrow, { color: item.accentColor }]}>
                {parts.isToday ? 'DROPPING TODAY' : 'NEXT UPCOMING DROP'}
              </Text>
            </View>
            <View style={styles.badgesRow}>
              {item.kind === 'uk-product' ? (
                <RegionBadge isUkDrop />
              ) : (
                <RegionBadge region={item.region} />
              )}
              {item.kind === 'set' ? (
                <CodeBadge code={item.code} />
              ) : item.setCode ? (
                <CodeBadge code={item.setCode} />
              ) : null}
            </View>
          </View>

          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              void toggleWatch(item);
            }}
            hitSlop={10}
            style={[
              styles.watchBtn,
              {
                backgroundColor: watched ? `${item.accentColor}26` : colors.surfaceElevated,
                borderColor: watched ? item.accentColor : colors.border,
              },
            ]}
          >
            {watched ? (
              <BellRing size={18} color={item.accentColor} />
            ) : (
              <Bell size={18} color={colors.textSecondary} />
            )}
          </Pressable>
        </View>

        <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={2}>
          {item.name}
        </Text>

        {item.kind === 'set' && item.highlight ? (
          <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={2}>
            {item.highlight}
          </Text>
        ) : item.kind === 'uk-product' ? (
          <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={2}>
            UK RRP {formatGbp(item.rrpGbp)} · {item.contents[0]}
          </Text>
        ) : null}

        <View style={styles.footerRow}>
          {parts.isToday ? (
            <View
              style={[
                styles.todayBanner,
                {
                  backgroundColor: `${item.accentColor}24`,
                  borderColor: `${item.accentColor}66`,
                },
              ]}
            >
              <View style={[styles.livePulse, { backgroundColor: item.accentColor }]} />
              <Text style={[styles.todayText, { color: colors.textPrimary }]}>
                Out Today · {formatUkLongDate(item.releaseDate)}
              </Text>
            </View>
          ) : (
            <View style={styles.countdownRow}>
              <CountdownUnit value={parts.days} label="DAYS" colors={colors} />
              <CountdownUnit value={parts.hours} label="HRS" colors={colors} />
              <CountdownUnit value={parts.minutes} label="MIN" colors={colors} />
              <View style={styles.dateMeta}>
                <Text style={[styles.dateLabel, { color: colors.textMuted }]}>STREET DATE</Text>
                <Text style={[styles.dateValue, { color: colors.textPrimary }]}>
                  {formatUkLongDate(item.releaseDate)}
                </Text>
              </View>
            </View>
          )}
          <ChevronRight size={18} color={colors.textMuted} />
        </View>
      </LinearGradient>
    </Pressable>
  );
}

function CountdownUnit({
  value,
  label,
  colors,
}: {
  value: number;
  label: string;
  colors: ReturnType<typeof useTheme>['colors'];
}) {
  return (
    <View
      style={[
        styles.unitBox,
        { backgroundColor: colors.surfaceSubtle, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.unitValue, { color: colors.textPrimary }]}>
        {String(value).padStart(2, '0')}
      </Text>
      <Text style={[styles.unitLabel, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: SPACING.lg,
    borderRadius: RADII.xl,
    borderWidth: 1,
    overflow: 'hidden',
  },
  gradient: {
    padding: SPACING.lg,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  topLeft: {
    gap: 8,
    flex: 1,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  eyebrow: {
    fontFamily: FONTS.extrabold,
    fontSize: 11,
    letterSpacing: 1,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  watchBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: FONTS.extrabold,
    fontSize: 21,
    lineHeight: 27,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13.5,
    lineHeight: 19,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    gap: 8,
  },
  countdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  unitBox: {
    minWidth: 46,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  unitValue: {
    fontFamily: FONTS.extrabold,
    fontSize: 16,
    fontVariant: ['tabular-nums'],
  },
  unitLabel: {
    fontFamily: FONTS.bold,
    fontSize: 9,
    letterSpacing: 0.6,
    marginTop: 1,
  },
  dateMeta: {
    marginLeft: 4,
    flex: 1,
  },
  dateLabel: {
    fontFamily: FONTS.bold,
    fontSize: 9.5,
    letterSpacing: 0.7,
  },
  dateValue: {
    fontFamily: FONTS.semibold,
    fontSize: 12.5,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  todayBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: RADII.md,
    borderWidth: 1,
    flex: 1,
  },
  livePulse: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  todayText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
});
