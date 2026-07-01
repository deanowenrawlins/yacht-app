import React, { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { listTasks } from '../lib/api/tasks';
import { useCurrentBoat } from '../hooks/useCurrentBoat';
import { TaskCard } from '../components/TaskCard';
import { BigButton } from '../components/BigButton';
import { EmptyState } from '../components/EmptyState';
import { colors, fontSize, priorityColor, priorityLabel, radius, spacing } from '../theme/theme';
import type { Task, TaskPriority } from '../types/database';
import type { MainTabParamList, RootStackParamList } from '../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Tasks'>,
  NativeStackScreenProps<RootStackParamList>
>;

const FILTERS: Array<{ key: 'all' | TaskPriority; label: string; color: string }> = [
  { key: 'all', label: 'All', color: colors.textMuted },
  { key: 'critical', label: priorityLabel.critical, color: priorityColor.critical },
  { key: 'soon', label: priorityLabel.soon, color: priorityColor.soon },
  { key: 'can_wait', label: priorityLabel.can_wait, color: priorityColor.can_wait },
];

export function TaskListScreen({ navigation }: Props) {
  const { boat } = useCurrentBoat();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | TaskPriority>('all');

  const load = useCallback(async () => {
    if (!boat) return;
    const data = await listTasks(boat.id);
    setTasks(data.filter((t) => t.priority !== 'done'));
  }, [boat]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load().finally(() => setLoading(false));
    }, [load])
  );

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  const visibleTasks = useMemo(
    () => (filter === 'all' ? tasks : tasks.filter((t) => t.priority === filter)),
    [tasks, filter]
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.filterRow}>
        {FILTERS.map((option) => {
          const selected = filter === option.key;
          return (
            <Pressable
              key={option.key}
              onPress={() => setFilter(option.key)}
              style={[
                styles.filterChip,
                { borderColor: option.color, backgroundColor: selected ? option.color : colors.surface },
              ]}
            >
              <Text style={[styles.filterLabel, { color: selected ? '#fff' : option.color }]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={visibleTasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={<EmptyState icon="clipboard" title="No tasks here" />}
        renderItem={({ item }) => (
          <TaskCard task={item} onPress={() => navigation.navigate('TaskDetail', { taskId: item.id })} />
        )}
      />

      <BigButton label="Add task" icon="add-circle" onPress={() => navigation.navigate('AddTask')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.md,
    gap: spacing.sm,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  filterChip: {
    borderWidth: 2,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
  },
  filterLabel: {
    fontWeight: '700',
    fontSize: fontSize.sm,
  },
  list: {
    flexGrow: 1,
  },
});
