# Spectrum Pathways website (Vite + React + Supabase)

## Run
    cp .env.example .env     # add Supabase URL + anon key
    npm install
    npm run dev

## Set up Supabase
1. Create a project, run `supabase/schema.sql` in the SQL editor.
2. Auth > Providers > enable Google; add `http://localhost:5173/admin` and your production URL as redirect URLs.
3. After your first Google login, insert your user id into `public.admins`.

## Add a service page
Add an entry to `src/content.json`. The route, nav link and prerendered HTML are generated from it.

## Deploy
`npm run build` outputs `dist/`. Host on Vercel, Netlify or Cloudflare Pages with an SPA fallback to `/index.html`.
