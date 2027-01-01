# Weddingz SDK, CLI and agent skills

[Weddingz](https://www.weddingz.co.il/) helps couples in Israel and their AI agents find wedding suppliers and compare published options. These official clients read the public catalog of suppliers and Hebrew guides. No account or API key is needed.

[REST API documentation](https://www.weddingz.co.il/agent-docs/api/) · [MCP server](https://www.weddingz.co.il/agent-docs/mcp/) · [CLI and SDK guide](https://www.weddingz.co.il/agent-docs/cli/)

## Search from a terminal

Install with Node.js 20 or later.

```sh
npm install github:igeo-websites/weddingz
npx weddingz categories
npx weddingz search 'צילום' --type portfolio --limit 5
npx weddingz page '/ברכה-לחתונה-רעיונות/'
```

The CLI prints JSON to standard output. For more matches, run the same search with `--cursor` and the previous response's `nextCursor`. Stop when the cursor is null. Errors go to standard error with a nonzero exit code.

## JavaScript and TypeScript

```js
import { WeddingzClient } from 'weddingz';

const client = new WeddingzClient();
const { results } = await client.search('צילום', { type: 'portfolio', limit: 5 });
if (results.length) console.log((await client.getPage(results[0].path)).text);
```

## Python 3

Copy [weddingz.py](./weddingz.py) into your project. It uses only the Python standard library.

```python
from weddingz import WeddingzClient

client = WeddingzClient()
print(client.search("צילום", type="portfolio", limit=5)["results"])
```

## Connect an agent

Use [plugin.json](./plugin.json) with a compatible Agent Plugins client or connect a Streamable HTTP MCP client to `https://www.weddingz.co.il/mcp`. The included skills cover [public discovery](./skills/weddingz-discovery/SKILL.md), [package comparisons](./skills/weddingz-compare/SKILL.md) and [private quote review](./skills/weddingz-quote-review/SKILL.md). Quote review requires the couple’s permission and only the `offers:read` scope. You can also install them separately.

```sh
npx skills add igeo-websites/weddingz
```

Public discovery includes supplier terms that businesses choose to share. Private negotiations require [the couple's authorization](https://www.weddingz.co.il/auth.md). Confirm each message or closure with the couple before submitting it. A listing or quote never reserves a date or makes a payment.

## Verify Weddingz integrations

The [official MCP Registry record](https://registry.modelcontextprotocol.io/v0.1/servers/il.co.weddingz.www%2Fpublic/versions/latest) lists the marketplace endpoint. Check that the host is `www.weddingz.co.il` before connecting. The official skills are also available on [skills.sh](https://skills.sh/igeo-websites/weddingz).

For integration help alone, connect to the [documentation server](./docs-server.json) at `https://www.weddingz.co.il/docs/mcp`. It only reads the developer guides. You can try it without a Weddingz account or access to the marketplace.

```sh
curl -sS https://www.weddingz.co.il/docs/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"search_docs","arguments":{"query":"pagination"}}}'
```

Read the returned guide with `get_doc` using its `id`. The available IDs are `api`, `mcp`, `cli` and `auth`.

## Limits

The public catalog allows 60 requests per minute per IP. Follow Retry-After on HTTP 429. After HTTP 409 with cursor_expired, restart the search with no cursor. See the [OpenAPI document](https://www.weddingz.co.il/openapi.json) for the full response formats.

Run `npm test` to check the client, command and plugin locally.
