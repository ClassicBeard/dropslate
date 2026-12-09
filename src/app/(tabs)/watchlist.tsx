import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Bell, Settings } from 'lucide-react-native';
import { EmptyState } from '../../components/EmptyState';
import { ReleaseCard } from '../../components/ReleaseCard';
import { useReleases } from '../../context/ReleasesContext';
import { useTheme } from '../../context/ThemeContext';
import { useWatchlist } from '../../context/WatchlistContext';
import { FONTS, RADII, SPACING } from '../../theme/tokens';
import type { ReleaseItem } from '../../types/release';
import { getDaysUntil } from '../../utils/dates';

export default function WatchlistScreen() {
  const { colors } = useTheme();
  const { getItemById } = useReleases();
  const { watchedIds, entries } = useWatchlist();

  const { upcomingWatched, releasedWatched } = useMemo(() => {
    const items = watchedIds
      .map((id) => getItemById(id))
      .filter((item): item is ReleaseItem => Boolean(item));

    const upcoming = items
      .filter((item) => getDaysUntil(item.releaseDate) >= 0)
      .sort((a, b) => a.releaseDate.localeCompare(b.releaseDate));

    const released = items
      .filter((item) => getDaysUntil(item.releaseDate) < 0)
      .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));

    return { upcomingWatched: upcoming, releasedWatched: released };
  }, [watchedIds, getItemById]);

  const activeReminderTotal = useMemo(
    () => Object.values(entries).reduce((sum, entry) => sum + entry.reminders.length, 0),
    [entries]
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Watchlist</Text>
            <Text style={[styles.subtitle, { color: colors.textMuted }]}>
              {watchedIds.length} saved · {activeReminderTotal} active reminder
              {activeReminderTotal === 1 ? '' : 's'}
            </Text>
          </View>

          <Pressable
            onPress={() => router.push('/settings')}
            hitSlop={8}
            style={[
              styles.iconBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Settings size={18} color={colors.textSecondary} />
          </Pressable>
        </View>

        {watchedIds.length === 0 ? (
          <EmptyState
            icon={<Bell size={24} color={colors.textMuted} />}
            title="Your watchlist is empty"
            description="Tap the bell icon on any upcoming card set or UK drop to track it here and schedule release-day reminders."
            action={
              <Pressable
                onPress={() => router.replace('/')}
                style={[styles.ctaBtn, { backgroundColor: colors.accent }]}
              >
                <Text style={styles.ctaText}>Browse Upcoming Drops</Text>
              </Pressable>
            }
          />
        ) : (
          <View style={styles.body}>
            {upcomingWatched.length > 0 ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                    Upcoming Drops
                  </Text>
                  <Text style={[styles.sectionCount, { color: colors.textMuted }]}>
                    {upcomingWatched.length}
                  </Text>
                </View>

                <View style={styles.cardsStack}>
                  {upcomingWatched.map((item) => (
                    <ReleaseCard
                      key={item.id}
                      item={item}
                      showReminderCount
                      onPress={() =>
                        router.push({ pathname: '/item/[id]', params: { id: item.id } })
                      }
                    />
                  ))}
                </View>
              </View>
            ) : null}

            {releasedWatched.length > 0 ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                    Already Released
                  </Text>
                  <Text style={[styles.sectionCount, { color: colors.textMuted }]}>
                    {releasedWatched.length}
                  </Text>
                </View>

                <View style={styles.cardsStack}>
                  {releasedWatched.map((item) => (
                    <ReleaseCard
                      key={item.id}
                      item={item}
                      onPress={() =>
                        router.push({ pathname: '/item/[id]', params: { id: item.id } })
                      }
                    />
                  ))}
                </View>
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: 8,
  },
  title: {
    fontFamily: FONTS.extrabold,
    fontSize: 24,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    gap: 22,
  },
  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
  },
  sectionTitle: {
    fontFamily: FONTS.bold,
    fontSize: 16,
  },
  sectionCount: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  cardsStack: {
    paddingHorizontal: SPACING.lg,
    gap: 10,
  },
  ctaBtn: {
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: RADII.pill,
  },
  ctaText: {
    color: '#FFFFFF',
    fontFamily: FONTS.bold,
    fontSize: 13.5,
  },
});
