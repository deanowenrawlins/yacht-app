import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { listBoats } from '../lib/api/boats';
import { useCurrentBoat } from '../hooks/useCurrentBoat';
import { supabase } from '../lib/supabase';
import { BigButton } from '../components/BigButton';
import { EmptyState } from '../components/EmptyState';
import { colors, fontSize, radius, spacing } from '../theme/theme';
import type { Boat } from '../types/database';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'BoatSelect'>;

export function BoatSelectScreen({ navigation }: Props) {
  const [boats, setBoats] = useState<Boat[]>([]);
  const [loading, setLoading] = useState(true);
  const { selectBoat } = useCurrentBoat();

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      listBoats()
        .then((data) => active && setBoats(data))
        .finally(() => active && setLoading(false));
      return () => {
        active = false;
      };
    }, [])
  );

  function openBoat(boat: Boat) {
    selectBoat(boat);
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
      <Text style={styles.header}>Your boats</Text>
      <FlatList
        data={boats}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState icon="boat" title="No boats yet" subtitle="Add your first boat to get started." />
        }
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => openBoat(item)}>
            {item.photo_url ? (
              <Image source={{ uri: item.photo_url }} style={styles.photo} contentFit="cover" />
            ) : (
              <View style={[styles.photo, styles.photoPlaceholder]}>
                <Ionicons name="boat" size={36} color={colors.accent} />
              </View>
            )}
            <Text style={styles.name}>{item.name}</Text>
            <Ionicons name="chevron-forward" size={24} color={colors.textMuted} />
          </Pressable>
        )}
      />
      <View style={styles.footer}>
        <BigButton label="Add a boat" icon="add-circle" onPress={() => navigation.navigate('AddBoat')} />
        <Text style={styles.signOut} onPress={() => supabase.auth.signOut()}>
          Sign out
        </Text>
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
  header: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.text,
    marginBottom: spacing.md,
  },
  list: {
    flexGrow: 1,
    paddingBottom: spacing.md,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    gap: spacing.md,
  },
  photo: {
    width: 64,
    height: 64,
    borderRadius: radius.sm,
  },
  photoPlaceholder: {
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    flex: 1,
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.text,
  },
  footer: {
    gap: spacing.md,
  },
  signOut: {
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
});
