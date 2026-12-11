/**
 * Aggregates live UK & global Pokémon TCG RSS/Atom feeds into data/news.json.
 * Zero external dependencies — runs locally or automatically via GitHub Actions.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.resolve(__dirname, '../data/news.json');

const FEEDS = [
  {
    name: 'Total Cards UK',
    defaultCategory: 'uk-news',
    url: 'https://www.totalcards.net/blogs/pokemon.atom',
  },
  {
    name: 'UK TCG News',
    defaultCategory: 'uk-news',
    url: 'https://news.google.com/rss/search?q=%22Pokemon+Center+UK%22+OR+(%22Pokemon+TCG%22+UK+release)&hl=en-GB&gl=GB&ceid=GB:en',
  },
  {
    name: 'Global Set Reveals',
    defaultCategory: 'set-reveal',
    url: 'https://news.google.com/rss/search?q=%22Pokemon+TCG%22+(%22new+set%22+OR+Japanese+OR+Chinese+OR+%22Elite+Trainer+Box%22+OR+Pokebeach)&hl=en-GB&gl=GB&ceid=GB:en',
  },
];

function decodeEntities(str) {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

function stripHtml(html) {
  return decodeEntities(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const m = block.match(re);
  return m ? m[1].trim() : '';
}

function extractAtomLink(block) {
  const alt = block.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["'][^>]*\/?>/i);
  if (alt) return decodeEntities(alt[1]);
  const any = block.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
  return any ? decodeEntities(any[1]) : '';
}

function classifyArticle(title, summary, fallback) {
  const hay = `${title} ${summary}`.toLowerCase();
  if (
    /pokemon\s*cent(re|er)\s*uk|uk\s+(release|drop|exclusive|pre-?order|stock|rrp)|asmodee\s*uk|total\s*cards|chaos\s*cards|smyths|£\d+/i.test(
      hay
    )
  ) {
    return 'uk-news';
  }
  if (/japanese|japan\b|chinese|simplified\s*chinese|traditional\s*chinese|high\s*class|taiwan|hong\s*kong/i.test(hay)) {
    return 'asia';
  }
  if (/new\s*set|reveal|announc|expansion|mega\s*evolution|elite\s*trainer|booster\s*box|card\s*list|promo|set\s*list/i.test(hay)) {
    return 'set-reveal';
  }
  return fallback || 'general';
}

function parseFeedXml(xml, feedDef) {
  const articles = [];
  const isAtom = /<entry[\s>]/i.test(xml);
  const blocks = xml.match(isAtom ? /<entry[\s>][\s\S]*?<\/entry>/gi : /<item[\s>][\s\S]*?<\/item>/gi) ?? [];

  for (const block of blocks.slice(0, 18)) {
    let rawTitle = stripHtml(extractTag(block, 'title'));
    let source = feedDef.name;

    // Google News titles end with " - Publisher Name"
    if (feedDef.url.includes('news.google.com')) {
      const sourceTag = stripHtml(extractTag(block, 'source'));
      if (sourceTag) source = sourceTag;
      const dashIdx = rawTitle.lastIndexOf(' - ');
      if (dashIdx > 20) {
        if (!sourceTag) source = rawTitle.slice(dashIdx + 3).trim();
        rawTitle = rawTitle.slice(0, dashIdx).trim();
      }
    }

    const url = isAtom ? extractAtomLink(block) : stripHtml(extractTag(block, 'link'));
    const rawDate = isAtom
      ? extractTag(block, 'published') || extractTag(block, 'updated')
      : extractTag(block, 'pubDate');
    const rawSummary = isAtom
      ? extractTag(block, 'summary') || extractTag(block, 'content')
      : extractTag(block, 'description');

    if (!rawTitle || !url) continue;

    // Filter out US-only store deal spam so the feed stays relevant for UK collectors
    const lower = rawTitle.toLowerCase();
    if (/(walmart|best buy|gamestop|target deal|at target|sam's club|dollar general|walgreens|barnes & noble|\$\d+)/i.test(lower)) {
      continue;
    }

    // Filter out non-TCG noise (e.g. pure video game or anime unrelated articles)
    if (!/(tcg|card|set|booster|etb|elite trainer|pokemon cent|pokémon cent|tin|promo|pack|expansion|box|deck|pokebeach|binder|collection|mega)/i.test(lower)) {
      continue;
    }

    const parsedDate = Date.parse(rawDate);
    const publishedAt = Number.isNaN(parsedDate)
      ? new Date().toISOString()
      : new Date(parsedDate).toISOString();

    let summary = stripHtml(rawSummary);
    // Avoid redundant summary that just repeats the exact title + source from Google News
    if (summary.length < 25 || summary.toLowerCase().startsWith(rawTitle.toLowerCase().slice(0, 30))) {
      summary = `Read the latest ${source} coverage on ${rawTitle}.`;
    }
    if (summary.length > 180) {
      summary = `${summary.slice(0, 177).trimEnd()}…`;
    }

    const id = crypto.createHash('sha1').update(`${rawTitle.toLowerCase()}|${source}`).digest('hex').slice(0, 12);

    articles.push({
      id,
      title: rawTitle,
      summary,
      source,
      url,
      publishedAt,
      category: classifyArticle(rawTitle, summary, feedDef.defaultCategory),
    });
  }

  return articles;
}

async function main() {
  const results = await Promise.all(
    FEEDS.map(async (feedDef) => {
      try {
        const res = await fetch(feedDef.url, {
          headers: { 'User-Agent': 'Mozilla/5.0 (compatible; DropSlateNews/1.0)' },
          signal: AbortSignal.timeout(10_000),
        });
        if (!res.ok) {
          console.warn(`WARN: ${feedDef.name} returned HTTP ${res.status}`);
          return [];
        }
        const xml = await res.text();
        return parseFeedXml(xml, feedDef);
      } catch (err) {
        console.warn(`WARN: ${feedDef.name} failed: ${err.message}`);
        return [];
      }
    })
  );

  const combined = results.flat();
  const seenTitles = new Set();
  const deduped = [];

  for (const item of combined.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))) {
    const key = item.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 42);
    if (seenTitles.has(key)) continue;
    seenTitles.add(key);
    deduped.push(item);
    if (deduped.length >= 30) break;
  }

  if (deduped.length === 0) {
    console.error('No news articles fetched; keeping existing data/news.json untouched.');
    process.exit(1);
  }

  const payload = {
    meta: {
      schemaVersion: 1,
      updatedAt: new Date().toISOString(),
      sourceName: 'Drop Slate UK TCG News Feed',
    },
    articles: deduped,
  };

  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`OK: Synced ${deduped.length} live UK & global TCG news articles into data/news.json.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
