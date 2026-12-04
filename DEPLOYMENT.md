# IGNOUS static Astro site

Firebase Hosting serves the generated HTML, CSS, and JavaScript from `dist/`.
Supabase stores editable site content and support tickets. No PHP runtime,
Cloud Run service, or private Supabase key is used by the deployed website.

## 1. Prepare Supabase

Create a Supabase project and install the Supabase CLI using its official
Windows installation instructions. From the project directory, link the
project and apply the database schema. These commands assume `supabase` is
available on your `PATH` after installation:

```powershell
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
supabase functions deploy submit-ticket --no-verify-jwt
supabase functions deploy track-ticket --no-verify-jwt
supabase functions deploy admin-api --no-verify-jwt
supabase functions deploy automation-api --no-verify-jwt
```

Set the `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` secrets for Supabase
Edge Functions in the Supabase dashboard. These hosted function secrets are
separate from your local `.env.local`; they are not available to commands run
on your computer. The service-role key must never be published in the browser,
shared in chat, or committed to the repository.

Copy `.env.example` to `.env.local` and set the Supabase project URL and
publishable/anon key. To import the checked-in JSON content, also add the
service-role key locally: in the Supabase dashboard open **Project Settings →
API Keys**, copy the `service_role` secret for this project, and add it to
`.env.local`. Keep this key local; `.env.local` is ignored by Git. Do not put
the service-role key in any `PUBLIC_*` variable.

```text
PUBLIC_SITE_URL=https://ignous.in
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_LOCAL_ONLY_SERVICE_ROLE_KEY
```

The build also accepts the older `PUBLIC_SUPABASE_URL`,
`PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `PUBLIC_SUPABASE_ANON_KEY` variable
names. If `.env.local` already exists, add the publishable key and the
`SUPABASE_SERVICE_ROLE_KEY=...` line without replacing your project URL. The
service-role key is only for local data imports. From the website folder,
install dependencies if you have not already, then import:

```powershell
npm install
npm run seed:supabase -- --confirm
```

Import the current public assignments, programmes, subjects, posts,
notifications, FAQs, and portal links. The import uses upserts, so rerunning it
updates matching content keys in `site_content`.

The import deliberately excludes `data/tickets.json`, the legacy PHP admin
password, and the legacy API key. Admin passwords must be created in Supabase
Authentication; never reuse the old demo credentials. Any existing support
tickets must be reviewed and migrated separately through a secure, authorized
process; they are not included in the public static export or seed import.
The new admin endpoints verify the signed-in user's `site_role=admin` claim
themselves. The automation endpoint verifies a separately generated API key;
neither endpoint trusts a browser-provided admin flag.

The second migration creates a public-read `site-media` Storage bucket for
admin-uploaded JPG, PNG, WebP, and GIF images (up to 10 MB), plus the hashed
automation-key store and assignment ID allocator. HTML uploads in the page
builder are read into the post content; they are not published as executable
HTML files in Storage.

Create the administrator in **Supabase Dashboard → Authentication → Users**,
then grant the `site_role=admin` app-metadata claim in the Supabase SQL editor:

```sql
update auth.users
set raw_app_meta_data =
  coalesce(raw_app_meta_data, '{}'::jsonb) || '{"site_role":"admin"}'::jsonb
where email = 'YOUR_ADMIN_EMAIL';
```

The content manager is available at `/admin/`. It includes the visual
post/page builder, image and HTML upload, CSV/single assignment import, public
settings, support-ticket replies, and the API automation console. Site-content
edits and Storage writes are protected by administrator row-level security.

## 2. Build and deploy

Install Node.js 22 or newer and the Firebase CLI, then build and deploy:

```powershell
npm install
npm run build
firebase deploy --only hosting --project ignou-website-3dd63
```

For local preview:

```powershell
npm run dev
```

Set `PUBLIC_SITE_URL` to the final domain before building if it differs from
`https://ignous.in`. Configure the Firebase Hosting domain and Supabase Auth
redirect URLs for the deployed site and local development origin.

## Static hosting notes

