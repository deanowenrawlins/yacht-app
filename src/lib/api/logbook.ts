import { supabase } from '../supabase';
import type { LogbookEntry } from '../../types/database';

export async function listLogbookEntries(boatId: string): Promise<LogbookEntry[]> {
  const { data, error } = await supabase
    .from('logbook_entries')
    .select('*')
    .eq('boat_id', boatId)
    .order('completed_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}
