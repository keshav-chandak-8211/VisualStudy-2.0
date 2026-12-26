-- Migration 000011: harden cross-table RLS ownership checks.

drop policy if exists documents_self_access on documents;
create policy documents_self_access on documents for all
  using (
    auth.uid() = user_id
    and exists (
      select 1 from workspaces
      where workspaces.id = documents.workspace_id
        and workspaces.user_id = auth.uid()
    )
  )
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from workspaces
      where workspaces.id = documents.workspace_id
        and workspaces.user_id = auth.uid()
    )
  );

drop policy if exists processing_jobs_self_access on processing_jobs;
create policy processing_jobs_self_access on processing_jobs for all
  using (
    auth.uid() = user_id
    and exists (
      select 1 from documents
      where documents.id = processing_jobs.document_id
        and documents.user_id = auth.uid()
    )
  )
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from documents
      where documents.id = processing_jobs.document_id
        and documents.user_id = auth.uid()
    )
  );

drop policy if exists document_pages_self_access on document_pages;
create policy document_pages_self_access on document_pages for all
  using (
    auth.uid() = user_id
    and exists (
      select 1 from documents
      where documents.id = document_pages.document_id
        and documents.user_id = auth.uid()
    )
  )
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from documents
      where documents.id = document_pages.document_id
        and documents.user_id = auth.uid()
    )
  );

drop policy if exists processing_job_pages_self_access on processing_job_pages;
create policy processing_job_pages_self_access on processing_job_pages for all
  using (
    exists (
      select 1 from processing_jobs
      where processing_jobs.id = processing_job_pages.processing_job_id
        and processing_jobs.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from processing_jobs
      where processing_jobs.id = processing_job_pages.processing_job_id
        and processing_jobs.user_id = auth.uid()
    )
  );

drop policy if exists document_chapters_self_access on document_chapters;
create policy document_chapters_self_access on document_chapters for all
  using (auth.uid() = user_id and exists (select 1 from documents where documents.id = document_chapters.document_id and documents.user_id = auth.uid()))
  with check (auth.uid() = user_id and exists (select 1 from documents where documents.id = document_chapters.document_id and documents.user_id = auth.uid()));

drop policy if exists document_sections_self_access on document_sections;
create policy document_sections_self_access on document_sections for all
  using (auth.uid() = user_id and exists (select 1 from documents where documents.id = document_sections.document_id and documents.user_id = auth.uid()))
  with check (auth.uid() = user_id and exists (select 1 from documents where documents.id = document_sections.document_id and documents.user_id = auth.uid()));

drop policy if exists document_topics_self_access on document_topics;
create policy document_topics_self_access on document_topics for all
  using (auth.uid() = user_id and exists (select 1 from documents where documents.id = document_topics.document_id and documents.user_id = auth.uid()))
  with check (auth.uid() = user_id and exists (select 1 from documents where documents.id = document_topics.document_id and documents.user_id = auth.uid()));

drop policy if exists document_concepts_self_access on document_concepts;
create policy document_concepts_self_access on document_concepts for all
  using (auth.uid() = user_id and exists (select 1 from documents where documents.id = document_concepts.document_id and documents.user_id = auth.uid()))
  with check (auth.uid() = user_id and exists (select 1 from documents where documents.id = document_concepts.document_id and documents.user_id = auth.uid()));

drop policy if exists document_concept_relationships_self_access on document_concept_relationships;
create policy document_concept_relationships_self_access on document_concept_relationships for all
  using (exists (select 1 from document_concepts where document_concepts.id = document_concept_relationships.source_concept_id and document_concepts.user_id = auth.uid()))
  with check (
    exists (
      select 1 from document_concepts
      where document_concepts.id = document_concept_relationships.source_concept_id
        and document_concepts.user_id = auth.uid()
    )
    and exists (
      select 1 from document_concepts
      where document_concepts.id = document_concept_relationships.target_concept_id
        and document_concepts.user_id = auth.uid()
    )
  );

