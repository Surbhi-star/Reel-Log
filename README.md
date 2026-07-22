# Reel Log

Your reels, your patterns. A personal Instagram content-performance tracker: log a reel through a guided wizard, come back to fill in view counts as they land, and see what's actually working across format, hook, niche, and posting time.

## Stack

- Next.js (App Router) + TypeScript
- Supabase — Postgres, Auth (Google OAuth), Storage
- OpenRouter — on-demand AI insight narrative (free-tier Qwen model)
- Deployed to Vercel

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Open the **SQL Editor** and run the contents of [`supabase/schema.sql`](./supabase/schema.sql). This creates the `reels` table, its check constraints and indexes, the `updated_at` trigger, all row-level security policies (every row is scoped to `auth.uid()`), the private `thumbnails` storage bucket, and its storage policies.
3. Confirm the bucket exists: **Storage → thumbnails**. It should be marked **private** (not public) — the app reads thumbnails via short-lived signed URLs, never a public URL.

## 2. Enable Google OAuth

1. In the Supabase dashboard: **Authentication → Providers → Google** → enable it.
2. Create OAuth credentials in the [Google Cloud Console](https://console.cloud.google.com/apis/credentials) (OAuth client ID, type "Web application").
3. Add the Supabase callback URL Google requires — Supabase shows it on the same provider settings page, in the form `https://<project-ref>.supabase.co/auth/v1/callback`.
4. Paste the resulting Client ID and Client Secret into the Supabase Google provider settings and save.
5. Under **Authentication → URL Configuration**, add your local and deployed origins (e.g. `http://localhost:3000`, `https://your-app.vercel.app`) to the redirect allow list.

## 3. Configure environment variables

Copy the example file and fill in your values:

```bash
cp .env.local.example .env.local
```

| Variable | Where to find it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API |
| `OPENROUTER_API_KEY` | [openrouter.ai/keys](https://openrouter.ai/keys) (free tier, no card required) |
| `OPENROUTER_MODEL` | A free, non-Coder Qwen chat model ID from [openrouter.ai/models](https://openrouter.ai/models?fmt=table&max_price=0) |

**On `OPENROUTER_MODEL`:** the free-tier lineup rotates, so re-check the current free Qwen model ID at the link above before deploying — don't assume the default in `.env.local.example` is still live. The AI call is isolated behind a single function (`generateInsight` in `src/lib/insights-server.ts`), so swapping the model or provider later is a one-function change.

## 4. Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You'll be redirected to `/login`; sign in with Google, then land on the log wizard.

## 5. Deploy to Vercel

1. Push this repo to GitHub and import it in [Vercel](https://vercel.com/new).
2. Add the same four environment variables from `.env.local` to the Vercel project (Production and Preview).
3. Add your deployed domain to Supabase's **Authentication → URL Configuration** redirect allow list (step 2.5 above).
4. Deploy.

## Notes on scope

- No Instagram Graph API auto-pull — all numbers are entered by hand.
- No neuromarketing/hook-scoring model integration — `external_hook_score` is a manual 0–100 field you fill in yourself.
- Single-user today, but every row is scoped to `auth.uid()` via RLS, so it's multi-user-ready without schema changes.
