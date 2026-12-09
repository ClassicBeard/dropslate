import React, { useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Package, Search, X } from 'lucide-react-native';
import { EmptyState } from '../../components/EmptyState';
import { FilterChips } from '../../components/FilterChips';
import { ReleaseCard } from '../../components/ReleaseCard';
import { useReleases } from '../../context/ReleasesContext';
import { useTheme } from '../../context/ThemeContext';
import { FONTS, RADII, SPACING, UK_DROP_STYLE } from '../../theme/tokens';
import type { UkProduct, UkProductCategory } from '../../types/release';
import { formatMonthKey, getDaysUntil, getYearMonthKey } from '../../utils/dates';

type CategoryFilter = 'ALL' | UkProductCategory;

const CATEGORY_OPTIONS: { value: CategoryFilter; label: string; dotColor?: string }[] = [
  { value: 'ALL', label: 'All Products' },
  { value: 'etb', label: 'ETBs', dotColor: '#3B82F6' },
  { value: 'pc-exclusive', label: 'PC UK', dotColor: '#8B5CF6' },
  { value: 'booster-bundle', label: 'Bundles', dotColor: '#0EA5E9' },
  { value: 'booster-box', label: 'Booster Boxes', dotColor: '#6366F1' },
  { value: 'collection', label: 'Collections', dotColor: '#F59E0B' },
  { value: 'tin', label: 'Tins', dotColor: '#EC4899' },
  { value: 'deck', label: 'Decks', dotColor: '#10B981' },
  { value: 'prerelease', label: 'Prerelease', dotColor: '#F43F5E' },
];

export default function UkDropsScreen() {
  const { colors, isDark } = useTheme();
  const { ukProducts, isRefreshing, refreshFeed } = useReleases();

  const [category, setCategory] = useState<CategoryFilter>('ALL');
  const [query, setQuery] = useState('');

  const filteredProducts = useMemo<UkProduct[]>(() => {
    const q = query.trim().toLowerCase();
    return ukProducts
      .filter((p) => {
        if (getDaysUntil(p.releaseDate) < 0) return false;
        if (category !== 'ALL' && p.category !== category) return false;
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          (p.setCode && p.setCode.toLowerCase().includes(q)) ||
          (p.retailerNote && p.retailerNote.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => a.releaseDate.localeCompare(b.releaseDate));
  }, [ukProducts, category, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, UkProduct[]>();
    for (const product of filteredProducts) {
      const key = getYearMonthKey(product.releaseDate);
      const list = map.get(key) ?? [];
      list.push(product);
      map.set(key, list);
    }
    return Array.from(map.entries()).map(([key, items]) => ({
      key,
      title: formatMonthKey(items[0].releaseDate),
      items,
    }));
  }, [filteredProducts]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void refreshFeed()}
            tintColor={UK_DROP_STYLE.color}
          />
        }
      >
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>UK Drops</Text>
            <View
              style={[
                styles.countPill,
                {
                  backgroundColor: isDark
                    ? UK_DROP_STYLE.softDark
                    : UK_DROP_STYLE.softLight,
                  borderColor: `${UK_DROP_STYLE.color}44`,
                },
              ]}
            >
              <Text style={[styles.countText, { color: UK_DROP_STYLE.color }]}>
                {filteredProducts.length} upcoming
              </Text>
            </View>
          </View>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            Upcoming sealed products in the UK with GBP (£) RRP
          </Text>
        </View>

        {/* Search Input */}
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
            placeholder="Search ETBs, Bundles, Tins, sets..."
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

        {/* Category Filters */}
        <FilterChips
          options={CATEGORY_OPTIONS}
          selected={category}
          onSelect={setCategory}
        />

        {grouped.length === 0 ? (
          <EmptyState
            icon={<Package size={24} color={colors.textMuted} />}
            title="No matching UK products"
            description="Try clearing your search or choosing another product category."
          />
        ) : (
          <View style={styles.groups}>
            {grouped.map((group) => (
              <View key={group.key} style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                    {group.title}
                  </Text>
                  <Text style={[styles.sectionCount, { color: colors.textMuted }]}>
                    {group.items.length} item{group.items.length === 1 ? '' : 's'}
                  </Text>
                </View>

                <View style={styles.cardsStack}>
                  {group.items.map((product) => (
                    <ReleaseCard
                      key={product.id}
                      item={product}
                      onPress={() =>
                        router.push({ pathname: '/item/[id]', params: { id: product.id } })
                      }
                    />
                  ))}
                </View>
              </View>
            ))}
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
    paddingHorizontal: SPACING.lg,
    paddingTop: 8,
    gap: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontFamily: FONTS.extrabold,
    fontSize: 24,
    letterSpacing: -0.5,
  },
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  countText: {
    fontFamily: FONTS.bold,
    fontSize: 11.5,
    fontVariant: ['tabular-nums'],
  },
  subtitle: {
    fontFamily: FONTS.medium,
    fontSize: 13,
  },
  searchBox: {
    marginHorizontal: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 14,
    padding: 0,
  },
  groups: {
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
});
