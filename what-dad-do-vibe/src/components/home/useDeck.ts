import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PixelRatio, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MAX_FONT_SCALE, spacing } from '../../styles/tokens';
import {
  DECK_CARD_HEIGHT,
  DECK_CARD_WIDTH,
  DECK_MAX_VISIBLE,
} from './DeckCards';
import { useFlatPageSwipe } from './DeckControls';

// 平铺面板宽度 = min(视口 - 浮层左右留白, 800)
function getFlatLayout(windowW: number) {
  const flatRowW = Math.min(windowW - spacing.xl * 2, 800);
  // 平铺默认两行两列：卡片宽度随面板收缩保证两列放得下；再窄就单列，避免卡头被挤到溢出
  const flatCols = flatRowW >= 312 ? 2 : 1;
  const flatCardW = flatCols === 2
    ? Math.min(DECK_CARD_WIDTH, Math.floor((flatRowW - spacing.md) / 2))
    : Math.min(DECK_CARD_WIDTH, flatRowW);
  return { flatRowW, flatCols, flatCardW };
}

/** 牌堆通用状态与动画：堆叠索引、飞出进度、平铺分页、模式切换与浮层弹出。 */
export function useDeck<T>(items: readonly T[], panelVisible: boolean, swipeEnabled = true) {
  const insets = useSafeAreaInsets();
  const { width: windowW, height: windowH } = useWindowDimensions();

  const { flatRowW, flatCols, flatCardW } = useMemo(
    () => getFlatLayout(windowW),
    [windowW],
  );
  // 系统字体缩放封顶；等效宽度用于判断放大后是否还排得下并排入口
  const cappedFontScale = Math.max(1, Math.min(PixelRatio.getFontScale(), MAX_FONT_SCALE));
  // 两列窄卡放不下按 250x340 等比缩小的文字，给平铺卡一个随字体缩放的最小高度
  const FLAT_MIN_CARD_H = 232;
  // 卡片高度随系统字体缩放（封顶 MAX_FONT_SCALE）一起放大，否则固定高度会把放大后的文字裁掉
  const flatCardH = Math.min(
    Math.max(
      Math.round(((flatCardW * DECK_CARD_HEIGHT) / DECK_CARD_WIDTH) * cappedFontScale),
      Math.round(FLAT_MIN_CARD_H * cappedFontScale),
    ),
    DECK_CARD_HEIGHT,
  );
  const flatPerPage = flatCols * 2;
  // 浮层不允许超出屏幕：超出部分交给内部 ScrollView，避免小屏/大字体下顶部与底部被裁掉
  const flatPanelMaxH = Math.max(260, windowH - insets.top - insets.bottom - 48);

  const [deckIndex, setDeckIndex] = useState(0);
  const [deckExiting, setDeckExiting] = useState(false);
  const deckExit = useRef(new Animated.Value(0)).current;
  const [flat, setFlat] = useState(false);
  const [page, setPage] = useState(0);
  const modeAnim = useRef(new Animated.Value(1)).current;
  const panelAnim = useRef(new Animated.Value(1)).current;

  const total = items.length;
  const deckItems = useMemo(
    () => total === 0
      ? []
      : Array.from(
        { length: Math.min(DECK_MAX_VISIBLE, total) },
        (_, i) => items[(deckIndex + i) % total],
      ),
    [items, deckIndex, total],
  );

  const pageCount = Math.max(1, Math.ceil(total / flatPerPage));
  const safePage = Math.min(page, pageCount - 1);
  const pageItems = useMemo(
    () => items.slice(safePage * flatPerPage, (safePage + 1) * flatPerPage),
    [items, safePage, flatPerPage],
  );
  const { swipeHandlers, swipeAnim, animateToPage } = useFlatPageSwipe({
    enabled: flat && swipeEnabled,
    page: safePage,
    pageCount,
    onChange: setPage,
  });

  // 修复列表缩短后的越界索引；打开浮层时统一从最新一条开始
  useEffect(() => {
    if (deckIndex >= total) setDeckIndex(0);
  }, [total, deckIndex]);
  useEffect(() => {
    if (!panelVisible) return;
    setDeckIndex(0);
    setDeckExiting(false);
    deckExit.setValue(0);
    setFlat(false);
    setPage(0);
    panelAnim.setValue(0);
    Animated.spring(panelAnim, { toValue: 1, friction: 8, tension: 70, useNativeDriver: true }).start();
  }, [panelVisible, panelAnim, deckExit]);

  const toggleMode = useCallback(() => {
    modeAnim.setValue(0);
    Animated.spring(modeAnim, { toValue: 1, friction: 8, tension: 70, useNativeDriver: true }).start();
    if (flat) {
      setDeckIndex(safePage * flatPerPage);
      setFlat(false);
    } else {
      setPage(Math.floor(deckIndex / flatPerPage));
      setFlat(true);
    }
  }, [flat, safePage, flatPerPage, deckIndex, modeAnim]);

  // 退出进度只在开新动画前归零：setValue 立即作用到原生视图，若在结束回调里归零，
  // 旧顶牌会在索引状态提交前以原位闪回（真机可见）。
  const advance = useCallback(() => {
    if (deckExiting || total < 2) return;
    deckExit.setValue(0);
    setDeckExiting(true);
    Animated.timing(deckExit, { toValue: 1, duration: 220, useNativeDriver: true }).start(({ finished }) => {
      if (finished) setDeckIndex(i => (i + 1) % total);
      setDeckExiting(false);
    });
  }, [deckExiting, total, deckExit]);

  // 自定义飞出时长，供紧急关注「关闭」这类需要先完成退场动画的操作使用
  const advanceWith = useCallback((duration: number, onDone: () => void) => {
    if (deckExiting) return;
    deckExit.setValue(0);
    setDeckExiting(true);
    Animated.timing(deckExit, { toValue: 1, duration, useNativeDriver: true }).start(() => {
      onDone();
      setDeckExiting(false);
    });
  }, [deckExiting, deckExit]);

  return {
    // 平铺几何
    flatRowW, flatCols, flatCardW, flatCardH, flatPerPage, flatPanelMaxH,
    // 牌堆状态
    deckIndex, deckExiting, deckExit, deckItems, advance, advanceWith,
    // 平铺状态
    flat, page: safePage, setPage, pageCount, pageItems, swipeHandlers, swipeAnim, animateToPage, toggleMode,
    // 浮层动画
    panelAnim, modeAnim,
  };
}
