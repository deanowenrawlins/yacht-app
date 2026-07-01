import * as FileSystem from 'expo-file-system/legacy';
import { decode } from 'base64-arraybuffer';
import { supabase, PHOTOS_BUCKET } from './supabase';

/**
 * Uploads a photo picked from the device (local file:// uri) to the
 * `photos` bucket under the given folder, and returns its public URL.
 */
export async function uploadPhoto(localUri: string, folder: string): Promise<string> {
  const extMatch = localUri.match(/\.(\w+)$/);
  const ext = extMatch ? extMatch[1] : 'jpg';
  const path = `${folder}/${Date.now()}.${ext}`;

  const base64 = await FileSystem.readAsStringAsync(localUri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const { error } = await supabase.storage
    .from(PHOTOS_BUCKET)
    .upload(path, decode(base64), {
      contentType: `image/${ext === 'jpg' ? 'jpeg' : ext}`,
      upsert: false,
    });

  if (error) throw error;

  const { data } = supabase.storage.from(PHOTOS_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
