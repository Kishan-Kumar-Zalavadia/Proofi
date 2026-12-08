# Setup guide

## Local application

1. Install Node.js 20.9 or newer (required by the current Next.js runtime).
2. Copy `.env.example` to `.env.local` and fill the Supabase URL/key. Keep secrets out of source control.
3. Apply `supabase/migrations/0001_initial.sql` to your Supabase project.
4. Run `npm install`, `npm run dev`, then open `http://localhost:3000`.

## Supabase

Create a project at [supabase.com](https://supabase.com). The project URL and publishable key are in Project Settings → API. Apply the SQL migration using the SQL Editor or Supabase CLI. The CLI may prompt for the project database password; use the terminal prompt only, never put that password in `.env.local` or source control. It defines schema, indexes, RLS, and private Storage buckets/policies. Verify tables in Table Editor, RLS badges in policies, and buckets in Storage. The browser key is safe only because RLS is enabled; never substitute a service-role key.

## Google login

In Google Cloud Console create a project, set up the OAuth consent screen, and create an OAuth client of type Web application. In Supabase → Authentication → Providers → Google, enter the client ID and secret and enable the provider. Copy Supabase's displayed callback URL exactly into Google's Authorized redirect URIs; it is typically `https://<project-ref>.supabase.co/auth/v1/callback`. Set Supabase Site URL and allowed redirect URLs to `http://localhost:3000/**` and the exact production origin pattern. Test both local and deployed sign-in. Google OAuth cannot complete until these external values are configured.

## Ollama

Install Ollama on the same computer as the browser, pull a compatible model (default suggestion: `ollama pull qwen3.5:4b`), and leave the service bound to loopback. Set the base URL/model in `.env.local`. If the browser blocks the request, configure [`OLLAMA_ORIGINS`](https://github.com/ollama/ollama/blob/main/docs/faq.mdx) on the Ollama process with only the exact local development and deployed app origins (comma-separated); never use `*`. Keep Ollama bound to loopback. The AI status button runs in the browser and calls local Ollama directly. Remote HTTPS origins may be denied by browser local-network/CORS controls; follow Ollama's current trusted-origin configuration and test from the deployed domain. Never expose port 11434 to the public internet. If unavailable, manual data entry still works.

## Production deployment

Deploy the Next.js repository on a compatible host. Set the Supabase URL/key, production `NEXT_PUBLIC_SITE_URL`, and optional Ollama settings in the hosting environment. Apply the migration against the production database. Add the production origin to Supabase redirects, configure Google OAuth callback as above, and verify public/private credential access. Uploaded files use Supabase Storage, not ephemeral hosting disk.
