import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  Bell,
  BellRing,
  Calendar,
  CalendarPlus,
  Check,
  CheckCircle2,
  Crown,
  Globe,
  Info,
  Layers,
  Lock,
  Package,
  PoundSterling,
  Store,
} from 'lucide-react-native';
import { CategoryBadge, CodeBadge, RegionBadge } from '../../components/RegionBadge';
import { ReleaseCard } from '../../components/ReleaseCard';
import { RetailerLinksCard } from '../../components/RetailerLinksCard';
import { usePro } from '../../context/ProContext';
import { useReleases } from '../../context/ReleasesContext';
import { useTheme } from '../../context/ThemeContext';
import { useWatchlist } from '../../context/WatchlistContext';
import { exportReleaseToCalendar } from '../../services/calendarExport';
import { getReminderLabel } from '../../services/notifications';
import { FONTS, RADII, REGION_META, SPACING, UK_CATEGORY_LABELS } from '../../theme/tokens';
import type { CardSet, ReminderOffset, UkProduct } from '../../types/release';
import {
  formatGbp,
  formatUkDate,
  formatUkLongDate,
  getCountdownBadge,
  getCountdownParts,
  getDaysUntil,
} from '../../utils/dates';

const REMINDER_OFFSETS: ReminderOffset[] = [
  'release-day',
  '1-day-before',
  '1-week-before',
];

