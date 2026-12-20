-- Migration 000001: Initial schema for VisualStudy 2.0 M2.
--
-- Cloud-first persistence via Supabase PostgreSQL.
-- All user data is scoped to auth.uid() and protected by Row Level Security.
-- Drizzle ORM is intentionally not used (D-019): SQL migrations are the
-- single source of truth for schema and RLS.

-- Enable extensions required by this schema.
create extension if not exists pgcrypto;

-- Trigger helper to auto-manage updated_at columns.
create function moddatetime() returns trigger
as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Profiles: one per authenticated user.
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Workspaces: owned by a single user.
create table workspaces (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  subject text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Documents: original uploaded textbooks/PDFs, scoped to a workspace.
create table documents (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  storage_path text not null,
  mime_type text not null,
  file_size_bytes bigint not null check (file_size_bytes >= 0),
  page_count integer,
  status text not null default 'uploaded',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Processing jobs: resumable, idempotent PDF processing pipeline tracking.
create table processing_jobs (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references documents(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  stage text not null,
  status text not null default 'pending',
  attempt_count integer not null default 0,
  error_message text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-manage updated_at columns.
create trigger set_updated_at_profiles
  before update on profiles
  for each row
  execute function moddatetime (updated_at);

create trigger set_updated_at_workspaces
  before update on workspaces
  for each row
  execute function moddatetime (updated_at);

create trigger set_updated_at_documents
  before update on documents
  for each row
  execute function moddatetime (updated_at);

create trigger set_updated_at_processing_jobs
  before update on processing_jobs
  for each row
  execute function moddatetime (updated_at);

-- Row Level Security: every table enforces user-specific data isolation.
alter table profiles enable row level security;
alter table workspaces enable row level security;
alter table documents enable row level security;
alter table processing_jobs enable row level security;

-- Profiles: users manage their own row.
create policy profiles_self_access
  on profiles
  for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Workspaces: users manage only their own workspaces.
create policy workspaces_self_access
  on workspaces
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Documents: users manage only their own documents within owned workspaces.
create policy documents_self_access
  on documents
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Processing jobs: users manage only their own jobs within owned documents.
create policy processing_jobs_self_access
  on processing_jobs
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Indexes for common lookup patterns.
create index workspaces_user_id_idx on workspaces(user_id);
create index documents_workspace_id_idx on documents(workspace_id);
create index documents_user_id_idx on documents(user_id);
create index processing_jobs_document_id_idx on processing_jobs(document_id);
create index processing_jobs_user_id_idx on processing_jobs(user_id);
