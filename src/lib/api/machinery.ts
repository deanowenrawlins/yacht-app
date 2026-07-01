import { supabase } from '../supabase';
import type { Machinery } from '../../types/database';

export async function listMachinery(boatId: string): Promise<Machinery[]> {
  const { data, error } = await supabase
    .from('machinery')
    .select('*')
    .eq('boat_id', boatId)
    .order('name', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export interface NewMachinery {
  boat_id: string;
  name: string;
  category: string;
  icon: string;
  photo_url?: string | null;
  notes?: string | null;
}

export async function createMachinery(input: NewMachinery): Promise<Machinery> {
  const { data, error } = await supabase.from('machinery').insert(input).select('*').single();
  if (error) throw error;
  return data;
}

export async function getMachinery(id: string): Promise<Machinery> {
  const { data, error } = await supabase.from('machinery').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}
