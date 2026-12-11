import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Linking from 'expo-linking';
import { ExternalLink, ShoppingBag } from 'lucide-react-native';
import { useReleases } from '../context/ReleasesContext';
import { useTheme } from '../context/ThemeContext';
import { buildRetailerLinks } from '../data/affiliates';
import { FONTS, RADII, SPACING } from '../theme/tokens';
import type { ReleaseItem } from '../types/release';
import { triggerSelectionHaptic } from '../utils/haptics';

interface RetailerLinksCardProps {
  item: ReleaseItem;
}

export function RetailerLinksCard({ item }: RetailerLinksCardProps) {
  const { colors, isDark } = useTheme();
  const { feed } = useReleases();

  const links = useMemo(
    () => buildRetailerLinks(item, feed.affiliateConfig),
    [item, feed.affiliateConfig]
  );

  if (links.length === 0) return null;

  const isImportSet = item.kind === 'set' && item.region !== 'EN';

  const handleOpen = (url: string) => {
    triggerSelectionHaptic();
    void Linking.openURL(url);
  };

  return (
    <View
      style={[
        styles.panel,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <View style={styles.headerRow}>
        <ShoppingBag size={16} color={colors.accent} />
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          {isImportSet ? 'Where to Find in the UK' : 'Check UK Retailers'}
        </Text>
      </View>

      <View style={styles.list}>
        {links.map((retailer) => (
          <Pressable
            key={retailer.id}
            onPress={() => handleOpen(retailer.url)}
            style={({ pressed }) => [
              styles.row,
              {
                backgroundColor: colors.surfaceSubtle,
                borderColor: colors.border,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <View
              style={[
                styles.dotWrap,
                {
                  backgroundColor: `${retailer.accentColor}${isDark ? '29' : '18'}`,
                  borderColor: `${retailer.accentColor}44`,
                },
              ]}
            >
              <View style={[styles.dot, { backgroundColor: retailer.accentColor }]} />
            </View>

            <View style={styles.rowText}>
              <View style={styles.nameRow}>
                <Text style={[styles.retailerName, { color: colors.textPrimary }]}>
                  {retailer.name}
                </Text>
                {retailer.badge ? (
                  <View
                    style={[
                      styles.badge,
                      {
                        backgroundColor: `${retailer.accentColor}${isDark ? '26' : '16'}`,
                      },
                    ]}
                  >
                    <Text style={[styles.badgeText, { color: retailer.accentColor }]}>
                      {retailer.badge}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text style={[styles.subtitle, { color: colors.textMuted }]} numberOfLines={1}>
                {retailer.subtitle}
              </Text>
            </View>

            <ExternalLink size={15} color={colors.textMuted} />
          </Pressable>
        ))}
      </View>

      <Text style={[styles.disclosure, { color: colors.textMuted }]}>
        Affiliate links may earn a small commission at no extra cost to you — helping keep
        Drop Slate free.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderRadius: RADII.xl,
    borderWidth: 1,
    padding: SPACING.lg,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 16,
  },
  list: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  dotWrap: {
    width: 30,
    height: 30,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  retailerName: {
    fontFamily: FONTS.bold,
    fontSize: 13.5,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADII.pill,
  },
  badgeText: {
    fontFamily: FONTS.bold,
    fontSize: 10,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 11.5,
  },
  disclosure: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    lineHeight: 16,
  },
});
