import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const feedPath = path.resolve(__dirname, '../data/releases.json');

const VALID_REGIONS = new Set(['EN', 'JP', 'CN-S', 'CN-T']);
const VALID_SET_TYPES = new Set(['main', 'special', 'high-class', 'subset']);
const VALID_UK_CATEGORIES = new Set([
  'etb',
  'pc-exclusive',
  'booster-bundle',
  'booster-box',
  'collection',
  'tin',
  'deck',
  'prerelease',
]);
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

function assert(condition, message, errors) {
  if (!condition) {
    errors.push(message);
  }
}

function isValidIsoDate(value) {
  if (typeof value !== 'string' || !ISO_DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

function main() {
  const raw = fs.readFileSync(feedPath, 'utf8');
  const feed = JSON.parse(raw);
  const errors = [];

  assert(feed.meta && typeof feed.meta.schemaVersion === 'number', 'meta.schemaVersion must be a number', errors);
  assert(typeof feed.meta?.updatedAt === 'string', 'meta.updatedAt must be an ISO string', errors);
  assert(Array.isArray(feed.sets), 'sets must be an array', errors);
  assert(Array.isArray(feed.ukProducts), 'ukProducts must be an array', errors);

  const seenIds = new Set();
  const setIds = new Set();
  const ukIds = new Set();

  for (const s of feed.sets ?? []) {
    assert(typeof s.id === 'string' && s.id.length > 0, `Set missing id: ${JSON.stringify(s)}`, errors);
    assert(!seenIds.has(s.id), `Duplicate id: ${s.id}`, errors);
    seenIds.add(s.id);
    setIds.add(s.id);

    assert(s.kind === 'set', `Set ${s.id} kind must be "set"`, errors);
    assert(typeof s.name === 'string' && s.name.length > 0, `Set ${s.id} missing name`, errors);
    assert(typeof s.code === 'string' && s.code.length > 0, `Set ${s.id} missing code`, errors);
    assert(VALID_REGIONS.has(s.region), `Set ${s.id} invalid region: ${s.region}`, errors);
    assert(typeof s.era === 'string' && s.era.length > 0, `Set ${s.id} missing era`, errors);
    assert(isValidIsoDate(s.releaseDate), `Set ${s.id} invalid releaseDate: ${s.releaseDate}`, errors);
    assert(VALID_SET_TYPES.has(s.setType), `Set ${s.id} invalid setType: ${s.setType}`, errors);
    assert(HEX_COLOR_RE.test(s.accentColor), `Set ${s.id} invalid accentColor: ${s.accentColor}`, errors);
  }

  for (const p of feed.ukProducts ?? []) {
    assert(typeof p.id === 'string' && p.id.length > 0, `UK product missing id`, errors);
    assert(!seenIds.has(p.id), `Duplicate id: ${p.id}`, errors);
    seenIds.add(p.id);
    ukIds.add(p.id);

    assert(p.kind === 'uk-product', `Product ${p.id} kind must be "uk-product"`, errors);
    assert(typeof p.name === 'string' && p.name.length > 0, `Product ${p.id} missing name`, errors);
    assert(VALID_UK_CATEGORIES.has(p.category), `Product ${p.id} invalid category: ${p.category}`, errors);
    assert(isValidIsoDate(p.releaseDate), `Product ${p.id} invalid releaseDate: ${p.releaseDate}`, errors);
    assert(typeof p.rrpGbp === 'number' && p.rrpGbp > 0, `Product ${p.id} invalid rrpGbp: ${p.rrpGbp}`, errors);
    assert(Array.isArray(p.contents) && p.contents.length > 0, `Product ${p.id} must have contents`, errors);
    assert(HEX_COLOR_RE.test(p.accentColor), `Product ${p.id} invalid accentColor: ${p.accentColor}`, errors);
  }

  // Validate cross-references
  for (const s of feed.sets ?? []) {
    for (const rel of s.relatedSetIds ?? []) {
      assert(setIds.has(rel), `Set ${s.id} references unknown relatedSetId: ${rel}`, errors);
    }
    for (const relUk of s.relatedUkProductIds ?? []) {
      assert(ukIds.has(relUk), `Set ${s.id} references unknown relatedUkProductId: ${relUk}`, errors);
    }
  }

  for (const p of feed.ukProducts ?? []) {
    if (p.relatedSetId) {
      assert(setIds.has(p.relatedSetId), `Product ${p.id} references unknown relatedSetId: ${p.relatedSetId}`, errors);
    }
  }

  if (errors.length > 0) {
    console.error(`Validation failed with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  const byRegion = {};
  for (const s of feed.sets) {
    byRegion[s.region] = (byRegion[s.region] ?? 0) + 1;
  }

  console.log(
    `OK: releases.json valid — ${feed.sets.length} sets (${Object.entries(byRegion)
      .map(([k, v]) => `${k}: ${v}`)
      .join(', ')}) + ${feed.ukProducts.length} UK products.`
  );
}

main();
