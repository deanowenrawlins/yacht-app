-- Yacht Maintenance App: initial schema
-- One owner per boat for v1. Crew/multi-user sharing can be added later
-- via a boat_members join table without breaking this schema.

create extension if not exists "pgcrypto";

create type task_priority as enum ('critical', 'soon', 'can_wait', 'done');

create table boats (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  photo_url text,
  created_at timestamptz not null default now()
);

create table machinery (
  id uuid primary key default gen_random_uuid(),
  boat_id uuid not null references boats(id) on delete cascade,
  name text not null,
  category text not null default 'other',
  icon text not null default 'cog',
  photo_url text,
  notes text,
  created_at timestamptz not null default now()
);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  boat_id uuid not null references boats(id) on delete cascade,
  machinery_id uuid references machinery(id) on delete set null,
  title text not null,
  description text,
  priority task_priority not null default 'can_wait',
  due_date date,
  photo_url text,
  completed_at timestamptz,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table logbook_entries (
  id uuid primary key default gen_random_uuid(),
  boat_id uuid not null references boats(id) on delete cascade,
  task_id uuid references tasks(id) on delete set null,
  machinery_id uuid references machinery(id) on delete set null,
  title text not null,
  notes text,
  photo_url text,
  completed_at timestamptz not null default now(),
  completed_by uuid references auth.users(id)
);

create index tasks_boat_id_idx on tasks(boat_id);
create index tasks_machinery_id_idx on tasks(machinery_id);
create index machinery_boat_id_idx on machinery(boat_id);
create index logbook_entries_boat_id_idx on logbook_entries(boat_id);

-- Keep updated_at current on every task edit.
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger tasks_set_updated_at
before update on tasks
for each row execute function set_updated_at();

-- Auto-log: whenever a task's priority flips to 'done', drop a logbook
-- entry and stamp completed_at. This is what makes the logbook
-- "automatic" from the user's point of view.
create or replace function log_completed_task()
returns trigger language plpgsql as $$
begin
  if new.priority = 'done' and old.priority is distinct from 'done' then
    new.completed_at = now();
    insert into logbook_entries (boat_id, task_id, machinery_id, title, notes, photo_url, completed_by)
    values (new.boat_id, new.id, new.machinery_id, new.title, new.description, new.photo_url, auth.uid());
  elsif new.priority is distinct from 'done' and old.priority = 'done' then
    -- Reopening a task removes its auto-generated logbook entry.
    new.completed_at = null;
    delete from logbook_entries where task_id = new.id;
  end if;
  return new;
end;
$$;

create trigger tasks_log_completed
before update on tasks
for each row execute function log_completed_task();

-- Row Level Security: a user can only see/manage boats they own,
-- and everything hanging off those boats.
alter table boats enable row level security;
alter table machinery enable row level security;
alter table tasks enable row level security;
alter table logbook_entries enable row level security;

create policy "Owners can manage their boats"
  on boats for all
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy "Owners can manage machinery on their boats"
  on machinery for all
  using (boat_id in (select id from boats where owner_id = auth.uid()))
  with check (boat_id in (select id from boats where owner_id = auth.uid()));

create policy "Owners can manage tasks on their boats"
  on tasks for all
  using (boat_id in (select id from boats where owner_id = auth.uid()))
  with check (boat_id in (select id from boats where owner_id = auth.uid()));

create policy "Owners can view logbook entries on their boats"
  on logbook_entries for select
  using (boat_id in (select id from boats where owner_id = auth.uid()));

create policy "Owners can insert logbook entries on their boats"
  on logbook_entries for insert
  with check (boat_id in (select id from boats where owner_id = auth.uid()));

-- Storage: one bucket for all photos (boats/machinery/tasks/logbook),
-- organized by path prefix, e.g. "boats/<boat_id>/<file>".
insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do nothing;

create policy "Authenticated users can upload photos"
  on storage.objects for insert
  with check (bucket_id = 'photos' and auth.role() = 'authenticated');

create policy "Authenticated users can update their photos"
  on storage.objects for update
  using (bucket_id = 'photos' and auth.role() = 'authenticated');

create policy "Authenticated users can delete their photos"
  on storage.objects for delete
  using (bucket_id = 'photos' and auth.role() = 'authenticated');

create policy "Anyone can view photos"
  on storage.objects for select
  using (bucket_id = 'photos');
