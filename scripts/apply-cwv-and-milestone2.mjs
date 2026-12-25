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

const NON_BLOCKING_FA = `<link rel="preload" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
    <noscript><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"></noscript>`;

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[ch]);
}

function optimizeCommonHtml(html) {
  let out = html;
  // Lightweight 96x96 logo PNG (~10KB vs 47KB)
  out = out.replaceAll('/assets/logo-mark.png', '/assets/logo-mark-96.png');
  // Fix Schema.org SearchAction literal braces (prevents Google crawling broken literal URL!)
  out = out.replaceAll('%7Bsearch_term_string%7D', '{search_term_string}');
  // Bump stylesheet cache bust
  out = out.replace(/\/assets\/css\/style\.css(?:\?v=[\d.]+)?/g, '/assets/css/style.css?v=3.2');
  // Non-blocking Font Awesome for faster FCP/LCP
  out = out.replace(
    /<link rel="stylesheet" href="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/font-awesome\/6\.5\.1\/css\/all\.min\.css">/gi,
    NON_BLOCKING_FA,
  );
  // Fix footer heading hierarchy (h4 -> h3)
  out = out.replace(
    /(<div class="footer-col">[\s\S]*?)<h4>([^<]+)<\/h4>/gi,
    '$1<h3>$2</h3>',
  );
  // Also fix SEO silo headings inside footer
  out = out.replace(
    /(<div class="seo-silo-box">[\s\S]*?)<h4>([^<]+)<\/h4>/gi,
    '$1<h3>$2</h3>',
  );
  return out;
}

const posts = JSON.parse(await readFile(path.join(dataDir, 'posts.json'), 'utf8'))
  .filter((p) => (p.status || 'published') === 'published');
const rcCentres = JSON.parse(await readFile(path.join(dataDir, 'rc_centres.json'), 'utf8'));

// Static resource search panel HTML (eliminates CLS on homepage!)
const STATIC_SEARCH_PANEL = `
<section id="resourceSearchPanel" class="resource-search-panel" aria-labelledby="resourceSearchHeading">
  <h2 id="resourceSearchHeading">Find IGNOU study resources</h2>
  <p>Search by subject code, course name, programme, or Regional Centre. Choose the resource types you need.</p>
  <form class="resource-search-controls" role="search">
    <input type="search" name="resource-q" aria-label="Search IGNOU resources" placeholder="Try MEG-01, MPS-003, MHD-01, assignments, or a centre name">
    <button type="submit">Search resources</button>
  </form>
  <div class="resource-filter-groups">
    <fieldset class="resource-filter-group" style="border:0;padding:0;margin:0">
      <legend class="sr-only">Resource types</legend>
      <strong>Resource types:</strong>
      <label><input type="checkbox" data-resource-type="assignments"> Assignments</label>
      <label><input type="checkbox" data-resource-type="pyq"> PYQs</label>
      <label><input type="checkbox" data-resource-type="books"> Study materials</label>
      <label><input type="checkbox" data-resource-type="notes"> Notes</label>
      <label><input type="checkbox" data-resource-type="articles"> Guides</label>
      <label><input type="checkbox" data-resource-type="centres"> RC centres</label>
    </fieldset>
    <fieldset class="resource-filter-group" style="border:0;padding:0;margin:0">
      <legend class="sr-only">Solution availability</legend>
      <strong>Solutions:</strong>
      <label><input type="checkbox" data-resource-status="solved"> Solved / solution available</label>
      <label><input type="checkbox" data-resource-status="unsolved"> Unsolved / question paper only</label>
    </fieldset>
  </div>
  <p class="resource-search-status" role="status" aria-live="polite">Enter a subject code or keyword, or select a filter to browse 19,600+ IGNOU resources.</p>
  <div class="resource-search-results"></div>
</section>`;

// 1. Update ALL BASE64 src/pages/**/*.astro
async function walkAstro(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await walkAstro(p));
    else if (e.name.endsWith('.astro')) out.push(p);
  }
  return out;
}

