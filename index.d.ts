export type ContentType = 'all' | 'post' | 'portfolio';
export interface PageMetadata { path: string; title: string; description: string; type: string; markdown: string; url: string; language?: string; published?: string; modified?: string }
export interface SearchResult { results: PageMetadata[]; total: number; limit: number; offset: number; nextOffset: number | null; nextCursor: string | null }
export interface Page extends PageMetadata { text: string; truncated: boolean }
export class WeddingzError extends Error { status: number; code: string; problem: unknown; retryAfter: string | null }
export class WeddingzClient {
  constructor(options?: { baseUrl?: string; fetch?: typeof fetch; timeout?: number });
  describe(): Promise<Record<string, unknown>>;
  search(query?: string, options?: { type?: ContentType; limit?: number; offset?: number; cursor?: string }): Promise<SearchResult>;
  getPage(path: string): Promise<Page>;
  categories(): Promise<{ categories: { path: string; title: string; url: string }[] }>;
}
