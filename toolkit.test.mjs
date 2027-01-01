import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { WeddingzClient, WeddingzError } from './index.mjs';

test('SDK encodes Hebrew, preserves cursors and reports throttling', async () => {
  const client = new WeddingzClient({ fetch: async url => {
    assert.equal(url.origin, 'https://www.weddingz.co.il');
    assert.equal(url.pathname, '/api/v1/search');
    assert.equal(url.searchParams.get('q'), 'צלם');
    assert.equal(url.searchParams.get('cursor'), 'page2');
    assert.equal(url.searchParams.has('offset'), false);
    return Response.json({code: 'rate_limited'}, {status: 429, headers:{'Retry-After':'60'}});
  }});
  await assert.rejects(client.search('צלם', {cursor:'page2'}), e => e instanceof WeddingzError && e.retryAfter === '60');
  assert.throws(() => client.search('', {cursor:'x',offset:1}), TypeError);
});
test('CLI provides help and rejects ambiguous pagination without a request', () => {
  assert.match(execFileSync(process.execPath,['cli.mjs','--help'],{encoding:'utf8'}), /weddingz search/);
  assert.throws(() => execFileSync(process.execPath,['cli.mjs','search','--cursor','x','--offset','0'],{stdio:'pipe'}), /cursor or --offset/);
});
test('plugin targets the documented remote and includes the public and authorized skills', async () => {
  const load = async path => JSON.parse(await readFile(path));
  const plugin = await load('plugin.json'), mcp = await load('mcp.json');
  assert.equal(plugin.name, (await load('package.json')).name);
  assert.deepEqual(mcp.mcpServers.weddingz, (await load('server.json')).remotes[0]);
  for (const name of ['weddingz-compare','weddingz-discovery','weddingz-quote-review']) {
    const body = await readFile('skills/' + name + '/SKILL.md', 'utf8');
    assert.ok(body.startsWith('---\nname: ' + name + '\ndescription: '));
  }
});
test('the documentation listing is separate from the marketplace client', async () => {
  const docs = JSON.parse(await readFile('docs-server.json'));
  assert.equal(docs.name, 'il.co.weddingz.www/docs');
  assert.deepEqual(docs.remotes, [{ type: 'streamable-http', url: 'https://www.weddingz.co.il/docs/mcp' }]);
  assert.ok((await readFile('README.md', 'utf8')).includes(docs.remotes[0].url));
});
test('private quote review uses only the read permission and never submits a reply', async () => {
  const skill = await readFile('skills/weddingz-quote-review/SKILL.md', 'utf8');
  assert.match(skill, /offers:read/);
  assert.match(skill, /list_offers/);
  assert.doesNotMatch(skill, /offers:write|request_offer|counter_offer|close_offer/);
});
