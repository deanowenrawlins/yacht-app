import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, radius, spacing } from '../theme/theme';
import { uploadPhoto } from '../lib/photos';

interface PhotoPickerProps {
  photoUrl: string | null;
  onChange: (url: string | null) => void;
  folder: string;
}

export function PhotoPicker({ photoUrl, onChange, folder }: PhotoPickerProps) {
  const [uploading, setUploading] = useState(false);

  async function pickFrom(source: 'camera' | 'library') {
    const permission =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('Permission needed', `Allow ${source} access to add a photo.`);
      return;
    }

    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync({ quality: 0.6 })
        : await ImagePicker.launchImageLibraryAsync({ quality: 0.6, mediaTypes: ['images'] });

    if (result.canceled || !result.assets?.[0]) return;

    setUploading(true);
    try {
      const url = await uploadPhoto(result.assets[0].uri, folder);
      onChange(url);
    } catch (err) {
      Alert.alert('Upload failed', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setUploading(false);
    }
  }

  function showOptions() {
    Alert.alert('Add photo', undefined, [
      { text: 'Take photo', onPress: () => pickFrom('camera') },
      { text: 'Choose from library', onPress: () => pickFrom('library') },
      ...(photoUrl ? [{ text: 'Remove photo', style: 'destructive' as const, onPress: () => onChange(null) }] : []),
      { text: 'Cancel', style: 'cancel' as const },
    ]);
  }

  return (
    <Pressable onPress={showOptions} style={styles.wrapper}>
      {uploading ? (
        <ActivityIndicator size="large" color={colors.accent} />
      ) : photoUrl ? (
        <Image source={{ uri: photoUrl }} style={styles.image} contentFit="cover" />
      ) : (
        <View style={styles.placeholder}>
          <Ionicons name="camera" size={36} color={colors.textMuted} />
          <Text style={styles.placeholderText}>Add photo</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    height: 180,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  placeholderText: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
});
