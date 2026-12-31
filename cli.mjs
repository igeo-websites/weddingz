#!/usr/bin/env node
/** Standalone CLI: Node.js 20+; no package installation or credentials required. */
const usage = `Weddingz public catalog CLI (read-only)

Usage:
  weddingz search [query] [--type all|post|portfolio] [--limit 1..20] [--offset 0..10000 | --cursor TOKEN]
  weddingz page /canonical-page-path/
  weddingz categories
  weddingz describe

Run a downloaded copy with "node weddingz.mjs" in place of "weddingz".

Options:
  --base-url URL  Override the site origin for a local development server.
  --help          Show this help.

Results are JSON on stdout. Failures go to stderr with a nonzero exit status.
The CLI does not submit enquiries or perform bookings.
`;

async function main(args) {
  if (!args.length || args.includes('--help')) { console.log(usage); return; }
  const command = args.shift(), options = {}, positional = [];
  for (let index = 0; index < args.length; index++) {
    const value = args[index];
    if (value.startsWith('--')) {
      if (!['--base-url', '--type', '--limit', '--offset', '--cursor'].includes(value) || index + 1 >= args.length || args[index + 1].startsWith('--')) throw new Error(`Unknown or incomplete option: ${value}`);
      options[value.slice(2)] = args[++index];
    } else positional.push(value);
  }
  const base = new URL(options['base-url'] || 'https://www.weddingz.co.il');
  if (!['https:', 'http:'].includes(base.protocol) || base.username || base.password || base.search || base.hash) throw new Error('Use an HTTP origin without credentials, query or fragment.');
  let path, parameters = {};
  if (command === 'search') {
    if (positional.length > 1) throw new Error('Quote a search query containing spaces.');
    path = '/api/v1/search';
    if ('cursor' in options && 'offset' in options) throw new Error('Use --cursor or --offset, not both.');
    parameters = { q: positional[0] || '', type: options.type || 'all', limit: options.limit || 10, ...('cursor' in options ? { cursor: options.cursor } : { offset: options.offset || 0 }) };
  } else if (command === 'page') {
    if (positional.length !== 1) throw new Error('page needs one canonical relative path.');
    path = '/api/v1/page'; parameters = { path: positional[0] };
  } else if (['categories', 'describe'].includes(command)) {
    if (positional.length) throw new Error(`${command} takes no positional arguments.`);
    path = command === 'categories' ? '/api/v1/categories' : '/api/v1';
  } else throw new Error(`Unknown command: ${command}`);
  if (command !== 'search' && ['type', 'limit', 'offset', 'cursor'].some(key => key in options)) throw new Error('type, limit, offset and cursor apply only to search.');
  const url = new URL(path, base.origin);
  for (const [key, value] of Object.entries(parameters)) url.searchParams.set(key, String(value));
  const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(15_000) });
  const data = await response.json();
  if (!response.ok) throw new Error(`${data.code || response.status}: ${data.detail || data.title || 'Request failed.'}${response.headers.has('Retry-After') ? ` Retry after ${response.headers.get('Retry-After')} seconds.` : ''}`);
  console.log(JSON.stringify(data, null, 2));
}

main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
