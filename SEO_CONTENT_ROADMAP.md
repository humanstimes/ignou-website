# IGNOUS (ignous.in) — SEO Growth, Core Web Vitals & AdSense Roadmap

> **Last Updated:** 2026-12-26 (Session 3 / Milestone 3 Completed)
> **Total Published Blog Articles:** **36 articles** in `data/posts.json` (**37 blog URLs** including `/blog/ignou-exam-admit-card-update/`)
> **Total Verified Resources:** **5,720** Assignments · **10,531** PYQ PDFs · **3,431** eGyanKosh Books · **56** Regional Centres · Interactive **Grade Card Calculator**

---

## Multi-Session Milestone Progress

### ✅ Milestone 1 — Session 1 (DONE: 2026-12-24)
- [x] Eliminated Supabase runtime fetching (100% static/local CDN architecture — zero free-tier egress)
- [x] Rolled out uploaded brand logo + `IGNOU` lockup + multi-device favicons everywhere
- [x] Fixed broken duplicate canonicals across all 14,100+ pages
- [x] Built `data/pyqs.json` (**10,531 unique Google Drive PYQ PDFs across 3,717 subjects**) and injected into **9,736 subject HTML pages**
- [x] Replaced capped sitemap with a full 7-child Sitemap Index (`sitemap.xml`)
- [x] Published **12 new SEO blog articles** (16 total in `posts.json`)

### ✅ Milestone 2 — Session 2 (DONE: 2026-12-25)
- [x] **Core Web Vitals CLS overhaul** (relocated homepage ad below hero, static search panel, locked ad heights, lazy-loaded 8.5 MB search index, 96px lightweight logo, non-blocking Font Awesome, 30-day asset caching)
- [x] **Accessibility fixes** (`<main>` landmark, sequential `h1→h2→h3` hierarchy, stronger badge contrast)
- [x] **Custom branded `public/404.html`** + **301 redirects** for `/subject-blog/**`, `/programme/`, `/post/**`, and legacy `*.php` routes
- [x] Fixed Schema.org `SearchAction` (`%7Bsearch_term_string%7D` → `{search_term_string}`)
- [x] Created **`data/rc_centres.json` (56 IGNOU Regional Centres)** and pre-rendered all 56 statically on `/rc-centres/`
- [x] Built interactive **[IGNOU Grade Card & Percentage Calculator](/grade-card-calculator/)** (30:70 rule)
- [x] Published **15 new SEO articles** (10 programme guides + 5 Hindi guides → **31 total in `posts.json`**)

### ✅ Milestone 3 — Session 3 (DONE: 2026-12-26)
**Target:** 5 Deep, Textbook-Backed Subject Code Guides with real eGyanKosh PDFs, Assignments, PYQs & Rich `Course` + `LearningResource` Schema.org JSON-LD.

