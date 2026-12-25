# IGNOUS (ignous.in) — SEO Growth, Core Web Vitals & AdSense Roadmap

> **Last Updated:** 2026-12-25 (Session 2 / Milestone 2 Completed)
> **GSC Traffic Baseline (2026-11-25 to 2026-12-22 — 28 Days):**
> - **Clicks:** 17/day → **77/day** (peak 93/day) · Avg Position **6.9 – 8.3**
> - **Device Split:** Mobile 79% · Desktop 17% · Tablet 3.8% (6.30% CTR)
> - **Translated Results (Hindi/Regional):** 129 clicks / 3,082 imp (4.19% CTR at pos 5.90)

---

## Core Web Vitals & Technical Fixes (Session 2 — 2026-12-25)

### Why Core Web Vitals Failed on Dec 25 PageSpeed Insights
- **Desktop:** LCP `1.5s` ✅ · INP `85ms` ✅ · FCP `1.5s` ✅ · TTFB `0.8s` ✅ · **CLS `0.52` (field) / `0.378` (lab) ❌**
- **Mobile:** LCP `1.8s` ✅ · INP `178ms` ✅ · FCP `1.7s` ✅ · TTFB `0.9s` · **CLS `0.86` (field) / `0.816` (lab) ❌**
- **Exact Root Causes Found & Fixed:**
  1. **Above-the-fold ad collapse shift:** `.ad-slot-header` sat directly above the homepage hero and collapsed via `container.hidden = true` when AdSense returned unfilled, making the entire hero jump upward by 150–300px! **Fixed:** Moved homepage ad slot **below** the hero, locked `min-height`, and stopped collapsing header slots on unfilled status.
  2. **Dynamic JS DOM injection below hero:** `wireResourceSearch()` injected the entire search panel via JS after page paint. **Fixed:** Pre-rendered `<section id="resourceSearchPanel">` statically inside `index.astro`.
  3. **8.5 MB wasted download on homepage:** `search-index.json` was auto-fetched on every homepage load even when nobody searched! **Fixed:** Lazy-loads ONLY on search focus/input/filter.
  4. **Logo delivery weight:** Replaced `logo-mark.png` (47 KB, 256px) with crisp `logo-mark-96.png` (10.7 KB, 96px) across all 14,100+ pages (~37 KB saved per page load).
  5. **Render-blocking Font Awesome CSS:** Switched to non-blocking `rel="preload"` + `<noscript>` fallback across all pages.
  6. **Accessibility `94` → ~`98–100`:** Added `<main id="main-content">` landmark on homepage & subpages, fixed skipped heading levels (`h4` → `h3` in portal cards & footer), darkened badge contrast (`badge-amber`, `badge-blue`, `badge-green`).
  7. **Cache lifetimes:** Extended `/assets/**` and `/favicon.ico` `Cache-Control` to 30 days (`max-age=2592000`) with `?v=3.2` cache-busting.

### 404 Errors & Canonical Cleanup (Session 2)
- **Custom branded `public/404.html` created** — replaces Firebase's default 404 page with your logo, search box, and links to all hubs.
- **301 Redirects added in `firebase.json`:**
  - `/subject-blog`, `/subject-blog/`, `/subject-blog/**` → `/pyq/` (fixes 3 of the 6 GSC 404 URLs!)
  - `/programme`, `/programme/` → `/study-materials/`
  - `/post`, `/post/`, `/post/**` → `/blog/`
  - All legacy `*.php` URLs (`assignments.php`, `pyq.php`, etc.) → clean Astro routes!
- **Schema.org `SearchAction` bug fixed:** `%7Bsearch_term_string%7D` → `{search_term_string}` across all pages (stops Google from literally crawling `/assignments/?q=%7Bsearch_term_string%7D`!).
- **Action needed in Firebase Console:** Confirm `www.ignous.in` is configured to redirect to apex `ignous.in` inside **Firebase Console → Hosting → Custom Domains** (domain-level `www` redirect cannot be set inside `firebase.json`).
- **About the 354 "Alternate page with proper canonical tag" URLs:** Almost all were crawled **before** the Dec 24 canonical fix or are `?programme=...` / `?subject=...` filter links pointing cleanly to their base hub. Now that self-canonicals + full sitemap index are live, re-check GSC in 2–4 weeks.

---

## Multi-Session Milestone Progress

### ✅ Milestone 1 — Session 1 (DONE: 2026-12-24)
- [x] Eliminated Supabase runtime fetching (100% static/local CDN architecture — zero free-tier egress)
- [x] Rolled out uploaded brand logo + `IGNOU` lockup + multi-device favicons everywhere
- [x] Fixed broken duplicate canonicals across all 14,100+ pages
- [x] Extracted `2025 jun pyq` xlsx + built `data/pyqs.json` (**10,531 unique Google Drive PYQ PDFs across 3,717 subjects**) and injected into **9,736 subject HTML pages**
- [x] Split `sitemap.xml` into a full 7-child Sitemap Index covering **14,134+ URLs**
- [x] Published **12 new SEO blog articles** (16 total in `posts.json` / 17 blog URLs)

