import React, { useMemo } from 'react';
import { View, StyleSheet, ViewProps } from 'react-native';
import { useColors } from '../../context/ThemeContext';

interface ProgressBarProps extends ViewProps {
  value: number; // 0-100
  showLabel?: boolean;
}

export function ProgressBar({ value, showLabel: _showLabel = false, style, ...props }: ProgressBarProps) {
  const colors = useColors();
  const percent = Math.min(100, Math.max(0, value));
  const styles = useMemo(() => StyleSheet.create({
    track: {
      height: 8,
      backgroundColor: colors.border,
      borderRadius: 4,
      overflow: 'hidden',
    },
    fill: {
      height: '100%',
      backgroundColor: colors.accent,
      borderRadius: 4,
    },
  }), [colors]);
  return (
    <View style={[styles.track, style]} {...props}>
      <View style={[styles.fill, { width: `${percent}%` }]} />
    </View>
  );
}

export default ProgressBar;
