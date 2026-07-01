import { supabase } from '../supabase';
import type { Task, TaskPriority } from '../../types/database';

const PRIORITY_ORDER: Record<TaskPriority, number> = {
  critical: 0,
  soon: 1,
  can_wait: 2,
  done: 3,
};

function sortByPriority(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
}

export async function listTasks(boatId: string): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('boat_id', boatId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return sortByPriority(data ?? []);
}

export async function listTasksNeedingAttention(boatId: string): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('boat_id', boatId)
    .in('priority', ['critical', 'soon'])
    .order('created_at', { ascending: false });
  if (error) throw error;
  return sortByPriority(data ?? []);
}

export interface NewTask {
  boat_id: string;
  machinery_id?: string | null;
  title: string;
  description?: string | null;
  priority: TaskPriority;
  due_date?: string | null;
  photo_url?: string | null;
}

export async function createTask(input: NewTask): Promise<Task> {
  const { data: userData } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from('tasks')
    .insert({ ...input, created_by: userData.user?.id ?? null })
    .select('*')
    .single();
  if (error) throw error;
  return data;
}

export async function listTasksForMachinery(machineryId: string): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('machinery_id', machineryId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return sortByPriority(data ?? []);
}

export async function getTask(id: string): Promise<Task> {
  const { data, error } = await supabase.from('tasks').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

export async function setTaskPriority(taskId: string, priority: TaskPriority): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .update({ priority })
    .eq('id', taskId)
    .select('*')
    .single();
  if (error) throw error;
  return data;
}
