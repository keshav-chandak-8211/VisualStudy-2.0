-- Migration 000003: PDF processing job page tracking.
--
-- Adds tables to track extracted PDF pages and per-page processing job progress.
-- All tables are scoped to auth.uid() and protected by Row Level Security.
-- Drizzle ORM is intentionally not used (D-019): SQL migrations are the single
-- source of truth for schema and RLS.

-- Pages extracted from each processed document.
-- page_number is 1-based within the document.
-- storage_path points at a per-page text artifact in Supabase Storage under
-- the user's private documents bucket.
create table document_pages (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references documents(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  page_number integer not null check (page_number >= 1),
  storage_path text not null,
  char_count integer not null default 0 check (char_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (document_id, page_number)
);

-- Per-page processing job tracking, linked to the document's processing_jobs row.
-- Allows the pipeline to resume at individual page granularity after a failure.
create table processing_job_pages (
  id uuid primary key default gen_random_uuid(),
  processing_job_id uuid not null references processing_jobs(id) on delete cascade,
  page_number integer not null check (page_number >= 1),
  status text not null default 'pending',
  attempt_count integer not null default 0,
  error_message text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (processing_job_id, page_number)
);

-- Auto-manage updated_at columns.
create trigger set_updated_at_document_pages
  before update on document_pages
  for each row
  execute function moddatetime (updated_at);

create trigger set_updated_at_processing_job_pages
  before update on processing_job_pages
  for each row
  execute function moddatetime (updated_at);

-- Row Level Security.
alter table document_pages enable row level security;
alter table processing_job_pages enable row level security;

-- Document pages: users manage only their own pages within owned documents.
create policy document_pages_self_access
  on document_pages
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Processing job pages: users manage only their own pages within owned jobs.
create policy processing_job_pages_self_access
  on processing_job_pages
  for all
  using (
    exists (
      select 1
      from processing_jobs
      where processing_jobs.id = processing_job_pages.processing_job_id
        and processing_jobs.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from processing_jobs
      where processing_jobs.id = processing_job_pages.processing_job_id
        and processing_jobs.user_id = auth.uid()
    )
  );

-- Indexes for common lookup patterns.
create index document_pages_document_id_idx on document_pages(document_id);
create index document_pages_user_id_idx on document_pages(user_id);
create index document_pages_doc_and_page_idx on document_pages(document_id, page_number);
create index processing_job_pages_job_id_idx on processing_job_pages(processing_job_id);
