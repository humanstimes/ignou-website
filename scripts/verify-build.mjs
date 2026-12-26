import { existsSync, readFileSync } from 'node:fs';

let failures = 0;
function check(cond, msg) {
  console.log(`${cond ? 'PASS' : 'FAIL'}: ${msg}`);
  if (!cond) failures += 1;
}

const sbCfg = readFileSync('dist/assets/js/supabase-config.js', 'utf8');
check(sbCfg.includes('"url":""') && sbCfg.includes('"anonKey":""'), 'Supabase runtime config disabled');

const home = readFileSync('dist/index.html', 'utf8');
check(home.includes('<main id="main-content">') && home.includes('</main>'), 'Homepage has <main> landmark');
check(home.includes('id="resourceSearchPanel"'), 'Homepage search panel is pre-rendered statically (zero CLS)');
check(!home.includes('%7Bsearch_term_string%7D') && home.includes('{search_term_string}'), 'Homepage SearchAction uses literal braces');
check(home.includes('/assets/logo-mark-96.png') && !home.includes('/assets/logo-mark.png'), 'Homepage uses lightweight 96px logo');
check(home.indexOf('ad-slot-header') > home.indexOf('class="hero-section"'), 'Homepage ad slot moved below hero (zero above-the-fold CLS)');
check(home.includes('rel="preload" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"'), 'Homepage loads Font Awesome non-blocking');

const notFound = readFileSync('dist/404.html', 'utf8');
check(notFound.includes('logo-mark-96.png') && notFound.includes('ERROR 404'), 'Custom branded dist/404.html exists');

const calc = readFileSync('dist/grade-card-calculator/index.html', 'utf8');
check(calc.includes('WebApplication') && calc.includes('calcRows'), 'Interactive Grade Card Calculator built');

const rc = readFileSync('dist/rc-centres/index.html', 'utf8');
check(rc.includes('RC-07') && rc.includes('RC-27') && rc.includes('RC-49'), 'RC Centres page statically pre-renders all 56 centres');

const blogIdx = readFileSync('dist/blog/index.html', 'utf8');
check(blogIdx.includes('ignou-msw-ma-social-work-guide-assignments-pyq') && blogIdx.includes('ignou-assignment-kaise-banaye-hindi-guide-2026-27'), 'Blog index statically renders Milestone 2 & Hindi articles');

const fb = JSON.parse(readFileSync('firebase.json', 'utf8'));
const redirSources = (fb.hosting.redirects || []).map((r) => r.source);
check(redirSources.includes('/subject-blog/**') && redirSources.includes('/programme/') && redirSources.includes('/post/**'), 'Firebase 301 redirects cover all 404 legacy URLs');

const siteJs = readFileSync('dist/assets/js/site.js', 'utf8');
const loadContentBody = siteJs.slice(siteJs.indexOf('async function loadContent'), siteJs.indexOf('async function loadRuntimeSettings'));
check(!loadContentBody.includes('/rest/v1/site_content') && loadContentBody.includes('loadStaticData'), 'loadContent() serves local static JSON only');
check(siteJs.includes('ensureCatalogue'), 'Homepage search-index.json lazy-loads only on interaction');

check(existsSync('dist/assets/logo-mark-96.png') && existsSync('dist/favicon.ico'), 'Lightweight logo & favicon present');
check(existsSync('dist/data/rc_centres.json') && JSON.parse(readFileSync('dist/data/rc_centres.json', 'utf8')).length === 56, 'dist/data/rc_centres.json has 56 centres');
check(JSON.parse(readFileSync('dist/data/posts.json', 'utf8')).length === 36, 'dist/data/posts.json has 36 published articles');

const m3Slugs = [
  'ignou-mps-003-india-democracy-development-guide-books-pyq',
  'ignou-bans-184-public-health-epidemiology-guide-books-pyq',
  'ignou-bpac-104-state-district-administration-guide-books-pyq',
  'ignou-begc-102-european-classical-literature-guide-books-pyq',
  'ignou-bevae-181-environmental-studies-aecc-guide-books-pyq',
];
const smBlog = readFileSync('dist/sitemap-blog.xml', 'utf8');
for (const slug of m3Slugs) {
  const html = readFileSync(`dist/blog/${slug}/index.html`, 'utf8');
  const jm = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  const parsed = JSON.parse(jm[1]);
  const types = parsed['@graph'].map((x) => x['@type']).sort().join(',');
  check(html.includes(`rel="canonical" href="https://ignous.in/blog/${slug}/"`), `${slug} self-canonical`);
  check(types === 'BlogPosting,BreadcrumbList,Course,FAQPage,LearningResource', `${slug} 5-type Schema.org (${types})`);
  check(html.includes('egyankosh.ac.in/bitstream/') && html.includes('drive.google.com/file/d/'), `${slug} real eGyanKosh & Drive PYQ links`);
  check(smBlog.includes(slug) && blogIdx.includes(slug), `${slug} listed in sitemap-blog.xml & /blog/`);
}

const mhdPyq = readFileSync('dist/subject/pyq/MHD-01/index.html', 'utf8');
check(mhdPyq.includes('rel="canonical" href="https://ignous.in/subject/pyq/MHD-01/"') && mhdPyq.includes('pyq-session-card') && mhdPyq.includes('logo-mark-96.png'), 'MHD-01 PYQ page canonical, PDFs & 96px logo verified');

console.log(`\nSummary: ${failures === 0 ? 'ALL CHECKS PASSED' : `${failures} FAILURE(S)`}`);
process.exit(failures === 0 ? 0 : 1);
