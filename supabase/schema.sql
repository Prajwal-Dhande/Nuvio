-- Nuvio Workspace — Supabase Postgres Schema (Public Demo Workspace)
-- Note: For production multi-tenant auth, replace the demo policies below
-- with strict `TO authenticated` ownership predicates checking `(select auth.uid())`.

grant usage on schema public to anon, authenticated;

-- 1. Team Members (Global Add/Remove Member roster)
create table if not exists public.team_members (
  id text primary key,
  name text not null unique,
  initials text not null,
  color text not null default '#2383E2',
  role text not null default 'Team Member',
  created_at timestamptz not null default now()
);

-- 2. Projects
create table if not exists public.projects (
  id text primary key,
  name text not null,
  color text not null default '#2383E2',
  description text not null default '',
  created_at timestamptz not null default now()
);

-- 3. Multi-assignee Team Tasks (with subtasks & attachments)
create table if not exists public.tasks (
  id text primary key,
  title text not null,
  description text not null default '',
  project_id text references public.projects(id) on delete set null,
  status text not null default 'To Do'
    check (status in ('To Do', 'In Progress', 'Doubt', 'Stuck', 'In Review', 'Done')),
  priority text not null default 'Medium'
    check (priority in ('High', 'Medium', 'Low')),
  assignee_name text not null default 'Prajwal D.',
  assignees jsonb not null default '[]'::jsonb,
  due_date text not null default '2027-01-08',
  recurring text not null default 'None'
    check (recurring in ('None', 'Daily', 'Weekly', 'Monthly')),
  subtasks jsonb not null default '[]'::jsonb,
  attachments jsonb not null default '[]'::jsonb,
  ai_summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tasks_project_id on public.tasks(project_id);
create index if not exists idx_tasks_status on public.tasks(status);

-- 4. Task Group Chat Messages (Real-time multi-member discussions)
create table if not exists public.task_messages (
  id text primary key,
  task_id text not null references public.tasks(id) on delete cascade,
  author text not null,
  initials text not null,
  color text not null default '#2383E2',
  time_label text not null default '',
  kind text not null default 'text'
    check (kind in ('text', 'voice', 'system')),
  text text not null,
  duration text,
  audio_url text,
  flagged boolean not null default false,
  reviewed boolean not null default false,
  is_admin_post boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_task_messages_task_id on public.task_messages(task_id, created_at);

-- 5. Workspace JSONB State Sync (pages, habits, goals, library, calendar, meetings, rules)
create table if not exists public.workspace_state_docs (
  key text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

-- Expose tables to Data API roles
grant select, insert, update, delete on table
  public.team_members,
  public.projects,
  public.tasks,
  public.task_messages,
  public.workspace_state_docs
to anon, authenticated;

-- Enable Row Level Security on every table
alter table public.team_members enable row level security;
alter table public.projects enable row level security;
alter table public.tasks enable row level security;
alter table public.task_messages enable row level security;
alter table public.workspace_state_docs enable row level security;

-- Demo workspace policies (shared workspace; swap to auth.uid() for private multi-tenant auth)
drop policy if exists "demo_team_members_all" on public.team_members;
create policy "demo_team_members_all" on public.team_members
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "demo_projects_all" on public.projects;
create policy "demo_projects_all" on public.projects
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "demo_tasks_all" on public.tasks;
create policy "demo_tasks_all" on public.tasks
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "demo_task_messages_all" on public.task_messages;
create policy "demo_task_messages_all" on public.task_messages
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "demo_workspace_state_docs_all" on public.workspace_state_docs;
create policy "demo_workspace_state_docs_all" on public.workspace_state_docs
  for all to anon, authenticated using (true) with check (true);

-- Enable Realtime broadcasts for live multi-device collaboration
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'team_members'
  ) then
    alter publication supabase_realtime add table public.team_members;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'projects'
  ) then
    alter publication supabase_realtime add table public.projects;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'tasks'
  ) then
    alter publication supabase_realtime add table public.tasks;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'task_messages'
  ) then
    alter publication supabase_realtime add table public.task_messages;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'workspace_state_docs'
  ) then
    alter publication supabase_realtime add table public.workspace_state_docs;
  end if;
end $$;

-- 6. Supabase Storage bucket for real task file & voice note uploads
insert into storage.buckets (id, name, public, file_size_limit)
values ('nuvio-attachments', 'nuvio-attachments', true, 10485760)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit;

drop policy if exists "nuvio_attachments_select" on storage.objects;
create policy "nuvio_attachments_select" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'nuvio-attachments');

drop policy if exists "nuvio_attachments_insert" on storage.objects;
create policy "nuvio_attachments_insert" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'nuvio-attachments');

drop policy if exists "nuvio_attachments_update" on storage.objects;
create policy "nuvio_attachments_update" on storage.objects
  for update to anon, authenticated
  using (bucket_id = 'nuvio-attachments')
  with check (bucket_id = 'nuvio-attachments');

drop policy if exists "nuvio_attachments_delete" on storage.objects;
create policy "nuvio_attachments_delete" on storage.objects
  for delete to anon, authenticated
  using (bucket_id = 'nuvio-attachments');
