/**
 * Syncs Google Sheet published CSV tabs (or local CSV files) into data/releases.json.
 *
 * Usage (Published Google Sheets CSV URLs):
 *   node scripts/sync-sheet-to-feed.mjs --sets "<SETS_CSV_URL>" --uk "<UK_CSV_URL>"
 *
 * Usage (Local CSV files, defaults to data/sheet-sets.csv & data/sheet-uk-products.csv):
 *   node scripts/sync-sheet-to-feed.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const feedPath = path.resolve(rootDir, 'data/releases.json');

function getArg(flag, fallback) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && process.argv[idx + 1]) {
    return process.argv[idx + 1];
  }
  return fallback;
}

async function loadText(source) {
  if (/^https?:\/\//i.test(source)) {
    const res = await fetch(source);
    if (!res.ok) {
      throw new Error(`Failed to fetch ${source}: HTTP ${res.status}`);
    }
    return await res.text();
  }
  return fs.readFileSync(path.resolve(rootDir, source), 'utf8');
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n') {
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell.length > 0)) rows.push(row);
  }

  if (rows.length === 0) return [];
  const headers = rows[0].map((h) => h.replace(/^\uFEFF/, ''));
  return rows.slice(1).map((cols) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = cols[idx] ?? '';
    });
    return obj;
  });
}

function splitPipe(value) {
  if (!value) return undefined;
  const parts = value
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : undefined;
}

function cleanOptional(value) {
  return value && value.trim().length > 0 ? value.trim() : undefined;
}

async function main() {
  const setsSource = getArg('--sets', 'data/sheet-sets.csv');
  const ukSource = getArg('--uk', 'data/sheet-uk-products.csv');

  const existing = JSON.parse(fs.readFileSync(feedPath, 'utf8'));
  const [setsRaw, ukRaw] = await Promise.all([loadText(setsSource), loadText(ukSource)]);

  const setRows = parseCsv(setsRaw);
  const ukRows = parseCsv(ukRaw);

  const sets = setRows.map((r) => {
    const item = {
      id: r.id,
      kind: 'set',
      name: r.name,
      ...(cleanOptional(r.nativeName) ? { nativeName: cleanOptional(r.nativeName) } : {}),
      code: r.code,
      region: r.region,
      era: r.era,
      releaseDate: r.releaseDate,
      dateAccuracy: r.dateAccuracy === 'estimated' ? 'estimated' : 'confirmed',
      setType: r.setType || 'main',
      ...(r.cardCount ? { cardCount: Number(r.cardCount) } : {}),
      ...(cleanOptional(r.highlight) ? { highlight: cleanOptional(r.highlight) } : {}),
      ...(cleanOptional(r.notes) ? { notes: cleanOptional(r.notes) } : {}),
      accentColor: r.accentColor || '#3B82F6',
    };
    const relSets = splitPipe(r.relatedSetIds);
    const relUk = splitPipe(r.relatedUkProductIds);
    if (relSets) item.relatedSetIds = relSets;
    if (relUk) item.relatedUkProductIds = relUk;
    return item;
  });

  const ukProducts = ukRows.map((r) => ({
    id: r.id,
    kind: 'uk-product',
    name: r.name,
    category: r.category,
    ...(cleanOptional(r.setCode) ? { setCode: cleanOptional(r.setCode) } : {}),
    ...(cleanOptional(r.relatedSetId) ? { relatedSetId: cleanOptional(r.relatedSetId) } : {}),
    releaseDate: r.releaseDate,
    dateAccuracy: r.dateAccuracy === 'estimated' ? 'estimated' : 'confirmed',
    rrpGbp: Number(String(r.rrpGbp).replace(/[£,\s]/g, '')),
    contents: splitPipe(r.contents) ?? ['Official UK sealed release'],
    ...(cleanOptional(r.retailerNote) ? { retailerNote: cleanOptional(r.retailerNote) } : {}),
    accentColor: r.accentColor || '#8B5CF6',
  }));

  const nextFeed = {
    meta: {
      schemaVersion: 1,
      updatedAt: new Date().toISOString(),
      sourceName: existing.meta?.sourceName ?? 'DropSlate Official Feed',
    },
    ...(existing.affiliateConfig ? { affiliateConfig: existing.affiliateConfig } : {}),
    sets,
    ukProducts,
  };

  fs.writeFileSync(feedPath, JSON.stringify(nextFeed, null, 2) + '\n', 'utf8');
  console.log(`Synced ${sets.length} sets & ${ukProducts.length} UK products into data/releases.json.`);

  // Run schema validator immediately so bad sheet data is caught right away
  execFileSync(process.execPath, [path.resolve(__dirname, 'validate-data.mjs')], {
    stdio: 'inherit',
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
