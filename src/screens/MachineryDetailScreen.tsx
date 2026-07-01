import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { getMachinery } from '../lib/api/machinery';
import { listTasksForMachinery } from '../lib/api/tasks';
import { iconForCategory } from '../lib/machineryIcons';
import { TaskCard } from '../components/TaskCard';
import { BigButton } from '../components/BigButton';
import { EmptyState } from '../components/EmptyState';
import { colors, fontSize, radius, spacing } from '../theme/theme';
import type { Machinery, Task } from '../types/database';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'MachineryDetail'>;

export function MachineryDetailScreen({ route, navigation }: Props) {
  const { machineryId } = route.params;
  const [machinery, setMachinery] = useState<Machinery | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      Promise.all([getMachinery(machineryId), listTasksForMachinery(machineryId)])
        .then(([m, t]) => {
          if (!active) return;
          setMachinery(m);
          setTasks(t);
          navigation.setOptions({ title: m.name });
        })
        .finally(() => active && setLoading(false));
      return () => {
        active = false;
      };
    }, [machineryId, navigation])
  );

  if (loading || !machinery) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {machinery.photo_url ? (
        <Image source={{ uri: machinery.photo_url }} style={styles.photo} contentFit="cover" />
      ) : (
        <View style={[styles.photo, styles.photoPlaceholder]}>
          <Ionicons name={iconForCategory(machinery.category)} size={64} color={colors.accent} />
        </View>
      )}

      <Text style={styles.name}>{machinery.name}</Text>
      {machinery.notes && <Text style={styles.notes}>{machinery.notes}</Text>}

      <BigButton
        label="Add task for this"
        icon="add-circle"
        onPress={() => navigation.navigate('AddTask', { machineryId })}
      />

      <Text style={styles.sectionTitle}>Tasks</Text>
      {tasks.length === 0 ? (
        <EmptyState icon="clipboard" title="No tasks yet" />
      ) : (
        tasks.map((task) => (
          <TaskCard key={task.id} task={task} onPress={() => navigation.navigate('TaskDetail', { taskId: task.id })} />
        ))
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
  photoPlaceholder: {
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.text,
  },
  notes: {
    fontSize: fontSize.md,
    color: colors.textMuted,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.md,
  },
});
