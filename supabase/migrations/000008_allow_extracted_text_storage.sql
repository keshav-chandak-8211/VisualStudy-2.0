-- Migration 000008: permit persisted extracted PDF page text artifacts.

update storage.buckets
set allowed_mime_types = array[
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'text/plain'
]
where id = 'documents';
