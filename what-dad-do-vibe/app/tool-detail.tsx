import { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../src/context/AuthContext';
import { useColors } from '../src/context/ThemeContext';
import { spacing, typography, radius, shadows } from '../src/styles/tokens';
import { getToolComponent, getToolDefinition, getToolJustify } from '../src/components/tools/registry';

export default function ToolDetailPage() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { toolId } = useLocalSearchParams<{ toolId: string }>();
  const { user } = useAuth();
  const colors = useColors();

  const def = useMemo(() => getToolDefinition(toolId), [toolId]);
  const Component = getToolComponent(toolId);
  const justify = getToolJustify(toolId);

  const styles = useMemo(() => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bg },

    // 导航栏 — Kami 标准：surface 底、hairline 分隔、title3 标题
    nav: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.lg,
      paddingTop: insets.top + spacing.sm,
      paddingBottom: spacing.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
      backgroundColor: colors.surface,
    },
    navBack: {
      width: 36,
      height: 36,
      borderRadius: radius.md,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: spacing.sm,
    },
    navTitle: {
      ...typography.title3,
      fontWeight: '600',
      color: colors.fg,
      flex: 1,
    },
    navIcon: {
      marginRight: spacing.sm,
    },

    // 工具卡片容器
    scrollContent: {
      flexGrow: 1,
      padding: spacing.lg,
      paddingBottom: spacing.xxl + insets.bottom,
    },
    toolCard: {
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: spacing.lg,
      borderWidth: 0.5,
      borderColor: colors.border,
      ...shadows.sm,
    },

    // 未找到工具
    notFound: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.xl,
    },
    notFoundIcon: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.lg,
    },
    notFoundTitle: {
      ...typography.title3,
      fontWeight: '600',
      color: colors.fg,
      marginBottom: spacing.xs,
    },
    notFoundDesc: {
      ...typography.callout,
      color: colors.muted,
      textAlign: 'center',
      lineHeight: 22,
      marginBottom: spacing.xl,
    },
    backBtn: {
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.xl,
      borderRadius: radius.sm,
      backgroundColor: colors.accent,
    },
    backBtnText: {
      ...typography.callout,
      fontWeight: '600',
      color: '#fff',
    },
  }), [colors, insets]);

  if (!def || !Component) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.bg }]}>
        <View style={styles.notFoundIcon}>
          <Ionicons name="help-circle-outline" size={36} color={colors.muted} />
        </View>
        <Text style={styles.notFoundTitle}>未知工具</Text>
        <Text style={styles.notFoundDesc}>请返回首页重新选择</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <Text style={styles.backBtnText}>返回首页</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Kami 导航栏 */}
      <View style={styles.nav}>
        <TouchableOpacity style={styles.navBack} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={20} color={colors.accent} />
        </TouchableOpacity>
        <Ionicons name={def.icon as keyof typeof Ionicons.glyphMap} size={20} color={colors.accent} style={styles.navIcon} />
        <Text style={styles.navTitle} numberOfLines={1}>{def.name}</Text>
      </View>

      {/* 工具内容 — 暖羊皮纸背景上置入暖白卡片 */}
      <ScrollView contentContainerStyle={[styles.scrollContent, { justifyContent: justify }]} showsVerticalScrollIndicator={false}>
        <View style={styles.toolCard}>
          <Component userId={user?.id || ''} expanded />
        </View>
      </ScrollView>
    </View>
  );
}
