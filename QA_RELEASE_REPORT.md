# VisualStudy 2.0 — Local QA and Release Readiness Report

**Date:** 2026-12-26

## Summary

Local development QA passed for the core routes and isolated test accounts. Real-provider AI validation and public staging deployment remain blocked by missing credentials/authentication.

## Browser QA

- Login: passed with a confirmed development test account.
- Signup: route now returns HTTP 200 and distinguishes email confirmation from an immediate session.
- Email confirmation: Supabase created an unconfirmed test user; confirmation UI displays the verification requirement.
- Workspace creation: tested through the real dashboard and `/api/workspaces`; a QA workspace was created.
- Workspace listing: the dashboard now renders real Supabase workspaces instead of prototype fixtures.
- PDF upload: NCERT `jesc106.pdf` processed successfully; 13 pages, extract/structure/analyze completed.
- Recall: question generation, answer submission, feedback, missing points, and retry controls loaded.
- Dashboard progress: overall coverage, recall average, revision count, and chapter progress rendered.
- Logout: logout control calls `/api/auth/logout` and redirects to login.
- Mobile: `/workspace` passed at 390px with no horizontal overflow after hiding desktop-only header actions.
- Logout conflict: duplicate `/auth/logout` route/page was removed.
- Login hydration: confirmation banner hydration mismatch was fixed with `useSearchParams` and Suspense.

## Console and API Checks

- Login API: HTTP 200.
- Register API: HTTP 200 and `requiresEmailConfirmation` response.
- Workspace API: HTTP 200.
- Recall session/attempt APIs: HTTP 201/200.
- Upload API: HTTP 200 after processing.
- Progress API: HTTP 200.
- Logout API: HTTP 200.

## Real-Provider AI Status

OpenCode Zen is configured locally through the OpenAI-compatible provider with DeepSeek V4 Pro. The approved NCERT chapter call returned HTTP 402, so no real-provider chapter coverage or semantic-answer accuracy results were produced. Real-provider validation remains blocked by provider billing.

The deterministic representative tests pass, but they do not prove real-provider educational accuracy.

Provider-independent M13 checks verified local NCERT page traceability, relationship persistence mapping, mock diagram source references, and mock recall source references. These checks do not replace real-provider educational validation.

## Security and Regression Status

- Six reviewed security fixes remain implemented.
- Cross-table RLS migration `000011` is applied and policy expressions were inspected.
- Workspace ownership is verified before upload.
- PDF page omissions fail the processing stage.
- Recall expected answers are derived from server-side owned concepts.
- Concept relationships are persisted with concept UUID mapping.

## Release Blockers

1. Configure `AI_PROVIDER`, `AI_MODEL`, and the selected real-provider key.
2. Run measurable real-provider CBSE accuracy evaluation.
3. Authenticate Vercel CLI.
4. Link/create a staging Vercel project.
5. Configure staging environment variables and Supabase redirect URLs.
6. Run staging authentication, PDF upload, RLS, isolation, and recall tests.
7. Only then begin production deployment.
