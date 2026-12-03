import React, { useMemo } from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors, useTheme } from '../../context/ThemeContext';
import { radius, spacing, typography, shadows } from '../../styles/tokens';
import { DARK_LEVEL_COLORS, LEVEL_COLORS, LEVEL_LABELS, SafetyEntry, FilterPeriod, SafetyLevel } from './safety-levels';
import { useSafetyQuery } from './useSafetyQuery';

// 用药安全查询共享视图：搜索 / 分类 / 时段筛选 / 结果卡片。
// 孕期工具与婴儿工具仅通过 props 注入差异：时段维度、提示文案、自定义字段渲染。

export interface SafetyQueryViewProps<T extends SafetyEntry> {
  query: ReturnType<typeof useSafetyQuery<T>>;
  expanded?: boolean;
  // 时段行：每个时段的安全徽标（与 hook 的 periods 对应）
  renderPeriodRows: (entry: T, isDark: boolean) => React.ReactNode;
  // 卡片标题下方附加信息（如剂型标签）
  renderHeaderExtra?: (entry: T) => React.ReactNode;
  // 展开内容附加信息（如 FDA 分级 / 剂量参考）
  renderBodyExtra?: (entry: T) => React.ReactNode;
  // 无可用时段时的提示（婴儿工具未填出生日期时显示）
  noPeriodHint?: React.ReactNode;
  // 筛选按钮是否可用（无时段时降级为提示文案）
  canFilter: boolean;
  // 空筛选状态下的第二行引导文案
  filterHint: string;
}

