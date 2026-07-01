import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { createBoat } from '../lib/api/boats';
import { PhotoPicker } from '../components/PhotoPicker';
import { BigButton } from '../components/BigButton';
import { useCurrentBoat } from '../hooks/useCurrentBoat';
import { colors, fontSize, radius, spacing } from '../theme/theme';

export function AddBoatScreen() {
  const [name, setName] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const { selectBoat } = useCurrentBoat();

  async function save() {
    if (!name.trim()) {
      Alert.alert('Name required', "Give your boat a name.");
      return;
    }
    setSaving(true);
    try {
      const boat = await createBoat(name.trim(), photoUrl);
      selectBoat(boat);
    } catch (err) {
      Alert.alert('Could not save boat', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Boat photo</Text>
      <PhotoPicker photoUrl={photoUrl} onChange={setPhotoUrl} folder="boats" />

      <Text style={styles.label}>Boat name</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Sea Breeze"
        value={name}
        onChangeText={setName}
      />

      <BigButton label="Save boat" icon="checkmark-circle" onPress={save} loading={saving} />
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
    marginBottom: spacing.md,
  },
});
