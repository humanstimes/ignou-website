import { createClient } from '@supabase/supabase-js';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
  throw new Error('Set NEXT_PUBLIC_SUPABASE_URL (or PUBLIC_SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY in .env.local before importing data.');
}
if (!process.argv.includes('--confirm')) {
  throw new Error('This import writes the checked-in JSON data to Supabase. Re-run with --confirm to continue.');
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const dataDirectory = path.join(root, 'data');
const datasets = [
  ['assignments', 'assignments.json', (row) => String(row.id).padStart(10, '0')],
  ['faqs', 'faqs.json', (row) => String(row.id ?? row.question)],
  ['notifications', 'notifications.json', (row) => String(row.id)],
  ['official_links', 'official_links.json', (row) => String(row.id ?? row.title)],
  ['posts', 'posts.json', (row) => String(row.slug ?? row.id)],
  ['programmes', 'programmes_index.json', (row) => String(row.code)],
  ['subjects', 'subjects_catalog.json', (row) => String(row.subject_code)],
];

const posts = JSON.parse(
  await readFile(path.join(dataDirectory, 'posts.json'), 'utf8'),
);
const categories = Array.from(new Set([
  'PYQ',
  'Assignments',
  'Study Materials',
  'Notes',
  'Solved Video',
  'Notifications',
  'Syllabus',
  'Exam Tips',
  'General',
  ...posts.map((post) => post.category).filter(Boolean),
])).map((name) => ({
  name,
  slug: String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
}));
datasets.push(['categories', null, (row) => row.slug]);

for (const [kind, filename, keyFor] of datasets) {
  const records = filename === null
    ? categories
    : JSON.parse(await readFile(path.join(dataDirectory, filename), 'utf8'));
  const uniqueRecords = new Map(records.map((payload) => [keyFor(payload), payload]));
  const items = Array.from(uniqueRecords, ([contentKey, payload]) => ({
    kind,
    content_key: contentKey,
    payload,
  }));
  for (let offset = 0; offset < items.length; offset += 250) {
    const rows = items.slice(offset, offset + 250);
    const { error } = await supabase
      .from('site_content')
      .upsert(rows, { onConflict: 'kind,content_key' });
    if (error) {
      throw new Error(`Importing ${filename} failed at record ${offset + 1}: ${error.message}`);
    }
  }
  console.log(`Imported ${items.length} ${kind}.`);
}

const sourceSettings = JSON.parse(
  await readFile(path.join(dataDirectory, 'settings.json'), 'utf8'),
);
const safeSettings = Object.fromEntries(
  [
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
  ]
    .filter((key) => Object.hasOwn(sourceSettings, key))
    .map((key) => [key, sourceSettings[key]]),
);

const { error } = await supabase.from('site_content').upsert(
  { kind: 'settings', content_key: 'public', payload: safeSettings },
  { onConflict: 'kind,content_key' },
);
if (error) {
  throw new Error(`Importing public settings failed: ${error.message}`);
}

console.log('Supabase content import finished. Credentials and admin settings were not imported.');
