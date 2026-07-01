import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { createMachinery } from '../lib/api/machinery';
import { useCurrentBoat } from '../hooks/useCurrentBoat';
import { PhotoPicker } from '../components/PhotoPicker';
import { BigButton } from '../components/BigButton';
import { MACHINERY_CATEGORIES } from '../lib/machineryIcons';
import { colors, fontSize, radius, spacing } from '../theme/theme';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'AddMachinery'>;

export function AddMachineryScreen({ navigation }: Props) {
  const { boatId } = useCurrentBoat();
  const [name, setName] = useState('');
  const [category, setCategory] = useState(MACHINERY_CATEGORIES[0].key);
  const [notes, setNotes] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!boatId) return;
    if (!name.trim()) {
      Alert.alert('Name required', 'Give this item a name.');
      return;
    }
    setSaving(true);
    try {
      const categoryOption = MACHINERY_CATEGORIES.find((c) => c.key === category)!;
      await createMachinery({
        boat_id: boatId,
        name: name.trim(),
        category,
        icon: categoryOption.icon,
        photo_url: photoUrl,
        notes: notes.trim() || null,
      });
      navigation.goBack();
    } catch (err) {
      Alert.alert('Could not save', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Photo</Text>
      <PhotoPicker photoUrl={photoUrl} onChange={setPhotoUrl} folder="machinery" />

      <Text style={styles.label}>Name</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Port engine"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Category</Text>
      <View style={styles.categoryGrid}>
        {MACHINERY_CATEGORIES.map((option) => {
          const selected = category === option.key;
          return (
            <Pressable
              key={option.key}
              onPress={() => setCategory(option.key)}
              style={[styles.categoryChip, selected && styles.categoryChipSelected]}
            >
              <Ionicons name={option.icon} size={22} color={selected ? '#fff' : colors.accent} />
              <Text style={[styles.categoryLabel, selected && styles.categoryLabelSelected]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.label}>Notes (optional)</Text>
      <TextInput
        style={[styles.input, styles.notesInput]}
        placeholder="Model, serial number, install date…"
        value={notes}
        onChangeText={setNotes}
        multiline
      />

      <BigButton label="Save machinery" icon="checkmark-circle" onPress={save} loading={saving} />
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
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 2,
    borderColor: colors.accent,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  categoryChipSelected: {
    backgroundColor: colors.accent,
  },
  categoryLabel: {
    color: colors.accent,
    fontWeight: '600',
    fontSize: fontSize.sm,
  },
  categoryLabelSelected: {
    color: '#fff',
  },
});
