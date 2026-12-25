-- Migration 000009: M9 active recall sessions and attempts.

create table recall_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  workspace_id uuid references workspaces(id) on delete cascade,
  document_id uuid references documents(id) on delete cascade,
  status text not null default 'active'
    check (status in ('active', 'completed')),
  question_count integer not null default 0 check (question_count >= 0),
  average_score real not null default 0 check (average_score >= 0 and average_score <= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table recall_attempts (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references recall_sessions(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  concept_id uuid references document_concepts(id) on delete set null,
  question_type text not null
    check (question_type in (
      'definition',
      'concept',
      'process',
      'relationship',
      'diagram-reconstruction'
    )),
  prompt text not null,
  expected_answer text not null,
  answer text not null,
  missing_points jsonb not null default '[]'::jsonb,
  feedback text not null,
  score real not null check (score >= 0 and score <= 1),
  correct boolean not null,
  source_ref jsonb not null,
  attempt_number integer not null default 1 check (attempt_number >= 1),
  created_at timestamptz not null default now(),
  unique (session_id, prompt, attempt_number)
);

create trigger set_updated_at_recall_sessions
  before update on recall_sessions
  for each row
  execute function moddatetime (updated_at);

alter table recall_sessions enable row level security;
alter table recall_attempts enable row level security;

create policy recall_sessions_self_access
  on recall_sessions
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy recall_attempts_self_access
  on recall_attempts
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create index recall_sessions_user_id_idx on recall_sessions(user_id);
create index recall_sessions_document_id_idx on recall_sessions(document_id);
create index recall_attempts_session_id_idx on recall_attempts(session_id);
create index recall_attempts_user_id_idx on recall_attempts(user_id);
