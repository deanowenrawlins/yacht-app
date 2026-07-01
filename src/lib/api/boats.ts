import { supabase } from '../supabase';
import type { Boat } from '../../types/database';

export async function listBoats(): Promise<Boat[]> {
  const { data, error } = await supabase.from('boats').select('*').order('created_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createBoat(name: string, photoUrl?: string | null): Promise<Boat> {
  const { data: userData } = await supabase.auth.getUser();
  const ownerId = userData.user?.id;
  if (!ownerId) throw new Error('Not signed in');

  const { data, error } = await supabase
    .from('boats')
    .insert({ name, photo_url: photoUrl ?? null, owner_id: ownerId })
    .select('*')
    .single();
  if (error) throw error;
  return data;
}
