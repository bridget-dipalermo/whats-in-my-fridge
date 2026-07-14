# Our Fridge

A family fridge app: a shopping list, a receipt scanner that reads photos with Claude and sorts items into the fridge, and a fridge inventory that flags things you already have before you buy them again. Meant to sit behind an NFC sticker on the fridge door - tap it, pick your name, go.

## Stack

- Next.js (App Router) + TypeScript + Tailwind
- Supabase (Postgres + Storage) - accessed only through a server-side service-role client; there is no browser-facing Supabase key
- Anthropic API (Claude vision) to read receipt photos into structured line items

## One-time setup

### 1. Supabase project

1. Create a free project at [supabase.com](https://supabase.com).
2. In the dashboard, go to **SQL Editor -> New query**, paste in the contents of `supabase/schema.sql`, and run it. Edit the seed family-member names at the bottom of that file first (or just rename them later from the app's "switch" screen).
3. Go to **Storage** and create a new **private** bucket named `receipts`.
4. Go to **Project Settings -> API** and copy the **Project URL** and the **service_role** key (not the `anon` key - this app never uses the anon key).

### 2. Anthropic API key

Get a key from [console.anthropic.com](https://console.anthropic.com) if you don't already have one.

### 3. Environment variables

Copy `.env.local.example` to `.env.local` and fill in the three values:

```
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
ANTHROPIC_API_KEY=...
```

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Test the three flows: add a shopping-list item (it should warn if something similar is already in the fridge), upload a real receipt photo and confirm the parsed items look right, and mark a fridge item "used it up".

## Deploying

1. `vercel link` (or import the repo from the Vercel dashboard).
2. Add the same three environment variables from `.env.local` to the Vercel project (**Settings -> Environment Variables**).
3. `vercel deploy --prod` (or push to the connected Git branch).
4. Open the deployed URL on a phone to confirm the mobile layout and camera upload work, then write that URL to an NFC sticker with any NFC-writing app.

## Notes

- There's no login - anyone with the link can read and write everything. Name selection is for attribution only, not access control. Treat the URL like a house key.
- Receipt photos are stored in the private `receipts` Storage bucket; only the server (via the service-role key) can read them.
