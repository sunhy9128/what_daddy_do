import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useColors } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';
import { spacing, typography } from '../../styles/tokens';
import { MEDICATION_DATA, MedicationSafety as MedicationEntry } from '../../lib/medication-safety-data';
import { FilterPeriod, SafetyLevel } from './safety-levels';
import { useSafetyQuery } from './useSafetyQuery';
import { SafetyBadge, SafetyQueryView, periodRowStyles } from './SafetyQueryView';

// 孕期阶段 → 中文标签
const STAGE_LABELS: Record<string, string> = {
  preconception: '备孕期',
  first: '孕早期',
  second: '孕中期',
  third: '孕晚期',
  postpartum: '产后',
};

// 全部时段（含婴儿时段，展开后仍显示全部安全等级表）
const PERIODS: readonly FilterPeriod[] = [
  { key: 'preconception', label: '备孕' },
  { key: 'first', label: '孕早期' },
  { key: 'second', label: '孕中期' },
  { key: 'third', label: '孕晚期' },
  { key: 'postpartum', label: '产后' },
  { key: 'baby_0_3m', label: '婴儿0-3月' },
  { key: 'baby_3_12m', label: '婴儿3-12月' },
  { key: 'baby_1_3y', label: '婴儿1-3岁' },
];

// 数据中的时段键都指向同一个安全等级结构
const getLevel = (entry: MedicationEntry, periodKey: string): SafetyLevel =>
  entry.safety[periodKey as keyof MedicationEntry['safety']];

export function MedicationSafetyTool({ expanded }: { userId: string; babyGender?: string; expanded?: boolean }) {
  const colors = useColors();
  const { state } = useApp();
  const currentStage = state.stage;
  const stageLabel = STAGE_LABELS[currentStage] || '';

  const query = useSafetyQuery<MedicationEntry>({
    data: MEDICATION_DATA,
    periods: PERIODS,
    getLevel,
    currentPeriodKey: currentStage,
    currentPeriodLabel: stageLabel,
  });

  const { rowStyles, extras } = useMemo(() => ({
    rowStyles: periodRowStyles(colors),
    extras: StyleSheet.create({
      fdaBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: spacing.sm,
        paddingVertical: 2,
        borderRadius: 4,
        backgroundColor: colors.accentLight,
        marginBottom: spacing.sm,
      },
      fdaBadgeText: { ...typography.caption1, fontWeight: '600', color: colors.accent, fontSize: 11 },
    }),
  }), [colors]);

  const renderPeriodRows = (entry: MedicationEntry, isDark: boolean) => (
    <>
      {PERIODS.map(p => (
        <View key={p.key} style={rowStyles.row}>
          <Text style={rowStyles.periodLabel}>{p.label}</Text>
          <SafetyBadge level={getLevel(entry, p.key)} isDark={isDark} />
        </View>
      ))}
    </>
  );

  const renderBodyExtra = (entry: MedicationEntry) => (
    entry.fdaCategory ? (
      <View style={extras.fdaBadge}>
        <Text style={extras.fdaBadgeText}>FDA分级：{entry.fdaCategory}</Text>
      </View>
    ) : null
  );

  return (
    <SafetyQueryView
      query={query}
      expanded={expanded}
      renderPeriodRows={renderPeriodRows}
      renderBodyExtra={renderBodyExtra}
      canFilter={Boolean(currentStage)}
      filterHint="也可开启孕期筛选，只看适合当前阶段的药"
    />
  );
}

export default MedicationSafetyTool;