export function SafetyQueryView<T extends SafetyEntry>({
  query,
  expanded,
  renderPeriodRows,
  renderHeaderExtra,
  renderBodyExtra,
  noPeriodHint,
  canFilter,
  filterHint,
}: SafetyQueryViewProps<T>) {
  const colors = useColors();
  const { isDark } = useTheme();

  const {
    search, activeCategory, periodFilter, expandedId, hasSearch,
    allCategories, currentPeriodLabel, hiddenCount, filtered,
    setSearch, onCategoryPress, togglePeriodFilter, onToggleExpand,
  } = query;

  const styles = useMemo(() => StyleSheet.create({
    container: { maxHeight: expanded ? undefined : 540 },
    containerCollapsed: { maxHeight: expanded ? undefined : 56 },
    containerExpanded: { maxHeight: expanded ? undefined : 540 },
    searchInput: {
      ...typography.callout,
      color: colors.fg,
      backgroundColor: colors.surface,
      borderRadius: radius.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: spacing.md,
    },
    categoryRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
      marginBottom: spacing.md,
    },
    categoryChip: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm - 1,
      borderRadius: radius.full,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    categoryChipActive: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    categoryChipText: {
      ...typography.caption1,
      fontWeight: '500',
      color: colors.fgSecondary,
    },
    categoryChipTextActive: {
      color: '#fff',
      fontWeight: '600',
    },
    filterRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.md,
    },
    filterBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      borderRadius: radius.full,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    filterBtnActive: {
      backgroundColor: colors.accentLight,
      borderColor: colors.accent,
    },
    filterText: {
      ...typography.caption1,
      fontWeight: '500',
      color: colors.fgSecondary,
    },
    filterTextActive: {
      color: colors.accent,
      fontWeight: '600',
    },
    filterBadge: {
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: radius.sm,
      backgroundColor: colors.accent + '15',
    },
    filterBadgeText: {
      ...typography.caption2,
      fontWeight: '600',
      color: colors.accent,
    },
    empty: { ...typography.callout, color: colors.fgSecondary, textAlign: 'center', paddingVertical: spacing.xl },
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius.md,
      padding: spacing.md,
      marginBottom: spacing.sm,
      ...shadows.sm,
    },
    cardHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
    nameRow: { flex: 1, marginRight: spacing.sm },
    drugName: { ...typography.callout, fontWeight: '700', color: colors.fg, marginBottom: 2 },
    brandNames: { ...typography.caption1, color: colors.muted, marginBottom: spacing.xs },
    category: { ...typography.caption1, color: colors.accent, fontWeight: '500' },
    expandIcon: { padding: spacing.xs },
    note: { ...typography.footnote, color: colors.fgSecondary, marginBottom: spacing.sm, lineHeight: 20, marginTop: spacing.sm },
    table: { gap: 4, marginTop: spacing.xs },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
    periodLabel: { ...typography.footnote, color: colors.fgSecondary, flex: 1 },
    safetyHint: { ...typography.caption2, color: colors.muted, textAlign: 'center', marginTop: spacing.sm, fontStyle: 'italic' },
  }), [colors, expanded]);

  return (
    <ScrollView
      style={[styles.container, (hasSearch || activeCategory || periodFilter) ? styles.containerExpanded : styles.containerCollapsed]}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
    >
      <TextInput
        style={styles.searchInput}
        placeholder="输入药品名或商品名搜索…"
        placeholderTextColor={colors.muted}
        value={search}
        onChangeText={setSearch}
        autoFocus
      />

      {/* 分类筛选 */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
        <View style={styles.categoryRow}>
          {allCategories.map(cat => (
            <TouchableOpacity
              key={cat}
              style={[styles.categoryChip, activeCategory === cat && styles.categoryChipActive]}
              onPress={() => onCategoryPress(cat)}
              activeOpacity={0.7}
            >
              <Text style={[styles.categoryChipText, activeCategory === cat && styles.categoryChipTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* 按孕期阶段 / 月龄筛选 + 结果计数 */}
      <View style={styles.filterRow}>
        {canFilter ? (
          <TouchableOpacity
            style={[styles.filterBtn, periodFilter && styles.filterBtnActive]}
            onPress={togglePeriodFilter}
            activeOpacity={0.7}
          >
            <Ionicons
              name={periodFilter ? 'funnel' : 'funnel-outline'}
              size={15}
              color={periodFilter ? colors.accent : colors.muted}
            />
            <Text style={[styles.filterText, periodFilter && styles.filterTextActive]}>
              仅看{currentPeriodLabel}可用药
            </Text>
            {periodFilter && (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>隐藏{hiddenCount}种</Text>
              </View>
            )}
          </TouchableOpacity>
        ) : (
          noPeriodHint
        )}

        {(hasSearch || activeCategory || periodFilter) && (
          <Text style={{ ...typography.caption1, color: colors.muted }}>
            共 {filtered.length} 种
          </Text>
        )}
      </View>

      {/* 提示 */}
      {!(hasSearch || activeCategory || periodFilter) && (
        <View style={{ alignItems: 'center', paddingVertical: spacing.lg, gap: spacing.sm }}>
          <Ionicons name="search-outline" size={24} color={colors.muted} style={{ opacity: 0.5 }} />
          <Text style={{ ...typography.footnote, color: colors.muted, textAlign: 'center' }}>
            搜索药品名或选择分类查看
          </Text>
          <Text style={{ ...typography.caption2, color: colors.muted, textAlign: 'center' }}>
            {filterHint}
          </Text>
        </View>
      )}

      {(hasSearch || activeCategory) && filtered.length === 0 && (
        <Text style={styles.empty}>未找到该药品数据</Text>
      )}

      {filtered.map(drug => {
        const isExpanded = expandedId === drug.id;
        return (
          <View key={drug.id} style={styles.card}>
            <TouchableOpacity
              style={styles.cardHeader}
              onPress={() => onToggleExpand(drug.id)}
              activeOpacity={0.7}
            >
              <View style={styles.nameRow}>
                <Text style={styles.drugName}>{drug.name}</Text>
                {drug.brandNames && drug.brandNames.length > 0 && (
                  <Text style={styles.brandNames}>常见商品名：{drug.brandNames.join('、')}</Text>
                )}
                <Text style={styles.category}>{drug.category}</Text>
                {renderHeaderExtra?.(drug)}
              </View>
              <View style={styles.expandIcon}>
                <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} />
              </View>
            </TouchableOpacity>

            {isExpanded && (
              <>
                {drug.note && <Text style={styles.note}>{drug.note}</Text>}
                {renderBodyExtra?.(drug)}
                <View style={styles.table}>{renderPeriodRows(drug, isDark)}</View>
                <Text style={styles.safetyHint}>以上信息仅供参考，具体用药请咨询医生</Text>
              </>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

// 供各工具生成时段行时复用的徽标组件
export function SafetyBadge({ level, isDark }: { level: SafetyLevel; isDark?: boolean }) {
  const clr = isDark ? DARK_LEVEL_COLORS[level] : LEVEL_COLORS[level];
  return (
    <View style={{ paddingHorizontal: spacing.sm + 2, paddingVertical: 3, borderRadius: 6, backgroundColor: clr + '20' }}>
      <Text style={{ ...typography.caption1, fontWeight: '700', fontSize: 11, color: clr }}>{LEVEL_LABELS[level]}</Text>
    </View>
  );
}

// 供各工具生成时段行时复用的行样式
export function periodRowStyles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
    rowCurrent: { backgroundColor: colors.accentLight, borderRadius: 4, marginHorizontal: -spacing.xs, paddingHorizontal: spacing.xs },
    periodLabel: { ...typography.footnote, color: colors.fgSecondary, flex: 1 },
    periodLabelCurrent: { color: colors.accent, fontWeight: '600' },
  });
}

// 方便工具侧声明时段列表时复用类型
export type { FilterPeriod };