### ✅ Milestone 2 — Session 2 (DONE: 2026-12-25)
- [x] **Core Web Vitals CLS overhaul** (relocated homepage ad below hero, static search panel, locked ad heights, lazy-loaded 8.5 MB search index, 96px lightweight logo, non-blocking Font Awesome, 30-day asset caching)
- [x] **Accessibility fixes** (`<main>` landmark, sequential `h1→h2→h3` hierarchy, stronger badge contrast)
- [x] **Custom branded `404.html`** + **301 redirects** for all legacy `/subject-blog/`, `/programme/`, `/post/`, and `*.php` URLs
- [x] Fixed Schema.org `SearchAction` literal URL bug (`%7Bsearch_term_string%7D` → `{search_term_string}`)
- [x] Created **`data/rc_centres.json` (56 IGNOU Regional Centres)** and pre-rendered all 56 statically on `/rc-centres/`
- [x] Built interactive, zero-backend **[IGNOU Grade Card & Percentage Calculator](https://ignous.in/grade-card-calculator/)** (`/grade-card-calculator/`)
- [x] Published **15 brand-new Milestone 2 SEO articles** (**31 total in `posts.json` / 32 blog URLs!**):
  - **10 Programme Deep-Dives:** `MSW`, `MSO`, `MCOM`, `MAEC/MEC`, `MEG`, `BSCM/BSCG`, `B.ED`, `DECE`, `PGDCA_NEW/MSCIS`, `BAHIH`
  - **5 Hindi / Bilingual High-CTR Guides:** असाइनमेंट कैसे बनाएं, परीक्षा में पास होने के तरीके, रीजनल सेंटर कैसे पता करें, पासिंग मार्क्स व 30:70 नियम, MHD-02 to MHD-16 Hindi PYQ Hub

---

### ⏳ Milestone 3 — Session 3 (NEXT SESSION)
**Target:** Template Differentiation + Top 30 Subject-Code Deep Guides + Free Printable Assignment Front Page Generator

**Why:** Eliminates near-duplicate content across the 4 subject page types (`/assignment/`, `/pyq/`, `/study-material/`, `/notes/`), directly solving Google's *"Crawled – currently not indexed"* warnings and raising AdSense approval confidence!

- [ ] Differentiate `/subject/assignment/`, `/subject/pyq/`, `/subject/study-material/`, and `/subject/notes/` layouts so each tab has **unique primary content & H2 structure** (no duplicate boilerplate!)
- [ ] Build free interactive **[IGNOU Assignment Front Page Generator](/assignment-front-page/)** (fill details → instant printable A4 PDF via browser print — huge organic traffic & WhatsApp sharing magnet!)
- [ ] Publish **15–20 High-Demand Subject Deep Guides** targeting exact GSC queries:
  - `BEGC-101`, `BEGC-102`, `BEGC-105`, `BEGC-107`, `BEGC-110`, `BEGC-112`, `BEGC-113`
  - `BEGE-142`, `BEGE-144`, `BEGG-174`, `BPAC-104`, `BPAC-111`
  - `BCS-40`, `BCS-151`, `MCS-202`, `BSOC-110`, `BPCS-183`
  - `BLIS` (Bachelor of Library & Information Science) complete guide
  - `BANS-183`, `BANS-184`, `MANI-003`, `MTTM-009`, `MCOP-001`
- [ ] Add `BreadcrumbList` JSON-LD across all 13,708 subject & 388 programme pages
- [ ] Add lightweight `noindex, follow` review check for ultra-thin subject pages (0 assignments + 0 PYQs + 0 units)

---

### ⏳ Milestone 4 — Session 4
**Target:** AdSense Revenue Optimization, Sticky Mobile Quick-Bar & Fresh GSC Check-In

- [ ] Compare new 28-day GSC report & PageSpeed Insights (verify CLS `< 0.1` green pass in CrUX 28-day field data!)
- [ ] Check `"Not found (404)"` & `"Crawled – currently not indexed"` validation progress in GSC
- [ ] Add clean, zero-CLS **sticky mobile bottom quick-nav** (Home · Assignments · PYQs · Books · Calc) for higher return visits & pages/session
- [ ] Add Hindi versions of top 5 remaining programme guides (`BAG`, `BCOMG`, `MSW`, `MPS`, `MSO`)
- [ ] Audit AdSense policy readiness (About, Contact, Privacy Policy, Terms, Disclaimer, `ads.txt`, E-E-A-T editorial credits)

---

## Quick Resume Command for Next Session

When you come back next time, just say:
> **"Continue SEO_CONTENT_ROADMAP.md — let's execute Milestone 3."**

And remember after this deployment:
1. Check **PageSpeed Insights** on `https://ignous.in/` to confirm the new lab CLS dropped sharply!
2. In **Google Search Console**, click **"Validate Fix"** on **Not found (404)** and re-submit `https://ignous.in/sitemap.xml`!
3. In **Firebase Console → Hosting → Custom Domains**, make sure `www.ignous.in` redirects to `ignous.in`.
