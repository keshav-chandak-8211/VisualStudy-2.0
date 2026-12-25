-- Migration 000005: M7 diagram editor persistence.
--
-- Stores editable diagrams and immutable saved versions. All rows are
-- isolated to the owning authenticated user.

create table diagrams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  workspace_id uuid references workspaces(id) on delete cascade,
  document_id uuid references documents(id) on delete cascade,
  title text not null,
  visual_type text not null check (
    visual_type in (
      'process',
      'classification',
      'comparison',
      'concept-map',
      'timeline',
      'scientific-structure',
      'labelled-diagram',
      'spatial-scene'
    )
  ),
  diagram jsonb not null,
  current_version integer not null default 1 check (current_version >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table diagram_versions (
  id uuid primary key default gen_random_uuid(),
  diagram_id uuid not null references diagrams(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  version_number integer not null check (version_number >= 1),
  label text,
  diagram jsonb not null,
  created_at timestamptz not null default now(),
  unique (diagram_id, version_number)
);

create trigger set_updated_at_diagrams
  before update on diagrams
  for each row
  execute function moddatetime (updated_at);

alter table diagrams enable row level security;
alter table diagram_versions enable row level security;

create policy diagrams_self_access
  on diagrams
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy diagram_versions_self_access
  on diagram_versions
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create index diagrams_user_id_idx on diagrams(user_id);
create index diagrams_workspace_id_idx on diagrams(workspace_id);
create index diagrams_document_id_idx on diagrams(document_id);
create index diagram_versions_diagram_id_idx on diagram_versions(diagram_id);
create index diagram_versions_user_id_idx on diagram_versions(user_id);
