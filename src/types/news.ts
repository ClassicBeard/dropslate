export type NewsCategory = 'uk-news' | 'set-reveal' | 'asia' | 'general';

export type NewsCategoryFilter = 'ALL' | NewsCategory;

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: string; // ISO 8601
  category: NewsCategory;
}

export interface NewsFeed {
  meta: {
    schemaVersion: number;
    updatedAt: string;
    sourceName: string;
  };
  articles: NewsArticle[];
}
