import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fontSize, priorityColor, priorityLabel, radius, spacing } from '../theme/theme';
import type { TaskPriority } from '../types/database';

const OPTIONS: TaskPriority[] = ['critical', 'soon', 'can_wait'];

export function PrioritySelector({
  value,
  onChange,
}: {
  value: TaskPriority;
  onChange: (priority: TaskPriority) => void;
}) {
  return (
    <View style={styles.row}>
      {OPTIONS.map((option) => {
        const selected = value === option;
        const color = priorityColor[option];
        return (
          <Pressable
            key={option}
            onPress={() => onChange(option)}
            style={[
              styles.option,
              { borderColor: color, backgroundColor: selected ? color : '#fff' },
            ]}
          >
            <Text style={[styles.label, { color: selected ? '#fff' : color }]}>
              {priorityLabel[option]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  option: {
    flex: 1,
    minHeight: 56,
    borderRadius: radius.md,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: fontSize.md,
    fontWeight: '700',
  },
});
