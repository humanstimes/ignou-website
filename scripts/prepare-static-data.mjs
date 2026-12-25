import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceDirectory = path.join(root, 'data');
const publicDirectory = path.join(root, 'public');
const publicDataDirectory = path.join(publicDirectory, 'data');
const jsDirectory = path.join(publicDirectory, 'assets', 'js');
const publicDataFiles = [
  'assignments.json',
  'faqs.json',
  'notifications.json',
  'official_links.json',
  'posts.json',
  'programmes_index.json',
  'pyqs.json',
  'subjects_catalog.json',
];
const internalPageRoutes = {
  'about.php': '/about/',
  'assignments.php': '/assignments/',
  'blog.php': '/blog/',
  'contact.php': '/contact/',
  'disclaimer.php': '/disclaimer/',
  'faq.php': '/faq/',
  'help-center.php': '/help-center/',
  'ignou-links.php': '/ignou-links/',
  'notes.php': '/notes/',
  'notifications.php': '/notifications/',
  'privacy-policy.php': '/privacy-policy/',
  'pyq.php': '/pyq/',
  'rc-centres.php': '/rc-centres/',
  'study-materials.php': '/study-materials/',
  'support.php': '/support/',
  'terms.php': '/terms/',
  'videos.php': '/videos/',
};
const publicSettingKeys = [
  'site_name',
  'site_tagline',
  'domain',
  'seo_title_suffix',
  'default_meta_description',
  'default_keywords',
  'logo_mode',
  'logo_primary_text',
  'logo_badge_text',
  'logo_subtitle',
  'logo_image_url',
  'app_name',
  'play_store_url',
  'youtube_channel_url',
  'telegram_url',
  'whatsapp_url',
  'support_email',
  'ads_mode',
  'adsense_publisher_id',
  'adsense_header_slot',
  'adsense_sidebar_slot',
  'adsense_inarticle_slot',
  'adsense_download_slot',
  'download_ad_timer_seconds',
  'enable_download_ad_modal',
  'ads_txt_content',
];
const routePages = [
  'about',
  'assignments',
  'blog',
  'contact',
  'disclaimer',
  'faq',
  'grade-card-calculator',
  'help-center',
  'ignou-links',
  'notes',
  'notifications',
  'privacy-policy',
  'pyq',
  'rc-centres',
  'study-materials',
  'support',
  'terms',
  'videos',
];

await mkdir(publicDataDirectory, { recursive: true });
await mkdir(jsDirectory, { recursive: true });
await cp(path.join(root, 'assets'), path.join(publicDirectory, 'assets'), {
  recursive: true,
  force: true,
});
await cp(path.join(root, 'uploads'), path.join(publicDirectory, 'uploads'), {
  recursive: true,
  force: true,
});

