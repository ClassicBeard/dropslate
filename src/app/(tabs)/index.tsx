import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  Calendar,
  CalendarDays,
  Crown,
  List,
  Moon,
  Settings,
  Sparkles,
  Sun,
} from 'lucide-react-native';
import { CalendarGrid } from '../../components/CalendarGrid';
import { CountdownHero } from '../../components/CountdownHero';
import { EmptyState } from '../../components/EmptyState';
import { FilterChips, REGION_FILTER_OPTIONS } from '../../components/FilterChips';
import { ReleaseCard } from '../../components/ReleaseCard';
import { usePro } from '../../context/ProContext';
import { useReleases } from '../../context/ReleasesContext';
import { useTheme } from '../../context/ThemeContext';
import { FONTS, RADII, SPACING, UK_DROP_STYLE } from '../../theme/tokens';
import type { RegionFilter, ReleaseItem } from '../../types/release';
import {
  formatMonthKey,
  formatUkLongDate,
  getDaysUntil,
  getTodayIso,
  getYearMonthKey,
} from '../../utils/dates';
import { triggerSelectionHaptic } from '../../utils/haptics';

type ViewMode = 'timeline' | 'calendar';

export default function UpcomingScreen() {
  const { colors, isDark, toggleTheme } = useTheme();
  const { isPro } = usePro();
  const { sets, ukProducts, isRefreshing, refreshFeed, defaultRegion } = useReleases();

  const [viewMode, setViewMode] = useState<ViewMode>('timeline');
  const [regionFilter, setRegionFilter] = useState<RegionFilter>(defaultRegion);
  const [includeUkDrops, setIncludeUkDrops] = useState(true);

  const now = useMemo(() => new Date(), []);
  const [calYear, setCalYear] = useState(now.getFullYear());
  const [calMonth, setCalMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(getTodayIso(now));

  useEffect(() => {
    setRegionFilter(defaultRegion);
  }, [defaultRegion]);

  // All items matching active region & UK toggle (used by Calendar so users can browse past & future months)
  const filteredCalendarItems = useMemo<ReleaseItem[]>(() => {
    const matchingSets = sets.filter(
      (s) => regionFilter === 'ALL' || s.region === regionFilter
    );
    const matchingUk =
      includeUkDrops && (regionFilter === 'ALL' || regionFilter === 'EN')
        ? ukProducts
        : [];
    return [...matchingSets, ...matchingUk].sort((a, b) =>
      a.releaseDate.localeCompare(b.releaseDate)
    );
  }, [sets, ukProducts, regionFilter, includeUkDrops]);

  // Upcoming items (today onwards) sorted soonest-first
  const upcomingItems = useMemo<ReleaseItem[]>(
    () => filteredCalendarItems.filter((item) => getDaysUntil(item.releaseDate) >= 0),
    [filteredCalendarItems]
  );

  const heroItem = upcomingItems[0] ?? null;

  const groupedUpcoming = useMemo(() => {
    const groups: { key: string; title: string; items: ReleaseItem[] }[] = [];
    const map = new Map<string, ReleaseItem[]>();

    for (const item of upcomingItems) {
      const key = getYearMonthKey(item.releaseDate);
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    }

    for (const [key, items] of map.entries()) {
      groups.push({
        key,
        title: formatMonthKey(items[0].releaseDate),
        items,
      });
    }
    return groups;
  }, [upcomingItems]);

  const selectedDayItems = useMemo(
    () => filteredCalendarItems.filter((item) => item.releaseDate === selectedDate),
    [filteredCalendarItems, selectedDate]
  );

  const jumpToNextDropOnCalendar = () => {
    if (!heroItem) return;
    triggerSelectionHaptic();
    const [y, m] = heroItem.releaseDate.split('-').map(Number);
    setCalYear(y);
    setCalMonth(m - 1);
    setSelectedDate(heroItem.releaseDate);
  };

  const openDetail = (item: ReleaseItem) => {
    router.push({ pathname: '/item/[id]', params: { id: item.id } });
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void refreshFeed()}
            tintColor={colors.accent}
          />
        }
      >
        {/* Top Bar */}
        <View style={styles.header}>
          <View>
            <View style={styles.brandRow}>
              <View style={[styles.brandMark, { backgroundColor: colors.accent }]}>
                <Sparkles size={13} color="#FFFFFF" />
              </View>
              <Text style={[styles.brandName, { color: colors.textPrimary }]}>Drop Slate</Text>
              {isPro ? (
                <Pressable onPress={() => router.push('/pro')} style={styles.proPill}>
                  <Crown size={10} color="#F59E0B" />
                  <Text style={styles.proPillText}>PRO</Text>
                </Pressable>
              ) : null}
            </View>
            <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>
              UK TCG Hub · EN, JP, CN Sets &amp; UK Drops
            </Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              onPress={() => {
                triggerSelectionHaptic();
                toggleTheme();
              }}
              hitSlop={8}
              style={[
                styles.iconBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              {isDark ? (
                <Sun size={18} color={colors.textSecondary} />
              ) : (
                <Moon size={18} color={colors.textSecondary} />
              )}
            </Pressable>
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
        </View>

        {/* View Switcher + UK Drops Toggle */}
        <View style={styles.controlsRow}>
          <View
            style={[
              styles.segmented,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Pressable
              onPress={() => {
                triggerSelectionHaptic();
                setViewMode('timeline');
              }}
              style={[
                styles.segmentBtn,
                viewMode === 'timeline' && { backgroundColor: colors.accent },
              ]}
            >
              <List
                size={15}
                color={viewMode === 'timeline' ? '#FFFFFF' : colors.textSecondary}
              />
              <Text
                style={[
                  styles.segmentText,
                  { color: viewMode === 'timeline' ? '#FFFFFF' : colors.textSecondary },
                ]}
              >
                Timeline
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                triggerSelectionHaptic();
                setViewMode('calendar');
              }}
              style={[
                styles.segmentBtn,
                viewMode === 'calendar' && { backgroundColor: colors.accent },
              ]}
            >
              <Calendar
                size={15}
                color={viewMode === 'calendar' ? '#FFFFFF' : colors.textSecondary}
              />
              <Text
                style={[
                  styles.segmentText,
                  { color: viewMode === 'calendar' ? '#FFFFFF' : colors.textSecondary },
                ]}
              >
                Calendar
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => {
              triggerSelectionHaptic();
              setIncludeUkDrops((prev) => !prev);
            }}
            style={[
              styles.ukToggle,
              {
                backgroundColor: includeUkDrops
                  ? isDark
                    ? UK_DROP_STYLE.softDark
                    : UK_DROP_STYLE.softLight
                  : colors.surface,
                borderColor: includeUkDrops ? UK_DROP_STYLE.color : colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.ukDot,
                {
                  backgroundColor: includeUkDrops
                    ? UK_DROP_STYLE.color
                    : colors.textMuted,
                },
              ]}
            />
            <Text
              style={[
                styles.ukToggleText,
                {
                  color: includeUkDrops ? UK_DROP_STYLE.color : colors.textMuted,
                },
              ]}
            >
              UK Drops
            </Text>
          </Pressable>
        </View>

        {/* Region Filters */}
        <FilterChips
          options={REGION_FILTER_OPTIONS}
          selected={regionFilter}
          onSelect={setRegionFilter}
        />

        {viewMode === 'timeline' ? (
          <View style={styles.body}>
            {heroItem ? (
              <CountdownHero item={heroItem} onPress={() => openDetail(heroItem)} />
            ) : null}

            {groupedUpcoming.length === 0 ? (
              <EmptyState
                icon={<CalendarDays size={24} color={colors.textMuted} />}
                title="No upcoming drops for this filter"
                description="Try switching back to All Regions or enable UK Drops to see upcoming releases."
              />
            ) : (
              groupedUpcoming.map((group) => (
                <View key={group.key} style={styles.section}>
                  <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                      {group.title}
                    </Text>
                    <Text style={[styles.sectionCount, { color: colors.textMuted }]}>
                      {group.items.length} release{group.items.length === 1 ? '' : 's'}
                    </Text>
                  </View>
                  <View style={styles.cardsStack}>
                    {group.items.map((item) => (
                      <ReleaseCard
                        key={item.id}
                        item={item}
                        onPress={() => openDetail(item)}
                      />
                    ))}
                  </View>
                </View>
              ))
            )}
          </View>
        ) : (
          <View style={styles.body}>
            <CalendarGrid
              year={calYear}
              monthIndex={calMonth}
              selectedDate={selectedDate}
              items={filteredCalendarItems}
              onSelectDate={setSelectedDate}
              onChangeMonth={(y, m) => {
                setCalYear(y);
                setCalMonth(m);
              }}
            />

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  {formatUkLongDate(selectedDate)}
                </Text>
                <Text style={[styles.sectionCount, { color: colors.textMuted }]}>
                  {selectedDayItems.length} drop{selectedDayItems.length === 1 ? '' : 's'}
                </Text>
              </View>

              {selectedDayItems.length > 0 ? (
                <View style={styles.cardsStack}>
                  {selectedDayItems.map((item) => (
                    <ReleaseCard
                      key={item.id}
                      item={item}
                      onPress={() => openDetail(item)}
                    />
                  ))}
                </View>
              ) : (
                <EmptyState
                  icon={<Calendar size={22} color={colors.textMuted} />}
                  title="No releases on this day"
                  description="Tap any dotted date on the calendar to inspect regional sets and UK drops."
                  action={
                    heroItem ? (
                      <Pressable
                        onPress={jumpToNextDropOnCalendar}
                        style={[styles.jumpBtn, { backgroundColor: colors.accent }]}
                      >
                        <Text style={styles.jumpBtnText}>Jump to Next Drop</Text>
                      </Pressable>
                    ) : undefined
                  }
                />
              )}
            </View>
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
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: 8,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandMark: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontFamily: FONTS.extrabold,
    fontSize: 22,
    letterSpacing: -0.5,
  },
  proPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(245, 158, 11, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.45)',
  },
  proPillText: {
    color: '#F59E0B',
    fontFamily: FONTS.extrabold,
    fontSize: 9.5,
    letterSpacing: 0.6,
  },
  headerSubtitle: {
    fontFamily: FONTS.medium,
    fontSize: 12.5,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    gap: 10,
  },
  segmented: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: RADII.md,
    borderWidth: 1,
    flex: 1,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 9,
  },
  segmentText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  ukToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  ukDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  ukToggleText: {
    fontFamily: FONTS.bold,
    fontSize: 12.5,
  },
  body: {
    gap: 20,
    marginTop: 4,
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
    letterSpacing: -0.2,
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
  jumpBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADII.pill,
  },
  jumpBtnText: {
    color: '#FFFFFF',
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
});