export default function ItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, isDark } = useTheme();
  const { isPro } = usePro();
  const insets = useSafeAreaInsets();
  const { getItemById } = useReleases();
  const { isWatched, getEntry, toggleWatch, toggleReminder } = useWatchlist();
  const [feedback, setFeedback] = useState<string | null>(null);

  const item = id ? getItemById(id) : undefined;

  const relatedSets = useMemo<CardSet[]>(() => {
    if (!item) return [];
    if (item.kind === 'set' && item.relatedSetIds) {
      return item.relatedSetIds
        .map((relId) => getItemById(relId))
        .filter((x): x is CardSet => Boolean(x && x.kind === 'set'));
    }
    if (item.kind === 'uk-product' && item.relatedSetId) {
      const target = getItemById(item.relatedSetId);
      return target && target.kind === 'set' ? [target] : [];
    }
    return [];
  }, [item, getItemById]);

  const relatedUkProducts = useMemo<UkProduct[]>(() => {
    if (!item || item.kind !== 'set' || !item.relatedUkProductIds) return [];
    return item.relatedUkProductIds
      .map((relId) => getItemById(relId))
      .filter((x): x is UkProduct => Boolean(x && x.kind === 'uk-product'));
  }, [item, getItemById]);

  if (!item) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.missingWrap}>
          <Text style={[styles.missingText, { color: colors.textPrimary }]}>
            Release not found
          </Text>
          <Pressable
            onPress={() => router.back()}
            style={[styles.backPill, { backgroundColor: colors.accent }]}
          >
            <Text style={styles.backPillText}>Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const watched = isWatched(item.id);
  const entry = getEntry(item.id);
  const daysUntil = getDaysUntil(item.releaseDate);
  const isUpcoming = daysUntil >= 0;
  const countdownParts = getCountdownParts(item.releaseDate);
  const statusLabel = getCountdownBadge(item.releaseDate);

  const heroColors: [string, string] = isDark
    ? [`${item.accentColor}38`, colors.surface]
    : [`${item.accentColor}22`, colors.surface];

  const handleReminderPress = async (offset: ReminderOffset) => {
    const requiresPro = offset !== 'release-day';
    if (requiresPro && !isPro) {
      router.push('/pro');
      return;
    }

    const wasActive = entry?.reminders.includes(offset) ?? false;
    const result = await toggleReminder(item, offset);
    if (wasActive) {
      setFeedback(`Removed "${getReminderLabel(offset)}" reminder.`);
    } else if (Platform.OS === 'web') {
      setFeedback('Saved to watchlist! Local push alerts fire on Android builds.');
    } else if (result.scheduled) {
      setFeedback(`Reminder set: ${getReminderLabel(offset)}.`);
    } else {
      setFeedback('Saved! Enable notifications in Android settings or pick a future date.');
    }
  };

  const handleExportCalendar = async () => {
    if (!isPro) {
      router.push('/pro');
      return;
    }
    const res = await exportReleaseToCalendar(item);
    setFeedback(res.message);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Top Nav Bar */}
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          style={[
            styles.navCircle,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <ArrowLeft size={19} color={colors.textPrimary} />
        </Pressable>

        <Text style={[styles.topBarTitle, { color: colors.textSecondary }]} numberOfLines={1}>
          {item.kind === 'uk-product' ? 'UK Product Drop' : `${REGION_META[item.region].label} Set`}
        </Text>

        <Pressable
          onPress={() => void toggleWatch(item)}
          hitSlop={10}
          style={[
            styles.navCircle,
            {
              backgroundColor: watched ? `${item.accentColor}26` : colors.surface,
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

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 32 + Math.max(insets.bottom, 12) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Card */}
        <View
          style={[
            styles.heroCard,
            { borderColor: `${item.accentColor}${isDark ? '55' : '40'}` },
          ]}
        >
          <LinearGradient
            colors={heroColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroInner}
          >
            <View style={styles.heroBadges}>
              {item.kind === 'uk-product' ? (
                <>
                  <RegionBadge isUkDrop />
                  <CategoryBadge category={item.category} />
                  {item.setCode ? <CodeBadge code={item.setCode} /> : null}
                </>
              ) : (
                <>
                  <RegionBadge region={item.region} />
                  <CodeBadge code={item.code} />
                </>
              )}
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor: colors.surfaceSubtle,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.statusBadgeText,
                    { color: isUpcoming ? item.accentColor : colors.textMuted },
                  ]}
                >
                  {statusLabel}
                </Text>
              </View>
            </View>

            <Text style={[styles.heroTitle, { color: colors.textPrimary }]}>
              {item.name}
            </Text>

            {item.kind === 'set' && item.nativeName ? (
              <Text style={[styles.nativeTitle, { color: colors.textSecondary }]}>
                {item.nativeName}
              </Text>
            ) : null}

            {isUpcoming ? (
              <View
                style={[
                  styles.countdownBar,
                  { backgroundColor: colors.surfaceSubtle, borderColor: colors.border },
                ]}
              >
                {countdownParts.isToday ? (
                  <Text style={[styles.todayBig, { color: item.accentColor }]}>
                    Releasing Today · {formatUkLongDate(item.releaseDate)}
                  </Text>
                ) : (
                  <View style={styles.countdownGrid}>
                    <View style={styles.cdCell}>
                      <Text style={[styles.cdNum, { color: colors.textPrimary }]}>
                        {countdownParts.days}
                      </Text>
                      <Text style={[styles.cdLbl, { color: colors.textMuted }]}>DAYS</Text>
                    </View>
                    <View style={[styles.cdDivider, { backgroundColor: colors.border }]} />
                    <View style={styles.cdCell}>
                      <Text style={[styles.cdNum, { color: colors.textPrimary }]}>
                        {countdownParts.hours}
                      </Text>
                      <Text style={[styles.cdLbl, { color: colors.textMuted }]}>HOURS</Text>
                    </View>
                    <View style={[styles.cdDivider, { backgroundColor: colors.border }]} />
                    <View style={styles.cdCell}>
                      <Text style={[styles.cdNum, { color: colors.textPrimary }]}>
                        {countdownParts.minutes}
                      </Text>
                      <Text style={[styles.cdLbl, { color: colors.textMuted }]}>MINS</Text>
                    </View>
                  </View>
                )}
              </View>
            ) : null}
          </LinearGradient>
        </View>

        {/* Key Details Grid */}
        <View style={styles.statsGrid}>
          <StatTile
            icon={<Calendar size={16} color={colors.accent} />}
            label={item.dateAccuracy === 'estimated' ? 'Est. Release Date' : 'Release Date'}
            value={formatUkDate(item.releaseDate)}
            subValue={formatUkLongDate(item.releaseDate)}
          />

          {item.kind === 'uk-product' ? (
            <>
              <StatTile
                icon={<PoundSterling size={16} color="#10B981" />}
                label="UK RRP"
                value={formatGbp(item.rrpGbp)}
                subValue="Official UK retail guide"
              />
              <StatTile
                icon={<Package size={16} color="#8B5CF6" />}
                label="Format"
                value={UK_CATEGORY_LABELS[item.category]}
                subValue={item.setCode ? `Set ${item.setCode}` : 'Special Release'}
              />
              {item.retailerNote ? (
                <StatTile
                  icon={<Store size={16} color="#F59E0B" />}
                  label="UK Availability"
                  value="Retail / LGS"
                  subValue={item.retailerNote}
                />
              ) : null}
            </>
          ) : (
            <>
              <StatTile
                icon={<Globe size={16} color={REGION_META[item.region].color} />}
                label="Region"
                value={REGION_META[item.region].label}
                subValue={`Code: ${item.code}`}
              />
              <StatTile
                icon={<Layers size={16} color="#8B5CF6" />}
                label="Era & Type"
                value={item.era}
                subValue={
                  item.setType === 'high-class'
                    ? 'High Class Pack'
                    : item.setType === 'special'
                    ? 'Special Expansion'
                    : item.setType === 'subset'
                    ? 'Enhanced Subset'
                    : 'Main Expansion'
                }
              />
              {item.cardCount ? (
                <StatTile
                  icon={<Info size={16} color="#0EA5E9" />}
                  label="Card Count"
                  value={`${item.cardCount}+`}
                  subValue="Including secret rares"
                />
              ) : null}
            </>
          )}
        </View>

        {/* Highlight / Notes / Box Contents */}
        {item.kind === 'set' && (item.highlight || item.notes) ? (
          <View
            style={[
              styles.panel,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>
              Set Overview
            </Text>
            {item.highlight ? (
              <Text style={[styles.bodyText, { color: colors.textSecondary }]}>
                {item.highlight}
              </Text>
            ) : null}
            {item.notes ? (
              <View
                style={[
                  styles.noteBanner,
                  { backgroundColor: colors.surfaceSubtle, borderColor: colors.border },
                ]}
              >
                <Info size={14} color={colors.accent} />
                <Text style={[styles.noteText, { color: colors.textSecondary }]}>
                  {item.notes}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {item.kind === 'uk-product' ? (
          <View
            style={[
              styles.panel,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>
              What&apos;s Included
            </Text>
            <View style={styles.bulletList}>
              {item.contents.map((line, index) => (
                <View key={index} style={styles.bulletRow}>
                  <CheckCircle2 size={15} color={item.accentColor} />
                  <Text style={[styles.bodyText, { color: colors.textSecondary, flex: 1 }]}>
                    {line}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* UK & Import Retailer Affiliate Links */}
        <RetailerLinksCard item={item} />

        {/* Watchlist & Release Reminders */}
        <View
          style={[
            styles.panel,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.panelHeaderRow}>
            <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>
              Watchlist & Alerts
            </Text>
            <Pressable
              onPress={() => void toggleWatch(item)}
              style={[
                styles.watchActionBtn,
                {
                  backgroundColor: watched ? `${item.accentColor}22` : colors.accent,
                  borderColor: watched ? item.accentColor : colors.accent,
                },
              ]}
            >
              {watched ? (
                <BellRing size={14} color={item.accentColor} />
              ) : (
                <Bell size={14} color="#FFFFFF" />
              )}
              <Text
                style={[
                  styles.watchActionText,
                  { color: watched ? item.accentColor : '#FFFFFF' },
                ]}
              >
                {watched ? 'Watching' : 'Add to Watchlist'}
              </Text>
            </Pressable>
          </View>

          {isUpcoming ? (
            <View style={styles.remindersList}>
              {REMINDER_OFFSETS.map((offset) => {
                const active = entry?.reminders.includes(offset) ?? false;
                const locked = offset !== 'release-day' && !isPro;
                return (
                  <Pressable
                    key={offset}
                    onPress={() => void handleReminderPress(offset)}
                    style={[
                      styles.reminderRow,
                      {
                        backgroundColor: active
                          ? `${item.accentColor}${isDark ? '24' : '16'}`
                          : colors.surfaceSubtle,
                        borderColor: active ? item.accentColor : colors.border,
                      },
                    ]}
                  >
                    <View style={styles.reminderLeft}>
                      <Text
                        style={[
                          styles.reminderLabel,
                          { color: active ? colors.textPrimary : colors.textSecondary },
                        ]}
                      >
                        {getReminderLabel(offset)}
                      </Text>
                      {locked ? (
                        <View style={styles.proMiniPill}>
                          <Crown size={10} color="#F59E0B" />
                          <Text style={styles.proMiniText}>PRO</Text>
                        </View>
                      ) : null}
                    </View>
                    {locked ? (
                      <Lock size={15} color={colors.textMuted} />
                    ) : (
                      <View
                        style={[
                          styles.checkBox,
                          {
                            backgroundColor: active ? item.accentColor : 'transparent',
                            borderColor: active ? item.accentColor : colors.borderStrong,
                          },
                        ]}
                      >
                        {active ? <Check size={13} color="#FFFFFF" /> : null}
                      </View>
                    )}
                  </Pressable>
                );
              })}

              {/* 1-Tap Add to Phone / Google Calendar */}
              <Pressable
                onPress={() => void handleExportCalendar()}
                style={({ pressed }) => [
                  styles.calendarExportBtn,
                  {
                    backgroundColor: colors.surfaceSubtle,
                    borderColor: isPro ? colors.accent : colors.border,
                    opacity: pressed ? 0.82 : 1,
                  },
                ]}
              >
                <View style={styles.reminderLeft}>
                  <CalendarPlus size={16} color={isPro ? colors.accent : colors.textSecondary} />
                  <Text
                    style={[
                      styles.reminderLabel,
                      { color: isPro ? colors.textPrimary : colors.textSecondary },
                    ]}
                  >
                    Add to Phone / Google Calendar
                  </Text>
                </View>
                {!isPro ? (
                  <View style={styles.proMiniPill}>
                    <Crown size={10} color="#F59E0B" />
                    <Text style={styles.proMiniText}>PRO</Text>
                  </View>
                ) : null}
              </Pressable>

              {feedback ? (
                <Text style={[styles.feedbackText, { color: colors.textMuted }]}>
                  {feedback}
                </Text>
              ) : null}
            </View>
          ) : (
            <Text style={[styles.bodyText, { color: colors.textMuted }]}>
              This release is already out. You can still keep it bookmarked in your Watchlist.
            </Text>
          )}
        </View>

        {/* Related UK Products */}
        {relatedUkProducts.length > 0 ? (
          <View style={styles.relatedSection}>
            <Text style={[styles.relatedTitle, { color: colors.textPrimary }]}>
              UK Sealed Products for this Set
            </Text>
            <View style={styles.relatedStack}>
              {relatedUkProducts.map((prod) => (
                <ReleaseCard
                  key={prod.id}
                  item={prod}
                  onPress={() =>
                    router.push({ pathname: '/item/[id]', params: { id: prod.id } })
                  }
                />
              ))}
            </View>
          </View>
        ) : null}

        {/* Related Regional Counterparts */}
        {relatedSets.length > 0 ? (
          <View style={styles.relatedSection}>
            <Text style={[styles.relatedTitle, { color: colors.textPrimary }]}>
              {item.kind === 'uk-product' ? 'Featured Card Set' : 'Other Regional Editions'}
            </Text>
            <View style={styles.relatedStack}>
              {relatedSets.map((rel) => (
                <ReleaseCard
                  key={rel.id}
                  item={rel}
                  onPress={() =>
                    router.push({ pathname: '/item/[id]', params: { id: rel.id } })
                  }
                />
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function StatTile({
  icon,
  label,
  value,
  subValue,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  subValue?: string;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.statTile,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <View style={styles.statHeader}>
        {icon}
        <Text style={[styles.statLabel, { color: colors.textMuted }]}>{label}</Text>
      </View>
      <Text style={[styles.statValue, { color: colors.textPrimary }]}>{value}</Text>
      {subValue ? (
        <Text style={[styles.statSub, { color: colors.textMuted }]} numberOfLines={2}>
          {subValue}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: 10,
    gap: 12,
  },
  navCircle: {
    width: 38,
    height: 38,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarTitle: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    flex: 1,
    textAlign: 'center',
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 40,
    gap: 16,
  },
  heroCard: {
    borderRadius: RADII.xl,
    borderWidth: 1,
    overflow: 'hidden',
  },
  heroInner: {
    padding: SPACING.lg,
    gap: 10,
  },
  heroBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADII.pill,
    borderWidth: 1,
    marginLeft: 'auto',
  },
  statusBadgeText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
  },
  heroTitle: {
    fontFamily: FONTS.extrabold,
    fontSize: 23,
    lineHeight: 29,
    letterSpacing: -0.4,
    marginTop: 4,
  },
  nativeTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 14,
  },
  countdownBar: {
    marginTop: 6,
    borderRadius: RADII.lg,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  countdownGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  cdCell: {
    alignItems: 'center',
    flex: 1,
  },
  cdNum: {
    fontFamily: FONTS.extrabold,
    fontSize: 22,
    fontVariant: ['tabular-nums'],
  },
  cdLbl: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    letterSpacing: 0.8,
    marginTop: 2,
  },
  cdDivider: {
    width: 1,
    height: 28,
  },
  todayBig: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statTile: {
    width: '48.4%',
    flexGrow: 1,
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: 13,
    gap: 4,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statLabel: {
    fontFamily: FONTS.semibold,
    fontSize: 11.5,
  },
  statValue: {
    fontFamily: FONTS.extrabold,
    fontSize: 16,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  statSub: {
    fontFamily: FONTS.regular,
    fontSize: 11.5,
    lineHeight: 16,
  },
  panel: {
    borderRadius: RADII.xl,
    borderWidth: 1,
    padding: SPACING.lg,
    gap: 12,
  },
  panelHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  panelTitle: {
    fontFamily: FONTS.bold,
    fontSize: 16,
  },
  bodyText: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    lineHeight: 21,
  },
  noteBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 11,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  noteText: {
    fontFamily: FONTS.medium,
    fontSize: 12.5,
    lineHeight: 18,
    flex: 1,
  },
  bulletList: {
    gap: 10,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
  },
  watchActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  watchActionText: {
    fontFamily: FONTS.bold,
    fontSize: 12.5,
  },
  remindersList: {
    gap: 8,
  },
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  reminderLabel: {
    fontFamily: FONTS.semibold,
    fontSize: 13.5,
  },
  reminderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  proMiniPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(245, 158, 11, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.42)',
  },
  proMiniText: {
    color: '#F59E0B',
    fontFamily: FONTS.extrabold,
    fontSize: 9.5,
    letterSpacing: 0.5,
  },
  calendarExportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
    marginTop: 2,
  },
  checkBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedbackText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    marginTop: 2,
  },
  relatedSection: {
    gap: 10,
    marginTop: 4,
  },
  relatedTitle: {
    fontFamily: FONTS.bold,
    fontSize: 16,
  },
  relatedStack: {
    gap: 10,
  },
  missingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  missingText: {
    fontFamily: FONTS.bold,
    fontSize: 18,
  },
  backPill: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: RADII.pill,
  },
  backPillText: {
    color: '#FFFFFF',
    fontFamily: FONTS.bold,
    fontSize: 14,
  },
});
