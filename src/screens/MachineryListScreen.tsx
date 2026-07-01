import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { listMachinery } from '../lib/api/machinery';
import { useCurrentBoat } from '../hooks/useCurrentBoat';
import { MachineryCard } from '../components/MachineryCard';
import { BigButton } from '../components/BigButton';
import { EmptyState } from '../components/EmptyState';
import { colors, spacing } from '../theme/theme';
import type { Machinery } from '../types/database';
import type { MainTabParamList, RootStackParamList } from '../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Machinery'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function MachineryListScreen({ navigation }: Props) {
  const { boat } = useCurrentBoat();
  const [items, setItems] = useState<Machinery[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!boat) return;
    setItems(await listMachinery(boat.id));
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

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <EmptyState
            icon="construct"
            title="No machinery yet"
            subtitle="Add engines, pumps, generators and more."
          />
        }
        renderItem={({ item }) => (
          <MachineryCard
            item={item}
            onPress={() => navigation.navigate('MachineryDetail', { machineryId: item.id })}
          />
        )}
      />
      <View style={styles.footer}>
        <BigButton label="Add machinery" icon="add-circle" onPress={() => navigation.navigate('AddMachinery')} />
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
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  list: {
    flexGrow: 1,
  },
  footer: {
    paddingTop: spacing.sm,
  },
});
