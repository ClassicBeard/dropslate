import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const feedPath = path.resolve(__dirname, '../data/releases.json');
const setsCsvPath = path.resolve(__dirname, '../data/sheet-sets.csv');
const ukCsvPath = path.resolve(__dirname, '../data/sheet-uk-products.csv');

function csvEscape(value) {
  if (value === undefined || value === null) return '';
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toCsv(headers, rows) {
  const lines = [headers.map(csvEscape).join(',')];
  for (const row of rows) {
    lines.push(headers.map((h) => csvEscape(row[h])).join(','));
  }
  return lines.join('\r\n') + '\r\n';
}

function main() {
  const feed = JSON.parse(fs.readFileSync(feedPath, 'utf8'));

  const setHeaders = [
    'id',
    'name',
    'nativeName',
    'code',
    'region',
    'era',
    'releaseDate',
    'dateAccuracy',
    'setType',
    'cardCount',
    'highlight',
    'notes',
    'accentColor',
    'relatedSetIds',
    'relatedUkProductIds',
  ];

  const setRows = feed.sets.map((s) => ({
    ...s,
    relatedSetIds: (s.relatedSetIds ?? []).join('|'),
    relatedUkProductIds: (s.relatedUkProductIds ?? []).join('|'),
  }));

  const ukHeaders = [
    'id',
    'name',
    'category',
    'setCode',
    'relatedSetId',
    'releaseDate',
    'dateAccuracy',
    'rrpGbp',
    'contents',
    'retailerNote',
    'accentColor',
  ];

  const ukRows = feed.ukProducts.map((p) => ({
    ...p,
    contents: (p.contents ?? []).join('|'),
  }));

  fs.writeFileSync(setsCsvPath, toCsv(setHeaders, setRows), 'utf8');
  fs.writeFileSync(ukCsvPath, toCsv(ukHeaders, ukRows), 'utf8');

  console.log(`Exported ${setRows.length} sets -> data/sheet-sets.csv`);
  console.log(`Exported ${ukRows.length} UK products -> data/sheet-uk-products.csv`);
  console.log('Import these two CSVs into two tabs ("Sets" and "UK Products") in Google Sheets.');
}

main();
