import { StyleSheet } from 'react-native';
import type { useColors } from '../../context/ThemeContext';
import { radius, shadows, spacing, typography } from '../../styles/tokens';
import { DECK_CARD_HEIGHT } from './DeckCards';

type ThemeColors = ReturnType<typeof useColors>;

export function createHomeStyles(
  colors: ThemeColors,
  isDark: boolean,
  flatRowW: number,
  flatCols: number,
  flatCardW: number,
) {
  return StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  centered: { justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingBottom: 100 },
  notLoggedIn: { ...typography.callout, color: colors.fgSecondary },
  loginLink: { ...typography.callout, color: colors.accent, fontWeight: '600' },

  // Header
  header: { paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  greeting: { ...typography.footnote, color: colors.muted, marginBottom: spacing.xs },
  stageText: { ...typography.title3, fontWeight: '700', color: colors.fg },
  stageRow: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: spacing.sm },
  weekText: { ...typography.subhead, color: colors.accent, fontWeight: '500' },
  stageMotto: {
    ...typography.footnote,
    color: colors.fgSecondary,
    marginTop: spacing.xs,
    lineHeight: 18,
  },

  // 每日小贴士
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    backgroundColor: colors.accentLight,
    borderRadius: radius.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    padding: spacing.lg,
  },
  tipIconWrap: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipBody: {
    flex: 1,
  },
  tipLabelText: {
    ...typography.caption2,
    fontWeight: '600',
    color: colors.accent,
    letterSpacing: 0.8,
    marginBottom: 3,
  },
  tipText: {
    ...typography.callout,
    color: colors.fg,
    lineHeight: 23,
  },

  // 紧急关注（铃铛浮层：前后叠放的牌堆）
  urgentStackWrap: {
    width: '100%',
    maxWidth: 400,
  },
  deckContainer: {
    height: DECK_CARD_HEIGHT + 24,
    marginTop: spacing.md,
  },
  deckHint: {
    ...typography.caption1,
    color: 'rgba(250, 248, 243, 0.85)',
    textAlign: 'center',
    marginTop: spacing.xs,
    letterSpacing: 0.3,
  },
  deckSubHint: {
    ...typography.caption2,
    color: 'rgba(250, 248, 243, 0.55)',
    textAlign: 'center',
    marginTop: 2,
    letterSpacing: 0.3,
  },

  // 展开平铺（整卡并排分页）：外层 Pressable 收缩包裹，maxWidth 撑不开，需显式宽度；
  // 同时覆盖 urgentStackWrap 的 maxWidth: 400，否则会被钳回 400
  flatStackWrap: {
    width: flatRowW,
    maxWidth: flatRowW,
  },
  flatRowWrap: {
    width: '100%',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  flatRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    // 两列时锁定行宽，防止宽面板下挤进第三列；末行不满时靠左，网格块整体仍由 flatRowWrap 居中
    maxWidth: flatCols === 2 ? flatCardW * 2 + spacing.md : undefined,
  },
  urgentEmptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 0.5,
    borderColor: colors.border,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    ...shadows.md,
  },
  urgentEmptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  urgentEmptyText: {
    ...typography.callout,
    fontWeight: '600',
    color: colors.fgSecondary,
    marginBottom: spacing.xs,
  },
  urgentEmptyHint: {
    ...typography.caption1,
    color: colors.muted,
    textAlign: 'center',
  },
  urgentAddPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    alignSelf: 'center',
    marginTop: spacing.lg,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 0.5,
    borderColor: colors.dangerBorder,
    ...shadows.sm,
  },
  urgentAddPillText: {
    ...typography.footnote,
    fontWeight: '600',
    color: colors.error,
  },
  urgentFab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: 90,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.error,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },

  // 紧急关注弹窗
  urgentModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  urgentModalContent: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 400,
  },
  urgentModalTitle: {
    ...typography.title3,
    fontWeight: '700',
    color: colors.fg,
    marginBottom: spacing.md,
  },
  // 详情标题行：标题必须可换行收缩，否则长标题会把类型标签挤出卡片
  supportDetailTitle: {
    ...typography.title3,
    fontWeight: '700',
    color: colors.fg,
    flex: 1,
    marginRight: spacing.sm,
  },
  supportDetailTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  urgentModalInput: {
    ...typography.callout,
    color: colors.fg,
    backgroundColor: colors.surfaceSecondary,
    borderRadius: 10,
    padding: spacing.md,
    minHeight: 80,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  urgentModalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  urgentModalCancel: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: 8,
  },
  urgentModalCancelText: {
    ...typography.callout,
    color: colors.muted,
  },
  urgentModalSave: {
    backgroundColor: colors.accent,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: 8,
  },
  urgentModalSaveDisabled: {
    opacity: 0.5,
  },
  urgentModalSaveText: {
    ...typography.callout,
    fontWeight: '600',
    color: '#fff',
  },

  // ===== 首页顶部并排卡片（孕期 / 宝宝大小） =====
  topBar: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    marginBottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexShrink: 1,
  },
  bellBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bellBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.bg,
  },
  bellBadgeText: {
    ...typography.caption2,
    fontSize: 9,
    lineHeight: 11,
    fontWeight: '700',
    color: '#fff',
  },
  topCardsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  // 极窄屏（<360dp，或系统显示大小放大后等效宽度）并排会裁掉内容，改为上下堆叠
  topCardsRowStacked: {
    flexDirection: 'column',
  },
  topCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 0.5,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  topCardBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  topCardIconCol: {
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topCardInfo: {
    flex: 1,
  },
  bumpHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  bumpHeaderText: {
    flex: 1,
    minWidth: 0,
  },
  bumpIconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceSecondary,
    flexShrink: 0,
  },
  bumpWeekSm: {
    ...typography.caption1,
    color: colors.accent,
    fontWeight: '600',
  },
  bumpFruit: {
    ...typography.title3,
    fontWeight: '700',
    color: colors.fg,
    marginTop: 2,
  },
  bumpMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    gap: spacing.xs,
    marginHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceSecondary,
  },
  bumpMetaItem: {
    alignItems: 'center',
    gap: 2,
    flex: 1,
  },
  bumpMetaLabel: {
    ...typography.caption2,
    color: colors.muted,
  },
  bumpMetaValue: {
    ...typography.callout,
    fontWeight: '600',
    color: colors.fg,
  },
  bumpMetaDivider: {
    width: 1,
    height: 20,
    backgroundColor: colors.border,
    flexShrink: 0,
  },
  bumpDesc: {
    ...typography.footnote,
    color: colors.fgSecondary,
    lineHeight: 18,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.md,
  },

  // ===== 下次产检倒计时 =====
  checkupCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
    marginHorizontal: spacing.lg,
    borderWidth: 0.5,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  checkupHeader: {
    backgroundColor: colors.surfaceSecondary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  checkupHeaderTitle: {
    ...typography.footnote,
    fontWeight: '600',
    color: colors.accent,
    letterSpacing: 0.3,
  },
  checkupBody: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  checkupIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  checkupRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkupInfo: {
    flex: 1,
  },
  checkupLabel: {
    ...typography.caption2,
    color: colors.muted,
    fontWeight: '500',
    marginBottom: 2,
    letterSpacing: 0.5,
  },
  checkupName: {
    ...typography.callout,
    fontWeight: '600',
    color: colors.fg,
  },
  checkupCountdownWrap: {
    alignItems: 'center',
    backgroundColor: colors.accentLight,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minWidth: 64,
  },
  checkupCountdownUrgent: {
    backgroundColor: colors.dangerSurface,
  },
  checkupCountdownSoon: {
    backgroundColor: colors.warningSurface,
  },
  checkupDaysNum: {
    ...typography.title2,
    fontWeight: '700',
    color: colors.accent,
  },
  checkupDaysUrgent: {
    color: colors.error,
  },
  checkupDaysSoon: {
    color: colors.warning,
  },
  checkupDaysLabel: {
    ...typography.caption2,
    color: colors.muted,
    marginTop: 1,
  },
  checkupDaysLabelUrgent: {
    color: colors.error,
  },
  checkupDesc: {
    ...typography.footnote,
    color: colors.fgSecondary,
    lineHeight: 20,
    marginTop: spacing.md,
    marginLeft: 0,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  checkupFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  checkupHint: {
    ...typography.caption2,
    color: colors.muted,
  },

  // ===== 物品准备 / 心理支持入口按钮 =====
  sectionRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionRowStacked: {
    flexDirection: 'column',
  },
  sectionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    ...shadows.sm,
  },
  sectionBtnTitle: {
    ...typography.callout,
    fontWeight: '600',
    color: colors.fg,
    flex: 1,
  },
  sectionBtnBadge: {
    minWidth: 20,
    alignItems: 'center',
    backgroundColor: colors.accent,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radius.sm,
  },
  sectionBtnBadgeText: {
    ...typography.caption2,
    fontWeight: '600',
    color: '#fff',
  },

  // ===== 心理支持详情样式 =====
  supportTypeBadge: {
    ...typography.caption2,
    fontWeight: '600',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
    letterSpacing: 0.3,
    flexShrink: 0,
    marginTop: 3,
  },
  supportTypeEmotion: { color: '#fff', backgroundColor: colors.accent },
  supportTypeCommunication: { color: colors.accent, backgroundColor: colors.accentLight, borderWidth: 0.5, borderColor: colors.accent + '40' },
  supportTypeAction: { color: '#fff', backgroundColor: colors.warning },
  supportTypeKnowledge: { color: colors.muted, backgroundColor: 'transparent', borderWidth: 0.5, borderColor: colors.border },
  supportContent: {
    ...typography.subhead,
    color: colors.fgSecondary,
    lineHeight: 24,
  },
  supportTips: {
    gap: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 0.5,
    borderTopColor: colors.divider,
  },
  supportTipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  supportTipIndex: {
    ...typography.caption2,
    color: colors.accent,
    fontWeight: '600',
    width: 22,
    fontVariant: ['tabular-nums'],
    marginTop: 1,
  },
  supportTipText: {
    ...typography.footnote,
    color: colors.fg,
    lineHeight: 21,
    flex: 1,
  },

  });
}
