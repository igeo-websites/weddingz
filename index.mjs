/** Dependency-free ESM client for the public, read-only Weddingz catalog API. */
export class WeddingzError extends Error {
  constructor(problem, status, retryAfter = null) {
    super(problem?.detail || problem?.title || `Weddingz returned HTTP ${status}.`);
    this.name = 'WeddingzError';
    this.status = status;
    this.code = problem?.code || 'http_error';
    this.problem = problem;
    this.retryAfter = retryAfter;
  }
}

export class WeddingzClient {
  constructor({ baseUrl = 'https://www.weddingz.co.il', fetch: fetcher = globalThis.fetch, timeout = 15_000 } = {}) {
    const url = new URL(baseUrl);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw new TypeError('baseUrl must be an HTTP origin without credentials, query or fragment.');
    if (typeof fetcher !== 'function') throw new TypeError('A Fetch-compatible implementation is required.');
    if (!Number.isInteger(timeout) || timeout < 1) throw new TypeError('timeout must be a positive number of milliseconds.');
    this.baseUrl = url.origin;
    this.fetcher = fetcher;
    this.timeout = timeout;
  }

  async request(path, parameters = {}) {
    const url = new URL(path, this.baseUrl);
    for (const [key, value] of Object.entries(parameters)) if (value !== undefined) url.searchParams.set(key, String(value));
    const response = await this.fetcher(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(this.timeout) });
    let data;
    try { data = await response.json(); }
    catch { throw new WeddingzError({ code: 'invalid_response', detail: 'Weddingz returned a non-JSON response.' }, response.status); }
    if (!response.ok) throw new WeddingzError(data, response.status, response.headers.get('Retry-After'));
    return data;
  }

  describe() { return this.request('/api/v1'); }
  search(query = '', { type = 'all', limit = 10, offset, cursor } = {}) {
    if (cursor !== undefined && offset !== undefined) throw new TypeError('Use cursor or offset, not both.');
    return this.request('/api/v1/search', { q: query, type, limit, ...(cursor !== undefined ? { cursor } : { offset: offset === undefined ? 0 : offset }) });
  }
  getPage(path) { return this.request('/api/v1/page', { path }); }
  categories() { return this.request('/api/v1/categories'); }
}