- The static build reads `NEXT_PUBLIC_SUPABASE_URL` and
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or the legacy `PUBLIC_*` aliases) from
  `.env.local` at build time. The anon/publishable key is intended for browser
  use; never put a Supabase service-role key in a `PUBLIC_*` variable.
- AdSense uses one shared script loader and the configured publisher/slot IDs;
  do not paste repeated AdSense loader scripts into individual pages. If an
  existing Supabase `settings` record overrides the bundled settings, update
  **Admin → Site settings** with Ad mode **AdSense**, the publisher ID, and
  the display, in-article, and auto-relaxed slot IDs. Save the settings, then
  rebuild and redeploy. The root `ads.txt` is also generated into `dist/`.
  Ad serving depends on Google's account/site approval and may not start
  immediately.
- Astro emits static HTML into `dist/`; Firebase Hosting has no Cloud Run
  rewrite. PHP files, JSON secrets, CSV source files, and the service-role
  key are not deployed.
- Route templates and every existing programme, subject resource, and published
  post are pre-rendered into their clean-URL HTML routes. The retired PHP source
  and its Apache/Docker hosting files are kept in `trash/legacy-php/` for
  reference only; the Astro build and Firebase deployment do not use them.
- The existing visual page templates and their public data are exported as
  static files. Assignment search/filtering and ticket forms run in browser
  JavaScript; the live content tables are read from Supabase when configured.
- Ticket submissions and ticket lookups use Supabase Edge Functions. Ticket
  records are private to admins; public users can look up only a ticket using
  its random ticket ID.
- If the public Supabase URL and key are not configured at build time, public
  pages still render from the bundled content snapshot and interactive
  Supabase features display a setup/error message instead of pretending a
  write succeeded.
- Changes made in the Supabase content manager appear in views that read live
  Supabase data. Blog listings, notifications, and blog detail routes hydrate
  from Supabase in the browser. Firebase rewrites unknown `/blog/**` paths to
  the static blog shell so newly created posts have a route without a PHP
  runtime. `npm run build` does not fetch Supabase content or re-render PHP
  templates; crawlers that do not run JavaScript will see the last static
  metadata snapshot until a rebuild and deploy.
  To refresh those snapshots, update the source JSON/templates, run the PHP
  template export described above when page designs or detail-page output need
  regeneration, then build and redeploy. Supabase edits alone do not update
  pre-rendered HTML or metadata.
- Study Materials search filters the full bundled subject catalogue by code,
  book/course title, programme, and language, including subjects beyond the
  first visible page. The generated sitemap lists each available static study
  material detail route so crawlers can discover those pages.
- The home page provides a static resource search across assignment PDFs,
  previous-year papers, study materials, published guides, and the IGNOU
  Regional Centre directory. CSV-based question-paper data is indexed during
  the build; solution status is shown only when listed in the source. The
  IGNOU Regional Centre source data is `data/rc_centres.json`, with searchable
  centre cards and Google Maps links.
- The notification ticker above the main navigation has been removed from
  rendered pages. Rebuild and redeploy to publish these interface changes.
- CSV imports accept UTF-8 `.csv` files up to 10 MB and append valid
  assignment rows in batches. Existing PHP API keys are intentionally not
  migrated: generate a new named key in **Admin → API automation**. The raw
  key is shown once; only its SHA-256 hash is stored. Revoke a key there if it
  is lost.
- The automation API base is
  `https://YOUR_PROJECT_REF.supabase.co/functions/v1/automation-api`. Public
  `GET` endpoints include `stats`, `materials`, `posts`, `notifications`, and
  `official_links`. `POST` to `materials`, `posts`, or `notifications` with an
  `X-API-Key` header; material requests accept a single row or up to 250
  records in an `items` array. Do not put automation keys in URLs, browser
  code, or public source control.
- Public logo/social settings update in data-driven browser UI when Supabase
  is configured. Settings used in pre-rendered HTML, SEO metadata, or AdSense
  snippets need a rebuild/deploy; for `ads.txt`, download the generated file
  from Admin → Site settings, replace the project-root `ads.txt`, then rebuild.
