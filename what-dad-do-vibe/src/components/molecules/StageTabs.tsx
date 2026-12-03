import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useColors } from '../../context/ThemeContext';
import { MAX_FONT_SCALE, radius, spacing, typography } from '../../styles/tokens';

interface StageTabsProps {
  stages: string[];
  activeStage: string;
  onStageChange: (stage: string) => void;
}

export function StageTabs({ stages, activeStage, onStageChange }: StageTabsProps) {
  const colors = useColors();

  const styles = useMemo(() => StyleSheet.create({
    container: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.lg,
      gap: spacing.xs,
    },
    tag: {
      // 用 flex 等分可用宽度，避免外层再套 padding 时按屏宽算出的固定宽度溢出
      flex: 1,
      minWidth: 0,
      paddingVertical: spacing.sm,
      borderRadius: radius.full,
      backgroundColor: colors.bg,
      borderWidth: 0.5,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tagActive: {
      backgroundColor: colors.fg,
      borderColor: colors.fg,
    },
    tagText: {
      ...typography.callout,
      fontWeight: '500',
      color: colors.muted,
      textAlign: 'center',
    },
    tagTextActive: {
      color: colors.surface,
    },
  }), [colors]);

  return (
    <View style={styles.container}>
      {stages.map((stage) => (
        <TouchableOpacity
          key={stage}
          style={[
            styles.tag,
            activeStage === stage && styles.tagActive,
          ]}
          onPress={() => onStageChange(stage)}
          activeOpacity={0.7}
        >
          <Text
            style={[styles.tagText, activeStage === stage && styles.tagTextActive]}
            numberOfLines={1}
            adjustsFontSizeToFit
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {stage}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}


export default StageTabs;