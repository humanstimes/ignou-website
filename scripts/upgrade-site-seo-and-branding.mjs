import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcPagesDir = path.join(root, 'src', 'pages');
const publicDir = path.join(root, 'public');
const dataDir = path.join(root, 'data');

const NEW_FAVICONS_HTML = `<!-- Brand Favicon & App Icons -->
    <link rel="icon" href="/favicon.ico" sizes="any">
    <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32x32.png">
    <link rel="icon" type="image/png" sizes="16x16" href="/assets/favicon-16x16.png">
    <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
    <link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png">
    <link rel="manifest" href="/site.webmanifest">
    <meta name="theme-color" content="#5B47F5">`;

function newLogoMarkup(isFooter = false) {
  return `<span class="dynamic-logo-wrap${isFooter ? ' dynamic-logo-footer' : ''}" aria-label="IGNOUS Logo">
        <span class="brand-mark-stack">
            <img src="/assets/logo-mark.png" alt="IGNOUS logo" class="brand-logo-img" width="38" height="38" decoding="async">
            <span class="brand-mark-sub">IGNOU</span>
        </span>
        <span class="dynamic-logo-text">
            <span class="dynamic-logo-main" style="color:${isFooter ? '#FFFFFF' : '#0F172A'};">IGNOUS<span class="dynamic-logo-badge">.IN</span></span>
            <span class="dynamic-logo-sub" style="color:${isFooter ? '#C4B5FD' : '#5B47F5'};">IGNOU STUDENT HUB</span>
        </span>
    </span>`;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[ch]);
}

function normalizeCode(code) {
  return String(code || '').toUpperCase().replace(/\s+/g, '').replace(/-/g, '');
}

// High-impact GSC CTR / Title / Meta Description upgrades
const SEO_OVERRIDES = {
  '': {
    title: 'IGNOUS — Free IGNOU Study Material PDF, Assignments 2026–27, PYQs & Short Notes',
    description: 'Download 5,720+ IGNOU Assignments 2026–27, 10,500+ Previous Year Question Papers (Dec 2024 – June 2026), 3,400+ eGyanKosh Study Material books & exam short notes — 100% free on IGNOUS (ignous.in).',
  },
  pyq: {
    title: 'IGNOU PYQ Download (Dec 2024 – June 2026) | 10,500+ Previous Year Question Papers PDF',
    description: 'Free subject-wise IGNOU PYQ PDF download for June & December Term-End Exams (2024, 2025, 2026). Search 3,700+ course codes like MHD-01, MCS-023, BEGC-101, MPS-001 & pass faster on IGNOUS.',
  },
  'rc-centres': {
    title: 'IGNOU Regional Centre List 2026–27 | Find RC Code, Address, Phone & Study Centre',
    description: 'Complete IGNOU Regional Centre (RC) directory & finder guide. Check RC codes, addresses, emails & official portals for Delhi (RC-1, RC-2, RC-3), Lucknow, Mumbai, Chennai, Kolkata, Pune & HQ Maidan Garhi.',
  },
  notifications: {
    title: 'IGNOU Latest Notifications & Updates 2026–27 | Exam Form, Assignment Last Date & Results',
    description: 'Track latest IGNOU notifications, assignment submission last dates, December 2026 / June 2027 exam form alerts, hall ticket releases, date sheets & grade card updates in one clean list.',
  },
  assignments: {
    title: 'IGNOU Assignments 2026–27 PDF Download | 5,720+ Verified TMA Question Papers',
    description: 'Download free IGNOU Assignments 2026–27 question paper PDFs for July 2026 & January 2027 sessions (English & Hindi). Check valid session, marks, weightage & submission due dates.',
  },
  'study-materials': {
    title: 'IGNOU Study Material PDF Download (Hindi & English) | 3,400+ eGyanKosh Books Free',
    description: 'Download official IGNOU books & eGyanKosh study material PDFs by subject code or programme. 77,800+ free Hindi & English unit PDFs for BAG, BCOMG, BSCG, BCA, MBA, MHD & MA courses.',
  },
  notes: {
    title: 'IGNOU Short Notes & Important Questions PDF 2026–27 | Fast Exam Revision Hub',
    description: 'Revise faster with IGNOU exam short notes, repeated important questions & 7-day revision guides organized by subject code. Free, mobile-friendly & built for working IGNOU students.',
  },
  blog: {
    title: 'IGNOU Student Guides & Blog 2026–27 | PYQ Strategy, Assignment Tips & Programme Hubs',
    description: 'Read practical, human-written IGNOU guides on PYQ download strategy, assignment front page & 90+ tips, MHD-01, MAEDU, BAFHD, BAEGH, MPS, MCS-023, RC finder & Samarth fixes.',
  },
};

