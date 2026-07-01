export type TaskPriority = 'critical' | 'soon' | 'can_wait' | 'done';

export interface Boat {
  id: string;
  owner_id: string;
  name: string;
  photo_url: string | null;
  created_at: string;
}

export interface Machinery {
  id: string;
  boat_id: string;
  name: string;
  category: string;
  icon: string;
  photo_url: string | null;
  notes: string | null;
  created_at: string;
}

export interface Task {
  id: string;
  boat_id: string;
  machinery_id: string | null;
  title: string;
  description: string | null;
  priority: TaskPriority;
  due_date: string | null;
  photo_url: string | null;
  completed_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface LogbookEntry {
  id: string;
  boat_id: string;
  task_id: string | null;
  machinery_id: string | null;
  title: string;
  notes: string | null;
  photo_url: string | null;
  completed_at: string;
  completed_by: string | null;
}

