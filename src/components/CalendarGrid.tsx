import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { FONTS, RADII, REGION_META, SPACING, UK_DROP_STYLE } from '../theme/tokens';
import type { ReleaseItem } from '../types/release';
import {
  WEEKDAYS_UK,
  buildCalendarMonth,
  formatMonthYear,
  getTodayIso,
} from '../utils/dates';
import { triggerSelectionHaptic } from '../utils/haptics';

interface CalendarGridProps {
  year: number;
  monthIndex: number;
  selectedDate: string;
  items: ReleaseItem[];
  onSelectDate: (iso: string) => void;
  onChangeMonth: (year: number, monthIndex: number) => void;
}

function getDotColor(item: ReleaseItem): string {
  if (item.kind === 'uk-product') return UK_DROP_STYLE.color;
  return REGION_META[item.region].color;
}

export function CalendarGrid({
  year,
  monthIndex,
  selectedDate,
  items,
  onSelectDate,
  onChangeMonth,
}: CalendarGridProps) {
  const { colors } = useTheme();
  const todayIso = getTodayIso();

  const cells = useMemo(() => buildCalendarMonth(year, monthIndex), [year, monthIndex]);

  const dotsByDate = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const item of items) {
      const existing = map.get(item.releaseDate) ?? [];
      const dotColor = getDotColor(item);
      if (!existing.includes(dotColor) && existing.length < 3) {
        existing.push(dotColor);
      }
      map.set(item.releaseDate, existing);
    }
    return map;
  }, [items]);

  const goPrev = () => {
    triggerSelectionHaptic();
    if (monthIndex === 0) {
      onChangeMonth(year - 1, 11);
    } else {
      onChangeMonth(year, monthIndex - 1);
    }
  };

  const goNext = () => {
    triggerSelectionHaptic();
    if (monthIndex === 11) {
      onChangeMonth(year + 1, 0);
    } else {
      onChangeMonth(year, monthIndex + 1);
    }
  };

  const goToday = () => {
    triggerSelectionHaptic();
    const now = new Date();
    onChangeMonth(now.getFullYear(), now.getMonth());
    onSelectDate(todayIso);
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <View style={styles.header}>
        <Pressable
          onPress={goPrev}
          hitSlop={10}
          style={[styles.navBtn, { backgroundColor: colors.surfaceSubtle, borderColor: colors.border }]}
        >
          <ChevronLeft size={18} color={colors.textPrimary} />
        </Pressable>

        <View style={styles.monthTitleWrap}>
          <Text style={[styles.monthTitle, { color: colors.textPrimary }]}>
            {formatMonthYear(year, monthIndex)}
          </Text>
          <Pressable onPress={goToday} hitSlop={8}>
            <Text style={[styles.todayLink, { color: colors.accent }]}>Today</Text>
          </Pressable>
        </View>

        <Pressable
          onPress={goNext}
          hitSlop={10}
          style={[styles.navBtn, { backgroundColor: colors.surfaceSubtle, borderColor: colors.border }]}
        >
          <ChevronRight size={18} color={colors.textPrimary} />
        </Pressable>
      </View>

      <View style={styles.weekdaysRow}>
        {WEEKDAYS_UK.map((day) => (
          <Text key={day} style={[styles.weekdayText, { color: colors.textMuted }]}>
            {day}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((cell) => {
          const isSelected = cell.iso === selectedDate;
          const isToday = cell.iso === todayIso;
          const dots = dotsByDate.get(cell.iso) ?? [];

          return (
            <Pressable
              key={cell.iso}
              onPress={() => {
                triggerSelectionHaptic();
                onSelectDate(cell.iso);
              }}
              style={styles.cellWrapper}
            >
              <View
                style={[
                  styles.dayPill,
                  isSelected && { backgroundColor: colors.accent },
                  !isSelected && isToday && {
                    borderWidth: 1.5,
                    borderColor: colors.accent,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    {
                      color: isSelected
                        ? '#FFFFFF'
                        : cell.inMonth
                        ? colors.textPrimary
                        : colors.textMuted,
                      opacity: !cell.inMonth && !isSelected ? 0.35 : 1,
                      fontFamily: isSelected || isToday || dots.length > 0
                        ? FONTS.bold
                        : FONTS.medium,
                    },
                  ]}
                >
                  {cell.day}
                </Text>
              </View>

              <View style={styles.dotsRow}>
                {dots.map((dotColor, idx) => (
                  <View
                    key={`${cell.iso}-${idx}`}
                    style={[
                      styles.dot,
                      { backgroundColor: dotColor, opacity: cell.inMonth ? 1 : 0.45 },
                    ]}
                  />
                ))}
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={[styles.legend, { borderTopColor: colors.border }]}>
        {(['EN', 'JP', 'CN-S', 'CN-T'] as const).map((code) => (
          <View key={code} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: REGION_META[code].color }]} />
            <Text style={[styles.legendLabel, { color: colors.textMuted }]}>{code}</Text>
          </View>
        ))}
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: UK_DROP_STYLE.color }]} />
          <Text style={[styles.legendLabel, { color: colors.textMuted }]}>UK</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: SPACING.lg,
    borderRadius: RADII.xl,
    borderWidth: 1,
    padding: SPACING.md,
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navBtn: {
    width: 34,
    height: 34,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitleWrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
  },
  monthTitle: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    letterSpacing: -0.2,
  },
  todayLink: {
    fontFamily: FONTS.bold,
    fontSize: 12,
  },
  weekdaysRow: {
    flexDirection: 'row',
    marginTop: 2,
  },
  weekdayText: {
    flex: 1,
    textAlign: 'center',
    fontFamily: FONTS.semibold,
    fontSize: 11,
    letterSpacing: 0.3,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cellWrapper: {
    width: '14.2857%',
    alignItems: 'center',
    paddingVertical: 4,
    gap: 3,
  },
  dayPill: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: {
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    height: 6,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 14,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  legendLabel: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
  },
});