function replaceBrandAndHead(html, { canonicalUrl, pageKey, extraMeta = '' } = {}) {
  let out = html;

  // Replace favicons block
  out = out.replace(
    /<!--\s*(?:Dynamic|Brand)\s+Favicon[\s\S]*?<meta name="theme-color" content="[^"]*">/i,
    NEW_FAVICONS_HTML,
  );
  // Fallback single icon links if comment missing
  out = out.replace(
    /<link rel="icon" type="image\/svg\+xml" href="\/assets\/favicon\.svg"\s*\/?>/gi,
    '<link rel="icon" href="/favicon.ico" sizes="any">\n    <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32x32.png">\n    <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">',
  );
  out = out.replace(
    /<link rel="apple-touch-icon" href="\/assets\/favicon\.svg"\s*\/?>/gi,
    '<link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png">',
  );

  // Replace header & footer dynamic-logo-wrap SVG lockups with uploaded logo
  out = out.replace(
    /(<a[^>]*class="site-brand"[^>]*>)[\s\S]*?(<\/a>)/gi,
    (_, open, close) => `${open}\n                ${newLogoMarkup(false)}\n            ${close}`,
  );
  out = out.replace(
    /(<a[^>]*class="footer-brand"[^>]*>)[\s\S]*?(<\/a>)/gi,
    (_, open, close) => `${open}\n                    ${newLogoMarkup(true)}\n                ${close}`,
  );

  // Replace OG / Twitter / Schema logo URLs
  out = out.replaceAll('https://ignous.in/assets/logo.svg', 'https://ignous.in/assets/logo.png');
  out = out.replaceAll('src="/assets/logo.svg"', 'src="/assets/logo-mark.png"');

  // Bump CSS version for instant cache refresh
  out = out.replace(/\/assets\/css\/style\.css(?:\?v=[\d.]+)?/g, '/assets/css/style.css?v=3.1');

  // Fix canonical & og:url if provided
  if (canonicalUrl) {
    out = out.replace(
      /<link rel="canonical" href="[^"]*">/,
      `<link rel="canonical" href="${canonicalUrl}">`,
    );
    out = out.replace(
      /<meta property="og:url" content="[^"]*">/,
      `<meta property="og:url" content="${canonicalUrl}">`,
    );
  }

  // Upgrade title/description for key pages
  if (pageKey !== undefined && SEO_OVERRIDES[pageKey]) {
    const { title, description } = SEO_OVERRIDES[pageKey];
    const safeTitle = escapeHtml(title);
    const safeDesc = escapeHtml(description);
    out = out.replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`);
    out = out.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${safeDesc}">`);
    out = out.replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${safeTitle}">`);
    out = out.replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${safeDesc}">`);
    out = out.replace(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${safeTitle}">`);
    out = out.replace(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${safeDesc}">`);
  }

  if (extraMeta) {
    out = out.replace('</head>', `${extraMeta}\n</head>`);
  }

  return out;
}

// 1. Load datasets
const posts = JSON.parse(await readFile(path.join(dataDir, 'posts.json'), 'utf8'))
  .filter((p) => (p.status || 'published') === 'published');
const pyqsRaw = JSON.parse(await readFile(path.join(dataDir, 'pyqs.json'), 'utf8'));
// Index PYQs by normalized code (no hyphens/spaces) for reliable matching
const pyqLookup = new Map();
for (const [code, items] of Object.entries(pyqsRaw)) {
  const norm = normalizeCode(code);
  if (!pyqLookup.has(norm)) pyqLookup.set(norm, []);
  pyqLookup.get(norm).push(...items);
}
console.log(`Loaded ${posts.length} posts & ${pyqLookup.size.toLocaleString()} normalized PYQ subject keys.`);

// Extract header/footer shell from src/pages/index.astro for static blog pages
const indexAstro = await readFile(path.join(srcPagesDir, 'index.astro'), 'utf8');
const indexB64Match = indexAstro.match(/Buffer\.from\('([^']+)',\s*'base64'\)/);
const rawIndexHtml = Buffer.from(indexB64Match[1], 'base64').toString('utf8');
const upgradedIndexSample = replaceBrandAndHead(rawIndexHtml, {
  canonicalUrl: 'https://ignous.in/',
  pageKey: '',
});

