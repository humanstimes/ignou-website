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
  const source = await readFile(path.join(sourceDirectory, filename), 'utf8');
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

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  || process.env.PUBLIC_SUPABASE_URL
  || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  || process.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY
  || process.env.PUBLIC_SUPABASE_ANON_KEY
  || '';
if (supabaseUrl && !/^https:\/\/[a-z0-9-]+\.supabase\.co$|^http:\/\/(?:localhost|127\.0\.0\.1):54321$/i.test(supabaseUrl)) {
  throw new Error('PUBLIC_SUPABASE_URL must be a Supabase HTTPS project URL or the local development URL.');
}
if ((supabaseUrl && !supabaseAnonKey) || (!supabaseUrl && supabaseAnonKey)) {
  throw new Error('Set a Supabase URL and publishable/anon key, or leave both empty.');
}

const browserConfig = `window.IGNOUS_SUPABASE = Object.freeze(${JSON.stringify({
  url: supabaseUrl,
  anonKey: supabaseAnonKey,
})});\n`;
await writeFile(path.join(jsDirectory, 'supabase-config.js'), browserConfig);

const domain = (process.env.PUBLIC_SITE_URL || 'https://ignous.in').replace(/\/$/, '');
const subjectCatalog = JSON.parse(
  await readFile(path.join(sourceDirectory, 'subjects_catalog.json'), 'utf8'),
);
const sitemap = [
  ['/', 'daily', '1.0'],
  ...routePages.map((page) => [`/${page}`, 'weekly', '0.8']),
  ...JSON.parse(await readFile(path.join(sourceDirectory, 'posts.json'), 'utf8'))
    .filter((post) => (post.status || 'published') === 'published')
    .map((post) => [`/blog/${encodeURIComponent(post.slug)}/`, 'weekly', '0.85']),
  ...JSON.parse(await readFile(path.join(sourceDirectory, 'programmes_index.json'), 'utf8'))
    .slice(0, 250)
    .map((programme) => [`/programme/${encodeURIComponent(programme.code)}/`, 'weekly', '0.8']),
  ...subjectCatalog
    .slice(0, 1500)
    .flatMap((subject) => [
      [`/subject/assignment/${encodeURIComponent(subject.subject_code)}/`, 'weekly', '0.78'],
      [`/subject/pyq/${encodeURIComponent(subject.subject_code)}/`, 'weekly', '0.78'],
    ]),
  ...subjectCatalog
    .filter((subject) => !String(subject.subject_code || '').includes('/'))
    .map((subject) => [`/subject/study-material/${encodeURIComponent(subject.subject_code)}/`, 'weekly', '0.82']),
];
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap
  .map(([route, frequency, priority]) => `  <url><loc>${domain}${route}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod><changefreq>${frequency}</changefreq><priority>${priority}</priority></url>`)
  .join('\n')}\n</urlset>\n`;
await writeFile(path.join(publicDirectory, 'sitemap.xml'), sitemapXml);
await writeFile(
  path.join(publicDirectory, 'robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /data/\n\nSitemap: ${domain}/sitemap.xml\n`,
);
await cp(path.join(root, 'ads.txt'), path.join(publicDirectory, 'ads.txt'));

if (!supabaseUrl) {
  console.warn('Supabase is not configured. Static browsing works; forms and admin sign-in will report that setup is required.');
}
