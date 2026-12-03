/**
 * 工具通用类型与动画组件。
 *
 * 原 ToolBase 折叠外壳组件已删除：工具栏改版后由各工具自行渲染卡片，
 * 它没有任何消费者。此处只保留 registry.ts 使用的 ToolDefinition
 * 和各工具仍在使用的 LoadingDot。
 */
import { useRef, useEffect } from 'react';
import { Animated, Easing } from 'react-native';
import { useColors } from '../../context/ThemeContext';

export interface ToolDefinition {
  id: string;
  name: string;
  icon: string;
  description: string;
  /** 在该阶段列表中隐藏此工具（不填则全阶段可见） */
  hideInStages?: string[];
}

// 3-dot pulse 加载动画 — 各工具通用
export function LoadingDot({ delay = 0, size = 8 }: { delay?: number; size?: number }) {
  const colors = useColors();
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1, duration: 600, delay, useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
        Animated.timing(opacity, {
          toValue: 0.3, duration: 600, useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [delay, opacity]);

  return (
    <Animated.View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.accent,
        opacity,
      }}
    />
  );
}
