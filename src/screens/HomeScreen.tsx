import React, { useCallback, useState } from 'react';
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
import { Ionicons } from '@expo/vector-icons';
import { listTasksNeedingAttention } from '../lib/api/tasks';
import { useCurrentBoat } from '../hooks/useCurrentBoat';
import { TaskCard } from '../components/TaskCard';
import { BigButton } from '../components/BigButton';
import { EmptyState } from '../components/EmptyState';
import { colors, fontSize, spacing } from '../theme/theme';
import type { Task } from '../types/database';
import type { MainTabParamList, RootStackParamList } from '../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function HomeScreen({ navigation }: Props) {
  const { boat, clearBoat } = useCurrentBoat();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!boat) return;
    const data = await listTasksNeedingAttention(boat.id);
    setTasks(data);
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

  function switchBoat() {
    clearBoat();
    navigation.getParent()?.navigate('BoatSelect');
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.boatName}>{boat?.name}</Text>
          <Text style={styles.subtitle}>Needs attention</Text>
        </View>
        <Pressable onPress={switchBoat} style={styles.switchButton}>
          <Ionicons name="swap-horizontal" size={20} color={colors.accent} />
          <Text style={styles.switchText}>Switch boat</Text>
        </Pressable>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={colors.accent} style={styles.loader} />
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <EmptyState
              icon="checkmark-done-circle"
              title="Nothing urgent"
              subtitle="Critical and upcoming tasks will show up here."
            />
          }
          renderItem={({ item }) => (
            <TaskCard task={item} onPress={() => navigation.navigate('TaskDetail', { taskId: item.id })} />
          )}
        />
      )}

      <View style={styles.actions}>
        <BigButton
          label="Add task"
          icon="add-circle"
          onPress={() => navigation.navigate('AddTask')}
        />
        <BigButton
          label="Add machinery"
          icon="construct"
          variant="outline"
          onPress={() => navigation.navigate('AddMachinery')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  boatName: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.text,
  },
  subtitle: {
    fontSize: fontSize.md,
    color: colors.textMuted,
  },
  switchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  switchText: {
    color: colors.accent,
    fontWeight: '700',
    fontSize: fontSize.sm,
  },
  loader: {
    marginTop: spacing.xl,
  },
  list: {
    flexGrow: 1,
  },
  actions: {
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
});
