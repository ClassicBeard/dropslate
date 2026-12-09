import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Bell, BellRing, Calendar, Layers } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { useWatchlist } from '../context/WatchlistContext';
import { FONTS, RADII, SPACING } from '../theme/tokens';
import type { ReleaseItem } from '../types/release';
import {
  formatGbp,
  formatUkShortDate,
  getCountdownBadge,
  getDaysUntil,
} from '../utils/dates';
import { CategoryBadge, CodeBadge, RegionBadge } from './RegionBadge';

interface ReleaseCardProps {
  item: ReleaseItem;
  onPress: () => void;
  showBookmark?: boolean;
  showReminderCount?: boolean;
}

export function ReleaseCard({
  item,
  onPress,
  showBookmark = true,
  showReminderCount = false,
}: ReleaseCardProps) {
  const { colors, isDark } = useTheme();
  const { isWatched, getEntry, toggleWatch } = useWatchlist();

  const watched = isWatched(item.id);
  const entry = getEntry(item.id);
  const daysUntil = getDaysUntil(item.releaseDate);
  const isToday = daysUntil === 0;
  const isUpcoming = daysUntil >= 0;
  const countdownText = getCountdownBadge(item.releaseDate);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: isToday ? `${item.accentColor}66` : colors.border,
          opacity: pressed ? 0.88 : 1,
        },
      ]}
    >
      <View style={[styles.accentRail, { backgroundColor: item.accentColor }]} />

      <View style={styles.content}>
        <View style={styles.topRow}>
          <View style={styles.badgesLeft}>
            {item.kind === 'uk-product' ? (
              <>
                <RegionBadge isUkDrop compact />
                <CategoryBadge category={item.category} />
              </>
            ) : (
              <>
                <RegionBadge region={item.region} compact />
                <CodeBadge code={item.code} />
              </>
            )}
            {item.dateAccuracy === 'estimated' ? (
              <Text style={[styles.estTag, { color: colors.textMuted }]}>Est.</Text>
            ) : null}
          </View>

          <View style={styles.topRight}>
            <View
              style={[
                styles.countdownPill,
                {
                  backgroundColor: isToday
                    ? `${item.accentColor}${isDark ? '33' : '22'}`
                    : isUpcoming
                    ? colors.surfaceElevated
                    : colors.surfaceSubtle,
                  borderColor: isToday ? item.accentColor : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.countdownText,
                  {
                    color: isToday
                      ? item.accentColor
                      : isUpcoming
                      ? colors.textPrimary
                      : colors.textMuted,
                  },
                ]}
              >
                {countdownText}
              </Text>
            </View>

            {showBookmark ? (
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  void toggleWatch(item);
                }}
                hitSlop={10}
                style={styles.bookmarkBtn}
              >
                {watched ? (
                  <BellRing size={17} color={item.accentColor} />
                ) : (
                  <Bell size={17} color={colors.textMuted} />
                )}
              </Pressable>
            ) : null}
          </View>
        </View>

        <View style={styles.titleBlock}>
          <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={2}>
            {item.name}
          </Text>
          {item.kind === 'set' && item.nativeName ? (
            <Text style={[styles.nativeName, { color: colors.textMuted }]} numberOfLines={1}>
              {item.nativeName}
            </Text>
          ) : null}
        </View>

        <View style={styles.bottomRow}>
          <View style={styles.metaGroup}>
            <Calendar size={13} color={colors.textMuted} />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              {formatUkShortDate(item.releaseDate)}
            </Text>
          </View>

          {item.kind === 'uk-product' ? (
            <Text style={[styles.priceText, { color: colors.textPrimary }]}>
              {formatGbp(item.rrpGbp)}
              <Text style={[styles.rrpSuffix, { color: colors.textMuted }]}> RRP</Text>
            </Text>
          ) : (
            <View style={styles.metaGroup}>
              <Layers size={13} color={colors.textMuted} />
              <Text style={[styles.metaText, { color: colors.textMuted }]}>
                {item.era}
                {item.cardCount ? ` · ${item.cardCount} cards` : ''}
              </Text>
            </View>
          )}
        </View>

        {showReminderCount && entry && entry.reminders.length > 0 ? (
          <View style={[styles.reminderStrip, { borderTopColor: colors.border }]}>
            <BellRing size={12} color={colors.success} />
            <Text style={[styles.reminderStripText, { color: colors.success }]}>
              {entry.reminders.length} reminder{entry.reminders.length > 1 ? 's' : ''} active
            </Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  accentRail: {
    width: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  badgesLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
    flexWrap: 'wrap',
  },
  estTag: {
    fontFamily: FONTS.semibold,
    fontSize: 10.5,
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  countdownPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  countdownText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
  bookmarkBtn: {
    padding: 3,
  },
  titleBlock: {
    gap: 2,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 15.5,
    lineHeight: 21,
    letterSpacing: -0.15,
  },
  nativeName: {
    fontFamily: FONTS.medium,
    fontSize: 12,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 2,
  },
  metaGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1,
  },
  metaText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  priceText: {
    fontFamily: FONTS.extrabold,
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
  rrpSuffix: {
    fontFamily: FONTS.medium,
    fontSize: 10.5,
  },
  reminderStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 8,
    marginTop: 2,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  reminderStripText: {
    fontFamily: FONTS.semibold,
    fontSize: 11.5,
  },
});
