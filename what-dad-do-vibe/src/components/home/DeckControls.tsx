import { useCallback, useMemo, useRef } from 'react';
import { Animated, Easing, PanResponder, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions, type ViewProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MAX_FONT_SCALE, radius, spacing, typography } from '../../styles/tokens';
import {
  getFlatPageSwipeSlideIn,
  getFlatPageSwipeSlideOut,
  getFlatPageSwipeTarget,
  shouldClaimFlatPageSwipe,
} from '../../lib/flat-page-swipe';

const deckToggleStyles = StyleSheet.create({
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: spacing.xs,
    marginTop: spacing.md,
    paddingVertical: 6,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    borderWidth: 0.5,
    borderColor: 'rgba(250, 248, 243, 0.38)',
    backgroundColor: 'rgba(250, 248, 243, 0.12)',
  },
  text: {
    ...typography.caption1,
    fontWeight: '600',
    color: 'rgba(250, 248, 243, 0.9)',
    letterSpacing: 0.3,
  },
});

export function DeckToggleButton({ expanded, onPress }: { expanded: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      style={deckToggleStyles.toggle}
      onPress={onPress}
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityLabel={expanded ? '收起堆叠' : '展开平铺'}
    >
      <Ionicons
        name={expanded ? 'albums-outline' : 'expand-outline'}
        size={14}
        color="rgba(250, 248, 243, 0.9)"
      />
      <Text style={deckToggleStyles.text}>{expanded ? '收起堆叠' : '展开平铺'}</Text>
    </TouchableOpacity>
  );
}

const flatPagerStyles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  btn: { padding: spacing.xs },
  btnDisabled: { opacity: 0.6 },
  text: {
    ...typography.caption1,
    color: 'rgba(250, 248, 243, 0.85)',
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.3,
  },
  hint: {
    ...typography.caption2,
    color: 'rgba(250, 248, 243, 0.5)',
    marginTop: 2,
    letterSpacing: 0.3,
  },
});

// 平铺展开页左右滑动翻页：横向拖动时内容跟手，松手后弹性切页或回弹
export function useFlatPageSwipe({
  enabled,
  page,
  pageCount,
  onChange,
}: {
  enabled: boolean;
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}): {
  swipeHandlers: Partial<ViewProps>;
  swipeAnim: Animated.Value;
  animateToPage: (target: number, gestureDx?: number) => void;
} {
  const swipeAnim = useRef(new Animated.Value(0)).current;
  const { width: windowWidth } = useWindowDimensions();
  const animatingRef = useRef(false);

  const animateToPage = useCallback((target: number, gestureDx?: number) => {
    if (animatingRef.current || target === page || target < 0 || target >= pageCount) return;

    const direction = Math.sign(target - page);
    const slideOut = getFlatPageSwipeSlideOut(direction, gestureDx ?? 0, windowWidth);
    animatingRef.current = true;
    // 1) 旧页沿手势方向滑出；2) 换页；3) 新页从反侧滑入。
    // 全程保持单向位移，不会先弹回原点再突然切换。
    Animated.timing(swipeAnim, {
      toValue: slideOut,
      duration: 180,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished) {
        animatingRef.current = false;
        return;
      }
      swipeAnim.setValue(getFlatPageSwipeSlideIn(direction, windowWidth));
      onChange(target);
      Animated.spring(swipeAnim, {
        toValue: 0,
        useNativeDriver: true,
        friction: 10,
        tension: 70,
      }).start(() => {
        animatingRef.current = false;
      });
    });
  }, [page, pageCount, windowWidth, swipeAnim, onChange]);

  const swipeHandlers = useMemo(() => {
    if (!enabled || pageCount <= 1) return {};
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_event, gesture) =>
        !animatingRef.current && shouldClaimFlatPageSwipe(gesture.dx, gesture.dy),
      onPanResponderMove: (_event, gesture) => {
        // 边界页反方向拖动时阻尼减半，给出"到头了"的反馈
        const atStart = page === 0 && gesture.dx > 0;
        const atEnd = page === pageCount - 1 && gesture.dx < 0;
        swipeAnim.setValue(atStart || atEnd ? gesture.dx / 2 : gesture.dx);
      },
      onPanResponderRelease: (_event, gesture) => {
        const target = getFlatPageSwipeTarget(gesture.dx, page, pageCount);
        if (target === page) {
          // 未达阈值：平滑回弹原位
          Animated.spring(swipeAnim, {
            toValue: 0,
            useNativeDriver: true,
            friction: 9,
            tension: 85,
          }).start();
          return;
        }

        animateToPage(target, gesture.dx);
      },
      onPanResponderTerminate: () => {
        Animated.spring(swipeAnim, {
          toValue: 0,
          useNativeDriver: true,
          friction: 9,
          tension: 85,
        }).start();
      },
    }).panHandlers;
  }, [enabled, page, pageCount, animateToPage, swipeAnim]);
  return { swipeHandlers, swipeAnim, animateToPage };
}

export function FlatPager({
  page,
  pageCount,
  onChange,
}: {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}) {
  if (pageCount <= 1) return null;

  return (
    <View style={flatPagerStyles.wrap}>
      <View style={flatPagerStyles.row}>
        <TouchableOpacity
          style={[flatPagerStyles.btn, page === 0 && flatPagerStyles.btnDisabled]}
          onPress={() => onChange(page - 1)}
          disabled={page === 0}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="上一页"
        >
          <Ionicons name="chevron-back" size={16} color={page === 0 ? 'rgba(250, 248, 243, 0.3)' : 'rgba(250, 248, 243, 0.9)'} />
        </TouchableOpacity>
        <Text style={flatPagerStyles.text}>{page + 1} / {pageCount}</Text>
        <TouchableOpacity
          style={[flatPagerStyles.btn, page >= pageCount - 1 && flatPagerStyles.btnDisabled]}
          onPress={() => onChange(page + 1)}
          disabled={page >= pageCount - 1}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="下一页"
        >
          <Ionicons name="chevron-forward" size={16} color={page >= pageCount - 1 ? 'rgba(250, 248, 243, 0.3)' : 'rgba(250, 248, 243, 0.9)'} />
        </TouchableOpacity>
      </View>
      <Text style={flatPagerStyles.hint} maxFontSizeMultiplier={MAX_FONT_SCALE}>左右滑动翻页</Text>
    </View>
  );
}