const headerStart = upgradedIndexSample.indexOf('<!-- Main Sticky Header -->');
const headerEnd = upgradedIndexSample.indexOf('</header>', headerStart);
const footerStart = upgradedIndexSample.indexOf('<!-- SEO Silo Links & Main Footer -->');
const shellHeader = headerStart > -1 && headerEnd > headerStart
  ? upgradedIndexSample.slice(headerStart, headerEnd + '</header>'.length)
  : '';
const shellFooter = footerStart > -1
  ? upgradedIndexSample.slice(footerStart)
  : '';

if (!shellHeader || !shellFooter) {
  throw new Error('Could not extract site header/footer shell from index.astro');
}
// Make Blog nav link active in blog header
const blogHeader = shellHeader
  .replace('class="nav-link active"', 'class="nav-link "')
  .replace('href="/blog/" class="nav-link "', 'href="/blog/" class="nav-link active"');

// 2. Update ALL src/pages/**/*.astro
async function walkAstro(dir) {
  const results = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...await walkAstro(full));
    else if (entry.name.endsWith('.astro')) results.push(full);
  }
  return results;
}

const astroFiles = await walkAstro(srcPagesDir);
let astroUpdated = 0;
for (const file of astroFiles) {
  const rel = path.relative(srcPagesDir, file).replace(/\\/g, '/');
  const pageKey = rel === 'index.astro'
    ? ''
    : rel.replace(/\/index\.astro$/, '').replace(/\.astro$/, '');
  const content = await readFile(file, 'utf8');
  const m = content.match(/^---\r?\nconst html = Buffer\.from\('([^']+)',\s*'base64'\)\.toString\('utf8'\);\r?\n---/);
  if (m) {
    let decoded = Buffer.from(m[1], 'base64').toString('utf8');
    const canonical = pageKey === '' ? 'https://ignous.in/' : `https://ignous.in/${pageKey}/`;
    decoded = replaceBrandAndHead(decoded, { canonicalUrl: canonical, pageKey });

    // For /blog/ listing page: pre-render ALL published blog cards statically for SEO!
    if (pageKey === 'blog') {
      const cardsHtml = posts.map((post) => {
        const url = `/blog/${encodeURIComponent(post.slug)}/`;
        const thumb = post.thumbnail ? `<a href="${url}"><img src="${escapeHtml(post.thumbnail)}" alt="${escapeHtml(post.title)}" loading="lazy" style="width:100%;height:200px;object-fit:cover;"></a>` : '';
        return `<article class="card" style="padding:0;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;">
          <div>${thumb}<div style="padding:20px;">
            <div class="d-flex justify-between align-center mb-2">
              <span class="badge badge-blue">${escapeHtml(post.category || 'IGNOU')}</span>
              <small style="color:var(--slate-500);">${escapeHtml(post.created_at || '')}${post.read_time ? ` • ${escapeHtml(post.read_time)}` : ''}</small>
            </div>
            <h2 style="font-size:1.12rem;margin-bottom:8px;"><a href="${url}" style="color:var(--slate-900);">${escapeHtml(post.title)}</a></h2>
            <p style="font-size:0.88rem;color:var(--slate-600);">${escapeHtml(post.excerpt || '')}</p>
          </div></div>
          <div style="padding:0 20px 20px;"><a href="${url}" class="btn btn-primary btn-sm" style="width:100%;">Read Complete Article <i class="fa-solid fa-arrow-right"></i></a></div>
        </article>`;
      }).join('\n');
      decoded = decoded.replace(
        /(<div class="grid-3">)[\s\S]*?(<\/div>\s*<\/div>\s*<\/section>)/,
        `$1\n${cardsHtml}\n$2`,
      );
    }

    const reEncoded = Buffer.from(decoded, 'utf8').toString('base64');
    const updated = content.replace(m[1], reEncoded);
    await writeFile(file, updated);
    astroUpdated += 1;
  } else {
    // Plain Astro file (admin, amitonmission, blog/ignou-exam-admit-card-update)
    const updated = replaceBrandAndHead(content);
    if (updated !== content) {
      await writeFile(file, updated);
      astroUpdated += 1;
    }
  }
}
console.log(`Updated ${astroUpdated} Astro source pages with new logo, favicons & GSC SEO upgrades.`);