- [x] Normalized missing year labels in `data/pyqs.json` (`"June"` → `"June 2025"`, etc.)
- [x] Upgraded static blog generator to emit **5-type Schema.org JSON-LD** on every subject guide: `BlogPosting` + `BreadcrumbList` + `Course` + `LearningResource` + `FAQPage`
- [x] Published **5 in-depth, IGNOU-book-backed subject articles** (**36 total in `posts.json` / 37 blog URLs**):
  1. **`MPS-003`** — [India: Democracy and Development](https://ignous.in/blog/ignou-mps-003-india-democracy-development-guide-books-pyq/) *(Book-I Units 13–18 + 2026–27 English/Hindi Assignments + 4 PYQs + 8 repeated exam questions)*
  2. **`BANS-184`** — [Public Health and Epidemiology](https://ignous.in/blog/ignou-bans-184-public-health-epidemiology-guide-books-pyq/) *(Block-1 & Block-2 PDFs + Epidemiological Triad + Prevention Levels + 2026–27 Assignments + 4 PYQs)*
  3. **`BPAC-104`** — [Administrative System at State and District Levels](https://ignous.in/blog/ignou-bpac-104-state-district-administration-guide-books-pyq/) *(Block-1 & Block-2 PDFs + Governor/CM/Secretariat vs Directorates + 2026–27 Assignments + 4 PYQs)*
  4. **`BEGC-102`** — [European Classical Literature](https://ignous.in/blog/ignou-begc-102-european-classical-literature-guide-books-pyq/) *(Homer: The Iliad & Sophocles: Oedipus Rex notes + eGyanKosh PDFs + Assignments + 4 PYQs)*
  5. **`BEVAE-181`** — [Environmental Studies (AECC)](https://ignous.in/blog/ignou-bevae-181-environmental-studies-aecc-guide-books-pyq/) *(Ecosystems, 10% Law, Forest Resources, MCQ/OMR Strategy + Assignments + 4 PYQs)*
- [x] Rebuilt all **36 static blog pages**, updated `/blog/` listing statically, regenerated `sitemap-blog.xml` & `sitemap.xml`, pushed to GitHub & deployed live

---

### ⏳ Milestone 4 — Session 4 (NEXT SESSION)
**Target:** Next Batch of 5 High-Demand Subject Deep-Dives (eGyanKosh-Backed) + Free Printable Assignment Front Page Generator

Pick the next **5 verified, high-impression GSC subjects** with complete eGyanKosh PDFs, assignments & PYQs:
- [ ] **`BEGC-113`** — Modern European Drama *(direct GSC assignment query!)*
- [ ] **`BHIC-110`** — History of India (1757–1857) *(direct GSC PYQ query!)*
- [ ] **`BSOC-110`** — Social Stratification *(direct GSC PYQ query!)*
- [ ] **`MCS-202`** — Computer Organisation *(direct GSC PYQ query!)*
- [ ] **`BCS-040`** — Statistical Techniques *(direct GSC query + high search volume!)*
- [ ] Build free interactive **[IGNOU Assignment Front Page Generator](/assignment-front-page/)** (fill Name, Enrollment No., Programme, Course Code, RC/SC Code → instant printable A4 PDF!)
- [ ] Fix `"session": "June"` labels in existing pre-rendered `public/subject/` HTML files where `2025_jun` was originally injected without year

---

### ⏳ Milestone 5 — Session 5 (FUTURE)
**Target:** Template Differentiation + AdSense Optimization + Fresh GSC Performance Review

- [ ] Differentiate `/subject/assignment/`, `/subject/pyq/`, `/subject/study-material/`, and `/subject/notes/` templates so Google stops treating them as near-duplicates (*"Crawled – currently not indexed"* fix!)
- [ ] Write **5 Hindi Subject Deep-Dives** (`MHD-07`, `MHD-10`, `BPCS-183`, `MCO-04`, `BSHF-101`) using real IGNOU Hindi textbook units & PDFs
- [ ] Review fresh 28-day GSC report & PageSpeed Insights (confirm CrUX CLS `< 0.1` green pass!)
- [ ] Audit AdSense policy readiness (`ads.txt`, Privacy/Terms/About/Contact, clean ad spacing, zero thin pages)
- [ ] Add zero-CLS **sticky mobile bottom quick-nav** (Home · Assignments · PYQs · Books · Calc)

---

## Quick Resume Command for Next Session

When you come back next time, just say:
> **"Continue SEO_CONTENT_ROADMAP.md — let's execute Milestone 4."**

### Google Search Console Submit Checklist (After Session 3 Deploy)
1. Open **Google Search Console → Sitemaps** and re-submit `https://ignous.in/sitemap.xml` (or specifically `https://ignous.in/sitemap-blog.xml`).
2. Use **URL Inspection → Request Indexing** on the 5 new high-value subject articles:
   - `https://ignous.in/blog/ignou-mps-003-india-democracy-development-guide-books-pyq/`
   - `https://ignous.in/blog/ignou-bans-184-public-health-epidemiology-guide-books-pyq/`
   - `https://ignous.in/blog/ignou-bpac-104-state-district-administration-guide-books-pyq/`
   - `https://ignous.in/blog/ignou-begc-102-european-classical-literature-guide-books-pyq/`
   - `https://ignous.in/blog/ignou-bevae-181-environmental-studies-aecc-guide-books-pyq/`
3. Check **Enhancements → Breadcrumbs / Courses / FAQs** after Google re-crawls to verify all 5 rich schema types validate green!
