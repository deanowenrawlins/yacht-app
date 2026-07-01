import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { listLogbookEntries } from '../lib/api/logbook';
import { useCurrentBoat } from '../hooks/useCurrentBoat';
import { EmptyState } from '../components/EmptyState';
import { colors, fontSize, radius, spacing } from '../theme/theme';
import type { LogbookEntry } from '../types/database';
import type { MainTabParamList } from '../navigation/types';

type Props = BottomTabScreenProps<MainTabParamList, 'Logbook'>;

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function LogbookScreen(_props: Props) {
  const { boat } = useCurrentBoat();
  const [entries, setEntries] = useState<LogbookEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!boat) return;
    setEntries(await listLogbookEntries(boat.id));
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
      <Text style={styles.header}>Logbook</Text>
      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <EmptyState
            icon="book"
            title="No completed tasks yet"
            subtitle="Finished tasks are logged here automatically."
          />
        }
        renderItem={({ item }) => (
          <View style={styles.entry}>
            {item.photo_url ? (
              <Image source={{ uri: item.photo_url }} style={styles.thumb} contentFit="cover" />
            ) : (
              <View style={[styles.thumb, styles.thumbPlaceholder]} />
            )}
            <View style={styles.entryBody}>
              <Text style={styles.entryTitle}>{item.title}</Text>
              <Text style={styles.entryDate}>{formatDate(item.completed_at)}</Text>
              {item.notes && <Text style={styles.entryNotes}>{item.notes}</Text>}
            </View>
          </View>
        )}
      />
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
  header: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.text,
    marginBottom: spacing.md,
  },
  list: {
    flexGrow: 1,
  },
  entry: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    gap: spacing.sm,
    borderLeftWidth: 8,
    borderLeftColor: colors.done,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: radius.sm,
  },
  thumbPlaceholder: {
    backgroundColor: colors.background,
  },
  entryBody: {
    flex: 1,
    gap: 2,
  },
  entryTitle: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.text,
  },
  entryDate: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  entryNotes: {
    fontSize: fontSize.sm,
    color: colors.text,
  },
});