let shellHeader = '';
let shellFooter = '';

const astroFiles = await walkAstro(srcPagesDir);
let astroCount = 0;

for (const file of astroFiles) {
  const rel = path.relative(srcPagesDir, file).replace(/\\/g, '/');
  const pageKey = rel === 'index.astro' ? '' : rel.replace(/\/index\.astro$/, '').replace(/\.astro$/, '');
  const content = await readFile(file, 'utf8');
  const m = content.match(/^---\r?\nconst html = Buffer\.from\('([^']+)',\s*'base64'\)\.toString\('utf8'\);\r?\n---/);

  if (m) {
    let html = Buffer.from(m[1], 'base64').toString('utf8');
    html = optimizeCommonHtml(html);

    // Ensure Grade Card Calculator link appears neatly in footer Student Services
    if (!html.includes('/grade-card-calculator/')) {
      html = html.replace(
        '<li><a href="/rc-centres/">IGNOU Regional Centres</a></li>',
        '<li><a href="/grade-card-calculator/">Grade Card Calculator</a></li>\n                        <li><a href="/rc-centres/">IGNOU Regional Centres</a></li>',
      );
    }

    if (pageKey === '') {
      // Remove above-the-hero header ad wrapper on homepage (ZERO CLS above the fold!)
      const topAdMatch = html.match(/<\/header>\s*(<div class="container mt-3">\s*<div class="ad-container ad-placeholder-box ad-slot-header">[\s\S]*?<\/div>\s*<\/div>)\s*(<!-- HERO SECTION)/i);
      let topAdBlock = '';
      if (topAdMatch) {
        topAdBlock = topAdMatch[1];
        html = html.replace(topAdMatch[0], `</header>\n<main id="main-content">\n${topAdMatch[2]}`);
      } else if (!html.includes('<main id="main-content">')) {
        html = html.replace('</header>', '</header>\n<main id="main-content">');
      }

      // Close </main> cleanly before footer
      if (!html.includes('</main>')) {
        html = html.replace(
          '<!-- SEO Silo Links & Main Footer -->',
          '</main>\n<!-- SEO Silo Links & Main Footer -->',
        );
      }

      // Insert static search panel + relocated compact ad slot right AFTER the hero section
      if (!html.includes('id="resourceSearchPanel"')) {
        html = html.replace(
          '<!-- 4 CORE IGNOU RESOURCE HUBS -->',
          `${STATIC_SEARCH_PANEL}\n${topAdBlock ? `${topAdBlock}\n` : ''}<!-- 4 CORE IGNOU RESOURCE HUBS -->`,
        );
      }

      // Fix skipped heading level inside portal cards (h4 -> h3)
      html = html.replace(
        /(<a[^>]*class="[^"]*portal-card[^"]*"[^>]*>[\s\S]*?)<h4>([^<]+)<\/h4>/gi,
        '$1<h3>$2</h3>',
      );
      html = html.replace(
        /(<div[^>]*class="[^"]*portal-card[^"]*"[^>]*>[\s\S]*?)<h4>([^<]+)<\/h4>/gi,
        '$1<h3>$2</h3>',
      );
      // Fallback: upgrade remaining h4 right inside "IGNOU Official Webview Portals" section
      html = html.replace(
        /(IGNOU Official Webview Portals[\s\S]*?<\/section>)/i,
        (sec) => sec.replace(/<h4(\b[^>]*)>/gi, '<h3$1>').replace(/<\/h4>/gi, '</h3>'),
      );
      // Add explicit width/height on homepage blog card thumbnails to prevent CLS
      html = html.replace(
        /<img([^>]*style="width:100%;height:175px;object-fit:cover;"[^>]*)>/gi,
        (tag) => (tag.includes('width=') ? tag : tag.replace('<img', '<img width="400" height="175"')),
      );

      // Extract clean header/footer shell for new pages (404, calculator, blogs)
      const hs = html.indexOf('<!-- Main Sticky Header -->');
      const he = html.indexOf('</header>', hs);
      const fs = html.indexOf('<!-- SEO Silo Links & Main Footer -->');
      if (hs > -1 && he > hs) shellHeader = html.slice(hs, he + '</header>'.length);
      if (fs > -1) shellFooter = html.slice(fs);
    }

    // Upgrade /rc-centres/ with all 56 static verified IGNOU Regional Centres!
    if (pageKey === 'rc-centres') {
      const rcCards = rcCentres.map((rc) => {
        const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${rc.name}, ${rc.address}, IGNOU`)}`;
        return `<article class="card" style="padding:20px;">
          <div class="d-flex justify-between align-center flex-wrap gap-2 mb-2">
            <span class="badge badge-amber">${escapeHtml(rc.code)}</span>
            <span class="badge badge-green">${escapeHtml(rc.state)}</span>
          </div>
          <h2 style="font-size:1.12rem;margin-bottom:8px;">${escapeHtml(rc.name)}</h2>
          <div style="color:var(--slate-600);line-height:1.6;font-size:0.9rem;">
            <p><strong>City / Region:</strong> ${escapeHtml(rc.city)} — ${escapeHtml(rc.region)}</p>
            <p><strong>Address:</strong> ${escapeHtml(rc.address)}</p>
          </div>
          <div class="d-flex gap-2 flex-wrap" style="margin-top:14px;">
            <a class="btn btn-primary btn-sm" href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener noreferrer">Google Maps ↗</a>
            <a class="btn btn-outline btn-sm" href="${escapeHtml(rc.website)}" target="_blank" rel="noopener noreferrer">Official Website ↗</a>
          </div>
        </article>`;
      }).join('\n');
      html = html.replace(
        /(<div class="grid-2">)[\s\S]*?(<\/div>\s*<\/div>\s*<\/section>)/,
        `$1\n${rcCards}\n$2`,
      );
      html = html.replace(
        /<meta name="description" content="[^"]*">/,
        '<meta name="description" content="Complete list of 56 IGNOU Regional Centres (RC) across India with RC codes, addresses, regions, Google Maps links & official portals — Delhi, Lucknow, Mumbai, Chennai, Kolkata, Pune & more.">',
      );
    }

    // Pre-render ALL 31 blog cards statically on /blog/!
    if (pageKey === 'blog') {
      const cardsHtml = posts.map((post) => {
        const url = `/blog/${encodeURIComponent(post.slug)}/`;
        const thumb = post.thumbnail ? `<a href="${url}"><img src="${escapeHtml(post.thumbnail)}" alt="${escapeHtml(post.title)}" width="400" height="200" loading="lazy" style="width:100%;height:200px;object-fit:cover;"></a>` : '';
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
      html = html.replace(
        /(<div class="grid-3">)[\s\S]*?(<\/div>\s*<\/div>\s*<\/section>)/,
        `$1\n${cardsHtml}\n$2`,
      );
    }

    // Add <main id="main-content"> on subpages if missing
    if (pageKey !== '' && !html.includes('<main')) {
      html = html.replace('</header>', '</header>\n<main id="main-content">');
      html = html.replace('<!-- SEO Silo Links & Main Footer -->', '</main>\n<!-- SEO Silo Links & Main Footer -->');
    }

    const reEncoded = Buffer.from(html, 'utf8').toString('base64');
    await writeFile(file, content.replace(m[1], reEncoded));
    astroCount += 1;
  } else {
    const updated = optimizeCommonHtml(content);
    if (updated !== content) {
      await writeFile(file, updated);
      astroCount += 1;
    }
  }
}
console.log(`Updated ${astroCount} Astro pages (CLS fix, lightweight logo, a11y landmarks, 56 static RCs, 31 blog cards).`);

if (!shellHeader || !shellFooter) {
  throw new Error('Could not extract header/footer shell.');
}
const blogHeader = shellHeader
  .replace('class="nav-link active"', 'class="nav-link "')
  .replace('href="/blog/" class="nav-link "', 'href="/blog/" class="nav-link active"');
const neutralHeader = shellHeader.replace('class="nav-link active"', 'class="nav-link "');

// 2. Rebuild ALL 31 static SEO blog pages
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
  const datePublished = post.created_at || '2026-12-25';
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
      mainEntity: post.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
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
    ${NON_BLOCKING_FA}
    <link rel="stylesheet" href="/assets/css/style.css?v=3.2">
    <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': schemaGraph })}</script>
</head>
<body data-static-article="true">
    ${blogHeader}
    <main id="main-content" class="section-pad" style="padding-top:26px;">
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
                ${post.thumbnail ? `<img class="blog-hero-img" src="${escapeHtml(post.thumbnail)}" alt="${escapeHtml(post.title)}" width="920" height="360" loading="eager">` : ''}
                ${takeawayHtml}
                ${quickLinksHtml}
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
    ${shellFooter}`;
  await writeFile(path.join(slugDir, 'index.html'), pageHtml);
}
console.log(`Built all ${posts.length} rich static SEO blog HTML pages.`);

// 3. Create custom branded 404.html (stops Firebase default 404 page!)
const notFoundHtml = `<!DOCTYPE html>
<html lang="en-IN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Page Not Found (404) — Find IGNOU Assignments, PYQs &amp; Books | IGNOUS</title>
    <meta name="description" content="This IGNOU page moved or does not exist. Use the quick search below to find verified IGNOU Assignments, PYQs, eGyanKosh Study Materials &amp; Notes.">
    <meta name="robots" content="noindex, follow">
    ${NEW_FAVICONS_HTML}
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&amp;family=Plus+Jakarta+Sans:wght@600;700;800&amp;display=swap" rel="stylesheet">
    ${NON_BLOCKING_FA}
    <link rel="stylesheet" href="/assets/css/style.css?v=3.2">
</head>
<body>
    ${neutralHeader}
    <main id="main-content" class="section-pad" style="padding:56px 0;">
        <div class="container" style="max-width:780px;text-align:center;">
            <article class="article-box" style="padding:44px 28px;">
                <img src="/assets/logo-mark-96.png" alt="IGNOUS" width="72" height="72" style="margin:0 auto 12px;display:block;">
                <span class="badge badge-amber mb-2">ERROR 404 • PAGE MOVED</span>
                <h1 style="font-size:clamp(1.7rem,3.5vw,2.4rem);margin-bottom:12px;">We couldn't find that exact page</h1>
                <p style="color:var(--slate-600);margin-bottom:24px;">Old links like <code>/subject-blog/</code> or <code>/post/</code> have moved to faster, subject-wise URLs. Search your IGNOU subject code below or jump straight to a main hub:</p>
                <form action="/assignments/" method="GET" style="display:flex;gap:10px;max-width:540px;margin:0 auto 28px;flex-wrap:wrap;justify-content:center;">
                    <input type="search" name="q" placeholder="Enter subject code (e.g. MHD-01, MCS-023)" aria-label="Search subject code" style="flex:1;min-width:220px;min-height:46px;padding:10px 14px;border:1px solid #CBD5E1;border-radius:10px;font:inherit;">
                    <button type="submit" class="btn btn-primary" style="min-height:46px;">Search IGNOUS</button>
                </form>
                <div class="blog-cta-grid">
                    <a href="/assignments/" class="blog-quick-link"><span>Assignments 2026–27</span><i class="fa-solid fa-arrow-right"></i></a>
                    <a href="/pyq/" class="blog-quick-link"><span>10,500+ PYQ PDFs</span><i class="fa-solid fa-arrow-right"></i></a>
                    <a href="/study-materials/" class="blog-quick-link"><span>Study Material Books</span><i class="fa-solid fa-arrow-right"></i></a>
                    <a href="/blog/" class="blog-quick-link"><span>IGNOU Guides &amp; Blog</span><i class="fa-solid fa-arrow-right"></i></a>
                    <a href="/rc-centres/" class="blog-quick-link"><span>56 Regional Centres</span><i class="fa-solid fa-arrow-right"></i></a>
                    <a href="/grade-card-calculator/" class="blog-quick-link"><span>Grade Card Calculator</span><i class="fa-solid fa-arrow-right"></i></a>
                </div>
                <p class="mt-4"><a href="/" class="btn btn-outline">← Back to Homepage</a></p>
            </article>
        </div>
    </main>
    ${shellFooter}`;
await writeFile(path.join(publicDir, '404.html'), notFoundHtml);
console.log('Created custom branded public/404.html (replaces Firebase default 404).');

// 4. Create interactive IGNOU Grade Card & Percentage Calculator page!
const calcDir = path.join(publicDir, 'grade-card-calculator');
await mkdir(calcDir, { recursive: true });
const calcSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: 'IGNOU Grade Card & Percentage Calculator',
      url: 'https://ignous.in/grade-card-calculator/',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'All',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        { '@type': 'Question', name: 'How is IGNOU final percentage calculated?', acceptedAnswer: { '@type': 'Answer', text: 'For most IGNOU courses, final score = (Assignment marks × 0.30) + (Term-End Theory marks × 0.70). Average across all completed courses weighted by credits for your final percentage.' } },
        { '@type': 'Question', name: 'What are the passing marks in IGNOU?', acceptedAnswer: { '@type': 'Answer', text: 'For most UG programmes (BAG, BCOMG, BSCG) the passing mark is 35% separately in Assignment and Theory. For PG programmes (MA, MCOM, MBA, MCA) and BCA it is 40% separately in both.' } },
      ],
    },
  ],
};
const calcHtml = `<!DOCTYPE html>
<html lang="en-IN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>IGNOU Grade Card &amp; Percentage Calculator 2026–27 (30:70 Rule) | IGNOUS</title>
    <meta name="description" content="Free online IGNOU Grade Card &amp; Percentage Calculator using the official 30% Assignment + 70% Theory weightage rule. Instant pass/fail status &amp; division check for BAG, BCOMG, BSCG, BCA, MCA, MBA &amp; MA.">
    <meta name="keywords" content="ignou grade card calculator, ignou percentage calculator, ignou 30 70 calculation, ignou passing marks calculator, ignou division calculator">
    <meta name="robots" content="index, follow, max-image-preview:large">
    <link rel="canonical" href="https://ignous.in/grade-card-calculator/">
    ${NEW_FAVICONS_HTML}
    <meta property="og:type" content="website">
    <meta property="og:title" content="IGNOU Grade Card &amp; Percentage Calculator 2026–27 | IGNOUS">
    <meta property="og:description" content="Calculate your exact IGNOU percentage &amp; division using the 30% TMA + 70% TEE rule. 100% free &amp; instant.">
    <meta property="og:url" content="https://ignous.in/grade-card-calculator/">
    <meta property="og:image" content="https://ignous.in/assets/logo.png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&amp;family=Plus+Jakarta+Sans:wght@600;700;800&amp;display=swap" rel="stylesheet">
    ${NON_BLOCKING_FA}
    <link rel="stylesheet" href="/assets/css/style.css?v=3.2">
    <script type="application/ld+json">${JSON.stringify(calcSchema)}</script>
</head>
<body>
    ${neutralHeader}
    <main id="main-content" class="section-pad" style="padding-top:28px;">
        <div class="container" style="max-width:960px;">
            <nav aria-label="Breadcrumb" class="breadcrumb-nav">
                <a href="/">Home</a><span>/</span><strong>Grade Card Calculator</strong>
            </nav>
            <article class="article-box">
                <span class="badge badge-blue">FREE STUDENT TOOL • 30:70 RULE</span>
                <h1 class="mt-2">IGNOU Grade Card &amp; Percentage Calculator (2026–27)</h1>
                <p style="color:var(--slate-600);margin-bottom:18px;">Enter your Assignment (TMA) marks and Term-End Theory (TEE) marks out of 100 below to calculate your exact final subject score, pass/fail status, overall percentage, and IGNOU division instantly. Everything runs privately in your browser — nothing is sent to any server.</p>

                <div class="calc-card">
                    <div class="d-flex justify-between align-center flex-wrap gap-2 mb-3">
                        <label><strong>Programme Level:</strong>
                            <select id="calcLevel" style="margin-left:8px;padding:6px 10px;border:1px solid #CBD5E1;border-radius:8px;font:inherit;">
                                <option value="35">UG General — BAG / BCOMG / BSCG / BAM (35% pass)</option>
                                <option value="40" selected>PG / Professional — MA / MCOM / MBA / MCA / BCA (40% pass)</option>
                            </select>
                        </label>
                        <button type="button" id="addCalcRow" class="btn btn-primary btn-sm">+ Add Subject Row</button>
                    </div>
                    <div id="calcRows"></div>
                    <div class="calc-result-box" id="calcSummary" role="status" aria-live="polite">
                        <div><span>Overall Percentage</span><strong id="calcPct">0.00%</strong></div>
                        <div><span>Total Credits</span><strong id="calcCredits">0</strong></div>
                        <div><span>IGNOU Division</span><strong id="calcDiv">—</strong></div>
                        <div><span>Passed / Total</span><strong id="calcStatus">0 / 0</strong></div>
                    </div>
                </div>

                <h2 class="mt-4">How IGNOU Calculates Your Final Percentage (Formula)</h2>
                <p>For standard theory courses, IGNOU multiplies your Assignment marks by <strong>0.30 (30%)</strong> and your Term-End Exam marks by <strong>0.70 (70%)</strong>, then adds them together:</p>
                <div class="blog-takeaway">
                    <strong>Example:</strong> Assignment = <code>80</code> &amp; Theory = <code>60</code> → <code>(80 × 0.30) + (60 × 0.70) = 24 + 42 = <strong>66%</strong></code> (First Division).
                </div>
                <p>Check your official marks anytime on the <a href="https://gradecard.ignou.ac.in/gradecard/" target="_blank" rel="noopener">IGNOU Grade Card Portal</a> or read our <a href="/blog/ignou-passing-marks-grade-card-rules-hindi/">Hindi guide on Passing Marks &amp; 30:70 Rule</a>.</p>

                <div class="blog-cta-grid mt-3">
                    <a href="/assignments/" class="blog-quick-link"><span>Download 2026–27 Assignments</span><i class="fa-solid fa-arrow-right"></i></a>
                    <a href="/pyq/" class="blog-quick-link"><span>Practice 10,500+ PYQ PDFs</span><i class="fa-solid fa-arrow-right"></i></a>
                    <a href="/study-materials/" class="blog-quick-link"><span>eGyanKosh Study Materials</span><i class="fa-solid fa-arrow-right"></i></a>
                </div>
            </article>
        </div>
    </main>
    <script>
    (function(){
      const rowsEl = document.getElementById('calcRows');
      const levelEl = document.getElementById('calcLevel');
      const defaults = [
        { code: 'Subject 1', credits: 8, assign: 82, theory: 64 },
        { code: 'Subject 2', credits: 8, assign: 78, theory: 58 },
        { code: 'Subject 3', credits: 4, assign: 85, theory: 62 },
        { code: 'Subject 4', credits: 4, assign: 76, theory: 55 }
      ];
      function makeRow(d){
        const row = document.createElement('div');
        row.className = 'calc-row';
        row.innerHTML = '<input type="text" placeholder="Course code" value="'+d.code+'" style="padding:8px 10px;border:1px solid #CBD5E1;border-radius:8px;font:inherit;" aria-label="Course code">'
          +'<input type="number" min="1" max="16" value="'+d.credits+'" placeholder="Credits" title="Credits" style="padding:8px 10px;border:1px solid #CBD5E1;border-radius:8px;font:inherit;" aria-label="Credits">'
          +'<input type="number" min="0" max="100" value="'+d.assign+'" placeholder="TMA /100" title="Assignment marks out of 100" style="padding:8px 10px;border:1px solid #CBD5E1;border-radius:8px;font:inherit;" aria-label="Assignment marks">'
          +'<input type="number" min="0" max="100" value="'+d.theory+'" placeholder="TEE /100" title="Theory marks out of 100" style="padding:8px 10px;border:1px solid #CBD5E1;border-radius:8px;font:inherit;" aria-label="Theory marks">'
          +'<button type="button" class="btn btn-outline btn-sm" aria-label="Remove row">✕</button>';
        row.querySelector('button').onclick = function(){ row.remove(); compute(); };
        row.querySelectorAll('input').forEach(function(inp){ inp.addEventListener('input', compute); });
        return row;
      }
      function compute(){
        const passMark = Number(levelEl.value) || 40;
        let totalWeighted = 0, totalCredits = 0, passed = 0, total = 0;
        rowsEl.querySelectorAll('.calc-row').forEach(function(r){
          const inputs = r.querySelectorAll('input');
          const cr = Math.max(0, Number(inputs[1].value) || 0);
          const a = Math.min(100, Math.max(0, Number(inputs[2].value) || 0));
          const t = Math.min(100, Math.max(0, Number(inputs[3].value) || 0));
          const score = a * 0.30 + t * 0.70;
          total += 1;
          if (a >= passMark && t >= passMark) passed += 1;
          totalWeighted += score * cr;
          totalCredits += cr;
        });
        const pct = totalCredits > 0 ? totalWeighted / totalCredits : 0;
        document.getElementById('calcPct').textContent = pct.toFixed(2) + '%';
        document.getElementById('calcCredits').textContent = String(totalCredits);
        document.getElementById('calcStatus').textContent = passed + ' / ' + total;
        let div = 'Needs Improvement';
        if (pct >= 60) div = 'First Div.';
        else if (pct >= 50) div = 'Second Div.';
        else if (pct >= passMark) div = 'Pass Div.';
        document.getElementById('calcDiv').textContent = total > 0 ? div : '—';
      }
      defaults.forEach(function(d){ rowsEl.appendChild(makeRow(d)); });
      document.getElementById('addCalcRow').onclick = function(){
        rowsEl.appendChild(makeRow({ code: 'Subject ' + (rowsEl.children.length + 1), credits: 4, assign: 75, theory: 60 }));
        compute();
      };
      levelEl.addEventListener('change', compute);
      compute();
    })();
    </script>
    ${shellFooter}`;
await writeFile(path.join(calcDir, 'index.html'), calcHtml);
console.log('Created interactive public/grade-card-calculator/index.html.');

// 5. Fast pass over public/programme & public/subject for lightweight 96px logo, SearchAction fix & non-blocking FA
let bulkCount = 0;
async function fastUpdateDir(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    if (!e.isDirectory()) continue;
    const p = path.join(dir, e.name, 'index.html');
    let h;
    try { h = await readFile(p, 'utf8'); } catch { continue; }
    const u = optimizeCommonHtml(h);
    if (u !== h) {
      await writeFile(p, u);
      bulkCount += 1;
    }
  }
}
await fastUpdateDir(path.join(publicDir, 'programme'));
for (const t of ['assignment', 'pyq', 'study-material', 'notes']) {
  await fastUpdateDir(path.join(publicDir, 'subject', t));
}
console.log(`Optimized ${bulkCount.toLocaleString()} programme & subject HTML pages (96px logo, SearchAction fix, CSS v3.2, non-blocking FA).`);
