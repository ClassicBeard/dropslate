import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Archive, ArrowDownUp, Search, X } from 'lucide-react-native';
import { EmptyState } from '../../components/EmptyState';
import { FilterChips, REGION_FILTER_OPTIONS } from '../../components/FilterChips';
import { ReleaseCard } from '../../components/ReleaseCard';
import { useReleases } from '../../context/ReleasesContext';
import { useTheme } from '../../context/ThemeContext';
import { FONTS, RADII, SPACING } from '../../theme/tokens';
import type { CardSet, RegionFilter } from '../../types/release';
import { getDaysUntil } from '../../utils/dates';
import { triggerSelectionHaptic } from '../../utils/haptics';

type SortOrder = 'newest' | 'oldest';

export default function ArchiveScreen() {
  const { colors } = useTheme();
  const { sets } = useReleases();

  const [region, setRegion] = useState<RegionFilter>('ALL');
  const [era, setEra] = useState<string>('ALL');
  const [query, setQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');

  const pastSets = useMemo(
    () => sets.filter((s) => getDaysUntil(s.releaseDate) < 0),
    [sets]
  );

  const eraOptions = useMemo(() => {
    const orderedEras: string[] = [];
    for (const s of [...pastSets].sort((a, b) => b.releaseDate.localeCompare(a.releaseDate))) {
      if (!orderedEras.includes(s.era)) {
        orderedEras.push(s.era);
      }
    }
    return [
      { value: 'ALL', label: 'All Eras' },
      ...orderedEras.map((e) => ({ value: e, label: e })),
    ];
  }, [pastSets]);

  const filteredSets = useMemo<CardSet[]>(() => {
    const q = query.trim().toLowerCase();
    return pastSets
      .filter((s) => {
        if (region !== 'ALL' && s.region !== region) return false;
        if (era !== 'ALL' && s.era !== era) return false;
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q) ||
          s.era.toLowerCase().includes(q) ||
          (s.nativeName && s.nativeName.toLowerCase().includes(q))
        );
      })
      .sort((a, b) =>
        sortOrder === 'newest'
          ? b.releaseDate.localeCompare(a.releaseDate)
          : a.releaseDate.localeCompare(b.releaseDate)
      );
  }, [pastSets, region, era, query, sortOrder]);

  const toggleSort = () => {
    triggerSelectionHaptic();
    setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'));
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <FlatList
        data={filteredSets}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListHeaderComponent={
          <View style={styles.headerStack}>
            <View style={styles.header}>
              <View>
                <Text style={[styles.title, { color: colors.textPrimary }]}>Set Archive</Text>
                <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                  Past releases across EN, JP, Simplified & Traditional CN
                </Text>
              </View>
            </View>

            {/* Search & Sort Row */}
            <View style={styles.searchRow}>
              <View
                style={[
                  styles.searchBox,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Search size={16} color={colors.textMuted} />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search set name or code (e.g. ME06, 151)..."
                  placeholderTextColor={colors.textMuted}
                  style={[styles.searchInput, { color: colors.textPrimary }]}
                  returnKeyType="search"
                />
                {query.length > 0 ? (
                  <Pressable onPress={() => setQuery('')} hitSlop={8}>
                    <X size={16} color={colors.textMuted} />
                  </Pressable>
                ) : null}
              </View>

              <Pressable
                onPress={toggleSort}
                style={[
                  styles.sortBtn,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <ArrowDownUp size={15} color={colors.textSecondary} />
                <Text style={[styles.sortText, { color: colors.textSecondary }]}>
                  {sortOrder === 'newest' ? 'Newest' : 'Oldest'}
                </Text>
              </Pressable>
            </View>

            {/* Region & Era Filters */}
            <View style={styles.filtersStack}>
              <FilterChips
                options={REGION_FILTER_OPTIONS}
                selected={region}
                onSelect={setRegion}
              />
              <FilterChips options={eraOptions} selected={era} onSelect={setEra} />
            </View>

            <View style={styles.resultsBar}>
              <Text style={[styles.resultsText, { color: colors.textMuted }]}>
                Showing {filteredSets.length} released set{filteredSets.length === 1 ? '' : 's'}
              </Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.cardWrap}>
            <ReleaseCard
              item={item}
              showBookmark={false}
              onPress={() =>
                router.push({ pathname: '/item/[id]', params: { id: item.id } })
              }
            />
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            icon={<Archive size={24} color={colors.textMuted} />}
            title="No archived sets match"
            description="Try a different set name, code, era, or switch back to All Regions."
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 32,
  },
  headerStack: {
    gap: 12,
    paddingBottom: 12,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: 8,
    gap: 3,
  },
  title: {
    fontFamily: FONTS.extrabold,
    fontSize: 24,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: FONTS.medium,
    fontSize: 13,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    gap: 8,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 13.5,
    padding: 0,
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  sortText: {
    fontFamily: FONTS.bold,
    fontSize: 12.5,
  },
  filtersStack: {
    gap: 4,
  },
  resultsBar: {
    paddingHorizontal: SPACING.lg,
    paddingTop: 2,
  },
  resultsText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  cardWrap: {
    paddingHorizontal: SPACING.lg,
  },
});
