# IGNOUS (ignous.in) — SEO Growth, Zero-Supabase & AdSense Content Roadmap

> **Last Updated:** 2026-12-24 (Session 1 Completed)
> **GSC Baseline (2026-11-25 to 2026-12-22 — 28 Days):**
> - **Growth Trend:** 17 clicks / 735 imp (Nov 25) → **77 clicks / 1,852 imp (Dec 22)** (peak: 93 clicks / 1,708 imp on Dec 20) — **4.5x growth in 4 weeks**
> - **Average Position:** Improved from ~12–14 down to **6.9 – 8.3**
> - **Device Split:** Mobile 886 clicks / 22,321 imp (79%) · Desktop 193 clicks / 5,814 imp (17%) · Tablet 43 clicks / 682 imp (3.8%, highest CTR 6.30%)
> - **Language Opportunity:** Translated results = 129 clicks / 3,082 imp (**4.19% CTR at position 5.90**)
> - **Indexed Pages Gap:** Only **71 pages** received impressions out of **14,100+ built pages** (caused by broken duplicate canonical URLs & capped sitemap!)

---

## Root Causes Found & Fixed in Session 1

1. **Supabase Free Tier Overuse (Fixed — 100% Static)**
   - `assets/js/site.js` was calling Supabase REST API (`/rest/v1/site_content`) on **every single page load**, paginating through megabytes of JSON (`assignments.json` 3.1 MB + `subjects_catalog.json` 4.4 MB).
   - **Fix:** Disabled runtime Supabase API calls in `scripts/prepare-static-data.mjs` and `assets/js/site.js`, stopped downloading 7.5 MB JSON on static subject/programme pages, and switched Firebase Hosting cache headers to long-lived CDN caching (`max-age=86400` / `604800`).
   - Result: **Zero Supabase database requests & zero egress from public website visitors.**

2. **Broken Duplicate Canonical URLs Across 14,100+ Pages (Fixed)**
   - ALL 13,708 subject pages had `<link rel="canonical" href="https://ignous.in/subject-blog/">`.
   - ALL 388 programme pages had `<link rel="canonical" href="https://ignous.in/programme/">`.
   - ALL 4 blog posts had `<link rel="canonical" href="https://ignous.in/post/">`.
   - **Fix:** Replaced every page's canonical and `og:url` with its exact self-referencing URL (`/subject/<type>/<CODE>/`, `/programme/<CODE>/`, `/blog/<slug>/`).

3. **Capped Sitemap (Fixed)**
   - Old `sitemap.xml` stopped at 1,500 subjects and 250 programmes.
   - **Fix:** Upgraded to a clean **Sitemap Index** (`sitemap.xml` → `sitemap-core.xml`, `sitemap-blog.xml`, `sitemap-programmes.xml`, `sitemap-subjects-study.xml`, `sitemap-subjects-pyq.xml`, `sitemap-subjects-assignment.xml`, `sitemap-subjects-notes.xml`) covering **all valid URLs** on the site.

4. **Missing Real PYQ Download Links (Fixed)**
   - `/subject/pyq/<CODE>/` pages only linked to generic `webservices.ignou.ac.in/Pre-Question/` even though **4 full exam sessions** sat in `csv files/`.
   - **Fix:** Extracted `2025 jun pyq subase final_gdrive_urls.xlsx` + merged Dec 2024, June 2025, Dec 2025, June 2026 CSVs into `data/pyqs.json` (**10,531 unique verified Google Drive PYQ PDFs across 3,717 subjects**) and injected them directly into static subject HTML pages!

5. **Placeholder Rickroll Link in Blog Post #1 (Fixed — AdSense Safety)**
   - Removed placeholder YouTube URL `dQw4w9WgXcQ` from `data/posts.json`.

6. **Brand Logo & Multi-Device Favicon Replacement (Completed)**
   - Replaced all old blue graduation-cap SVG logos & favicons everywhere with your uploaded brand mark + stacked `IGNOU` lockup (`logo-mark.png`, `logo.png` 1200×630 OG image, `favicon.ico`, `favicon-16x16.png`, `favicon-32x32.png`, `favicon-48x48.png`, `favicon-192x192.png`, `apple-touch-icon.png`, `site.webmanifest`, and updated SVG fallbacks).
   - Responsive sizing tuned for **phone, tablet, and laptop**.

