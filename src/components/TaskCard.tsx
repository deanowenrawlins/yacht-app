import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, priorityColor, radius, spacing } from '../theme/theme';
import type { Task } from '../types/database';

export function TaskCard({ task, onPress }: { task: Task; onPress: () => void }) {
  const color = priorityColor[task.priority];
  return (
    <Pressable onPress={onPress} style={[styles.card, { borderLeftColor: color }]}>
      {task.photo_url ? (
        <Image source={{ uri: task.photo_url }} style={styles.thumb} contentFit="cover" />
      ) : (
        <View style={[styles.thumb, styles.thumbPlaceholder]}>
          <Ionicons name="build" size={26} color={colors.textMuted} />
        </View>
      )}
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {task.title}
        </Text>
        {task.due_date && <Text style={styles.due}>Due {task.due_date}</Text>}
      </View>
      <View style={[styles.dot, { backgroundColor: color }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderLeftWidth: 8,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: radius.sm,
  },
  thumbPlaceholder: {
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.text,
  },
  due: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
});
