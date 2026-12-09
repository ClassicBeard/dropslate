export type RegionCode = 'EN' | 'JP' | 'CN-S' | 'CN-T';

export type RegionFilter = 'ALL' | RegionCode;

export type SetType = 'main' | 'special' | 'high-class' | 'subset';

export type DateAccuracy = 'confirmed' | 'estimated';

export interface CardSet {
  id: string;
  kind: 'set';
  name: string;
  nativeName?: string;
  code: string;
  region: RegionCode;
  era: string;
  releaseDate: string; // YYYY-MM-DD
  dateAccuracy?: DateAccuracy;
  setType: SetType;
  cardCount?: number;
  highlight?: string;
  notes?: string;
  accentColor: string;
  relatedSetIds?: string[];
  relatedUkProductIds?: string[];
}

export type UkProductCategory =
  | 'etb'
  | 'pc-exclusive'
  | 'booster-bundle'
  | 'booster-box'
  | 'collection'
  | 'tin'
  | 'deck'
  | 'prerelease';

export interface UkProduct {
  id: string;
  kind: 'uk-product';
  name: string;
  category: UkProductCategory;
  setCode?: string;
  relatedSetId?: string;
  releaseDate: string; // YYYY-MM-DD (UK release date)
  dateAccuracy?: DateAccuracy;
  rrpGbp: number;
  contents: string[];
  retailerNote?: string;
  accentColor: string;
}

export type ReleaseItem = CardSet | UkProduct;

export interface AffiliateConfig {
  ebayCampaignId?: string;
  ebayCustomId?: string;
  amazonUkTag?: string;
  chaosCardsAffiliatePrefix?: string;
  magicMadhouseAffiliatePrefix?: string;
  featuredShop?: {
    name: string;
    tagline: string;
    url: string;
    badge?: string;
  };
}

export interface ReleaseFeed {
  meta: {
    schemaVersion: number;
    updatedAt: string; // ISO 8601
    sourceName: string;
  };
  affiliateConfig?: AffiliateConfig;
  sets: CardSet[];
  ukProducts: UkProduct[];
}

export type AccentPresetId = 'cobalt' | 'crimson' | 'gold' | 'emerald' | 'violet';

export type ReminderOffset = 'release-day' | '1-day-before' | '1-week-before';

export interface WatchlistEntry {
  itemId: string;
  addedAt: string;
  reminders: ReminderOffset[];
  notificationIds: Partial<Record<ReminderOffset, string>>;
}

export type ThemePreference = 'system' | 'dark' | 'light';