---

## Multi-Session Milestone Plan

### ✅ Milestone 1 — Session 1 (COMPLETED: 2026-12-24)
**Target:** Zero Supabase egress + Fix critical SEO bugs + Brand logo rollout + 12 new AdSense-ready blog guides (16 total in `posts.json`).

- [x] Disable Supabase runtime fetching completely (100% static/local CDN architecture)
- [x] Replace logo & favicons across all Astro pages, programme pages, subject pages, and blog pages
- [x] Fix broken canonicals & `og:url` on all 14,100+ pages
- [x] Build `data/pyqs.json` (10,531 verified PDFs across Dec 2024 – June 2026) and inject directly into subject HTML
- [x] Split `sitemap.xml` into a full Sitemap Index covering every route
- [x] Optimize titles/meta descriptions on top low-CTR hubs (`/`, `/pyq/`, `/rc-centres/`, `/notifications/`, `/assignments/`, `/study-materials/`, `/notes/`, `/blog/`)
- [x] Remove `/blog/**` catch-all rewrite in `firebase.json` (prevents soft-404s)
- [x] Publish **12 new human-written, GSC-targeted SEO blog articles** (total **17 blog URLs** including `ignou-exam-admit-card-update`):
  1. `ignou-pyq-download-strategy-june-dec-tee` (targets `ignou pyq` — 500+ imp, 1.4% CTR)
  2. `ignou-mhd-01-hindi-kavya-complete-guide-pyq-notes` (targets `mhd 1 question paper 2026` cluster)
  3. `ignou-study-material-download-hindi-english-pdf` (targets `ignou study material` — 1,200+ imp)
  4. `ignou-short-notes-exam-revision-7-day-plan` (targets `ignou short notes` — 34.6% CTR!)
  5. `ignou-regional-centre-list-address-finder-guide` (targets `ignou regional centre` — 2,047 imp on `/rc-centres/`)
  6. `ignou-maedu-programme-guide-subjects-assignments-pyq` (targets `maedu` — 253 imp, 0 clicks)
  7. `ignou-bafhd-ba-hindi-honours-guide-syllabus-notes` (targets `bafhd` — 140 imp, 1 click)
  8. `ignou-baegh-begc-subjects-assignments-pyq-guide` (targets `baegh`, `begc 101`, `begc 113`)
  9. `ignou-exam-hall-documents-rules-calculator-guide` (targets `ignou exam hall me kya kya document chahiye`, calculator rules)
  10. `ignou-samarth-login-egyankosh-not-working-solutions` (targets `ignus login`, `egyankosh not working` — 400+ imp)
  11. `ignou-mps-ma-political-science-assignment-pyq-guide` (targets `ignou mps assignment 2026`, `mps 2nd year`)
  12. `ignou-mcs-023-bca-mca-dbms-pyq-study-guide` (targets `mcs 23`, `mcs023`, `bca new ignou`)
- [x] Pre-render all 16 blog post cards statically on `/blog/` (no JS needed for Googlebot)
- [x] Build, push to GitHub, and deploy to Firebase Hosting

---

### ⏳ Milestone 2 — Session 2 (NEXT SESSION)
**Target:** High-demand Programme & Subject Hubs + Hindi/Hinglish SEO Cluster (15 new articles → 32 total blog URLs)

**Why:** GSC shows huge zero-click impressions on **MSW, MSO, MCOM, MAEC, MEG, BSCM, B.Ed, DECE, PGDCA_NEW, MSCIS, BLIS**, plus **3,082 impressions in Translated Results** (Hindi/regional demand).

