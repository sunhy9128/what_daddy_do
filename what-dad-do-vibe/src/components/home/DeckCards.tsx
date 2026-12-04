import { useLayoutEffect, useMemo, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SwipeActions } from '../molecules';
import { useColors } from '../../context/ThemeContext';
import type { PresetItem, PsychologicalSupport } from '../../lib/supabase';
import { formatRelativeTime } from '../../lib/time';
import { MAX_FONT_SCALE, radius, shadows, spacing, typography } from '../../styles/tokens';

export const DECK_CARD_WIDTH = 250;
export const DECK_CARD_HEIGHT = 340;
export const DECK_MAX_VISIBLE = 3;
// 堆叠层级的位姿，与 depthAnim 的插值 outputRange 保持一致
const DECK_DEPTH_TRANSLATE_Y = [0, 10, 19] as const;
const DECK_DEPTH_SCALE = [1, 0.96, 0.92] as const;

export type UrgentDeckNote = { id: string; content: string; createdAt: string };
export type ThemeColors = ReturnType<typeof useColors>;

export function UrgentDeckCard({
  note,
  depth,
  isFront,
  exiting,
  exitAnim,
  onAdvance,
  onDismiss,
  colors,
  flat = false,
  flatWidth,
  flatHeight,
}: {
  note: UrgentDeckNote;
  depth: number;
  isFront: boolean;
  exiting: boolean;
  exitAnim: Animated.Value;
  onAdvance: () => void;
  onDismiss: () => void;
  colors: ThemeColors;
  /** 平铺模式：静态整卡，不做堆叠与飞出 */
  flat?: boolean;
  flatWidth?: number;
  flatHeight?: number;
}) {
  const depthAnim = useRef(new Animated.Value(depth)).current;
  const prevDepth = useRef(depth);
  // 顶牌飞出后被回收为后排的当帧，depthAnim 还是 0（整卡尺寸），
  // 直接按目标位姿渲染，避免回收卡在新顶牌四周先露出一圈。
  const recycledToBack = prevDepth.current === 0 && depth > 0;

  useLayoutEffect(() => {
    const from = prevDepth.current;
    prevDepth.current = depth;
    // 连续快翻时先停掉上一段弹簧，避免两个动画抢同一个值
    depthAnim.stopAnimation();
    // 顶牌飞出后回到底层：直接落位，避免回收瞬间比新顶牌还宽
    if (from === 0 && depth > 0) {
      depthAnim.setValue(depth);
      return;
    }
    Animated.spring(depthAnim, {
      toValue: depth,
      friction: 9,
      tension: 90,
      useNativeDriver: true,
    }).start();
  }, [depth, depthAnim]);

  const styles = useMemo(() => StyleSheet.create({
    slot: {
      position: 'absolute',
      top: 0,
      left: '50%',
      marginLeft: -DECK_CARD_WIDTH / 2,
      width: DECK_CARD_WIDTH,
      height: DECK_CARD_HEIGHT,
    },
    slotFlat: {
      width: flatWidth ?? DECK_CARD_WIDTH,
      height: flatHeight ?? DECK_CARD_HEIGHT,
    },
    pressArea: {
      flex: 1,
    },
    card: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: radius.md,
      borderWidth: 0.5,
      borderColor: colors.border,
      paddingTop: spacing.lg,
      paddingHorizontal: spacing.lg,
      paddingBottom: 64,
      overflow: 'hidden',
      ...shadows.md,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    badge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    badgeText: {
      ...typography.caption2,
      fontWeight: '600',
      color: colors.error,
      letterSpacing: 0.5,
    },
    time: {
      ...typography.caption2,
      color: colors.muted,
      letterSpacing: 0.3,
      fontVariant: ['tabular-nums'],
    },
    contentWrap: {
      flex: 1,
      justifyContent: 'center',
    },
    text: {
      ...typography.title3,
      fontWeight: '600',
      color: colors.fg,
      lineHeight: 27,
    },
    dismissWrap: {
      position: 'absolute',
      right: spacing.lg,
      bottom: spacing.lg,
    },
    dismiss: {
      borderRadius: radius.full,
      borderWidth: 0.5,
      borderColor: colors.dangerBorder,
      backgroundColor: colors.dangerSurface,
      paddingHorizontal: spacing.md,
      paddingVertical: 5,
    },
    dismissText: {
      ...typography.caption1,
      fontWeight: '600',
      color: colors.error,
    },
  }), [colors, flatWidth, flatHeight]);

  const depthTier = Math.min(depth, DECK_MAX_VISIBLE - 1);
  const translateY = recycledToBack
    ? DECK_DEPTH_TRANSLATE_Y[depthTier]
    : depthAnim.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 10, 19] });
  const scale = recycledToBack
    ? DECK_DEPTH_SCALE[depthTier]
    : depthAnim.interpolate({ inputRange: [0, 1, 2], outputRange: [1, 0.96, 0.92] });

  return (
    <Animated.View
      style={flat ? styles.slotFlat : [styles.slot, { zIndex: DECK_MAX_VISIBLE - depth, transform: [{ translateY }, { scale }] }]}
    >
      <Animated.View
        style={[
          styles.pressArea,
          !flat && isFront && exiting && {
            opacity: exitAnim.interpolate({ inputRange: [0, 0.65, 1], outputRange: [1, 1, 0] }),
            transform: [
              { translateX: exitAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 260] }) },
              { rotate: exitAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '7deg'] }) },
            ],
          },
        ]}
      >
        <Pressable
          style={styles.card}
          onPress={flat ? undefined : onAdvance}
          disabled={!flat && !isFront}
          accessibilityRole={flat ? undefined : 'button'}
          accessibilityLabel={`紧急关注：${note.content}`}
          accessibilityHint={!flat && isFront ? '轻点切换下一条' : undefined}
        >
          <View style={styles.topRow}>
            <View style={styles.badge}>
              <Ionicons name="alert-circle-outline" size={12} color={colors.error} allowFontScaling={false} />
              <Text style={styles.badgeText} maxFontSizeMultiplier={MAX_FONT_SCALE}>紧急关注</Text>
            </View>
            <Text style={styles.time} maxFontSizeMultiplier={MAX_FONT_SCALE}>{formatRelativeTime(note.createdAt)}</Text>
          </View>
          <View style={styles.contentWrap}>
            <Text style={styles.text} numberOfLines={flat ? 2 : 4} maxFontSizeMultiplier={MAX_FONT_SCALE}>{note.content}</Text>
          </View>
        </Pressable>
        {(flat || isFront) && (
          <View style={styles.dismissWrap} pointerEvents="box-none">
            <TouchableOpacity
              style={styles.dismiss}
              onPress={onDismiss}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="知道了，关闭此关注"
            >
              <Text style={styles.dismissText} maxFontSizeMultiplier={MAX_FONT_SCALE}>知道了</Text>
            </TouchableOpacity>
          </View>
        )}
      </Animated.View>
    </Animated.View>
  );
}

