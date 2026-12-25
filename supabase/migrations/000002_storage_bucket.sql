-- Migration 000002: Private document storage bucket with RLS.
--
-- Creates a private 'documents' storage bucket for user-uploaded PDFs.
-- RLS policies ensure users can only read/write objects under their own
-- user-id prefix (auth.uid()). No user can access another user's files.

-- Create the private documents bucket (if not already created).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'documents',
  'documents',
  false,
  104857600, -- 100 MB max
  ARRAY['application/pdf', 'image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do nothing;

-- Users can upload objects only under their own user-id folder.
drop policy if exists documents_storage_upload on storage.objects;
create policy documents_storage_upload
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Users can read only their own objects.
drop policy if exists documents_storage_select on storage.objects;
create policy documents_storage_select
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Users can update only their own objects.
drop policy if exists documents_storage_update on storage.objects;
create policy documents_storage_update
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Users can delete only their own objects.
drop policy if exists documents_storage_delete on storage.objects;
create policy documents_storage_delete
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
