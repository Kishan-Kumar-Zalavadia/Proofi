<div align="center">

# Proofi Hub

### Your achievements, thoughtfully collected.

Bring certificates and digital badges together, shape a profile that feels like yours, and share one link to the work you have earned.

[Explore the product](#the-product) · [Run it locally](#run-proofi-hub-locally) · [How it works](#how-it-works) · [Security and trust](#security-and-trust)

</div>

<p align="center">
  <img src="docs/images/product-preview.svg" alt="Illustrative preview of the Proofi Hub dashboard and public achievement profile" width="100%" />
</p>

<p align="center"><sub>Product preview illustration with sample profile data; credential records shown are not real user data.</sub></p>

---

## The product

Learning happens across course platforms, employers, professional associations, and coding communities. The proof of that learning ends up scattered across accounts, email, and downloaded files. Proofi Hub gives people one place to bring those achievements together—and a deliberate way to present them.

It is a **credential collection and profile builder**, not a credential issuer. People add certificates and badges, decide which ones are visible, organize them by issuer or skill domain, and share a public profile when they are ready.

### What people can do

- **Build one collection:** Add certificates and badges manually, attach certificate PDFs or images, and import publicly available badges from supported providers.
- **Tell a clearer story:** Group credentials by issuer or domain, search and filter the collection, reorder items, and feature up to three certificates and three badges.
- **Choose what is shared:** Set visibility for each credential and preview the public profile. Public pages show only credentials marked public.
- **Make the profile personal:** Add a profile photo, headline, bio, and memorable profile URL; choose the public page's light or dark appearance.
- **Keep lists useful:** Start with popular issuers and domains, then add custom options when a credential needs something more specific.
- **Get optional local AI help:** Use Ollama running on your own computer to suggest credential details or draft a description. Review suggestions before saving; manual entry always works.

### A useful first-run walkthrough

1. Create an account with email and password or Google sign-in.
2. Add a certificate or import a public badge, then review its details and artwork.
3. Organize the collection by issuer or domain; feature the achievements worth seeing first.
4. Set visibility and open the public profile preview.
5. Share the profile link with a recruiter, collaborator, or community.

## How it works

The application uses a small, understandable architecture: Next.js provides the product experience and server routes; Supabase provides identity, database, and file storage; optional AI requests go from the browser to the user's local Ollama service.

<p align="center">
  <img src="docs/images/architecture.svg" alt="Proofi Hub application architecture showing Next.js, Supabase, public profile views, and optional local Ollama" width="100%" />
</p>

### Stack

| Area | Technology | Role |
|---|---|---|
| Web app | Next.js App Router, React, TypeScript | Landing page, authentication, dashboard, public profiles, and server routes |
| Identity | Supabase Auth | Email/password and Google OAuth sign-in |
| Data | Supabase Postgres | Profiles, certificates, badges, custom domains and issuers, and feedback |
| Access control | Postgres Row Level Security | Owner-scoped dashboard access and public-only credential views |
| Files | Supabase Storage | Private certificate and badge uploads, plus profile photos |
| UI | CSS and Lucide icons | Responsive dashboard, dialogs, credential galleries, and public portfolio |
| Optional AI | Ollama | Local credential suggestions and description drafts; no hosted model fallback |

### Provider support

- **Credly:** Looks up publicly available badges and lets the owner select records to import.
- **LeetCode:** Reads the public badge list exposed by LeetCode's public GraphQL endpoint.
- **GitHub:** GitHub does not provide a stable public badge collection through the supported API. Proofi Hub explains this and supports manual entry instead of scraping profile pages or inventing imports.

Provider availability and public endpoints can change. Imports are best-effort, require the user to review and select records, and never request a provider password.

## Security and trust

Privacy is part of the product model, not a profile-level afterthought.

- Supabase Auth identifies the signed-in owner.
- Row Level Security limits dashboard data operations to that owner.
- Public profile views expose profile presentation fields and credentials marked public; private credentials are excluded from those views.
- Storage buckets are private. Storage policies allow owners to manage their files and allow public access only to assets attached to public credentials or a public profile photo.
- The browser uses the Supabase publishable/anon key with RLS. **A service-role key is not required and must never be placed in browser code.**
- Optional AI requests go directly from the browser to Ollama on loopback. Proofi Hub does not proxy them to a cloud model. Keep Ollama bound to loopback and allow only the app origins you need.
- AI suggestions are not silently accepted; review them against the source before saving.

**Verification boundary:** Proofi Hub organizes and presents evidence supplied by the owner or found on a public provider profile. A credential marked public is not independently verified by Proofi Hub or by the credential issuer. Use the source URL or credential ID where available to check it with the issuer.

## Run Proofi Hub locally

### Requirements

- Node.js **20.9 or newer**
- npm
- A Supabase project for authentication and persistence
- Google OAuth credentials only if you want Google sign-in
- Ollama only if you want local AI assistance

### 1. Install the app

```bash
git clone https://github.com/Kishan-Kumar-Zalavadia/Proofi.git
cd Proofi
npm install
```

> If your local checkout uses a different directory name, run `cd` into that directory instead.

### 2. Add environment values

Copy the example file and fill in your Supabase project details:

```bash
cp .env.example .env.local
```

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable-or-legacy-anon-key>
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Optional: only needed for local AI assistance
NEXT_PUBLIC_OLLAMA_BASE_URL=http://127.0.0.1:11434
NEXT_PUBLIC_OLLAMA_MODEL=qwen3.5:4b
```

The Supabase URL and publishable/anon key are used in the browser and are protected by RLS. Never use a service-role key here. Do not commit `.env.local` or OAuth secrets.

### 3. Create the Supabase schema

Apply [`supabase/migrations/0001_initial.sql`](supabase/migrations/0001_initial.sql) to your Supabase project using the Supabase SQL Editor, or link the project and use the Supabase CLI. The migration creates the tables, views, indexes, RLS policies, helper functions, and private Storage buckets and policies.

Keep RLS enabled. The application relies on those policies for owner access and safe public profile views.

### 4. Configure authentication

For email sign-in, configure the Supabase Auth site URL and allowed redirect URLs for local development and production. For Google sign-in, enable Google under **Supabase → Authentication → Providers**, configure an OAuth client in Google Cloud, and copy Supabase's exact callback URL into the Google client's authorized redirect URIs.

The full walkthrough is in [`docs/SETUP_GUIDE.md`](docs/SETUP_GUIDE.md). The environment and provider value register is in [`SETUP_REQUIRED_VALUES.md`](SETUP_REQUIRED_VALUES.md).

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Optional: enable local AI

Install Ollama on the same computer as the browser, pull a model supported by your machine, and keep the service bound to loopback. The current suggested model is `qwen3.5:4b`:

```bash
ollama pull qwen3.5:4b
ollama list
```

If the browser blocks a request from the app origin, configure Ollama with only the exact trusted local/deployed origins. Do not use a wildcard origin or expose port `11434` to the public internet. Browser local-network and CORS restrictions can limit AI access from a deployed site; credential entry and import do not depend on Ollama.

## Project map

```text
src/
├── app/
│   ├── [slug]/page.tsx          Public profile route
│   ├── api/import/route.ts      Authenticated public-provider import and image handling
│   ├── auth/                    Supabase auth callback
│   ├── dashboard/page.tsx       Collection, settings, and import workspace
│   ├── page.tsx                 Landing page
│   └── sign-in, sign-up, ...    Authentication and legal pages
├── components/                  Credential cards, profile UI, pickers, and dialogs
└── lib/                         Supabase client, configuration, security helpers
supabase/migrations/             Database schema, RLS, views, and storage policies
docs/                            Setup guidance and README illustrations
```

## Checks

```bash
npm test          # URL and provider-image safety tests
npm run typecheck # Next.js route types and TypeScript checks
npm run lint      # ESLint
npm run build     # Production build
```

## A short demo for reviewers

1. Create a profile and add a certificate with a file and skill domain.
2. Add or import a badge; show the badge artwork and review-before-import step.
3. Group the collection by domain, then feature one certificate and one badge.
4. Switch a record between public and private and open the public profile.
5. Point out that RLS, public views, and storage policies enforce the same visibility choices at the data layer.

This walkthrough demonstrates the core product loop: **collect → organize → choose → share**.

## Documentation

- [Setup guide](docs/SETUP_GUIDE.md)
- [Required values and integrations](SETUP_REQUIRED_VALUES.md)
- [Supabase migration](supabase/migrations/0001_initial.sql)

---

<p align="center"><strong>Proofi Hub</strong> · For everything you’ve earned.</p>
