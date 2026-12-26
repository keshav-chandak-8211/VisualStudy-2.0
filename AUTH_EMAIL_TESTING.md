# Supabase Auth Email Testing

## Purpose

Development auth tests must not send confirmation or reset emails to real inboxes.
Hosted Supabase remains configured normally; local Supabase uses Supabase Inbucket/Mailpit.

## Cause of the bounced emails

Development browser QA repeatedly signed up with real Gmail addresses against the hosted development project.
Supabase tried to deliver confirmation emails to those test addresses, creating repeated transactional sends and bounces.
The application also lacked a test-email guard and an explicit local Mailpit workflow.

## Local setup

Supabase CLI local development requires Docker Desktop or Podman.

1. Start Docker Desktop.
2. Configure `.env.local` for local Supabase:

```text
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<local-anon-key>
AI_PROVIDER=mock
```

3. Start local Supabase:

```bash
pnpm dlx supabase start
```

4. Start the app:

```bash
pnpm dev
```

5. Open the local Mailpit UI:

- `http://127.0.0.1:54324`

Use reserved test addresses only:

- `qa@example.com`
- `qa@example.org`
- `qa@example.net`
- `qa@test.local`

## Hosted development setup

Do not use real email addresses for browser automation against hosted development Supabase.

The signup, resend, and reset routes reject real domains in `development` or `test` when `NEXT_PUBLIC_SUPABASE_URL` is hosted.

Production keeps normal real-address behavior.

Email confirmation remains enabled in `supabase/config.toml`.

## Confirmation and reset flows

- Signup: `POST /api/auth/register`
- Resend signup confirmation: `POST /api/auth/resend-confirmation`
- Request password reset: `POST /api/auth/reset-password`
- Complete password reset: `POST /api/auth/reset-password/update`
- Auth callback: `/auth/callback`

All signup/resend/reset buttons disable while their request is in progress to reduce duplicate requests.

## Verification

Run:

```bash
pnpm check
pnpm test -- src/tests/email-testing.test.ts src/tests/auth-flows.test.tsx
```
