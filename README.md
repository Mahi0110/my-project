# InterestMatch — Pinterest for interests

> **The product in one sentence:** InterestMatch lets people discover interests,
> creators, posts and communities that genuinely match them, and lets small
> creators get seen by people who actually care about what they make.

The first problem it solves: **cold, irrelevant feeds**. Instead of guessing
what you like from hidden behavioral tracking, InterestMatch starts from your
explicit **Interest DNA** (3–10 interests you choose) and ranks everything
against it.

---

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000. With no Supabase credentials the app runs in
**demo mode** — a browser-persisted store — so you can exercise the entire loop:

**Sign up → Onboarding → Interest DNA → Home feed → discover creators → follow / save → publish a post**

Try it: pick interests like *AI*, *Python*, *Robotics* and watch the feed rank
posts by match count (newer posts break ties).

---

## Demo mode vs. Supabase

| | Demo mode (default) | Supabase |
| --- | --- | --- |
| Data lives in | `localStorage` in your browser | PostgreSQL via Supabase |
| Auth | Local email/password (plaintext, demo only) | Supabase Auth |
| Reset | Profile → *Reset demo data* | — |

To switch to a real backend:

1. Create a project at [supabase.com](https://supabase.com).
2. Copy `.env.local.example` → `.env.local` and fill in the project URL and
   anon (publishable) key from **Project Settings → API**.
3. Apply the schema (tables + RLS + auth trigger):

   ```bash
   npx supabase db push            # or paste supabase/migrations/0001_init.sql into the SQL editor
   ```

4. Seed the interests catalogue:

   ```bash
   npx supabase db reset           # runs migrations + supabase/seed.sql
   # or paste supabase/seed.sql into the SQL editor
   ```

5. For local testing, turn **off** email confirmation so `signUp` returns a
   session immediately: **Authentication → Providers → Email → Confirm email → off**.

> Never commit `.env.local` or a service-role key. Only the anon key belongs in
> a `NEXT_PUBLIC_*` variable.

---

## Architecture

```
Landing → Authentication → Profile → Onboarding → Interest DNA
   → Discovery Feed → Creators + Posts → Follow / Save / View
   → Behavioral signals (follows + saves) → Better recommendations
```

### Data model

- `profiles` (1:1 with `auth.users`, auto-created by trigger)
- `interests` (catalogue)
- `user_interests` (many-to-many → Interest DNA)
- `posts` / `post_interests` (posts + interest tags)
- `follows` (follower → following)
- `saved_posts` (user → post)

Join tables are used for all many-to-many relationships; RLS is enforced at the
database level (`supabase/migrations/0001_init.sql`).

### Recommendation (MVP)

**For You** ranks posts by a small, explainable relevance score — still no ML:

- **+1** per matching explicit interest (your Interest DNA)
- **+0.5** if you follow the author
- **+0.5** if the post matches an interest you've saved content in
- ties break by recency (interest relevance always outweighs behaviour)

There's also a **Following** feed — posts from creators you follow, newest
first. Views, searches and deeper engagement scoring remain the deferred
future layer.

### Project layout

```
src/app/(marketing)/   landing, login, signup
src/app/(app)/         home, onboarding, search, create, profile,
                       creators/[id], posts/[id]   (auth-gated + NavBar)
src/components/        NavBar, PostCard, CreatorCard, Follow/Save buttons, …
src/lib/               supabase client, db (data layer), demo-db, interests
supabase/migrations/   reproducible schema + RLS
supabase/seed.sql      interests catalogue
```

---

## MVP checklist

- ✅ Authentication — sign up, login, logout, protected routes
- ✅ Profile — username, display name, creator status
- ✅ Interests — catalogue, selection, editing (onboarding)
- ✅ Discovery — home feed ranked by Interest DNA, recommended creators
- ✅ Creator — profile, posts, interest tags, publishing
- ✅ Social — follow and save
- ✅ Following feed — latest posts from creators you follow
- ✅ Signal-boosted ranking — follows and saves nudge relevance
- ✅ Search — interests, creators, posts

**Deferred:** ML recommendations, view/search engagement signals, real-time
chat, payments, analytics, mobile apps, complex monetization.
