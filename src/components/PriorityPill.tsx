import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { fontSize, priorityColor, priorityLabel, radius, spacing } from '../theme/theme';
import type { TaskPriority } from '../types/database';

export function PriorityPill({ priority }: { priority: TaskPriority }) {
  const color = priorityColor[priority];
  return (
    <View style={[styles.pill, { backgroundColor: color }]}>
      <Text style={styles.text}>{priorityLabel[priority]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  text: {
    color: '#fff',
    fontWeight: '700',
    fontSize: fontSize.sm,
  },
});
