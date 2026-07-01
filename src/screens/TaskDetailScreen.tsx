import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { getTask, setTaskPriority } from '../lib/api/tasks';
import { getMachinery } from '../lib/api/machinery';
import { BigButton } from '../components/BigButton';
import { PrioritySelector } from '../components/PrioritySelector';
import { PriorityPill } from '../components/PriorityPill';
import { colors, fontSize, radius, spacing } from '../theme/theme';
import type { Machinery, Task, TaskPriority } from '../types/database';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'TaskDetail'>;

export function TaskDetailScreen({ route, navigation }: Props) {
  const { taskId } = route.params;
  const [task, setTask] = useState<Task | null>(null);
  const [machinery, setMachinery] = useState<Machinery | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      getTask(taskId)
        .then(async (t) => {
          if (!active) return;
          setTask(t);
          if (t.machinery_id) setMachinery(await getMachinery(t.machinery_id));
        })
        .finally(() => active && setLoading(false));
      return () => {
        active = false;
      };
    }, [taskId])
  );

  async function changePriority(priority: TaskPriority) {
    if (!task) return;
    setUpdating(true);
    try {
      const updated = await setTaskPriority(task.id, priority);
      setTask(updated);
    } catch (err) {
      Alert.alert('Could not update task', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setUpdating(false);
    }
  }

  async function markDone() {
    if (!task) return;
    setUpdating(true);
    try {
      const updated = await setTaskPriority(task.id, 'done');
      setTask(updated);
      navigation.goBack();
    } catch (err) {
      Alert.alert('Could not update task', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setUpdating(false);
    }
  }

  if (loading || !task) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {task.photo_url && (
        <Image source={{ uri: task.photo_url }} style={styles.photo} contentFit="cover" />
      )}

      <PriorityPill priority={task.priority} />
      <Text style={styles.title}>{task.title}</Text>

      {machinery && (
        <View style={styles.machineryRow}>
          <Ionicons name="construct" size={18} color={colors.textMuted} />
          <Text style={styles.machineryText}>{machinery.name}</Text>
        </View>
      )}

      {task.description && <Text style={styles.description}>{task.description}</Text>}

      {task.priority !== 'done' && (
        <>
          <Text style={styles.label}>Change priority</Text>
          <PrioritySelector value={task.priority} onChange={changePriority} />

          <BigButton
            label="Mark done"
            icon="checkmark-done-circle"
            color={colors.done}
            onPress={markDone}
            loading={updating}
          />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  photo: {
    width: '100%',
    height: 200,
    borderRadius: radius.md,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.text,
  },
  machineryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  machineryText: {
    fontSize: fontSize.md,
    color: colors.textMuted,
    fontWeight: '600',
  },
  description: {
    fontSize: fontSize.md,
    color: colors.text,
  },
  label: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.md,
  },
});
