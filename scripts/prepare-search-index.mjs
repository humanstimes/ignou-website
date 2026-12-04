import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataDirectory = path.join(root, 'data');
const csvDirectory = path.join(root, 'csv files');
const publicDirectory = path.join(root, 'public');

function parseCsv(source) {
  const input = source.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;

  for (let index = 0; index < input.length; index += 1) {
    const character = input[index];
    if (quoted) {
      if (character === '"' && input[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        cell += character;
      }
    } else if (character === '"' && cell.length === 0) {
      quoted = true;
    } else if (character === ',') {
      row.push(cell);
      cell = '';
    } else if (character === '\n' || character === '\r') {
      row.push(cell);
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
      cell = '';
      if (character === '\r' && input[index + 1] === '\n') index += 1;
    } else {
      cell += character;
    }
  }

  if (quoted) throw new Error('A CSV file contains an unclosed quoted field.');
  row.push(cell);
  if (row.some((value) => value.trim())) rows.push(row);
  const [header, ...records] = rows;
  if (!header) return [];
  const keys = header.map((value) => value.trim().toLowerCase());
  return records.map((values) => Object.fromEntries(
    keys.map((key, index) => [key, String(values[index] || '').trim()]),
  ));
}

function loadJson(filename) {
  return readFile(path.join(dataDirectory, filename), 'utf8').then(JSON.parse);
}

function safeUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function cleanText(value) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

function booleanValue(value) {
  if (/^(true|1|yes)$/i.test(String(value || '').trim())) return true;
  if (/^(false|0|no)$/i.test(String(value || '').trim())) return false;
  return null;
}

function pyqSession(filename, row) {
  const year = Number(row.year) || Number(filename.match(/\b(20\d{2})\b/)?.[1]) || null;
  let month = Number(row.month) || null;
  if (!month) {
    const session = String(row.tee_session || filename).toLowerCase();
    if (session.includes('jun')) month = 6;
    else if (session.includes('dec')) month = 12;
  }
  const term = month === 6 ? 'June' : month === 12 ? 'December' : '';
  return { year, term, label: [term, year].filter(Boolean).join(' ') };
}

const [assignments, subjects, posts, centres] = await Promise.all([
  loadJson('assignments.json'),
  loadJson('subjects_catalog.json'),
  loadJson('posts.json'),
  loadJson('rc_centres.json').catch((error) => {
    if (error.code === 'ENOENT') return [];
    throw error;
  }),
]);

const records = [];
const add = (record) => {
  if (record.href && record.title) records.push(record);
};

for (const item of assignments) {
  const code = cleanText(item.subject_code);
  if (!code) continue;
  const subjectName = cleanText(item.subject_name);
  const session = cleanText(item.valid_for_session || 'Current session');
  const programmes = Array.isArray(item.programmes_list)
    ? item.programmes_list
    : String(item.programme || '').split(',').map((value) => value.trim()).filter(Boolean);
  const url = safeUrl(item.url);
  add({
    type: 'assignments',
    title: `IGNOU ${code} Assignment ${session}`,
    description: [subjectName, programmes.join(', '), `Medium ${item.medium || 'English'}`]
      .filter(Boolean).join(' · '),
    code,
    terms: `IGNOU assignment tutor marked assignment TMA question paper ${session} ${subjectName} ${programmes.join(' ')}`,
    href: `/assignments/?q=${encodeURIComponent(code)}`,
    externalUrl: url,
    session,
    solved: false,
    solutionAvailable: Boolean(item.is_paid_solved_in_app),
    solutionLabel: item.is_paid_solved_in_app ? 'Solved solution in IGNOUS app' : '',
  });
}

const csvFiles = (await readdir(csvDirectory))
  .filter((filename) => /\.csv$/i.test(filename) && !/assignment/i.test(filename))
  .sort();
const seenPyq = new Set();
for (const filename of csvFiles) {
  const rows = parseCsv(await readFile(path.join(csvDirectory, filename), 'utf8'));
  for (const row of rows) {
    if (booleanValue(row.is_published) === false) continue;
    const code = cleanText(row.subject_code);
    const url = safeUrl(row.url);
    if (!code || !url) continue;
    const session = pyqSession(filename, row);
    const key = `${code.toUpperCase()}|${session.label.toLowerCase()}|${url}`;
    if (seenPyq.has(key)) continue;
    seenPyq.add(key);
    const solved = booleanValue(row.solved);
    add({
      type: 'pyq',
      title: `IGNOU ${code} ${session.label || 'Previous Year'} Question Paper`,
      description: [
        cleanText(row.subject_name) && row.subject_name !== 'Not Available' ? cleanText(row.subject_name) : '',
        cleanText(row.lang),
        solved === true ? 'Solved paper' : solved === false ? 'Question paper without solutions' : 'Question paper; solution status not listed in source',
      ].filter(Boolean).join(' · '),
      code,
      terms: `IGNOU PYQ previous year question paper TEE ${session.label} ${row.subject_name || ''} ${row.lang || ''}`,
      href: `/subject/pyq/${encodeURIComponent(code)}/`,
      externalUrl: url,
      session: session.label,
      solved: solved,
      solutionAvailable: solved,
      solutionLabel: solved === true ? 'Solved question paper' : solved === false ? 'Question paper only' : 'Solution status not listed',
    });
  }
}

for (const subject of subjects) {
  const code = cleanText(subject.subject_code);
  if (!code) continue;
  const name = cleanText(subject.subject_name || subject.full_name);
  const hasSlash = code.includes('/');
  add({
    type: 'books',
    title: `IGNOU ${code} ${name} Study Material Books`,
    description: `${subject.lang || 'English'} · ${Number(subject.units_count || 0).toLocaleString()} units · eGyanKosh`,
    code,
    terms: `IGNOU books study material materials textbook PDF download eGyanKosh ${code} ${name} ${subject.lang || ''} ${(subject.programmes || []).join(' ')}`,
    href: hasSlash
      ? `/study-materials/?q=${encodeURIComponent(code)}`
      : `/subject/study-material/${encodeURIComponent(code)}/`,
    externalUrl: safeUrl(subject.egyankosh_url || subject.sample_pdf),
    solved: null,
    solutionAvailable: null,
    solutionLabel: '',
  });
}

for (const post of posts) {
  if (post.status === 'draft') continue;
  const title = cleanText(post.title);
  const category = cleanText(post.category);
  const code = cleanText(post.subject_code);
  const searchable = [title, post.excerpt, post.keywords, category].join(' ');
  const solved = /\bsolved\b/i.test(searchable);
  const categoryLower = category.toLowerCase();
  const type = categoryLower.includes('assign') ? 'assignments'
    : categoryLower.includes('pyq') ? 'pyq'
      : categoryLower.includes('note') ? 'notes'
        : categoryLower.includes('study') || categoryLower.includes('material') ? 'books'
          : 'articles';
  add({
    type,
    title,
    description: cleanText(post.excerpt || category),
    code: code && code !== 'ALL' ? code : '',
    terms: `${searchable} ${code}`,
    href: `/blog/${encodeURIComponent(post.slug)}/`,
    externalUrl: '',
    solved: solved || null,
    solutionAvailable: solved ? true : null,
    solutionLabel: solved ? 'Solved guide' : '',
  });
}

for (const centre of centres) {
  const name = cleanText(centre.name || centre.centre_name);
  if (!name) continue;
  const location = cleanText(centre.address || centre.city || centre.region);
  const query = [name, location, 'IGNOU regional centre'].filter(Boolean).join(', ');
  add({
    type: 'centres',
    title: name,
    description: [centre.code, location, centre.state].filter(Boolean).join(' · '),
    code: cleanText(centre.code),
    terms: `${query} ${centre.phone || ''} ${centre.email || ''}`,
    href: `/rc-centres/?q=${encodeURIComponent(name)}`,
    externalUrl: safeUrl(centre.website),
    mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`,
    solved: null,
    solutionAvailable: null,
    solutionLabel: '',
  });
}

await writeFile(
  path.join(publicDirectory, 'search-index.json'),
  `${JSON.stringify(records)}\n`,
);
console.log(`Prepared ${records.length.toLocaleString()} searchable IGNOU resources.`);
