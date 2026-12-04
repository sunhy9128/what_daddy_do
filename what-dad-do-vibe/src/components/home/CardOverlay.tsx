import type { ReactNode } from 'react';
import { Animated, Modal, Pressable, ScrollView, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { spacing } from '../../styles/tokens';

type CardOverlayStyles = {
  urgentModalOverlay: StyleProp<ViewStyle>;
  urgentStackWrap: StyleProp<ViewStyle>;
  flatStackWrap: StyleProp<ViewStyle>;
};

/**
 * 牌堆类浮层通用外壳：遮罩点击关闭、面板浮动弹出、平铺分页滑动与滚动限制。
 * 三处牌堆（紧急关注 / 物品准备 / 心理支持）共用；卡片内容经 modeAnimatedContent
 * 传入以获得模式切换缩放，其余内容（翻页按钮、提示、新增入口）作为 children 原样渲染。
 */
export function CardOverlay({
  visible,
  onClose,
  panelAnim,
  modeAnim,
  flat,
  wide,
  scrollable,
  swipeHandlers,
  swipeAnim,
  flatPanelMaxH,
  styles,
  modeAnimatedContent,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  panelAnim: Animated.Value;
  modeAnim: Animated.Value;
  flat: boolean;
  /** 平铺时为浮层内容提供宽面板宽度 */
  wide?: boolean;
  /** 详情等额外内容需要滚动时置 true */
  scrollable?: boolean;
  swipeHandlers: Partial<ViewProps>;
  swipeAnim: Animated.Value;
  flatPanelMaxH: number;
  styles: CardOverlayStyles;
  modeAnimatedContent: ReactNode;
  children?: ReactNode;
}) {
  const scrollStyle = flat || scrollable
    ? { maxHeight: flatPanelMaxH }
    : undefined;
  const contentStyle = flat || scrollable
    ? { paddingVertical: spacing.sm }
    : undefined;

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <Pressable style={styles.urgentModalOverlay} onPress={onClose}>
        <Animated.View
          style={[
            styles.urgentStackWrap,
            wide && styles.flatStackWrap,
            {
              opacity: panelAnim,
              transform: [
                { translateY: panelAnim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) },
                { scale: panelAnim.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) },
              ],
            },
          ]}
        >
          <Pressable onPress={e => e.stopPropagation()}>
            <View {...swipeHandlers}>
              <ScrollView
                style={scrollStyle}
                contentContainerStyle={contentStyle}
                scrollEnabled={flat || scrollable}
                bounces={false}
                showsVerticalScrollIndicator={false}
              >
                <Animated.View
                  style={{
                    opacity: modeAnim,
                    transform: [
                      { translateX: swipeAnim },
                      { scale: modeAnim.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) },
                    ],
                  }}
                >
                  {modeAnimatedContent}
                </Animated.View>
                {children}
              </ScrollView>
            </View>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}