for (const filename of publicDataFiles) {
  let source;
  try {
    source = await readFile(path.join(sourceDirectory, filename), 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT' && filename === 'pyqs.json') continue;
    throw error;
  }
  JSON.parse(source);
  const publicSource = source.replace(
    /https:\/\/ignous\.in\/[a-z-]+\.php/gi,
    (url) => internalPageRoutes[url.slice('https://ignous.in/'.length)] || url,
  );
  await writeFile(path.join(publicDataDirectory, filename), publicSource);
}

try {
  const source = await readFile(path.join(sourceDirectory, 'rc_centres.json'), 'utf8');
  JSON.parse(source);
  await writeFile(path.join(publicDataDirectory, 'rc_centres.json'), source);
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const sourceSettings = JSON.parse(
  await readFile(path.join(sourceDirectory, 'settings.json'), 'utf8'),
);
const publicSettings = Object.fromEntries(
  publicSettingKeys
    .filter((key) => Object.hasOwn(sourceSettings, key))
    .map((key) => [key, sourceSettings[key]]),
);
await writeFile(
  path.join(publicDataDirectory, 'settings.json'),
  `${JSON.stringify(publicSettings, null, 2)}\n`,
);

// Supabase runtime API is intentionally disabled to eliminate free-tier egress.
// All public pages serve 100% static HTML and cached local /data/*.json files.
const browserConfig = `window.IGNOUS_SUPABASE = Object.freeze(${JSON.stringify({
  url: '',
  anonKey: '',
})});\n`;
await writeFile(path.join(jsDirectory, 'supabase-config.js'), browserConfig);

// Root favicon copy for crawlers/browsers requesting /favicon.ico directly
try {
  await cp(path.join(root, 'assets', 'favicon.ico'), path.join(publicDirectory, 'favicon.ico'));
  await cp(path.join(root, 'assets', 'site.webmanifest'), path.join(publicDirectory, 'site.webmanifest'));
} catch {
  // Optional if not yet generated
}

const domain = (process.env.PUBLIC_SITE_URL || 'https://ignous.in').replace(/\/$/, '');
const today = new Date().toISOString().slice(0, 10);
const subjectCatalog = JSON.parse(
  await readFile(path.join(sourceDirectory, 'subjects_catalog.json'), 'utf8'),
);
const postsList = JSON.parse(await readFile(path.join(sourceDirectory, 'posts.json'), 'utf8'))
  .filter((post) => (post.status || 'published') === 'published');
const programmesList = JSON.parse(await readFile(path.join(sourceDirectory, 'programmes_index.json'), 'utf8'));

function buildUrlset(entries) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries
    .map(([route, frequency, priority]) => `  <url><loc>${domain}${route}</loc><lastmod>${today}</lastmod><changefreq>${frequency}</changefreq><priority>${priority}</priority></url>`)
    .join('\n')}\n</urlset>\n`;
}

const coreEntries = [
  ['/', 'daily', '1.0'],
  ...routePages.map((page) => [`/${page}/`, page === 'notifications' || page === 'assignments' || page === 'pyq' ? 'daily' : 'weekly', page === 'privacy-policy' || page === 'terms' || page === 'disclaimer' ? '0.4' : '0.9']),
];
const blogEntries = [
  ['/blog/ignou-exam-admit-card-update/', 'weekly', '0.85'],
  ...postsList.map((post) => [`/blog/${encodeURIComponent(post.slug)}/`, 'weekly', '0.9']),
];
const programmeEntries = programmesList
  .filter((programme) => programme.code && !String(programme.code).includes('/'))
  .map((programme) => [`/programme/${encodeURIComponent(programme.code)}/`, 'weekly', '0.8']);
const cleanSubjects = subjectCatalog.filter((subject) => subject.subject_code && !String(subject.subject_code).includes('/'));
const studyEntries = cleanSubjects.map((subject) => [`/subject/study-material/${encodeURIComponent(subject.subject_code)}/`, 'weekly', '0.82']);
const pyqEntries = cleanSubjects.map((subject) => [`/subject/pyq/${encodeURIComponent(subject.subject_code)}/`, 'weekly', '0.85']);
const assignmentEntries = cleanSubjects.map((subject) => [`/subject/assignment/${encodeURIComponent(subject.subject_code)}/`, 'weekly', '0.82']);
const notesEntries = cleanSubjects.map((subject) => [`/subject/notes/${encodeURIComponent(subject.subject_code)}/`, 'weekly', '0.78']);

await Promise.all([
  writeFile(path.join(publicDirectory, 'sitemap-core.xml'), buildUrlset(coreEntries)),
  writeFile(path.join(publicDirectory, 'sitemap-blog.xml'), buildUrlset(blogEntries)),
  writeFile(path.join(publicDirectory, 'sitemap-programmes.xml'), buildUrlset(programmeEntries)),
  writeFile(path.join(publicDirectory, 'sitemap-subjects-study.xml'), buildUrlset(studyEntries)),
  writeFile(path.join(publicDirectory, 'sitemap-subjects-pyq.xml'), buildUrlset(pyqEntries)),
  writeFile(path.join(publicDirectory, 'sitemap-subjects-assignment.xml'), buildUrlset(assignmentEntries)),
  writeFile(path.join(publicDirectory, 'sitemap-subjects-notes.xml'), buildUrlset(notesEntries)),
]);

const sitemapFiles = [
  'sitemap-core.xml',
  'sitemap-blog.xml',
  'sitemap-programmes.xml',
  'sitemap-subjects-study.xml',
  'sitemap-subjects-pyq.xml',
  'sitemap-subjects-assignment.xml',
  'sitemap-subjects-notes.xml',
];
const sitemapIndexXml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapFiles
  .map((file) => `  <sitemap><loc>${domain}/${file}</loc><lastmod>${today}</lastmod></sitemap>`)
  .join('\n')}\n</sitemapindex>\n`;
await writeFile(path.join(publicDirectory, 'sitemap.xml'), sitemapIndexXml);
await writeFile(
  path.join(publicDirectory, 'robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /data/\n\nSitemap: ${domain}/sitemap.xml\n`,
);
await cp(path.join(root, 'ads.txt'), path.join(publicDirectory, 'ads.txt'));
console.log(`Static mode enabled (Supabase runtime disabled). Built sitemap index covering ${(coreEntries.length + blogEntries.length + programmeEntries.length + studyEntries.length + pyqEntries.length + assignmentEntries.length + notesEntries.length).toLocaleString()} URLs.`);
