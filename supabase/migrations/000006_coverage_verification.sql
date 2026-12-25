-- Migration 000006: M8 coverage verification.
--
-- Stores source-to-learning coverage reports and auditable concept findings.
-- Reports become stale when their diagram version differs from the current
-- diagram version.

create table coverage_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  workspace_id uuid references workspaces(id) on delete cascade,
  document_id uuid references documents(id) on delete cascade,
  diagram_id uuid references diagrams(id) on delete cascade,
  diagram_version integer not null default 1 check (diagram_version >= 1),
  report_version integer not null default 1 check (report_version >= 1),
  status text not null check (status in ('covered', 'partial', 'missing')),
  covered_count integer not null default 0 check (covered_count >= 0),
  partial_count integer not null default 0 check (partial_count >= 0),
  missing_count integer not null default 0 check (missing_count >= 0),
  summary text not null,
  stale boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table coverage_findings (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references coverage_reports(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  concept_id uuid references document_concepts(id) on delete set null,
  concept_title text not null,
  status text not null check (status in ('covered', 'partial', 'missing')),
  explanation text not null,
  missing_details jsonb not null default '[]'::jsonb,
  evidence jsonb not null default '[]'::jsonb,
  source_ref jsonb not null,
  score real not null default 0 check (score >= 0 and score <= 1),
  created_at timestamptz not null default now()
);

create trigger set_updated_at_coverage_reports
  before update on coverage_reports
  for each row
  execute function moddatetime (updated_at);

alter table coverage_reports enable row level security;
alter table coverage_findings enable row level security;

create policy coverage_reports_self_access
  on coverage_reports
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy coverage_findings_self_access
  on coverage_findings
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create index coverage_reports_diagram_id_idx on coverage_reports(diagram_id);
create index coverage_reports_document_id_idx on coverage_reports(document_id);
create index coverage_reports_user_id_idx on coverage_reports(user_id);
create index coverage_findings_report_id_idx on coverage_findings(report_id);
create index coverage_findings_concept_id_idx on coverage_findings(concept_id);
