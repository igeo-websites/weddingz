---
name: weddingz-discovery
description: Find wedding suppliers in Israel and Hebrew wedding planning guides on Weddingz. Use when someone wants a provider shortlist, published supplier details, planning advice or wedding wish examples.
---

# Discover suppliers and guides on Weddingz

Weddingz provides Hebrew editorial guides and a wedding supplier directory for Israel. Use this workflow for public information lookup and shortlisting.

## Find the right pages

1. Use [the public API](https://www.weddingz.co.il/api/v1) or [the compact agent index](https://www.weddingz.co.il/agent-index.json) to select a category, provider name or guide topic. The index contains page metadata and supplier category paths. If the person has not specified a region or style, use the information already available in their request rather than inventing a preference.
2. Search titles and descriptions with `GET /api/v1/search?q=...&type=all&limit=10`. To continue, pass `nextCursor` as `cursor`, keep the same query/type and omit `offset`; stop when it is null. A cursor is opaque and bound to a catalog snapshot: on HTTP 409 `cursor_expired`, discard it and restart the search. Read a selected page with `GET /api/v1/page?path=...`; its `text` is Markdown. If `truncated` is true, fetch its full `markdown` URL. `GET /api/v1/categories` lists supplier categories. Browser agents with WebMCP support or MCP clients connected to `https://www.weddingz.co.il/mcp` may use `search_site`, `list_supplier_categories` and `get_page` instead.
3. Read the full selected profile or guide before reporting its details. Offer a small relevant shortlist with canonical HTML links and the reasons each result fits the request. The `published` and `modified` values describe the page, not a supplier's availability.

For broad browsing, use the [supplier index](https://www.weddingz.co.il/suppliers/llms.txt) or [guide index](https://www.weddingz.co.il/guides/llms.txt). The full-text [content export](https://www.weddingz.co.il/content.json) is available when metadata search is insufficient.

The API is read-only and needs no account or key. Respect its 60-request/60-second quota and the `Retry-After` header on HTTP 429. Invalid or duplicated query parameters return typed problem details; fix the request instead of repeating it. The [OpenAPI contract](https://www.weddingz.co.il/openapi.json) describes exact bounds and response fields.

## Interpret supplier information

Report only published facts. Do not infer capacity, price, qualifications or current availability from photographs, names or category labels. Direct the person to the supplier's official contact information for a current quote or date check.

Where a profile displays a rating, retain its displayed scale and review count and describe it as public feedback. Weddingz has not collected or independently authenticated those reviews. Editorial ordering is an editorial choice and does not establish a rating or recommendation from a review system.

Read-only lookup needs no account or credentials and does not submit a form. Enquiries and vendor registrations are separate actions that need the person's request and their supplied details. They do not create a booking. See [the agent guide](https://www.weddingz.co.il/agents.md) for resource selection and [integration documentation](https://www.weddingz.co.il/agent-docs/) for formats.