export function PrepDeckCard({
  item,
  isPrepared,
  depth,
  isFront,
  canAdvance,
  exiting,
  exitAnim,
  onAdvance,
  onToggle,
  onRemove,
  colors,
  flat = false,
  flatWidth,
  flatHeight,
}: {
  item: PresetItem;
  isPrepared: boolean;
  depth: number;
  isFront: boolean;
  canAdvance: boolean;
  exiting: boolean;
  exitAnim: Animated.Value;
  onAdvance: () => void;
  onToggle: () => void;
  onRemove: () => void;
  colors: ThemeColors;
  /** 平铺模式：静态整卡，不做堆叠与飞出 */
  flat?: boolean;
  flatWidth?: number;
  flatHeight?: number;
}) {
  const depthAnim = useRef(new Animated.Value(depth)).current;
  const prevDepth = useRef(depth);
  // 顶牌飞出后被回收为后排的当帧，depthAnim 还是 0（整卡尺寸），
  // 直接按目标位姿渲染，避免回收卡在新顶牌四周先露出一圈。
  const recycledToBack = prevDepth.current === 0 && depth > 0;

  useLayoutEffect(() => {
    const from = prevDepth.current;
    prevDepth.current = depth;
    // 连续快翻时先停掉上一段弹簧，避免两个动画抢同一个值
    depthAnim.stopAnimation();
    // 顶牌飞出后回到底层：直接落位，避免回收瞬间比新顶牌还宽
    if (from === 0 && depth > 0) {
      depthAnim.setValue(depth);
      return;
    }
    Animated.spring(depthAnim, {
      toValue: depth,
      friction: 9,
      tension: 90,
      useNativeDriver: true,
    }).start();
  }, [depth, depthAnim]);

  const level = item.essential_level;
  const levelLabel = level === 'essential' ? '必需' : level === 'recommended' ? '推荐' : '可选';

  const styles = useMemo(() => StyleSheet.create({
    slot: {
      position: 'absolute',
      top: 0,
      left: '50%',
      marginLeft: -DECK_CARD_WIDTH / 2,
      width: DECK_CARD_WIDTH,
      height: DECK_CARD_HEIGHT,
    },
    pressArea: {
      flex: 1,
    },
    slotFlat: {
      width: flatWidth ?? DECK_CARD_WIDTH,
      height: flatHeight ?? DECK_CARD_HEIGHT,
    },
    swipeWrap: {
      flex: 1,
      borderRadius: radius.md,
      borderColor: isPrepared ? colors.accent + '66' : colors.border,
      ...shadows.md,
    },
    swipeContent: {
      flex: 1,
    },
    card: {
      flex: 1,
      backgroundColor: isPrepared ? colors.surfaceSecondary : colors.surface,
      padding: spacing.lg,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    badge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    badgeText: {
      ...typography.caption2,
      fontWeight: '600',
      color: colors.fgSecondary,
      letterSpacing: 0.5,
    },
    level: {
      ...typography.caption2,
      fontWeight: '600',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
      overflow: 'hidden',
      letterSpacing: 0.3,
    },
    levelEssential: { color: '#fff', backgroundColor: colors.accent },
    levelRecommended: { color: colors.accent, backgroundColor: colors.accentLight },
    levelOptional: { color: colors.muted, backgroundColor: 'transparent' },
    contentWrap: {
      flex: 1,
      justifyContent: 'center',
    },
    name: {
      ...typography.title3,
      fontWeight: '600',
      color: colors.fg,
      lineHeight: 27,
    },
    nameDone: {
      color: colors.muted,
      textDecorationLine: 'line-through',
    },
    desc: {
      ...typography.footnote,
      color: colors.fgSecondary,
      lineHeight: 19,
      marginTop: spacing.sm,
    },
    descDone: { color: colors.muted },
    meta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      marginTop: spacing.md,
    },
    metaCategory: {
      ...typography.caption2,
      color: colors.muted,
      fontWeight: '500',
      letterSpacing: 0.3,
    },
    metaQty: {
      ...typography.caption2,
      color: colors.fgSecondary,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
    },
  }), [colors, isPrepared, flatWidth, flatHeight]);

  const depthTier = Math.min(depth, DECK_MAX_VISIBLE - 1);
  const translateY = recycledToBack
    ? DECK_DEPTH_TRANSLATE_Y[depthTier]
    : depthAnim.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 10, 19] });
  const scale = recycledToBack
    ? DECK_DEPTH_SCALE[depthTier]
    : depthAnim.interpolate({ inputRange: [0, 1, 2], outputRange: [1, 0.96, 0.92] });

  return (
    <Animated.View
      style={flat ? styles.slotFlat : [styles.slot, { zIndex: DECK_MAX_VISIBLE - depth, transform: [{ translateY }, { scale }] }]}
      pointerEvents={flat || isFront ? 'auto' : 'none'}
    >
      <Animated.View
        style={[
          styles.pressArea,
          !flat && isFront && exiting && {
            opacity: exitAnim.interpolate({ inputRange: [0, 0.65, 1], outputRange: [1, 1, 0] }),
            transform: [
              { translateX: exitAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 260] }) },
              { rotate: exitAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '7deg'] }) },
            ],
          },
        ]}
      >
        <SwipeActions
          wrapStyle={styles.swipeWrap}
          contentStyle={styles.swipeContent}
          onSwipeLeft={onToggle}
          onSwipeRight={onRemove}
          leftLabel="删除"
          rightLabel={isPrepared ? '未完成' : '完成'}
          rightColor={isPrepared ? colors.muted : colors.accent}
          // 平铺页横向手势让位给整页翻页，卡片仍可点按切换完成
          swipeEnabled={!flat}
        >
          <Pressable
            style={styles.card}
            onPress={flat ? onToggle : onAdvance}
            disabled={!flat && !isFront}
            accessibilityRole="button"
            accessibilityLabel={`物品准备：${item.name}${isPrepared ? '，已完成' : ''}`}
            accessibilityHint={flat ? '点击切换完成状态，左右滑动翻页' : isFront && canAdvance ? '轻点切换下一件，左滑标记完成，右滑删除' : undefined}
          >
            <View style={styles.topRow}>
              <View style={styles.badge}>
                <Ionicons name="bag-handle-outline" size={12} color={colors.fgSecondary} allowFontScaling={false} />
                <Text style={styles.badgeText} maxFontSizeMultiplier={MAX_FONT_SCALE}>物品准备</Text>
              </View>
              <Text style={[styles.level, level === 'essential' ? styles.levelEssential : level === 'recommended' ? styles.levelRecommended : styles.levelOptional]} maxFontSizeMultiplier={MAX_FONT_SCALE}>
                {levelLabel}
              </Text>
            </View>
            <View style={styles.contentWrap}>
              <Text style={[styles.name, isPrepared && styles.nameDone]} numberOfLines={2} maxFontSizeMultiplier={MAX_FONT_SCALE}>{item.name}</Text>
              {item.description ? (
                <Text style={[styles.desc, isPrepared && styles.descDone]} numberOfLines={flat ? 2 : 4} maxFontSizeMultiplier={MAX_FONT_SCALE}>{item.description}</Text>
              ) : null}
              <View style={styles.meta}>
                <Text style={styles.metaCategory} maxFontSizeMultiplier={MAX_FONT_SCALE}>{item.category}</Text>
                {item.quantity_suggestion ? (
                  <Text style={styles.metaQty} maxFontSizeMultiplier={MAX_FONT_SCALE}>{item.quantity_suggestion}</Text>
                ) : null}
              </View>
            </View>
          </Pressable>
        </SwipeActions>
      </Animated.View>
    </Animated.View>
  );
}

