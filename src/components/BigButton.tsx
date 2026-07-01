import React from 'react';
import { Pressable, StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, radius, spacing, touchTarget } from '../theme/theme';

interface BigButtonProps {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  color?: string;
  variant?: 'filled' | 'outline';
  loading?: boolean;
  disabled?: boolean;
}

export function BigButton({
  label,
  icon,
  onPress,
  color = colors.accent,
  variant = 'filled',
  loading = false,
  disabled = false,
}: BigButtonProps) {
  const filled = variant === 'filled';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: filled ? color : colors.surface,
          borderColor: color,
          opacity: pressed ? 0.85 : disabled ? 0.5 : 1,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={filled ? '#fff' : color} />
      ) : (
        <View style={styles.content}>
          {icon && <Ionicons name={icon} size={28} color={filled ? '#fff' : color} />}
          <Text style={[styles.label, { color: filled ? '#fff' : color }]}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: touchTarget.minHeight,
    borderRadius: radius.md,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
    fontSize: fontSize.md,
    fontWeight: '700',
  },
});
