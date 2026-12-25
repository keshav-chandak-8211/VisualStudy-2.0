-- Migration 000010: M10 progress and learning activity.

create table learning_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  workspace_id uuid references workspaces(id) on delete cascade,
  document_id uuid references documents(id) on delete cascade,
  activity_type text not null
    check (activity_type in ('upload', 'visual-edit', 'coverage-check', 'recall')),
  title text not null,
  detail text,
  occurred_at timestamptz not null default now()
);

create table chapter_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  workspace_id uuid references workspaces(id) on delete cascade,
  document_id uuid not null references documents(id) on delete cascade,
  chapter_id uuid references document_chapters(id) on delete cascade,
  chapter_status text not null default 'ready'
    check (chapter_status in ('processing', 'ready', 'needs-revision')),
  coverage_percent integer not null default 0 check (coverage_percent >= 0 and coverage_percent <= 100),
  recall_average real not null default 0 check (recall_average >= 0 and recall_average <= 1),
  recall_attempt_count integer not null default 0 check (recall_attempt_count >= 0),
  last_activity_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (document_id, chapter_id)
);

create trigger set_updated_at_chapter_progress
  before update on chapter_progress
  for each row
  execute function moddatetime (updated_at);

alter table learning_activity enable row level security;
alter table chapter_progress enable row level security;

create policy learning_activity_self_access
  on learning_activity
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy chapter_progress_self_access
  on chapter_progress
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create index learning_activity_user_id_idx on learning_activity(user_id);
create index learning_activity_occurred_at_idx on learning_activity(occurred_at desc);
create index chapter_progress_user_id_idx on chapter_progress(user_id);
create index chapter_progress_document_id_idx on chapter_progress(document_id);