export function SupportDeckCard({
  tip,
  depth,
  isFront,
  canAdvance,
  exiting,
  exitAnim,
  onAdvance,
  onOpenDetail,
  colors,
  flat = false,
  flatWidth,
  flatHeight,
}: {
  tip: PsychologicalSupport;
  depth: number;
  isFront: boolean;
  canAdvance: boolean;
  exiting: boolean;
  exitAnim: Animated.Value;
  onAdvance: () => void;
  onOpenDetail: () => void;
  colors: ThemeColors;
  /** 平铺模式：静态整卡，不做堆叠与飞出 */
  flat?: boolean;
  flatWidth?: number;
  flatHeight?: number;
}) {
  const depthAnim = useRef(new Animated.Value(depth)).current;
  const prevDepth = useRef(depth);
  // 顶牌飞出后被回收为后排的当帧，depthAnim 还是 0（整卡尺寸），
  // 直接按目标位姿渲染，避免回收卡在新顶牌四周先露出一圈。
  const recycledToBack = prevDepth.current === 0 && depth > 0;

  useLayoutEffect(() => {
    const from = prevDepth.current;
    prevDepth.current = depth;
    // 连续快翻时先停掉上一段弹簧，避免两个动画抢同一个值
    depthAnim.stopAnimation();
    // 顶牌飞出后回到底层：直接落位，避免回收瞬间比新顶牌还宽
    if (from === 0 && depth > 0) {
      depthAnim.setValue(depth);
      return;
    }
    Animated.spring(depthAnim, {
      toValue: depth,
      friction: 9,
      tension: 90,
      useNativeDriver: true,
    }).start();
  }, [depth, depthAnim]);

  const typeLabel = tip.support_type === 'emotion' ? '情绪' : tip.support_type === 'communication' ? '沟通' : tip.support_type === 'action' ? '行动' : '知识';

  const styles = useMemo(() => StyleSheet.create({
    slot: {
      position: 'absolute',
      top: 0,
      left: '50%',
      marginLeft: -DECK_CARD_WIDTH / 2,
      width: DECK_CARD_WIDTH,
      height: DECK_CARD_HEIGHT,
    },
    pressArea: {
      flex: 1,
    },
    slotFlat: {
      width: flatWidth ?? DECK_CARD_WIDTH,
      height: flatHeight ?? DECK_CARD_HEIGHT,
    },
    card: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: radius.md,
      borderWidth: 0.5,
      borderColor: colors.border,
      paddingTop: spacing.lg,
      paddingHorizontal: spacing.lg,
      paddingBottom: 64,
      ...shadows.md,
    },
    cardFlat: {
      paddingBottom: 56,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    badge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    badgeText: {
      ...typography.caption2,
      fontWeight: '600',
      color: colors.fgSecondary,
      letterSpacing: 0.5,
    },
    typeBadge: {
      ...typography.caption2,
      fontWeight: '600',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
      overflow: 'hidden',
      letterSpacing: 0.3,
    },
    typeEmotion: { color: '#fff', backgroundColor: colors.accent },
    typeCommunication: { color: colors.accent, backgroundColor: colors.accentLight, borderWidth: 0.5, borderColor: colors.accent + '40' },
    typeAction: { color: '#fff', backgroundColor: colors.warning },
    typeKnowledge: { color: colors.muted, backgroundColor: 'transparent', borderWidth: 0.5, borderColor: colors.border },
    contentWrap: {
      flex: 1,
      justifyContent: 'center',
    },
    title: {
      ...typography.title3,
      fontWeight: '600',
      color: colors.fg,
      lineHeight: 27,
    },
    content: {
      ...typography.subhead,
      color: colors.fgSecondary,
      lineHeight: 22,
      marginTop: spacing.sm,
    },
    pillWrap: {
      position: 'absolute',
      right: spacing.lg,
      bottom: spacing.lg,
    },
    pill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      borderRadius: radius.full,
      borderWidth: 0.5,
      borderColor: colors.accent + '55',
      backgroundColor: colors.accentLight,
      paddingHorizontal: spacing.md,
      paddingVertical: 5,
    },
    pillText: {
      ...typography.caption1,
      fontWeight: '600',
      color: colors.accent,
    },
  }), [colors, flatWidth, flatHeight]);

  const depthTier = Math.min(depth, DECK_MAX_VISIBLE - 1);
  const translateY = recycledToBack
    ? DECK_DEPTH_TRANSLATE_Y[depthTier]
    : depthAnim.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 10, 19] });
  const scale = recycledToBack
    ? DECK_DEPTH_SCALE[depthTier]
    : depthAnim.interpolate({ inputRange: [0, 1, 2], outputRange: [1, 0.96, 0.92] });

  return (
    <Animated.View
      style={flat ? styles.slotFlat : [styles.slot, { zIndex: DECK_MAX_VISIBLE - depth, transform: [{ translateY }, { scale }] }]}
      pointerEvents={flat || isFront ? 'auto' : 'none'}
    >
      <Animated.View
        style={[
          styles.pressArea,
          !flat && isFront && exiting && {
            opacity: exitAnim.interpolate({ inputRange: [0, 0.65, 1], outputRange: [1, 1, 0] }),
            transform: [
              { translateX: exitAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 260] }) },
              { rotate: exitAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '7deg'] }) },
            ],
          },
        ]}
      >
        <Pressable
          style={[styles.card, flat && styles.cardFlat]}
          onPress={flat ? onOpenDetail : onAdvance}
          disabled={!flat && !isFront}
          accessibilityRole="button"
          accessibilityLabel={`心理支持：${tip.title}`}
          accessibilityHint={flat ? '点击查看详情' : isFront ? (canAdvance ? '轻点切换下一条，点击查看详情' : '点击查看详情') : undefined}
        >
          <View style={styles.topRow}>
            <View style={styles.badge}>
              <Ionicons name="heart-outline" size={12} color={colors.fgSecondary} allowFontScaling={false} />
              <Text style={styles.badgeText} maxFontSizeMultiplier={MAX_FONT_SCALE}>心理支持</Text>
            </View>
            <Text style={[styles.typeBadge, tip.support_type === 'emotion' ? styles.typeEmotion : tip.support_type === 'communication' ? styles.typeCommunication : tip.support_type === 'action' ? styles.typeAction : styles.typeKnowledge]} maxFontSizeMultiplier={MAX_FONT_SCALE}>
              {typeLabel}
            </Text>
          </View>
          <View style={styles.contentWrap}>
            <Text style={styles.title} numberOfLines={flat ? 2 : 3} maxFontSizeMultiplier={MAX_FONT_SCALE}>{tip.title}</Text>
            <Text style={styles.content} numberOfLines={flat ? 3 : 6} maxFontSizeMultiplier={MAX_FONT_SCALE}>{tip.content}</Text>
          </View>
        </Pressable>
        {(flat || isFront) && (
          <View style={styles.pillWrap} pointerEvents="box-none">
            <TouchableOpacity
              style={styles.pill}
              onPress={onOpenDetail}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={`查看${tip.title}的详情`}
            >
              <Ionicons name="document-text-outline" size={13} color={colors.accent} allowFontScaling={false} />
              <Text style={styles.pillText} maxFontSizeMultiplier={MAX_FONT_SCALE}>查看详情</Text>
            </TouchableOpacity>
          </View>
        )}
      </Animated.View>
    </Animated.View>
  );
}
