import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';
import { spacing, typography } from '../../styles/tokens';
import { BABY_MEDICATION_DATA, BabyMedication } from '../../lib/baby-medication-safety-data';
import { FilterPeriod, SafetyLevel } from './safety-levels';
import { useSafetyQuery } from './useSafetyQuery';
import { SafetyBadge, SafetyQueryView, periodRowStyles } from './SafetyQueryView';

type AgePeriodKey = 'baby_0_3m' | 'baby_3_12m' | 'baby_1_3y' | 'baby_3_6y';

const AGE_PERIODS: readonly FilterPeriod[] = [
  { key: 'baby_0_3m', label: '0-3个月' },
  { key: 'baby_3_12m', label: '3-12个月' },
  { key: 'baby_1_3y', label: '1-3岁' },
  { key: 'baby_3_6y', label: '3-6岁' },
];

const getLevel = (entry: BabyMedication, periodKey: string): SafetyLevel =>
  entry.ageRanges[periodKey as AgePeriodKey];

function getCurrentAgePeriod(months: number | null): AgePeriodKey | '' {
  if (months === null) return '';
  if (months <= 3) return 'baby_0_3m';
  if (months <= 12) return 'baby_3_12m';
  if (months <= 36) return 'baby_1_3y';
  return 'baby_3_6y';
}

function getCurrentAgeLabel(months: number | null): string {
  if (months === null) return '';
  if (months <= 3) return '0-3个月';
  if (months <= 12) return '3-12个月';
  if (months <= 36) return '1-3岁';
  return '3-6岁';
}

export function BabyMedicationSafetyTool({ expanded }: { userId: string; babyGender?: string; expanded?: boolean }) {
  const colors = useColors();
  const { state } = useApp();

  // 计算宝宝当前月龄
  const babyAgeMonths = useMemo(() => {
    const baby = state.babies.find(b => b.id === state.currentBabyId) || state.babies[0];
    if (state.stage !== 'postpartum' || !baby?.birthDate) return null;
    const birthDate = new Date(baby.birthDate);
    const now = new Date();
    const diffMs = now.getTime() - birthDate.getTime();
    return Math.floor(diffMs / (1000 * 60 * 60 * 24 * 30.44));
  }, [state.stage, state.babies, state.currentBabyId]);

  const currentPeriodKey = getCurrentAgePeriod(babyAgeMonths);
  const currentPeriodLabel = getCurrentAgeLabel(babyAgeMonths);

  const query = useSafetyQuery<BabyMedication>({
    data: BABY_MEDICATION_DATA,
    periods: AGE_PERIODS,
    getLevel,
    currentPeriodKey,
    currentPeriodLabel,
  });

  const { rowStyles, extras } = useMemo(() => ({
    rowStyles: periodRowStyles(colors),
    extras: StyleSheet.create({
      formTag: {
        alignSelf: 'flex-start',
        paddingHorizontal: spacing.sm,
        paddingVertical: 1,
        borderRadius: 4,
        backgroundColor: colors.bg,
        marginTop: spacing.xs,
      },
      formTagText: { ...typography.caption2, color: colors.muted },
      dosageBox: {
        backgroundColor: colors.accentLight,
        borderRadius: 8,
        padding: spacing.md,
        marginBottom: spacing.sm,
        borderLeftWidth: 2,
        borderLeftColor: colors.accent,
      },
      dosageLabel: { ...typography.caption1, fontWeight: '600', color: colors.accent, marginBottom: spacing.xs },
      dosageText: { ...typography.footnote, color: colors.fgSecondary, lineHeight: 18 },
    }),
  }), [colors]);

  const renderHeaderExtra = (entry: BabyMedication) => (
    entry.form ? (
      <View style={extras.formTag}>
        <Text style={extras.formTagText}>剂型：{entry.form}</Text>
      </View>
    ) : null
  );

  const renderBodyExtra = (entry: BabyMedication) => (
    entry.dosageNote ? (
      <View style={extras.dosageBox}>
        <Text style={extras.dosageLabel}>剂量参考</Text>
        <Text style={extras.dosageText}>{entry.dosageNote}</Text>
      </View>
    ) : null
  );

  const renderPeriodRows = (entry: BabyMedication, isDark: boolean) => (
    <>
      {AGE_PERIODS.map(p => {
        // 筛选开启时高亮当前月龄段（与原行为一致）
        const isCurrent = query.periodFilter && currentPeriodKey === p.key;
        return (
          <View key={p.key} style={[rowStyles.row, isCurrent && rowStyles.rowCurrent]}>
            <Text style={[rowStyles.periodLabel, isCurrent && rowStyles.periodLabelCurrent]}>{p.label}</Text>
            <SafetyBadge level={getLevel(entry, p.key)} isDark={isDark} />
          </View>
        );
      })}
    </>
  );

  const noPeriodHint = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
      <Ionicons name="information-circle-outline" size={14} color={colors.muted} />
      <Text style={{ ...typography.footnote, color: colors.muted }}>填写宝宝出生日期后可按月龄筛选</Text>
    </View>
  );

  return (
    <SafetyQueryView
      query={query}
      expanded={expanded}
      renderHeaderExtra={renderHeaderExtra}
      renderBodyExtra={renderBodyExtra}
      renderPeriodRows={renderPeriodRows}
      canFilter={Boolean(currentPeriodKey)}
      noPeriodHint={noPeriodHint}
      filterHint="也可按月龄筛选，只看适合宝宝当前年龄的药"
    />
  );
}

export default BabyMedicationSafetyTool;
