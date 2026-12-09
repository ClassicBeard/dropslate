import type { AffiliateConfig, ReleaseItem } from '../types/release';

export type RetailerId =
  | 'featured'
  | 'pokemon-center-uk'
  | 'ebay-uk'
  | 'amazon-uk'
  | 'chaos-cards'
  | 'magic-madhouse';

export interface RetailerLink {
  id: RetailerId;
  name: string;
  subtitle: string;
  badge?: string;
  accentColor: string;
  url: string;
}

/**
 * Fallback local affiliate configuration.
 * Values provided in remote releases.json -> affiliateConfig override these live
 * without requiring a Google Play update.
 */
export const DEFAULT_AFFILIATE_CONFIG: AffiliateConfig = {
  ebayCampaignId: '', // Add your eBay Partner Network campid here (or in releases.json)
  ebayCustomId: 'dropslate',
  amazonUkTag: '', // Add your Amazon Associates UK tag here (e.g. dropslate-21)
  chaosCardsAffiliatePrefix: '', // Optional Awin deep-link prefix
  magicMadhouseAffiliatePrefix: '', // Optional Awin deep-link prefix
};

function mergeConfig(remote?: AffiliateConfig): AffiliateConfig {
  return {
    ebayCampaignId: remote?.ebayCampaignId || DEFAULT_AFFILIATE_CONFIG.ebayCampaignId,
    ebayCustomId: remote?.ebayCustomId || DEFAULT_AFFILIATE_CONFIG.ebayCustomId,
    amazonUkTag: remote?.amazonUkTag || DEFAULT_AFFILIATE_CONFIG.amazonUkTag,
    chaosCardsAffiliatePrefix:
      remote?.chaosCardsAffiliatePrefix ||
      DEFAULT_AFFILIATE_CONFIG.chaosCardsAffiliatePrefix,
    magicMadhouseAffiliatePrefix:
      remote?.magicMadhouseAffiliatePrefix ||
      DEFAULT_AFFILIATE_CONFIG.magicMadhouseAffiliatePrefix,
    featuredShop: remote?.featuredShop,
  };
}

function buildSearchQuery(item: ReleaseItem): string {
  if (item.kind === 'uk-product') {
    return `Pokemon TCG ${item.name}`;
  }
  switch (item.region) {
    case 'JP':
      return `Pokemon TCG Japanese ${item.name} ${item.code} booster box`;
    case 'CN-S':
      return `Pokemon TCG Simplified Chinese ${item.name} ${item.code}`;
    case 'CN-T':
      return `Pokemon TCG Traditional Chinese ${item.name} ${item.code}`;
    case 'EN':
    default:
      return `Pokemon TCG ${item.name}`;
  }
}

function buildEbayUkUrl(query: string, cfg: AffiliateConfig): string {
  const params = new URLSearchParams({ _nkw: query });
  if (cfg.ebayCampaignId) {
    // Official eBay Partner Network UK (mkrid 710-53481-19255-0, siteid 3 = UK)
    params.set('mkcid', '1');
    params.set('mkrid', '710-53481-19255-0');
    params.set('siteid', '3');
    params.set('campid', cfg.ebayCampaignId);
    params.set('toolid', '10001');
    if (cfg.ebayCustomId) {
      params.set('customid', cfg.ebayCustomId);
    }
  }
  return `https://www.ebay.co.uk/sch/i.html?${params.toString()}`;
}

function buildAmazonUkUrl(query: string, cfg: AffiliateConfig): string {
  const params = new URLSearchParams({ k: query });
  if (cfg.amazonUkTag) {
    params.set('tag', cfg.amazonUkTag);
  }
  return `https://www.amazon.co.uk/s?${params.toString()}`;
}

function wrapAffiliatePrefix(rawUrl: string, prefix?: string): string {
  if (!prefix) return rawUrl;
  return `${prefix}${encodeURIComponent(rawUrl)}`;
}

export function buildRetailerLinks(
  item: ReleaseItem,
  remoteConfig?: AffiliateConfig
): RetailerLink[] {
  const cfg = mergeConfig(remoteConfig);
  const query = buildSearchQuery(item);
  const encodedQuery = encodeURIComponent(query);
  const links: RetailerLink[] = [];

  if (cfg.featuredShop?.name && cfg.featuredShop?.url) {
    links.push({
      id: 'featured',
      name: cfg.featuredShop.name,
      subtitle: cfg.featuredShop.tagline || 'Featured UK TCG Store',
      badge: cfg.featuredShop.badge || 'Partner',
      accentColor: '#8B5CF6',
      url: cfg.featuredShop.url,
    });
  }

  const isPcExclusive = item.kind === 'uk-product' && item.category === 'pc-exclusive';
  const isUkOrEn = item.kind === 'uk-product' || item.region === 'EN';

  if (isPcExclusive) {
    links.push({
      id: 'pokemon-center-uk',
      name: 'Pokémon Center UK',
      subtitle: 'Official exclusive store (en-gb)',
      badge: 'Exclusive',
      accentColor: '#8B5CF6',
      url: `https://www.pokemoncenter.com/en-gb/search/${encodeURIComponent(item.name)}`,
    });
  }

  // eBay UK works across all regions (UK sealed + JP/CN-S/CN-T imported boxes & singles)
  links.push({
    id: 'ebay-uk',
    name: 'eBay UK',
    subtitle:
      item.kind === 'set' && item.region !== 'EN'
        ? `Compare UK-shipped ${item.region} boxes & singles`
        : 'Compare UK sealed listings & market prices',
    badge: item.kind === 'set' && item.region !== 'EN' ? 'Imports' : 'Marketplace',
    accentColor: '#3B82F6',
    url: buildEbayUkUrl(query, cfg),
  });

  if (isUkOrEn) {
    links.push({
      id: 'chaos-cards',
      name: 'Chaos Cards',
      subtitle: 'UK specialist pre-orders & sealed stock',
      accentColor: '#F59E0B',
      url: wrapAffiliatePrefix(
        `https://www.chaoscards.co.uk/search?q=${encodedQuery}`,
        cfg.chaosCardsAffiliatePrefix
      ),
    });

    links.push({
      id: 'magic-madhouse',
      name: 'Magic Madhouse',
      subtitle: 'UK TCG retailer — boxes, ETBs & bundles',
      accentColor: '#F43F5E',
      url: wrapAffiliatePrefix(
        `https://magicmadhouse.co.uk/search?search_query=${encodedQuery}`,
        cfg.magicMadhouseAffiliatePrefix
      ),
    });

    links.push({
      id: 'amazon-uk',
      name: 'Amazon UK',
      subtitle: 'Check Prime availability & RRP stock',
      accentColor: '#10B981',
      url: buildAmazonUkUrl(query, cfg),
    });

    if (!isPcExclusive) {
      links.push({
        id: 'pokemon-center-uk',
        name: 'Pokémon Center UK',
        subtitle: 'Official RRP drops & exclusive editions',
        accentColor: '#8B5CF6',
        url: `https://www.pokemoncenter.com/en-gb/search/${encodeURIComponent(item.name)}`,
      });
    }
  }

  return links;
}
