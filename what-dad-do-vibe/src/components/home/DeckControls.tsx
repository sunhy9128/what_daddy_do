import { useMemo } from 'react';
import { PanResponder, StyleSheet, Text, TouchableOpacity, View, type ViewProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MAX_FONT_SCALE, radius, spacing, typography } from '../../styles/tokens';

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

const FLAT_SWIPE_CLAIM = 14;
const FLAT_SWIPE_TRIGGER = 48;

// 平铺展开页左右滑动翻页：只在明显横向拖动时接管，纵向滚动与卡片自身滑动手势不受影响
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
}): Partial<ViewProps> {
  return useMemo(() => {
    if (!enabled || pageCount <= 1) return {};
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_event, gesture) =>
        Math.abs(gesture.dx) > FLAT_SWIPE_CLAIM &&
        Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.2,
      onPanResponderRelease: (_event, gesture) => {
        if (gesture.dx <= -FLAT_SWIPE_TRIGGER && page < pageCount - 1) {
          onChange(page + 1);
        } else if (gesture.dx >= FLAT_SWIPE_TRIGGER && page > 0) {
          onChange(page - 1);
        }
      },
    }).panHandlers;
  }, [enabled, page, pageCount, onChange]);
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
