import { useEffect, useMemo, useRef } from 'react';
import { Tabs } from 'expo-router';
import { Animated, Easing, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthGuard } from '../../src/components/AuthGuard';
import { useColors } from '../../src/context/ThemeContext';
import { spacing } from '../../src/styles/tokens';

// iOS SF Symbols 风格图标映射 — outline 非激活 / filled 激活
const tabIcons: Record<string, keyof typeof Ionicons.glyphMap> = {
  index: 'home-outline',
  tasks: 'checkbox-outline',
  courses: 'school-outline',
  profile: 'person-outline',
};

const tabIconsActive: Record<string, keyof typeof Ionicons.glyphMap> = {
  index: 'home',
  tasks: 'checkbox',
  courses: 'school',
  profile: 'person',
};

const tabLabels: Record<string, string> = {
  index: '首页',
  tasks: '任务',
  courses: '课程',
  profile: '我的',
};

const BAR_BASE_HEIGHT = 56;

export default function TabLayout() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const tabItemWidth = width / 4;
  // 自定义高度会覆盖 React Navigation 自带的 insets.bottom 计算，
  // 必须手动把底部安全区加进来，否则 edge-to-edge / 手势条机型上图标被顶出屏幕。
  const bottomInset = insets.bottom > 0 ? insets.bottom : spacing.xs;
  const styles = useMemo(() => StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopWidth: 0,
    elevation: 0,
    height: BAR_BASE_HEIGHT + bottomInset,
    paddingTop: spacing.sm,
    paddingBottom: bottomInset,
    // React Navigation 会叠加横向 safe-area padding；Web 上显式归零，避免右侧留白。
    width: '100%',
    ...Platform.select({
      web: { paddingHorizontal: 0 },
      default: {},
    }),
  },
  tabBarItem: {
    flex: 1,
    width: tabItemWidth,
    maxWidth: tabItemWidth,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 0,
  },
  iconWrapper: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
}), [colors, bottomInset, tabItemWidth]);

  function TabIcon({ routeName, color, size, focused }: { routeName: string; color: string; size: number; focused: boolean }) {
    const scale = useRef(new Animated.Value(1)).current;

    useEffect(() => {
      if (!focused) {
        scale.setValue(1);
        return;
      }
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.28,
          duration: 140,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 220,
          easing: Easing.out(Easing.back(1.4)),
          useNativeDriver: true,
        }),
      ]).start();
    }, [focused, scale]);

    return (
      <View style={styles.iconWrapper}>
        <Animated.View style={{ transform: [{ scale }] }}>
          <Ionicons
            name={focused ? tabIconsActive[routeName] : tabIcons[routeName]}
            size={focused ? size + 2 : size}
            color={color}
            allowFontScaling={false}
          />
        </Animated.View>
      </View>
    );
  }

  return (
    <AuthGuard>
      <Tabs screenOptions={({ route }) => ({
        headerShown: false,
        // 内容区切换动画：左右滑入
        animation: 'shift',
        transitionSpec: {
          animation: 'timing',
          config: { duration: 260, easing: Easing.out(Easing.cubic) },
        },
        sceneStyleInterpolator: ({ current }: { current: { progress: Animated.Value } }) => ({
          sceneStyle: {
            transform: [{
              translateX: current.progress.interpolate({
                inputRange: [-1, 0, 1],
                outputRange: [-width, 0, width],
              }),
            }],
          },
        }),
        tabBarShowLabel: false,
        tabBarAllowFontScaling: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarIcon: ({ color, size, focused }) => (
          <TabIcon routeName={route.name} color={color} size={size} focused={focused} />
        ),
        tabBarStyle: styles.tabBar,
        tabBarItemStyle: styles.tabBarItem,
      })}>
        <Tabs.Screen name="index" options={{ title: tabLabels.index }} />
        <Tabs.Screen name="tasks" options={{ title: tabLabels.tasks }} />
        <Tabs.Screen name="courses" options={{ title: tabLabels.courses }} />
        <Tabs.Screen name="profile" options={{ title: tabLabels.profile }} />
      </Tabs>
    </AuthGuard>
  );
}
