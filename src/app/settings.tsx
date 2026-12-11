import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  Check,
  ChevronRight,
  Cloud,
  Crown,
  Info,
  Lock,
  Moon,
  Palette,
  RefreshCw,
  Smartphone,
  Sun,
  Trash2,
  X,
} from 'lucide-react-native';
import { usePro } from '../context/ProContext';
import { useReleases } from '../context/ReleasesContext';
import { useTheme } from '../context/ThemeContext';
import { useWatchlist } from '../context/WatchlistContext';
import { ACCENT_PRESETS, FONTS, RADII, SPACING } from '../theme/tokens';
import type { AccentPresetId, RegionFilter, ThemePreference } from '../types/release';
import { formatRelativeSyncTime } from '../utils/dates';
import { triggerSelectionHaptic } from '../utils/haptics';

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'system', label: 'System' },
];

const REGION_OPTIONS: { value: RegionFilter; label: string }[] = [
  { value: 'ALL', label: 'All Regions' },
  { value: 'EN', label: 'English (EN)' },
  { value: 'JP', label: 'Japanese (JP)' },
  { value: 'CN-S', label: 'Simplified Chinese (CN-S)' },
  { value: 'CN-T', label: 'Traditional Chinese (CN-T)' },
];

export default function SettingsScreen() {
  const { colors, isDark, preference, setPreference, accentPreset, setAccentPreset } =
    useTheme();
  const { isPro, priceDisplay, isLiveBilling, setPreviewPro } = usePro();
  const insets = useSafeAreaInsets();
  const {
    sets,
    ukProducts,
    feedSource,
    feedUrl,
    lastSyncedAt,
    isRefreshing,
    syncError,
    defaultRegion,
    setDefaultRegion,
    updateFeedUrl,
    refreshFeed,
    resetCache,
  } = useReleases();
  const { watchedIds, clearWatchlist } = useWatchlist();

  const [urlDraft, setUrlDraft] = useState(feedUrl);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleSaveFeedUrl = async () => {
    setStatusMsg(null);
    await updateFeedUrl(urlDraft);
    setStatusMsg(
      urlDraft.trim()
        ? 'Feed URL saved and synced.'
        : 'Cleared remote URL — using bundled snapshot.'
    );
  };

  const handleRefreshNow = async () => {
    setStatusMsg(null);
    const ok = await refreshFeed();
    setStatusMsg(ok ? 'Release feed is up to date.' : 'Could not sync remote feed.');
  };

  const handleClearWatchlist = () => {
    if (Platform.OS === 'web') {
      void clearWatchlist();
      setStatusMsg('Watchlist cleared.');
      return;
    }
    Alert.alert(
      'Clear Watchlist',
      'Remove all saved drops and cancel all scheduled release reminders?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            void clearWatchlist();
            setStatusMsg('Watchlist cleared.');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.topBar}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Settings</Text>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          style={[
            styles.closeBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <X size={18} color={colors.textPrimary} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 32 + Math.max(insets.bottom, 12) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* SetDrop Pro Banner */}
        <Pressable
          onPress={() => router.push('/pro')}
          style={({ pressed }) => [
            styles.proCard,
            {
              backgroundColor: isPro
                ? 'rgba(16, 185, 129, 0.14)'
                : 'rgba(245, 158, 11, 0.14)',
              borderColor: isPro
                ? 'rgba(16, 185, 129, 0.45)'
                : 'rgba(245, 158, 11, 0.45)',
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <View style={styles.proCardLeft}>
            <View
              style={[
                styles.proIconBox,
                {
                  backgroundColor: isPro
                    ? 'rgba(16, 185, 129, 0.22)'
                    : 'rgba(245, 158, 11, 0.22)',
                },
              ]}
            >
              <Crown size={18} color={isPro ? '#10B981' : '#F59E0B'} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                {isPro ? 'Drop Slate Pro Active' : `Unlock Drop Slate Pro · ${priceDisplay}`}
              </Text>
              <Text style={[styles.helperText, { color: colors.textSecondary }]}>
                {isPro
                  ? 'Ad-free forever, early alerts, calendar export & all accent themes unlocked.'
                  : 'One-time supporter unlock · Ad-free forever · No subscriptions'}
              </Text>
            </View>
          </View>
          <ChevronRight size={18} color={colors.textMuted} />
        </Pressable>

        {/* Appearance */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Appearance</Text>
          <View style={styles.themeRow}>
            {THEME_OPTIONS.map((opt) => {
              const active = preference === opt.value;
              const Icon =
                opt.value === 'dark' ? Moon : opt.value === 'light' ? Sun : Smartphone;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => {
                    triggerSelectionHaptic();
                    setPreference(opt.value);
                  }}
                  style={[
                    styles.themeBtn,
                    {
                      backgroundColor: active ? colors.accentSoft : colors.surfaceSubtle,
                      borderColor: active ? colors.accent : colors.border,
                    },
                  ]}
                >
                  <Icon size={16} color={active ? colors.accent : colors.textSecondary} />
                  <Text
                    style={[
                      styles.themeLabel,
                      { color: active ? colors.accent : colors.textSecondary },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={[styles.accentDivider, { borderTopColor: colors.border }]} />

          <View style={styles.cardHeader}>
            <Palette size={16} color={colors.accent} />
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Collector Accent
            </Text>
          </View>

          <View style={styles.accentGrid}>
            {ACCENT_PRESETS.map((preset) => {
              const active = accentPreset === preset.id;
              const locked = preset.isPro && !isPro;
              const swatch = isDark ? preset.darkAccent : preset.lightAccent;
              return (
                <Pressable
                  key={preset.id}
                  onPress={() => {
                    triggerSelectionHaptic();
                    if (locked) {
                      router.push('/pro');
                      return;
                    }
                    setAccentPreset(preset.id as AccentPresetId);
                  }}
                  style={[
                    styles.accentChip,
                    {
                      backgroundColor: active ? `${swatch}24` : colors.surfaceSubtle,
                      borderColor: active ? swatch : colors.border,
                    },
                  ]}
                >
                  <View style={[styles.accentDot, { backgroundColor: swatch }]} />
                  <Text
                    style={[
                      styles.accentName,
                      { color: active ? colors.textPrimary : colors.textSecondary },
                    ]}
                  >
                    {preset.name}
                  </Text>
                  {locked ? <Lock size={12} color={colors.textMuted} /> : null}
                  {active ? <Check size={13} color={swatch} /> : null}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Default Region */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Default Region Filter
          </Text>
          <View style={styles.optionList}>
            {REGION_OPTIONS.map((opt) => {
              const active = defaultRegion === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => {
                    triggerSelectionHaptic();
                    setDefaultRegion(opt.value);
                  }}
                  style={[
                    styles.optionRow,
                    {
                      backgroundColor: active ? colors.accentSoft : colors.surfaceSubtle,
                      borderColor: active ? colors.accent : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.optionText,
                      { color: active ? colors.textPrimary : colors.textSecondary },
                    ]}
                  >
                    {opt.label}
                  </Text>
                  {active ? <Check size={16} color={colors.accent} /> : null}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Remote JSON Feed Sync */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.cardHeader}>
            <Cloud size={17} color={colors.accent} />
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Live Release Feed
            </Text>
          </View>

          <Text style={[styles.helperText, { color: colors.textMuted }]}>
            Point to a hosted releases.json (e.g. GitHub Raw or GitHub Pages) to update dates
            and UK retailer affiliate links live without submitting a new Google Play build.
          </Text>

          <View style={styles.syncStats}>
            <Text style={[styles.syncMeta, { color: colors.textSecondary }]}>
              Source: {feedSource === 'remote' ? 'Remote JSON' : 'Bundled Snapshot'}
            </Text>
            <Text style={[styles.syncMeta, { color: colors.textSecondary }]}>
              Updated: {formatRelativeSyncTime(lastSyncedAt)}
            </Text>
            <Text style={[styles.syncMeta, { color: colors.textMuted }]}>
              Loaded: {sets.length} sets · {ukProducts.length} UK products
            </Text>
          </View>

          <TextInput
            value={urlDraft}
            onChangeText={setUrlDraft}
            placeholder="https://raw.githubusercontent.com/.../releases.json"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            style={[
              styles.urlInput,
              {
                backgroundColor: colors.surfaceSubtle,
                borderColor: colors.border,
                color: colors.textPrimary,
              },
            ]}
          />

          <View style={styles.syncButtons}>
            <Pressable
              onPress={() => void handleSaveFeedUrl()}
              style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
            >
              <Text style={styles.primaryBtnText}>Save Feed URL</Text>
            </Pressable>

            <Pressable
              onPress={() => void handleRefreshNow()}
              disabled={isRefreshing}
              style={[
                styles.secondaryBtn,
                { backgroundColor: colors.surfaceSubtle, borderColor: colors.border },
              ]}
            >
              {isRefreshing ? (
                <ActivityIndicator size="small" color={colors.accent} />
              ) : (
                <RefreshCw size={15} color={colors.textPrimary} />
              )}
              <Text style={[styles.secondaryBtnText, { color: colors.textPrimary }]}>
                Sync Now
              </Text>
            </Pressable>
          </View>

          {feedSource === 'remote' ? (
            <Pressable
              onPress={() => {
                void resetCache();
                setStatusMsg('Cache reset to bundled snapshot.');
              }}
            >
              <Text style={[styles.resetLink, { color: colors.textMuted }]}>
                Reset local feed cache
              </Text>
            </Pressable>
          ) : null}

          {syncError ? (
            <Text style={[styles.errorText, { color: colors.danger }]}>{syncError}</Text>
          ) : null}
          {statusMsg ? (
            <Text style={[styles.successText, { color: colors.success }]}>{statusMsg}</Text>
          ) : null}
        </View>

        {/* Data Management */}
        {watchedIds.length > 0 ? (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Watchlist Data
            </Text>
            <Pressable
              onPress={handleClearWatchlist}
              style={[
                styles.dangerBtn,
                { borderColor: `${colors.danger}55`, backgroundColor: `${colors.danger}16` },
              ]}
            >
              <Trash2 size={15} color={colors.danger} />
              <Text style={[styles.dangerText, { color: colors.danger }]}>
                Clear Watchlist ({watchedIds.length} saved)
              </Text>
            </Pressable>
          </View>
        ) : null}

        {/* Preview Sandbox Switch (Expo Go & Web only) */}
        {!isLiveBilling ? (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Pro Preview Sandbox
            </Text>
            <Text style={[styles.helperText, { color: colors.textMuted }]}>
              Toggle Free vs Pro right here while testing in Expo Go or Web (removed once live
              Google Play Billing is enabled).
            </Text>
            <Pressable
              onPress={() => void setPreviewPro(!isPro)}
              style={[
                styles.secondaryBtn,
                { backgroundColor: colors.surfaceSubtle, borderColor: colors.border },
              ]}
            >
              <Crown size={15} color={isPro ? '#10B981' : '#F59E0B'} />
              <Text style={[styles.secondaryBtnText, { color: colors.textPrimary }]}>
                {isPro ? 'Switch Back to Free Mode' : 'Preview Pro Unlocked Mode'}
              </Text>
            </Pressable>
          </View>
        ) : null}

        {/* Store-Compliant Unofficial Disclaimer */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.cardHeader}>
            <Info size={16} color={colors.textMuted} />
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              About Drop Slate
            </Text>
          </View>
          <Text style={[styles.helperText, { color: colors.textMuted }]}>
            Drop Slate v1.0.0 · Dedicated UK collector hub for TCG news, Pokémon Center UK
            updates, UK sealed drops, and global EN, JP, CN-S &amp; CN-T set release dates.
          </Text>
          <Text style={[styles.disclaimerText, { color: colors.textMuted }]}>
            Unofficial fan-made reference app. Not affiliated with, endorsed, or sponsored by
            Nintendo, Creatures Inc., GAME FREAK Inc., or The Pokémon Company International.
            UK RRP figures are indicative distributor estimates and may vary by retailer.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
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
    paddingVertical: 12,
  },
  headerTitle: {
    fontFamily: FONTS.extrabold,
    fontSize: 22,
    letterSpacing: -0.4,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 40,
    gap: 14,
  },
  card: {
    borderRadius: RADII.xl,
    borderWidth: 1,
    padding: SPACING.lg,
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15.5,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  themeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  themeLabel: {
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  optionList: {
    gap: 7,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  optionText: {
    fontFamily: FONTS.semibold,
    fontSize: 13.5,
  },
  helperText: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  syncStats: {
    gap: 3,
  },
  syncMeta: {
    fontFamily: FONTS.semibold,
    fontSize: 12.5,
    fontVariant: ['tabular-nums'],
  },
  urlInput: {
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: FONTS.medium,
    fontSize: 13,
  },
  syncButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  primaryBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  secondaryBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  resetLink: {
    fontFamily: FONTS.semibold,
    fontSize: 12.5,
    textDecorationLine: 'underline',
  },
  errorText: {
    fontFamily: FONTS.semibold,
    fontSize: 12.5,
  },
  successText: {
    fontFamily: FONTS.semibold,
    fontSize: 12.5,
  },
  dangerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  dangerText: {
    fontFamily: FONTS.bold,
    fontSize: 13.5,
  },
  disclaimerText: {
    fontFamily: FONTS.regular,
    fontSize: 11.5,
    lineHeight: 17,
  },
  proCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderRadius: RADII.xl,
    borderWidth: 1,
    padding: SPACING.lg,
  },
  proCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  proIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accentDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    marginVertical: 2,
  },
  accentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  accentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  accentDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  accentName: {
    fontFamily: FONTS.semibold,
    fontSize: 12.5,
  },
});
