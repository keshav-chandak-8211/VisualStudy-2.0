-- Migration 000004: M5 educational structure tables.
--
-- Adds tables for chapter/section/topic/concept extraction and
-- relationship tracking. All tables are scoped to auth.uid() and
-- protected by Row Level Security. Drizzle ORM is intentionally not
-- used (D-019): SQL migrations are the single source of truth.

-- Chapters: top-level hierarchical divisions of a document.
create table document_chapters (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references documents(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  chapter_number integer not null check (chapter_number >= 1),
  title text not null,
  page_number integer not null check (page_number >= 1),
  confidence real not null default 0.5 check (confidence >= 0 and confidence <= 1),
  source_span_start integer,
  source_span_end integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (document_id, chapter_number)
);

-- Sections: subdivisions within a chapter.
create table document_sections (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references documents(id) on delete cascade,
  chapter_id uuid references document_chapters(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  section_number integer not null check (section_number >= 1),
  title text not null,
  page_number integer not null check (page_number >= 1),
  confidence real not null default 0.5 check (confidence >= 0 and confidence <= 1),
  source_span_start integer,
  source_span_end integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (document_id, section_number)
);

-- Topics: atomic educational units within a section.
create table document_topics (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references documents(id) on delete cascade,
  section_id uuid references document_sections(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  topic_number integer not null check (topic_number >= 1),
  name text not null,
  description text,
  page_number integer not null check (page_number >= 1),
  confidence real not null default 0.5 check (confidence >= 0 and confidence <= 1),
  source_span_start integer,
  source_span_end integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (document_id, topic_number)
);

-- Concepts: examinable concepts extracted from topic text.
-- concept_type: definition | process | classification | comparison | relationship
create table document_concepts (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references documents(id) on delete cascade,
  topic_id uuid references document_topics(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  concept_number integer not null check (concept_number >= 1),
  concept_type text not null,
  title text not null,
  content text not null,
  page_number integer not null check (page_number >= 1),
  confidence real not null default 0.5 check (confidence >= 0 and confidence <= 1),
  source_span_start integer,
  source_span_end integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint document_concepts_concept_type_check check (concept_type in ('definition', 'process', 'classification', 'comparison', 'relationship')),
  unique (document_id, concept_number)
);

-- Concept relationships: how concepts relate to each other.
create table document_concept_relationships (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references documents(id) on delete cascade,
  source_concept_id uuid references document_concepts(id) on delete cascade,
  target_concept_id uuid references document_concepts(id) on delete cascade,
  relationship_type text not null,
  confidence real not null default 0.5 check (confidence >= 0 and confidence <= 1),
  source_span_start integer,
  source_span_end integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-manage updated_at columns.
create trigger set_updated_at_document_chapters
  before update on document_chapters
  for each row
  execute function moddatetime (updated_at);

create trigger set_updated_at_document_sections
  before update on document_sections
  for each row
  execute function moddatetime (updated_at);

create trigger set_updated_at_document_topics
  before update on document_topics
  for each row
  execute function moddatetime (updated_at);

create trigger set_updated_at_document_concepts
  before update on document_concepts
  for each row
  execute function moddatetime (updated_at);

create trigger set_updated_at_document_concept_relationships
  before update on document_concept_relationships
  for each row
  execute function moddatetime (updated_at);

-- Row Level Security.
alter table document_chapters enable row level security;
alter table document_sections enable row level security;
alter table document_topics enable row level security;
alter table document_concepts enable row level security;
alter table document_concept_relationships enable row level security;

-- Policies: users manage only their own rows within owned documents.
create policy document_chapters_self_access
  on document_chapters
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy document_sections_self_access
  on document_sections
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy document_topics_self_access
  on document_topics
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy document_concepts_self_access
  on document_concepts
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy document_concept_relationships_self_access
  on document_concept_relationships
  for all
  using (
    exists (
      select 1
      from document_concepts
      where document_concepts.id = document_concept_relationships.source_concept_id
        and document_concepts.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from document_concepts
      where document_concepts.id = document_concept_relationships.source_concept_id
        and document_concepts.user_id = auth.uid()
    )
  );

-- Indexes for common lookup patterns.
create index document_chapters_document_id_idx on document_chapters(document_id);
create index document_chapters_user_id_idx on document_chapters(user_id);
create index document_sections_document_id_idx on document_sections(document_id);
create index document_sections_chapter_id_idx on document_sections(chapter_id);
create index document_sections_user_id_idx on document_sections(user_id);
create index document_topics_document_id_idx on document_topics(document_id);
create index document_topics_section_id_idx on document_topics(section_id);
create index document_topics_user_id_idx on document_topics(user_id);
create index document_concepts_document_id_idx on document_concepts(document_id);
create index document_concepts_topic_id_idx on document_concepts(topic_id);
create index document_concepts_user_id_idx on document_concepts(user_id);
create index document_concept_relationships_source_concept_idx on document_concept_relationships(source_concept_id);
create index document_concept_relationships_target_concept_idx on document_concept_relationships(target_concept_id);
