import { StyleSheet } from 'react-native';
import type { useColors } from '../../context/ThemeContext';
import { radius, shadows, spacing, typography } from '../../styles/tokens';

export type ThemeColors = ReturnType<typeof useColors>;

export function createChildCheckupStyles(colors: ThemeColors, expanded?: boolean) {
  return StyleSheet.create({
    container: {},
    scrollContainer: { maxHeight: expanded ? undefined : 440 },

    // 进度概览
    overview: {
      flexDirection: 'row', alignItems: 'center',
      paddingHorizontal: spacing.sm, paddingBottom: spacing.md,
      gap: spacing.md,
    },
    progressCircle: {
      width: 52, height: 52, borderRadius: 26,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center', justifyContent: 'center',
    },
    progressCircleInner: {
      width: 46, height: 46, borderRadius: 23,
      backgroundColor: colors.surface,
      alignItems: 'center', justifyContent: 'center',
    },
    progressNumber: {
      ...typography.headline, fontWeight: '700', color: colors.accent,
    },
    progressDiv: {
      ...typography.caption1, color: colors.muted,
    },
    overviewInfo: { flex: 1 },
    overviewTitle: {
      ...typography.callout, fontWeight: '600', color: colors.fg,
    },
    overviewDesc: {
      ...typography.caption1, color: colors.muted, marginTop: 2,
    },
    filterBtn: {
      paddingHorizontal: spacing.sm, paddingVertical: spacing.xs,
      borderRadius: radius.full,
      borderWidth: 1, borderColor: colors.border,
      backgroundColor: colors.surface,
      flexDirection: 'row', alignItems: 'center', gap: 4,
    },
    filterBtnActive: {
      backgroundColor: colors.accentLight, borderColor: colors.accent,
    },
    filterText: {
      ...typography.caption2, color: colors.muted,
    },
    filterTextActive: {
      color: colors.accent, fontWeight: '600',
    },

    // 时间线
    timelineWrapper: { paddingLeft: 8 },

    card: {
      flexDirection: 'row',
      marginBottom: spacing.sm,
    },
    timelineGutter: {
      width: 32, alignItems: 'center',
    },
    timelineDot: {
      width: 14, height: 14, borderRadius: 7,
      borderWidth: 3,
      marginTop: 16,
      zIndex: 1,
    },
    cardBody: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: radius.md,
      padding: spacing.md,
      marginLeft: spacing.sm,
      marginBottom: spacing.xs,
      ...shadows.sm,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    cardInfo: { flex: 1 },
    cardLabel: {
      ...typography.callout, fontWeight: '700', color: colors.fg,
    },
    cardAge: {
      ...typography.caption2, color: colors.muted, marginTop: 1,
    },
    statusBadge: {
      flexDirection: 'row', alignItems: 'center', gap: 3,
      paddingHorizontal: spacing.sm, paddingVertical: 3,
      borderRadius: radius.full,
    },
    badgeDone: { backgroundColor: colors.success + '16' },
    badgePending: { backgroundColor: colors.accent + '14' },
    statusText: { ...typography.caption2, fontWeight: '600' },
    statusTextDone: { color: colors.success },
    statusTextPending: { color: colors.accent },

    // 检查项清单（仅 expanded 时展开）
    checklist: {
      marginTop: spacing.sm,
      paddingTop: spacing.sm,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.divider,
    },
    checklistTitle: {
      ...typography.caption1, fontWeight: '600', color: colors.fgSecondary,
      marginBottom: spacing.sm,
    },
    checklistItem: {
      flexDirection: 'row', alignItems: 'flex-start',
      gap: spacing.sm,
      marginBottom: 4,
    },
    checklistDot: {
      width: 5, height: 5, borderRadius: 2.5,
      backgroundColor: colors.muted,
      marginTop: 6,
    },
    checklistName: {
      ...typography.footnote, color: colors.fg, flex: 1, lineHeight: 18,
    },
    checklistNote: {
      ...typography.caption2, color: colors.muted, marginTop: 1,
    },
    checklistCategory: {
      ...typography.caption2, color: colors.info, fontSize: 10,
      fontWeight: '600', marginTop: 1,
    },
    keyTag: {
      alignSelf: 'flex-start',
      paddingHorizontal: 6, paddingVertical: 2,
      borderRadius: radius.sm,
      backgroundColor: colors.accent + '10',
      marginTop: 4,
    },
    keyTagText: {
      ...typography.caption2, fontSize: 10, color: colors.accent, fontWeight: '600',
    },

    // 指标标签
    metricsRow: {
      flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs,
      marginTop: spacing.sm,
    },
    metricItem: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: radius.sm,
      paddingVertical: 4,
      paddingHorizontal: spacing.sm,
      alignItems: 'center',
      minWidth: 52,
    },
    metricLabel: {
      ...typography.caption2, color: colors.muted, fontSize: 9,
    },
    metricValue: {
      ...typography.caption1, fontWeight: '600', color: colors.fg,
    },

    // 操作
    actionRow: {
      flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm,
    },
    actionBtn: {
      flexDirection: 'row', alignItems: 'center', gap: 4,
      paddingVertical: spacing.xs, paddingHorizontal: spacing.md,
      borderRadius: radius.full, borderWidth: 1,
      borderColor: colors.accent,
      backgroundColor: colors.accent + '14',
    },
    actionBtnText: {
      ...typography.caption2, fontWeight: '600', color: colors.accent,
    },
    deleteBtn: {
      flexDirection: 'row', alignItems: 'center', gap: 4,
      paddingVertical: spacing.xs, paddingHorizontal: spacing.md,
      borderRadius: radius.full, borderWidth: 1,
      borderColor: colors.error + '40',
      backgroundColor: colors.error + '10',
    },
    deleteBtnText: {
      ...typography.caption2, fontWeight: '600', color: colors.error,
    },

    // 空状态
    empty: {
      alignItems: 'center', paddingVertical: spacing.xxl, gap: spacing.sm,
    },
    emptyIcon: { marginBottom: spacing.xs },
    emptyText: {
      ...typography.callout, color: colors.muted, textAlign: 'center',
    },
    errorText: {
      ...typography.callout, color: colors.error, textAlign: 'center',
    },

    // ─── Modal ───
    modalOverlay: {
      flex: 1, backgroundColor: 'rgba(0,0,0,0.45)',
      justifyContent: 'center', alignItems: 'center',
      paddingHorizontal: spacing.xl,
    },
    modalContent: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      padding: spacing.xl,
      width: '100%', maxWidth: 380,
      maxHeight: '85%',
    },
    modalScroll: {},
    modalTitle: {
      ...typography.title3, fontWeight: '700', color: colors.fg,
      marginBottom: spacing.lg,
    },
    sectionTitle: {
      ...typography.caption1, fontWeight: '600', color: colors.accent,
      marginBottom: spacing.sm, marginTop: spacing.sm,
    },
    formRow: { marginBottom: spacing.md },
    formLabel: {
      ...typography.caption1, fontWeight: '600', color: colors.fgSecondary,
      marginBottom: spacing.xs,
    },
    formInput: {
      ...typography.callout,
      color: colors.fg,
      backgroundColor: colors.surfaceSecondary,
      borderRadius: radius.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderWidth: 1, borderColor: colors.border,
    },
    formTextarea: {
      ...typography.callout,
      color: colors.fg,
      backgroundColor: colors.surfaceSecondary,
      borderRadius: radius.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderWidth: 1, borderColor: colors.border,
      minHeight: 72, textAlignVertical: 'top',
    },
    formRow3: {
      flexDirection: 'row', gap: spacing.sm,
    },
    formCol: { flex: 1 },
    modalActions: {
      flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm,
      marginTop: spacing.lg, paddingTop: spacing.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.divider,
    },
    cancelBtn: {
      paddingVertical: spacing.sm, paddingHorizontal: spacing.lg,
      borderRadius: radius.sm,
    },
    cancelBtnText: {
      ...typography.callout, color: colors.muted,
    },
    saveBtn: {
      backgroundColor: colors.accent,
      paddingVertical: spacing.sm, paddingHorizontal: spacing.lg,
      borderRadius: radius.sm,
    },
    saveBtnText: {
      ...typography.callout, fontWeight: '600', color: '#fff',
    },

    keyNote: {
      marginTop: spacing.md,
      padding: spacing.sm,
      backgroundColor: colors.accentLight,
      borderRadius: radius.sm,
      flexDirection: 'row', gap: spacing.sm,
    },
    keyNoteText: {
      ...typography.caption2, color: colors.accent, flex: 1,
      lineHeight: 16,
    },
    expandHint: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      paddingVertical: spacing.sm,
    },
    expandHintText: {
      ...typography.caption2, color: colors.muted,
    },
  });
}

export type ChildCheckupStyles = ReturnType<typeof createChildCheckupStyles>;
