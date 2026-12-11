import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import {
  BellRing,
  CalendarPlus,
  CheckCircle2,
  Crown,
  Palette,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react-native';
import { usePro } from '../context/ProContext';
import { useTheme } from '../context/ThemeContext';
import { FONTS, RADII, SPACING } from '../theme/tokens';

const PERKS = [
  {
    icon: ShieldCheck,
    color: '#06B6D4',
    title: 'Ad-Free Forever',
    description:
      'Guaranteed clean, banner-free browsing forever — even if ads or sponsor banners are introduced for free users later.',
  },
  {
    icon: BellRing,
    color: '#3B82F6',
    title: 'Early Drop Reminders',
    description:
      'Get notified 1 week and 1 day before street date so you never miss UK pre-orders (Release Day alerts stay free).',
  },
  {
    icon: CalendarPlus,
    color: '#10B981',
    title: '1-Tap Calendar Export',
    description:
      'Send any regional set or UK sealed drop straight into Google Calendar or Samsung Calendar with RRP & contents.',
  },
  {
    icon: Palette,
    color: '#F59E0B',
    title: 'Collector Accent Themes',
    description:
      'Customise Drop Slate with 4 extra accent palettes: JP Crimson, Imperial Gold, Emerald Ray, and Royal Violet.',
  },
  {
    icon: Sparkles,
    color: '#8B5CF6',
    title: 'Support UK Indie Development',
    description:
      'One small payment funds ongoing UK TCG news, EN/JP/CN set tracking & upcoming Android Home Screen countdown widgets.',
  },
];

export default function ProUpgradeScreen() {
  const { colors, isDark } = useTheme();
  const { isPro, isProcessing, priceDisplay, isLiveBilling, purchasePro, restorePurchases } =
    usePro();
  const insets = useSafeAreaInsets();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handlePurchase = async () => {
    setStatusMessage(null);
    const res = await purchasePro();
    setStatusMessage(res.message);
  };

  const handleRestore = async () => {
    setStatusMessage(null);
    const res = await restorePurchases();
    setStatusMessage(res.message);
  };

  const heroColors: [string, string] = isDark
    ? ['rgba(245, 158, 11, 0.24)', colors.surface]
    : ['rgba(245, 158, 11, 0.16)', colors.surface];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.topBar}>
        <Text style={[styles.topTitle, { color: colors.textSecondary }]}>Drop Slate Pro</Text>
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
        {/* Hero */}
        <View
          style={[
            styles.heroCard,
            { borderColor: isDark ? 'rgba(245, 158, 11, 0.45)' : 'rgba(245, 158, 11, 0.35)' },
          ]}
        >
          <LinearGradient
            colors={heroColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroInner}
          >
            <View style={styles.crownBadge}>
              <Crown size={22} color="#F59E0B" />
            </View>

            <Text style={[styles.heroTitle, { color: colors.textPrimary }]}>
              {isPro ? 'You Are a Pro Supporter' : 'Unlock Drop Slate Pro'}
            </Text>

            <Text style={[styles.heroSubtitle, { color: colors.textSecondary }]}>
              {isPro
                ? 'Every Pro perk is unlocked on your device — thank you for backing an independent UK collector app!'
                : `Pay ${priceDisplay} once. No subscriptions, no ads, yours forever.`}
            </Text>

            <View style={styles.pricePillRow}>
              <View
                style={[
                  styles.pricePill,
                  {
                    backgroundColor: colors.surfaceSubtle,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={[styles.priceValue, { color: colors.textPrimary }]}>
                  {isPro ? 'ACTIVE' : `${priceDisplay} ONE-TIME`}
                </Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Perks */}
        <View
          style={[
            styles.perksCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.sectionLabel, { color: colors.textPrimary }]}>
            What&apos;s Included
          </Text>

          <View style={styles.perksList}>
            {PERKS.map((perk) => {
              const Icon = perk.icon;
              return (
                <View key={perk.title} style={styles.perkRow}>
                  <View
                    style={[
                      styles.perkIcon,
                      {
                        backgroundColor: `${perk.color}${isDark ? '26' : '16'}`,
                        borderColor: `${perk.color}40`,
                      },
                    ]}
                  >
                    <Icon size={18} color={perk.color} />
                  </View>
                  <View style={styles.perkBody}>
                    <Text style={[styles.perkTitle, { color: colors.textPrimary }]}>
                      {perk.title}
                    </Text>
                    <Text style={[styles.perkDesc, { color: colors.textMuted }]}>
                      {perk.description}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Action CTA */}
        {isPro ? (
          <View
            style={[
              styles.unlockedBanner,
              {
                backgroundColor: `${colors.success}1C`,
                borderColor: `${colors.success}55`,
              },
            ]}
          >
            <CheckCircle2 size={20} color={colors.success} />
            <Text style={[styles.unlockedText, { color: colors.textPrimary }]}>
              Drop Slate Pro is unlocked — enjoy ad-free browsing, early alerts, calendar export & custom themes!
            </Text>
          </View>
        ) : (
          <View style={styles.ctaBlock}>
            <Pressable
              onPress={() => void handlePurchase()}
              disabled={isProcessing}
              style={({ pressed }) => [
                styles.buyBtn,
                { backgroundColor: '#F59E0B', opacity: pressed || isProcessing ? 0.85 : 1 },
              ]}
            >
              {isProcessing ? (
                <ActivityIndicator size="small" color="#0B0E14" />
              ) : (
                <>
                  <Crown size={18} color="#0B0E14" />
                  <Text style={styles.buyBtnText}>
                    Unlock Drop Slate Pro · {priceDisplay}
                  </Text>
                </>
              )}
            </Pressable>

            <Pressable
              onPress={() => void handleRestore()}
              disabled={isProcessing}
              style={[
                styles.restoreBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <RotateCcw size={14} color={colors.textSecondary} />
              <Text style={[styles.restoreText, { color: colors.textSecondary }]}>
                Restore Previous Purchase
              </Text>
            </Pressable>
          </View>
        )}

        {statusMessage ? (
          <Text style={[styles.statusText, { color: colors.success }]}>{statusMessage}</Text>
        ) : null}

        {!isLiveBilling ? (
          <Text style={[styles.sandboxNote, { color: colors.textMuted }]}>
            Preview Sandbox Mode: Unlocking here tests Pro locally in Expo Go & Web at no cost.
            Live Google Play Billing activates automatically when published via EAS Build.
          </Text>
        ) : (
          <Text style={[styles.sandboxNote, { color: colors.textMuted }]}>
            One-time non-consumable purchase billed through Google Play. Core release tracking
            remains free forever.
          </Text>
        )}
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
  topTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15,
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
    gap: 16,
  },
  heroCard: {
    borderRadius: RADII.xl,
    borderWidth: 1,
    overflow: 'hidden',
  },
  heroInner: {
    padding: SPACING.xl,
    alignItems: 'center',
    gap: 10,
  },
  crownBadge: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: 'rgba(245, 158, 11, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  heroTitle: {
    fontFamily: FONTS.extrabold,
    fontSize: 23,
    textAlign: 'center',
    letterSpacing: -0.4,
  },
  heroSubtitle: {
    fontFamily: FONTS.medium,
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 300,
  },
  pricePillRow: {
    marginTop: 4,
  },
  pricePill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  priceValue: {
    fontFamily: FONTS.extrabold,
    fontSize: 12,
    letterSpacing: 0.8,
  },
  perksCard: {
    borderRadius: RADII.xl,
    borderWidth: 1,
    padding: SPACING.lg,
    gap: 14,
  },
  sectionLabel: {
    fontFamily: FONTS.bold,
    fontSize: 16,
  },
  perksList: {
    gap: 14,
  },
  perkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  perkIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  perkBody: {
    flex: 1,
    gap: 2,
  },
  perkTitle: {
    fontFamily: FONTS.bold,
    fontSize: 14,
  },
  perkDesc: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    lineHeight: 18,
  },
  ctaBlock: {
    gap: 10,
  },
  buyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: RADII.lg,
  },
  buyBtnText: {
    color: '#0B0E14',
    fontFamily: FONTS.extrabold,
    fontSize: 15.5,
  },
  restoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  restoreText: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
  },
  unlockedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: RADII.lg,
    borderWidth: 1,
  },
  unlockedText: {
    flex: 1,
    fontFamily: FONTS.semibold,
    fontSize: 13.5,
    lineHeight: 19,
  },
  statusText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    textAlign: 'center',
  },
  sandboxNote: {
    fontFamily: FONTS.regular,
    fontSize: 11.5,
    lineHeight: 17,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
});
