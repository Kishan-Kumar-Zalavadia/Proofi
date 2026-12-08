# Proofi Hub — Setup Required Values

No credentials are included here. Copy `.env.example` to `.env.local` and enter the actual values locally; `.env.local` is ignored by Git.

## Environment values

| Setting | Required? | Purpose | Obtain it from | Enter it in | Format / secret? |
|---|---|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes for persistence/auth | Supabase project endpoint | Supabase Dashboard → Project Settings → API | `.env.local` | `https://<ref>.supabase.co`; public |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes for browser client | RLS-protected Supabase access | Supabase Dashboard → Project Settings → API → Publishable key (or legacy anon) | `.env.local` | Public key; never use service role here |
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical app URL and auth return target | Local or deployed app URL | `.env.local` and hosting environment | `http://localhost:3000`; public |

## Google OAuth and application URLs

| Setting | Required? | Purpose | Obtain it from | Enter it in | Format / secret? |
|---|---|---|---|---|---|
| Google OAuth Client ID | Only if enabling Google sign-in | Identifies the Google web OAuth client | Google Cloud Console → APIs & Services → Credentials | Supabase → Authentication → Providers → Google | Google client ID string; public identifier |
| Google OAuth Client Secret | Only if enabling Google sign-in | Authenticates the OAuth client | Google Cloud Console → APIs & Services → Credentials | Supabase → Authentication → Providers → Google only | Secret; never app env/source control |
| Supabase provider callback URL | Required for Google sign-in | Google sends the OAuth response back to Supabase Auth | Copy the exact URL shown in Supabase → Authentication → Providers → Google | Google Cloud Console → OAuth client → Authorized redirect URIs | Typically `https://<project-ref>.supabase.co/auth/v1/callback`; verify/copy from your project, do not construct |
| App auth return path | Required for app login | Returns Supabase Auth to the implemented callback handler | Implemented route `/auth/callback` | Supabase Auth → URL Configuration → Allowed Redirect URLs | Add exact local and production origins/paths, including `http://localhost:3000/**` during development |
| Storage buckets | Created by migration; no manual value | Private credential uploads and avatars | `supabase/migrations/0001_initial.sql` | Created automatically when migration is applied | `credential-files` (10 MB; JPG/PNG/WebP/PDF) and `avatars` (5 MB; JPG/PNG/WebP); private buckets |

## Other manual values

| Setting | Required? | Purpose | Obtain it from | Enter it in | Format / secret? |
|---|---|---|---|---|---|
| Supabase database password | Optional when applying SQL in Dashboard; may be requested by Supabase CLI | CLI database authentication | Supabase project Database Settings | Supabase CLI secure prompt only; never source or `.env.local` | Secret |

No service-role key is required by this implementation. Google client values are entered only in Supabase Auth provider settings, never in app environment variables.

## Supabase and Google actions

1. Create a Supabase project, then copy the project URL and publishable key into `.env.local`.
2. Apply `supabase/migrations/0001_initial.sql` in Supabase Dashboard → SQL Editor, or with the Supabase CLI (`supabase db push` after linking the project).
3. The migration creates private `credential-files` and `avatars` buckets and their owner/public-read policies. No manual bucket creation is needed; verify both buckets and policies in Storage.
4. In Supabase Authentication → URL Configuration, set Site URL to your app URL and add `http://localhost:3000/**` plus the production app URL pattern as allowed redirects.
5. For Google: create a Google Cloud project; configure the OAuth consent screen; create a Web application OAuth client. Add the exact callback shown in Supabase Authentication → Providers → Google under Google Authorized redirect URIs (Supabase callback is `https://<project-ref>.supabase.co/auth/v1/callback`). Put the client ID and secret in the Supabase Google provider form. Enable Google and save.
6. Run locally with `npm run dev`; create an account and verify profile row creation. Register the production redirect URL in Supabase before testing hosted login.


## Deployment

Deploy this Next.js app to a host such as Vercel and connect the repository. Add the three application environment variables above. Set `NEXT_PUBLIC_SITE_URL` to the deployed origin, then add that origin to Supabase Auth allowed redirects. Apply the migration to the production Supabase project and verify sign-in, a public slug, public assets and private file access. Free-tier quotas and inactivity limits apply; no unlimited-free hosting is promised.