- [ ] Add `data/rc_centres.json` with all 56+ verified IGNOU Regional Centres (addresses, RC codes, phones, emails, Google Maps links) so `/rc-centres/` renders **statically** (turning 2,047 imp / 0.39% CTR into 100+ monthly clicks!)
- [ ] Write **10 Programme Deep-Dive Guides** (each 1,200+ words, linked to real PDFs & syllabus):
  - `MSW` (MA Social Work) & `MSO` (MA Sociology — `MSO-001` to `MSO-004`)
  - `MCOM` (`MCO-01` to `MCO-22`, synopsis & assignment guide)
  - `MAEC` / `MEC` (MA Economics — `MEC-101`, `MEC-102`, `MEC-203`)
  - `MEG` (MA English — `MEG-01`, `MEG-02`, `MEG-08`, `MEG-10`)
  - `BSCM` & `BSCG` (full form, subject codes, practicals & lab rules)
  - `B.ED` (assignments, study material in Hindi/English, teaching practice)
  - `DECE` (`DECE-01`, `DECE-02`, `DECE-03`, project work & Odia/Hindi/English tips)
  - `PGDCA_NEW` & `MSCIS` (`MCS-201`, `MCS-202`, practicals & PYQs)
  - `BLIS` (Bachelor of Library & Information Science — assignments & practicals)
  - `BAHIH` (BA History Honours — `BHIC-106`, `BHIC-108`, `BHIC-110`)
- [ ] Write **5 Hindi / Bilingual High-CTR Guides** (capturing Devanagari & Hinglish search volume!):
  - इग्नू असाइनमेंट 2026–27 कैसे बनाएं और जमा करें (Front Page + 90+ अंक टिप्स)
  - इग्नू परीक्षा में पास होने के आसान तरीके (Short Notes + PYQ रणनीति)
  - इग्नू रीजनल सेंटर और स्टडी सेंटर कैसे पता करें
  - इग्नू का पेपर कैसा आता है? पासिंग मार्क्स और ग्रेड कार्ड नियम
  - `MHD-02`, `MHD-03`, `MHD-04`, `MHD-07`, `MHD-10`, `MHD-11` PYQ & Notes Hub (Hindi)
- [ ] Add interactive **IGNOU Grade Card / Percentage Calculator** (pure client-side JS tool — massive backlink & repeat-visit magnet!)

---

### ⏳ Milestone 3 — Session 3
**Target:** Top 50 High-Search Subject Code Deep-Dive Articles + Internal Linking Boost (Total: 60–80+ guides)

- [ ] Differentiate `/subject/assignment/`, `/subject/pyq/`, `/subject/study-material/`, and `/subject/notes/` templates so Google does **not** see near-duplicate content across the 4 tabs (huge crawl-budget & helpful-content win for AdSense!)
- [ ] Publish **20–25 Subject-Specific Deep Guides** for the exact codes showing up in GSC (e.g., `MHD-02`..`MHD-16`, `BEGC-102`, `BEGC-105`, `BEGC-107`, `BEGC-110`, `BEGC-112`, `BEGC-113`, `BEGE-142`, `BEGE-144`, `BEGG-174`, `BPAC-104`, `BPAC-111`, `BCS-40`, `BCS-151`, `MCS-202`, `BSOC-110`, `BPCS-183`, `MANI-003`, `BANS-183`, `BANS-184`, `MTTM-009`, `MCOP-001`)
- [ ] Add **BreadcrumbList** JSON-LD across all subject & programme pages
- [ ] Optimize **Assignment Front Page Generator** (free printable PDF/HTML tool inside `/assignments/` — huge organic traffic + social sharing!)

---

### ⏳ Milestone 4 — Session 4
**Target:** AdSense Revenue Optimization, Core Web Vitals & Search Console Check-In

- [ ] Review fresh 28-day GSC report after Session 1–3 deployments (compare indexed pages, CTR, top movers, impressions)
- [ ] Prune/noindex ultra-thin subject pages that have zero assignments, zero PYQs, and zero study material units (maximizes domain quality score for Google AdSense!)
- [ ] Verify AdSense policy checklist:
  - Clear `About Us`, `Contact`, `Privacy Policy`, `Terms`, `Disclaimer` linked in footer
  - Original value-added editorial content on every monetized landing page (no thin download-only pages)
  - Fast mobile CLS/LCP with reserved ad container heights
  - `ads.txt` verified at `https://ignous.in/ads.txt`
- [ ] Add sticky mobile bottom quick-bar (Assignments · PYQs · Books · Notes) for return-visit retention

---

## Quick Resume Checklist for Next Session

When you come back next session, just tell me:
> **"Continue SEO_CONTENT_ROADMAP.md — let's execute Milestone 2."**

And remember after this deployment to **submit the new `https://ignous.in/sitemap.xml` inside Google Search Console → Sitemaps** so Google immediately discovers all 7 child sitemaps and re-crawls the fixed canonical URLs!