// 3. Build ALL static blog HTML pages under public/blog/<slug>/index.html
function renderBlogBlocks(post) {
  const parts = [];
  if (Array.isArray(post.blocks)) {
    for (const block of post.blocks) {
      if (block.type === 'heading') {
        const tag = ['h2', 'h3', 'h4'].includes(block.level) ? block.level : 'h2';
        parts.push(`<${tag}>${escapeHtml(block.text)}</${tag}>`);
      } else if (block.type === 'paragraph') {
        parts.push(`<div class="el-paragraph">${block.content || ''}</div>`);
      } else if (block.type === 'html') {
        parts.push(block.code || '');
      } else if (block.type === 'notice') {
        const st = ['info', 'success', 'warning', 'danger'].includes(block.style) ? block.style : 'info';
        parts.push(`<div class="el-notice el-notice-${st}"><strong><i class="fa-solid fa-circle-info"></i> ${escapeHtml(block.title || 'Important IGNOU Update')}</strong><p>${escapeHtml(block.text || '')}</p></div>`);
      } else if (block.type === 'cta_app') {
        parts.push(`<div class="el-app-cta"><div class="el-app-cta-content"><span class="badge badge-amber"><i class="fa-solid fa-star"></i> IGNOUS Official App</span><h3>${escapeHtml(block.title || 'Download IGNOUS Mobile App')}</h3><p>${escapeHtml(block.subtitle || 'Solved Assignments, Solved PYQs & Notes on Google Play.')}</p></div><a href="https://play.google.com/store/apps/details?id=com.amitonmission.ignou_free_materials" target="_blank" rel="noopener noreferrer" class="btn btn-amber btn-lg"><i class="fa-brands fa-google-play"></i> Get it on Google Play</a></div>`);
      }
    }
  }
  return parts.join('\n');
}

