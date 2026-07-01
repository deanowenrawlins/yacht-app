import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { createTask } from '../lib/api/tasks';
import { listMachinery } from '../lib/api/machinery';
import { useCurrentBoat } from '../hooks/useCurrentBoat';
import { PhotoPicker } from '../components/PhotoPicker';
import { PrioritySelector } from '../components/PrioritySelector';
import { BigButton } from '../components/BigButton';
import { colors, fontSize, radius, spacing } from '../theme/theme';
import type { Machinery, TaskPriority } from '../types/database';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'AddTask'>;

export function AddTaskScreen({ route, navigation }: Props) {
  const { boatId } = useCurrentBoat();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('can_wait');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [machineryList, setMachineryList] = useState<Machinery[]>([]);
  const [machineryId, setMachineryId] = useState<string | null>(route.params?.machineryId ?? null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (boatId) listMachinery(boatId).then(setMachineryList);
  }, [boatId]);

  async function save() {
    if (!boatId) return;
    if (!title.trim()) {
      Alert.alert('Title required', 'What needs to be done?');
      return;
    }
    setSaving(true);
    try {
      await createTask({
        boat_id: boatId,
        machinery_id: machineryId,
        title: title.trim(),
        description: description.trim() || null,
        priority,
        photo_url: photoUrl,
      });
      navigation.goBack();
    } catch (err) {
      Alert.alert('Could not save task', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Photo (optional)</Text>
      <PhotoPicker photoUrl={photoUrl} onChange={setPhotoUrl} folder="tasks" />

      <Text style={styles.label}>What needs doing?</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Replace fuel filter"
        value={title}
        onChangeText={setTitle}
      />

      <Text style={styles.label}>Priority</Text>
      <PrioritySelector value={priority} onChange={setPriority} />

      {machineryList.length > 0 && (
        <>
          <Text style={styles.label}>Machinery (optional)</Text>
          <View style={styles.chipRow}>
            <Pressable
              onPress={() => setMachineryId(null)}
              style={[styles.chip, !machineryId && styles.chipSelected]}
            >
              <Text style={[styles.chipLabel, !machineryId && styles.chipLabelSelected]}>None</Text>
            </Pressable>
            {machineryList.map((item) => {
              const selected = machineryId === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setMachineryId(item.id)}
                  style={[styles.chip, selected && styles.chipSelected]}
                >
                  <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>
                    {item.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </>
      )}

      <Text style={styles.label}>Notes (optional)</Text>
      <TextInput
        style={[styles.input, styles.notesInput]}
        placeholder="Any extra detail…"
        value={description}
        onChangeText={setDescription}
        multiline
      />

      <BigButton label="Save task" icon="checkmark-circle" onPress={save} loading={saving} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  label: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.sm,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: fontSize.md,
    marginBottom: spacing.sm,
  },
  notesInput: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  chip: {
    borderWidth: 2,
    borderColor: colors.accent,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  chipSelected: {
    backgroundColor: colors.accent,
  },
  chipLabel: {
    color: colors.accent,
    fontWeight: '600',
    fontSize: fontSize.sm,
  },
  chipLabelSelected: {
    color: '#fff',
  },
});
