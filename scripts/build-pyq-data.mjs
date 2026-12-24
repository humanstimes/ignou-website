import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const csvDir = path.join(root, 'csv files');
const dataDir = path.join(root, 'data');

function parseCsv(source) {
  const input = source.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (quoted) {
      if (ch === '"' && input[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        quoted = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"' && cell.length === 0) {
      quoted = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell);
      if (row.some((v) => v.trim())) rows.push(row);
      row = [];
      cell = '';
      if (ch === '\r' && input[i + 1] === '\n') i += 1;
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  if (row.some((v) => v.trim())) rows.push(row);
  const [header, ...records] = rows;
  if (!header) return [];
  const keys = header.map((v) => v.trim().toLowerCase());
  return records.map((values) =>
    Object.fromEntries(keys.map((k, idx) => [k, String(values[idx] || '').trim()])),
  );
}

function normalizeCode(raw) {
  return String(raw || '').toUpperCase().replace(/\s+/g, '').trim();
}

function canonicalCode(raw) {
  const c = normalizeCode(raw);
  // e.g. MHD01 -> MHD-01 or BEGC131 -> BEGC-131, keep existing hyphenated codes
  if (c.includes('-')) return c;
  const m = c.match(/^([A-Z]{2,8})(\d{1,4}[A-Z]?)$/);
  return m ? `${m[1]}-${m[2]}` : c;
}

function parseSession(filename, row) {
  let year = Number(row.year) || Number(filename.match(/\b(20\d{2})\b/)?.[1]) || null;
  let month = Number(row.month) || null;
  const rawSess = String(row.tee_session || filename).toLowerCase();
  if (!month) {
    if (rawSess.includes('jun')) month = 6;
    else if (rawSess.includes('dec')) month = 12;
  }
  const term = month === 6 ? 'June' : month === 12 ? 'December' : 'TEE';
  return {
    year: year || 2025,
    month: month || 0,
    label: year ? `${term} ${year}` : term,
    sortKey: (year || 0) * 100 + (month || 0),
  };
}

function safeUrl(v) {
  try {
    const u = new URL(String(v || '').trim());
    return ['http:', 'https:'].includes(u.protocol) ? u.href : '';
  } catch {
    return '';
  }
}

const files = (await readdir(csvDir))
  .filter((f) => /\.csv$/i.test(f) && /pyq/i.test(f))
  .sort();

console.log('Processing PYQ CSV files:', files);

const seen = new Set();
const byCode = new Map();
let totalCount = 0;

for (const file of files) {
  const rows = parseCsv(await readFile(path.join(csvDir, file), 'utf8'));
  let fileAdded = 0;
  for (const row of rows) {
    if (String(row.is_published || '').toLowerCase() === 'false' || row.is_published === '0') continue;
    const rawCode = row.subject_code;
    const url = safeUrl(row.url);
    if (!rawCode || !url) continue;
    const code = canonicalCode(rawCode);
    const session = parseSession(file, row);
    const dedupeKey = `${code}|${session.label}|${url}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const lang = row.lang && row.lang !== 'Not Available' ? row.lang : 'English/Hindi';
    const entry = {
      session: session.label,
      year: session.year,
      month: session.month,
      sortKey: session.sortKey,
      lang,
      url,
      solved: /^(true|1|yes)$/i.test(String(row.solved || '')),
    };
    if (!byCode.has(code)) byCode.set(code, []);
    byCode.get(code).push(entry);
    // Also index stripped zero-padding variant? No, keep canonical key clean; lookup helper matches normalized
    fileAdded += 1;
    totalCount += 1;
  }
  console.log(`  ${file}: +${fileAdded} unique PYQ links`);
}

// Sort entries per subject newest first
const out = {};
for (const [code, list] of [...byCode.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  list.sort((a, b) => b.sortKey - a.sortKey);
  out[code] = list.map(({ sortKey, ...rest }) => rest);
}

await writeFile(path.join(dataDir, 'pyqs.json'), JSON.stringify(out));
console.log(`Saved data/pyqs.json: ${byCode.size.toLocaleString()} subjects, ${totalCount.toLocaleString()} unique PYQ PDFs.`);

// Embed new logo into SVG fallbacks cleanly
const markB64 = (await readFile(path.join(root, 'assets', 'logo-mark.png'))).toString('base64');
await writeFile(
  path.join(root, 'assets', 'favicon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256"><rect width="256" height="256" rx="32" fill="#FFFFFF"/><image href="data:image/png;base64,${markB64}" x="16" y="16" width="224" height="224"/></svg>\n`,
);
const ogB64 = (await readFile(path.join(root, 'assets', 'logo.png'))).toString('base64');
await writeFile(
  path.join(root, 'assets', 'logo.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630"><image href="data:image/png;base64,${ogB64}" x="0" y="0" width="1200" height="630"/></svg>\n`,
);
console.log('Updated assets/favicon.svg & assets/logo.svg with new uploaded logo.');
