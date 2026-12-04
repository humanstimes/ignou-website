import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const outputDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'dist',
);
const tickerMarker = '<!-- Top Live IGNOU Notification Ticker & App Bar -->';
const headerMarker = '<!-- Main Sticky Header -->';
let updatedFiles = 0;

async function removeTicker(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await removeTicker(filename);
      continue;
    }
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue;

    const html = await readFile(filename, 'utf8');
    const start = html.indexOf(tickerMarker);
    if (start === -1) continue;
    const end = html.indexOf(headerMarker, start + tickerMarker.length);
    if (end === -1) {
      throw new Error(`Found the live notification ticker without a following header in ${filename}.`);
    }
    await writeFile(filename, `${html.slice(0, start)}${html.slice(end)}`);
    updatedFiles += 1;
  }
}

await removeTicker(outputDirectory);
console.log(`Removed the live notification ticker from ${updatedFiles.toLocaleString()} generated HTML pages.`);