for (const post of posts) {
  const slugDir = path.join(publicDir, 'blog', post.slug);
  await mkdir(slugDir, { recursive: true });
  const canonicalUrl = `https://ignous.in/blog/${encodeURIComponent(post.slug)}/`;
  const title = post.meta_title || `${post.title} | IGNOUS`;
  const description = post.meta_description || post.excerpt || '';
  const keywords = post.keywords || 'IGNOU, IGNOUS, ignous.in';
  const imageUrl = post.thumbnail || 'https://ignous.in/assets/logo.png';
  const datePublished = post.created_at || '2026-12-24';
  const dateModified = post.updated_at || datePublished;

  const tocHtml = Array.isArray(post.toc) && post.toc.length
    ? `<nav class="blog-toc" aria-label="Table of Contents"><div class="blog-toc-title"><i class="fa-solid fa-list-ul"></i> In This Guide</div><ol>${post.toc.map((t) => `<li><a href="#${escapeHtml(t.id)}">${escapeHtml(t.text)}</a></li>`).join('')}</ol></nav>`
    : '';
  const takeawayHtml = post.takeaway ? `<div class="blog-takeaway">${post.takeaway}</div>` : '';
  const quickLinksHtml = Array.isArray(post.quick_links) && post.quick_links.length
    ? `<div class="blog-cta-grid">${post.quick_links.map((ql) => `<a href="${escapeHtml(ql.href)}" class="blog-quick-link"><span>${escapeHtml(ql.label)}</span><i class="fa-solid fa-arrow-right"></i></a>`).join('')}</div>`
    : '';
  const faqsHtml = Array.isArray(post.faqs) && post.faqs.length
    ? `<h2 id="faqs">Frequently Asked Questions</h2><div class="el-faq-list">${post.faqs.map((f, idx) => `<details class="faq-item"${idx === 0 ? ' open' : ''}><summary>${escapeHtml(f.q)}</summary><div class="faq-body"><p>${escapeHtml(f.a)}</p></div></details>`).join('')}</div>`
    : '';

  const related = posts.filter((p) => p.slug !== post.slug).slice(0, 3);
  const relatedHtml = `<section class="related-posts-section"><h2>Keep Reading: More IGNOU Guides</h2><div class="grid-3 mt-3">${related.map((r) => `<article class="card" style="padding:18px;display:flex;flex-direction:column;justify-content:space-between;"><div><span class="badge badge-blue mb-2">${escapeHtml(r.category || 'IGNOU')}</span><h3 style="font-size:1rem;margin-bottom:8px;"><a href="/blog/${encodeURIComponent(r.slug)}/" style="color:var(--slate-900);">${escapeHtml(r.title)}</a></h3><p style="font-size:0.84rem;color:var(--slate-600);">${escapeHtml((r.excerpt || '').slice(0, 120))}...</p></div><a href="/blog/${encodeURIComponent(r.slug)}/" class="btn btn-outline btn-sm mt-3">Read Guide →</a></article>`).join('')}</div></section>`;

  const schemaGraph = [
    {
      '@type': 'BlogPosting',
      headline: post.title,
      description,
      image: imageUrl,
      datePublished,
      dateModified,
      author: { '@type': 'Organization', name: 'IGNOUS Editorial Team', url: 'https://ignous.in/about/' },
      publisher: { '@type': 'Organization', name: 'IGNOUS', url: 'https://ignous.in', logo: { '@type': 'ImageObject', url: 'https://ignous.in/assets/logo.png' } },
      mainEntityOfPage: canonicalUrl,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://ignous.in/' },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://ignous.in/blog/' },
        { '@type': 'ListItem', position: 3, name: post.title, item: canonicalUrl },
      ],
    },
  ];
  if (Array.isArray(post.faqs) && post.faqs.length) {
    schemaGraph.push({
      '@type': 'FAQPage',
      mainEntity: post.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }

  const pageHtml = `<!DOCTYPE html>
<html lang="en-IN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <meta name="keywords" content="${escapeHtml(keywords)}">
    <meta name="author" content="IGNOUS (ignous.in)">
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
    <link rel="canonical" href="${canonicalUrl}">
    ${NEW_FAVICONS_HTML}
    <meta property="og:type" content="article">
    <meta property="og:site_name" content="IGNOUS - IGNOU Student Resource Hub">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:url" content="${canonicalUrl}">
    <meta property="og:image" content="${escapeHtml(imageUrl)}">
    <meta property="og:locale" content="en_IN">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(title)}">
    <meta name="twitter:description" content="${escapeHtml(description)}">
    <meta name="twitter:image" content="${escapeHtml(imageUrl)}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&amp;family=Plus+Jakarta+Sans:wght@600;700;800&amp;display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
    <link rel="stylesheet" href="/assets/css/style.css?v=3.1">
    <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': schemaGraph })}</script>
</head>
<body data-static-article="true">
    ${blogHeader}
    <main class="section-pad" style="padding-top:26px;">
        <div class="container" style="max-width:980px;">
            <nav aria-label="Breadcrumb" class="breadcrumb-nav">
                <a href="/">Home</a><span>/</span><a href="/blog/">Blog</a><span>/</span><strong>${escapeHtml(post.category || 'Guide')}</strong>
            </nav>
            <article class="article-box">
                <span class="badge badge-blue">${escapeHtml(post.category || 'IGNOU Guide')}</span>
                <h1 class="mt-2" style="font-size:clamp(1.55rem,3vw,2.15rem);line-height:1.25;">${escapeHtml(post.title)}</h1>
                <div class="blog-meta-bar">
                    <span><i class="fa-regular fa-user"></i> IGNOUS Editorial Team</span>
                    <span><i class="fa-regular fa-calendar"></i> Updated ${escapeHtml(dateModified)}</span>
                    ${post.read_time ? `<span><i class="fa-regular fa-clock"></i> ${escapeHtml(post.read_time)}</span>` : ''}
                </div>
                ${post.thumbnail ? `<img class="blog-hero-img" src="${escapeHtml(post.thumbnail)}" alt="${escapeHtml(post.title)}" loading="eager">` : ''}
                ${takeawayHtml}
                ${quickLinksHtml}
                <div class="ad-container ad-placeholder-box ad-slot-header" aria-label="Advertisement" style="margin:18px 0;"></div>
                ${tocHtml}
                <div class="blog-content">
                    ${renderBlogBlocks(post)}
                    <div class="ad-container ad-placeholder-box ad-slot-inarticle" aria-label="Advertisement" style="margin:24px 0;"></div>
                    ${faqsHtml}
                </div>
                ${relatedHtml}
            </article>
        </div>
    </main>
    ${shellFooter}
`;
  await writeFile(path.join(slugDir, 'index.html'), pageHtml);
}
console.log(`Built ${posts.length} rich static SEO blog pages under public/blog/<slug>/index.html.`);

// 4. Upgrade ALL public/programme/<CODE>/index.html
const progRoot = path.join(publicDir, 'programme');
const progDirs = await readdir(progRoot, { withFileTypes: true });
let progCount = 0;
for (const entry of progDirs) {
  if (!entry.isDirectory()) continue;
  const htmlPath = path.join(progRoot, entry.name, 'index.html');
  let html;
  try {
    html = await readFile(htmlPath, 'utf8');
  } catch {
    continue;
  }
  const canonical = `https://ignous.in/programme/${encodeURIComponent(entry.name)}/`;
  const updated = replaceBrandAndHead(html, { canonicalUrl: canonical });
  if (updated !== html) {
    await writeFile(htmlPath, updated);
    progCount += 1;
  }
}
console.log(`Upgraded ${progCount} programme HTML pages (logo, favicons, self-canonical, OG).`);

// 5. Upgrade ALL public/subject/<type>/<CODE>/index.html + inject REAL PYQ PDF links!
const subjRoot = path.join(publicDir, 'subject');
const subjTypes = ['assignment', 'pyq', 'study-material', 'notes'];
let subjCount = 0;
let pyqInjected = 0;
const genericPyqRegex = /<div class="el-download-card">\s*<div class="el-dl-info">\s*<span class="badge badge-amber">June &amp; Dec TEE<\/span>\s*<h4 style="margin-top:4px;">IGNOU ([^<]+) Previous Year Question Papers Archive \(Last 10 Sessions\)<\/h4>\s*<\/div>\s*<button[^>]*data-url="https:\/\/webservices\.ignou\.ac\.in\/Pre-Question\/"[\s\S]*?<\/button>\s*<\/div>/i;

for (const type of subjTypes) {
  const typeDir = path.join(subjRoot, type);
  let entries = [];
  try {
    entries = await readdir(typeDir, { withFileTypes: true });
  } catch {
    continue;
  }
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const htmlPath = path.join(typeDir, entry.name, 'index.html');
    let html;
    try {
      html = await readFile(htmlPath, 'utf8');
    } catch {
      continue;
    }
    const canonical = `https://ignous.in/subject/${type}/${encodeURIComponent(entry.name)}/`;
    let updated = replaceBrandAndHead(html, { canonicalUrl: canonical });

    // Inject verified Google Drive PYQ PDFs if we have them for this subject code!
    const normCode = normalizeCode(entry.name);
    const pyqItems = pyqLookup.get(normCode);
    if (pyqItems && pyqItems.length > 0 && genericPyqRegex.test(updated)) {
      const codeLabel = escapeHtml(entry.name);
      const cards = pyqItems.slice(0, 10).map((item) => `
        <div class="pyq-session-card">
            <div class="d-flex justify-between align-center flex-wrap gap-2">
                <span class="badge badge-amber"><i class="fa-solid fa-file-pdf"></i> ${escapeHtml(item.session)}</span>
                <span class="badge badge-blue">${escapeHtml(item.lang)}</span>
            </div>
            <h4>IGNOU ${codeLabel} — ${escapeHtml(item.session)} Question Paper</h4>
            <div class="d-flex gap-2">
                <button type="button" class="btn btn-primary btn-sm trigger-download-ad" data-url="${escapeHtml(item.url)}" data-title="IGNOU ${codeLabel} ${escapeHtml(item.session)} PYQ PDF" style="flex:1;"><i class="fa-solid fa-download"></i> Download PDF</button>
                <button type="button" class="btn btn-outline btn-sm trigger-pdf-preview" data-url="${escapeHtml(item.url)}" data-title="IGNOU ${codeLabel} ${escapeHtml(item.session)} Preview" title="Preview PDF"><i class="fa-solid fa-eye"></i></button>
            </div>
        </div>`).join('');
      const replacementBlock = `<p class="mb-2"><strong>${pyqItems.length} verified ${codeLabel} Term-End Exam question paper PDF${pyqItems.length === 1 ? '' : 's'} available directly below</strong> (newest session first):</p><div class="pyq-session-grid">${cards}</div>`;
      updated = updated.replace(genericPyqRegex, replacementBlock);
      pyqInjected += 1;
    }

    if (updated !== html) {
      await writeFile(htmlPath, updated);
      subjCount += 1;
    }
  }
}
console.log(`Upgraded ${subjCount.toLocaleString()} subject HTML pages (logo, favicons, self-canonical, OG).`);
console.log(`Injected REAL Google Drive PYQ PDFs into ${pyqInjected.toLocaleString()} subject HTML pages!`);
