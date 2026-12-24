import { existsSync, readFileSync } from 'node:fs';

let failures = 0;
function check(cond, msg) {
  console.log(`${cond ? 'PASS' : 'FAIL'}: ${msg}`);
  if (!cond) failures += 1;
}

const sbCfg = readFileSync('dist/assets/js/supabase-config.js', 'utf8');
check(sbCfg.includes('"url":""') && sbCfg.includes('"anonKey":""'), 'Supabase runtime config disabled');

const cases = [
  ['dist/index.html', 'https://ignous.in/', 'Free IGNOU Study Material PDF'],
  ['dist/pyq/index.html', 'https://ignous.in/pyq/', '10,500+ Previous Year'],
  ['dist/rc-centres/index.html', 'https://ignous.in/rc-centres/', 'Regional Centre List'],
  ['dist/blog/index.html', 'https://ignous.in/blog/', 'ignou-pyq-download-strategy-june-dec-tee'],
  ['dist/blog/ignou-pyq-download-strategy-june-dec-tee/index.html', 'https://ignous.in/blog/ignou-pyq-download-strategy-june-dec-tee/', 'data-static-article="true"'],
  ['dist/blog/ignou-mhd-01-hindi-kavya-complete-guide-pyq-notes/index.html', 'https://ignous.in/blog/ignou-mhd-01-hindi-kavya-complete-guide-pyq-notes/', 'FAQPage'],
  ['dist/programme/MHD/index.html', 'https://ignous.in/programme/MHD/', 'logo-mark.png'],
  ['dist/subject/assignment/MHD-01/index.html', 'https://ignous.in/subject/assignment/MHD-01/', 'brand-mark-sub'],
  ['dist/subject/pyq/MHD-01/index.html', 'https://ignous.in/subject/pyq/MHD-01/', 'pyq-session-card'],
  ['dist/subject/pyq/MCS-023/index.html', 'https://ignous.in/subject/pyq/MCS-023/', 'pyq-session-card'],
];

for (const [file, canonical, needle] of cases) {
  const html = readFileSync(file, 'utf8');
  check(html.includes(`rel="canonical" href="${canonical}"`), `${file} self-canonical`);
  check(html.includes('logo-mark.png') && html.includes('favicon.ico') && !html.includes('hdrLogoGrad'), `${file} new logo & favicons`);
  check(html.includes(needle), `${file} has "${needle}"`);
}

const sm = readFileSync('dist/sitemap.xml', 'utf8');
for (const s of [
  'sitemap-core.xml',
  'sitemap-blog.xml',
  'sitemap-programmes.xml',
  'sitemap-subjects-study.xml',
  'sitemap-subjects-pyq.xml',
  'sitemap-subjects-assignment.xml',
  'sitemap-subjects-notes.xml',
]) {
  check(sm.includes(s) && existsSync(`dist/${s}`), `Sitemap index entry & file: ${s}`);
}

check(existsSync('dist/favicon.ico') && existsSync('dist/assets/logo.png') && existsSync('dist/assets/logo-mark.png'), 'Brand images & root favicon.ico present');
check(!readFileSync('dist/data/posts.json', 'utf8').includes('dQw4w9WgXcQ'), 'No placeholder Rickroll URL in posts.json');
check(!readFileSync('dist/assets/js/site.js', 'utf8').includes('/rest/v1/site_content'), 'No runtime Supabase content fetch in site.js');

const mhdPyq = readFileSync('dist/subject/pyq/MHD-01/index.html', 'utf8');
const mhdMatches = (mhdPyq.match(/class="pyq-session-card"/g) || []).length;
check(mhdMatches > 0, `MHD-01 PYQ page has ${mhdMatches} real Google Drive PYQ cards`);

const mcsPyq = readFileSync('dist/subject/pyq/MCS-023/index.html', 'utf8');
const mcsMatches = (mcsPyq.match(/class="pyq-session-card"/g) || []).length;
check(mcsMatches > 0, `MCS-023 PYQ page has ${mcsMatches} real Google Drive PYQ cards`);

console.log(`\nSummary: ${failures === 0 ? 'ALL CHECKS PASSED' : `${failures} FAILURE(S)`}`);
process.exit(failures === 0 ? 0 : 1);
