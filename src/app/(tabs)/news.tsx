import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Linking from 'expo-linking';
import { Clock, ExternalLink, Newspaper } from 'lucide-react-native';
import { EmptyState } from '../../components/EmptyState';
import { FilterChips } from '../../components/FilterChips';
import { useTheme } from '../../context/ThemeContext';
import { BUNDLED_NEWS, fetchRemoteNews, loadCachedNews } from '../../data/newsService';
import { FONTS, RADII, SPACING } from '../../theme/tokens';
import type { NewsArticle, NewsCategory, NewsCategoryFilter, NewsFeed } from '../../types/news';
import { triggerSelectionHaptic } from '../../utils/haptics';

const CATEGORY_META: Record<NewsCategory, { label: string; color: string }> = {
  'uk-news': { label: 'UK & PC UK', color: '#8B5CF6' },
  'set-reveal': { label: 'Set Reveal', color: '#3B82F6' },
  asia: { label: 'JP & CN', color: '#F43F5E' },
  general: { label: 'TCG News', color: '#10B981' },
};

const FILTER_OPTIONS: { value: NewsCategoryFilter; label: string; dotColor?: string }[] = [
  { value: 'ALL', label: 'All News' },
  { value: 'uk-news', label: 'UK & PC UK', dotColor: '#8B5CF6' },
  { value: 'set-reveal', label: 'Set Reveals', dotColor: '#3B82F6' },
  { value: 'asia', label: 'JP & CN', dotColor: '#F43F5E' },
  { value: 'general', label: 'General', dotColor: '#10B981' },
];

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatRelativePublished(iso: string): string {
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return '';
  const diffMins = Math.floor((Date.now() - ts) / 60_000);
  if (diffMins < 60) return `${Math.max(1, diffMins)}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  const dt = new Date(ts);
  return `${dt.getDate()} ${MONTHS_SHORT[dt.getMonth()]}`;
}

export default function NewsScreen() {
  const { colors, isDark } = useTheme();
  const [feed, setFeed] = useState<NewsFeed>(BUNDLED_NEWS);
  const [category, setCategory] = useState<NewsCategoryFilter>('ALL');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    let active = true;
    loadCachedNews().then((cached) => {
      if (active) setFeed(cached);
    });
    fetchRemoteNews()
      .then((live) => {
        if (active) setFeed(live);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const live = await fetchRemoteNews();
      setFeed(live);
    } catch {
      // Keep cached feed silently if offline
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  const filtered = useMemo<NewsArticle[]>(() => {
    if (category === 'ALL') return feed.articles;
    return feed.articles.filter((a) => a.category === category);
  }, [feed.articles, category]);

  const openArticle = (article: NewsArticle) => {
    triggerSelectionHaptic();
    void Linking.openURL(article.url);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void handleRefresh()}
            tintColor={colors.accent}
          />
        }
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListHeaderComponent={
          <View style={styles.headerStack}>
            <View style={styles.header}>
              <View style={styles.titleRow}>
                <Text style={[styles.title, { color: colors.textPrimary }]}>UK TCG News</Text>
                <View
                  style={[
                    styles.livePill,
                    {
                      backgroundColor: colors.accentSoft,
                      borderColor: `${colors.accent}44`,
                    },
                  ]}
                >
                  <View style={[styles.liveDot, { backgroundColor: colors.accent }]} />
                  <Text style={[styles.liveText, { color: colors.accent }]}>Live Feed</Text>
                </View>
              </View>
              <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                Set announcements, Pokémon Center UK updates &amp; collector news
              </Text>
            </View>

            <FilterChips
              options={FILTER_OPTIONS}
              selected={category}
              onSelect={setCategory}
            />
          </View>
        }
        renderItem={({ item }) => {
          const cat = CATEGORY_META[item.category] ?? CATEGORY_META.general;
          return (
            <View style={styles.cardWrap}>
              <Pressable
                onPress={() => openArticle(item)}
                style={({ pressed }) => [
                  styles.card,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    opacity: pressed ? 0.86 : 1,
                  },
                ]}
              >
                <View style={[styles.rail, { backgroundColor: cat.color }]} />
                <View style={styles.cardBody}>
                  <View style={styles.cardTop}>
                    <View
                      style={[
                        styles.catPill,
                        {
                          backgroundColor: `${cat.color}${isDark ? '29' : '18'}`,
                          borderColor: `${cat.color}44`,
                        },
                      ]}
                    >
                      <Text style={[styles.catText, { color: cat.color }]}>{cat.label}</Text>
                    </View>

                    <View style={styles.timeRow}>
                      <Clock size={11.5} color={colors.textMuted} />
                      <Text style={[styles.timeText, { color: colors.textMuted }]}>
                        {formatRelativePublished(item.publishedAt)}
                      </Text>
                    </View>
                  </View>

                  <Text style={[styles.headline, { color: colors.textPrimary }]} numberOfLines={3}>
                    {item.title}
                  </Text>

                  <Text style={[styles.summary, { color: colors.textSecondary }]} numberOfLines={2}>
                    {item.summary}
                  </Text>

                  <View style={styles.cardFooter}>
                    <Text style={[styles.sourceText, { color: colors.textMuted }]}>
                      {item.source}
                    </Text>
                    <View style={styles.readMoreRow}>
                      <Text style={[styles.readMoreText, { color: colors.accent }]}>
                        Read Story
                      </Text>
                      <ExternalLink size={12} color={colors.accent} />
                    </View>
                  </View>
                </View>
              </Pressable>
            </View>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon={<Newspaper size={24} color={colors.textMuted} />}
            title="No stories in this category yet"
            description="Switch back to All News or pull down to refresh the latest UK TCG feed."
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
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  liveText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
  },
  subtitle: {
    fontFamily: FONTS.medium,
    fontSize: 13,
  },
  cardWrap: {
    paddingHorizontal: SPACING.lg,
  },
  card: {
    flexDirection: 'row',
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  rail: {
    width: 4,
  },
  cardBody: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 8,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  catPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  catText: {
    fontFamily: FONTS.bold,
    fontSize: 10.5,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeText: {
    fontFamily: FONTS.semibold,
    fontSize: 11.5,
    fontVariant: ['tabular-nums'],
  },
  headline: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    lineHeight: 20.5,
    letterSpacing: -0.15,
  },
  summary: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    lineHeight: 18,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  sourceText: {
    fontFamily: FONTS.semibold,
    fontSize: 11.5,
  },
  readMoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  readMoreText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
  },
});
