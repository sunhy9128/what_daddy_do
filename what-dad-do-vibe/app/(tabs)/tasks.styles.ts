/**
 * 任务页样式表
 *
 * 从 tasks.tsx 拆出（P1-2），保持原有视觉与字体缩放行为不变。
 * 颜色随主题变化，因此以工厂函数导出，页面内 useMemo 缓存。
 */
import { StyleSheet, Platform } from 'react-native';
import { radius, spacing, shadows, typography, type ColorScheme } from '../../src/styles/tokens';

export function createTasksStyles(colors: ColorScheme) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bg },
    centered: { justifyContent: 'center', alignItems: 'center' },
    scrollContent: { paddingBottom: 100 },
    taskScroll: { maxHeight: 280 },
    headerNavButton: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: colors.accent + '18',
      alignItems: 'center',
      justifyContent: 'center',
    },
    header: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.sm },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.xs },
    titleIcon: { width: 44, height: 44, borderRadius: radius.md, backgroundColor: colors.accentLight, alignItems: 'center', justifyContent: 'center' },
    title: { ...typography.largeTitle, fontWeight: '700', color: colors.fg },
    subtitle: { ...typography.callout, color: colors.muted },
    viewToggle: {
      flexDirection: 'row',
      backgroundColor: colors.surfaceSecondary,
      borderRadius: radius.sm,
      padding: 2,
      marginTop: spacing.sm,
      alignSelf: 'flex-start',
    },
    viewToggleBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs + 2,
      borderRadius: radius.sm - 2,
    },
    viewToggleBtnActive: {
      backgroundColor: colors.surface,
      ...shadows.sm,
    },
    viewToggleTxt: { ...typography.footnote, color: colors.muted },
    viewToggleTxtActive: { ...typography.footnote, color: colors.fg, fontWeight: '600' },
    filterToggle: {
      flexDirection: 'row',
      gap: spacing.xs,
      marginTop: spacing.sm,
    },
    filterBtn: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radius.full,
      backgroundColor: colors.surfaceSecondary,
    },
    filterBtnActive: {
      backgroundColor: colors.accent,
    },
    filterTxt: { ...typography.footnote, color: colors.muted },
    filterTxtActive: { ...typography.footnote, color: '#fff', fontWeight: '600' },
    progressCard: {
      marginTop: spacing.sm,
      marginHorizontal: spacing.lg,
      marginBottom: spacing.md,
      borderRadius: radius.md,
      backgroundColor: colors.surface,
      padding: spacing.lg,
      ...shadows.sm,
    },
    progressHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    progressTitle: { ...typography.callout, fontWeight: '500', color: colors.fg },
    progressValue: { ...typography.callout, fontWeight: '600', color: colors.accent },
    fab: {
      position: 'absolute',
      bottom: 90,
      right: spacing.xl,
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
      ...shadows.lg,
      ...Platform.select({ web: { cursor: 'pointer' } }),
    },
    // Modal
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.45)',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: spacing.xl,
    },
    modalContent: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      padding: spacing.xl,
      width: '100%',
      maxWidth: 400,
      ...shadows.lg,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.lg,
    },
    modalTitle: {
      ...typography.title3,
      fontWeight: '700',
      color: colors.fg,
    },
    modalCloseBtn: {
      width: 32,
      height: 32,
      borderRadius: radius.md,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    modalCloseIcon: {
      fontSize: 15,
      color: colors.muted,
      fontWeight: '600',
    },
    modalLabel: {
      ...typography.footnote,
      fontWeight: '600',
      color: colors.fgSecondary,
      marginBottom: spacing.sm,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    modalInput: {
      ...typography.callout,
      color: colors.fg,
      backgroundColor: colors.surface,
      borderRadius: radius.sm,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      marginBottom: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    // 类型选择器
    typeSelector: {
      flexDirection: 'row',
      backgroundColor: colors.surfaceSecondary,
      borderRadius: radius.sm,
      padding: 3,
      marginBottom: spacing.xl,
    },
    typeOption: {
      flex: 1,
      paddingVertical: spacing.sm + 1,
      borderRadius: radius.sm,
      alignItems: 'center',
    },
    typeOptionActive: {
      backgroundColor: colors.accent,
    },
    typeOptionText: {
      ...typography.footnote,
      fontWeight: '500',
      color: colors.fgSecondary,
    },
    typeOptionTextActive: {
      color: '#fff',
      fontWeight: '600',
    },
    // 日期输入行
    dateInputRow: {
      flexDirection: 'row',
      gap: spacing.sm,
      marginBottom: spacing.xl,
      alignItems: 'center',
    },
    dateInput: {
      ...typography.callout,
      color: colors.fg,
      backgroundColor: colors.surface,
      borderRadius: radius.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      textAlign: 'center',
    },
    dateInputYear: {
      width: 80,
    },
    dateInputMonth: {
      width: 60,
    },
    dateInputDay: {
      width: 60,
    },
    dateSep: {
      ...typography.callout,
      color: colors.muted,
    },
    // 底部操作按钮组
    modalActions: {
      flexDirection: 'row',
      gap: spacing.md,
      marginTop: spacing.md,
    },
    modalActionBtn: {
      flex: 1,
      minHeight: 44,
      borderRadius: radius.sm,
    },
    // 任务详情 - 新设计
    detailHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      marginBottom: spacing.sm,
    },
    detailTitle: {
      ...typography.title2,
      fontWeight: '700',
      color: colors.fg,
      flex: 1,
    },
    detailStatusBadge: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs + 2,
      borderRadius: radius.full,
    },
    detailStatusText: {
      fontSize: 13,
      fontWeight: '600',
    },
    detailTagRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      marginBottom: spacing.lg,
    },
    detailSection: {
      marginBottom: spacing.lg,
    },
    detailSectionLabel: {
      ...typography.footnote,
      color: colors.fgSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: spacing.sm,
    },
    detailDesc: {
      ...typography.callout,
      color: colors.fg,
      lineHeight: 22,
      backgroundColor: colors.bg,
      padding: spacing.md,
      borderRadius: radius.sm,
    },
    detailInfoGroup: {
      backgroundColor: colors.bg,
      borderRadius: radius.sm,
      overflow: 'hidden',
      marginBottom: spacing.sm,
    },
    detailInfoRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: spacing.sm + 2,
      paddingHorizontal: spacing.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    detailInfoLabel: {
      ...typography.callout,
      color: colors.muted,
    },
    detailInfoValue: {
      ...typography.callout,
      color: colors.fg,
      fontWeight: '600',
    },
    flexButton: { flex: 1, minHeight: 44, borderRadius: radius.sm },
    deleteButton: { backgroundColor: colors.error },
    actionButtons: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xl },
    readOnlyNotice: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: spacing.md,
      backgroundColor: colors.bg,
      borderRadius: radius.sm,
    },
    readOnlyNoticeText: {
      ...typography.footnote,
      color: colors.muted,
    },
  });
}

export type TasksStyles = ReturnType<typeof createTasksStyles>;
