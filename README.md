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

## About page
Public page at `/about`, linked in the main menu and footer.

## Family guidance page
Public page at `/family-guidance`, linked in the main menu and configurable in the Site content page layout settings.

## Careers page
Public page at `/careers`, linked under About. Admins can show or hide each role in Site content > Page layout > Careers; if all roles are hidden, the role section disappears. Enquiries use the email address in Contact and footer settings. Use Update Google after changing role visibility to refresh the prerendered search content.

## Parent guides
The public page at `/blog` is linked under About in the menu and footer.

Run `supabase/parent-guides.sql` after `schema.sql`, then run `supabase/parent-guides-seed.sql` once in the Supabase SQL Editor. The supplied guides were confirmed reviewed and are initially visible; the seed does not overwrite existing guides. New guides start hidden. Admins manage guides in Site content > Parent guides. Guide text and uploaded pictures are stored in the separately protected `parent_guides` table, not in the publicly readable `site_content` table.

Deploy this feature on Vercel with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` available to the serverless functions as well as the build. Guide HTML and the sitemap are rendered from visible guides at request time, without caching, so changes do not require Update Google. If the guide database is unavailable, these responses return an error rather than showing potentially stale content. Third-party search engines may retain their own cached copies of previously published material.

## Deploy
`npm run build` outputs `dist/`. Host on Vercel, Netlify or Cloudflare Pages with an SPA fallback to `/index.html`.

## Images
Put photos in `public/images/` using the file names in `public/images/README.txt`.
Missing images fall back to a coloured placeholder. If a file exists, it is also used for the share preview (og:image).

## Intake form
Public page at `/intake-form` (linked in the header). Run `supabase/intake.sql` once in the Supabase SQL Editor
(paste the contents). Submissions appear at `/admin/intake`.

Existing projects should also run `supabase/add-enquiry-email.sql` once in the Supabase SQL Editor to add the optional email field to website enquiries.

## Callback request form
Public page at `/callback`. Submissions use the existing `enquiries` table and appear in the enquiries dashboard at `/admin`. Admins can edit its question text, contact field labels and answer choices in the Callback form tab at `/admin/content`.

## Email notifications
Edge function in `supabase/functions/notify-submission`. Setup (CLI + secrets + two database webhooks) is described in the chat instructions:
secrets `RESEND_API_KEY`, `NOTIFY_TO`, `NOTIFY_FROM`, `WEBHOOK_SECRET`, `SITE_URL`; deploy with `npx supabase functions deploy notify-submission --no-verify-jwt`.

## Protecting intake information
- Run `supabase/security.sql` once (after `intake.sql`). It adds input limits, an access log and an audited read function.
- Security headers and a Content Security Policy are set in `vercel.json`.
- Admin sessions end after 30 minutes idle and when the browser tab closes.
- Fill in and review `src/pages/Privacy.tsx` before launch.

## Editable site content
Admins edit text and images at `/admin/content`. The Page layout tab can reorder menu options, show or hide the Intake form link, and control visibility of individual footer sections. Run `supabase/content.sql` once (paste the contents).
In the Contact and footer tab, edit the First Nations acknowledgement under Footer, and the WhatsApp message and footer contact details under Contact details. Surround text with underscores to italicise it in WhatsApp, and avoid asking for health information.
Edits are stored in `site_content` and the `site-images` storage bucket. Defaults live in `src/content.json`, `src/config.ts` and `src/lib/content.ts`.
Use the Update Google button on that page to rebuild the site so search engines see the new wording. It calls the `publish-site` edge function, which triggers a Vercel deploy hook (secret `VERCEL_DEPLOY_HOOK_URL`). Set the Edge Function secret `SITE_URL` to `https://www.spectrumpathways.com.au` so its CORS origin matches the public site, then deploy it with `npx supabase functions deploy publish-site`.
