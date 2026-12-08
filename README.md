# Proofi Hub

Collect professional certificates and digital badges, choose what to share, and give visitors one public profile link.

## Quick start

1. Use Node.js 20.9 or newer.
2. Copy `.env.example` to `.env.local` and add your Supabase project URL and publishable key.
3. Apply [`supabase/migrations/0001_initial.sql`](supabase/migrations/0001_initial.sql) in the Supabase SQL Editor.
4. Run `npm install`, then `npm run dev` and open `http://localhost:3000`.

The complete value register is [`SETUP_REQUIRED_VALUES.md`](SETUP_REQUIRED_VALUES.md). The service setup walkthrough is [`docs/SETUP_GUIDE.md`](docs/SETUP_GUIDE.md).

## Checks

- `npm test` — URL and provider image safety tests.
- `npm run typecheck` — generate Next route types and run TypeScript.
- `npm run lint` — ESLint.
- `npm run build` — production build.

## Integrations

The app uses Supabase Auth, Postgres Row Level Security, and private Storage. Google OAuth is configured in Supabase after creating an OAuth client. Local AI calls go directly from the browser to Ollama on loopback; no cloud model fallback exists. Public imports are best-effort and only use public provider data; GitHub currently reports that it has no stable public badge feed and offers manual entry.