drop policy if exists diagrams_self_access on diagrams;
create policy diagrams_self_access on diagrams for all
  using (
    auth.uid() = user_id
    and (document_id is null or exists (select 1 from documents where documents.id = diagrams.document_id and documents.user_id = auth.uid()))
    and (workspace_id is null or exists (select 1 from workspaces where workspaces.id = diagrams.workspace_id and workspaces.user_id = auth.uid()))
  )
  with check (
    auth.uid() = user_id
    and (document_id is null or exists (select 1 from documents where documents.id = diagrams.document_id and documents.user_id = auth.uid()))
    and (workspace_id is null or exists (select 1 from workspaces where workspaces.id = diagrams.workspace_id and workspaces.user_id = auth.uid()))
  );

drop policy if exists diagram_versions_self_access on diagram_versions;
create policy diagram_versions_self_access on diagram_versions for all
  using (auth.uid() = user_id and exists (select 1 from diagrams where diagrams.id = diagram_versions.diagram_id and diagrams.user_id = auth.uid()))
  with check (auth.uid() = user_id and exists (select 1 from diagrams where diagrams.id = diagram_versions.diagram_id and diagrams.user_id = auth.uid()));

drop policy if exists coverage_reports_self_access on coverage_reports;
create policy coverage_reports_self_access on coverage_reports for all
  using (
    auth.uid() = user_id
    and (document_id is null or exists (select 1 from documents where documents.id = coverage_reports.document_id and documents.user_id = auth.uid()))
    and (diagram_id is null or exists (select 1 from diagrams where diagrams.id = coverage_reports.diagram_id and diagrams.user_id = auth.uid()))
  )
  with check (
    auth.uid() = user_id
    and (document_id is null or exists (select 1 from documents where documents.id = coverage_reports.document_id and documents.user_id = auth.uid()))
    and (diagram_id is null or exists (select 1 from diagrams where diagrams.id = coverage_reports.diagram_id and diagrams.user_id = auth.uid()))
  );

drop policy if exists coverage_findings_self_access on coverage_findings;
create policy coverage_findings_self_access on coverage_findings for all
  using (auth.uid() = user_id and exists (select 1 from coverage_reports where coverage_reports.id = coverage_findings.report_id and coverage_reports.user_id = auth.uid()))
  with check (auth.uid() = user_id and exists (select 1 from coverage_reports where coverage_reports.id = coverage_findings.report_id and coverage_reports.user_id = auth.uid()));

drop policy if exists recall_sessions_self_access on recall_sessions;
create policy recall_sessions_self_access on recall_sessions for all
  using (
    auth.uid() = user_id
    and (document_id is null or exists (select 1 from documents where documents.id = recall_sessions.document_id and documents.user_id = auth.uid()))
  )
  with check (
    auth.uid() = user_id
    and (document_id is null or exists (select 1 from documents where documents.id = recall_sessions.document_id and documents.user_id = auth.uid()))
  );

drop policy if exists recall_attempts_self_access on recall_attempts;
create policy recall_attempts_self_access on recall_attempts for all
  using (auth.uid() = user_id and exists (select 1 from recall_sessions where recall_sessions.id = recall_attempts.session_id and recall_sessions.user_id = auth.uid()))
  with check (auth.uid() = user_id and exists (select 1 from recall_sessions where recall_sessions.id = recall_attempts.session_id and recall_sessions.user_id = auth.uid()));

drop policy if exists learning_activity_self_access on learning_activity;
create policy learning_activity_self_access on learning_activity for all
  using (
    auth.uid() = user_id
    and (document_id is null or exists (select 1 from documents where documents.id = learning_activity.document_id and documents.user_id = auth.uid()))
  )
  with check (
    auth.uid() = user_id
    and (document_id is null or exists (select 1 from documents where documents.id = learning_activity.document_id and documents.user_id = auth.uid()))
  );

drop policy if exists chapter_progress_self_access on chapter_progress;
create policy chapter_progress_self_access on chapter_progress for all
  using (auth.uid() = user_id and exists (select 1 from documents where documents.id = chapter_progress.document_id and documents.user_id = auth.uid()))
  with check (auth.uid() = user_id and exists (select 1 from documents where documents.id = chapter_progress.document_id and documents.user_id = auth.uid()));
