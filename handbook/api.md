# Public API reference

Base URL: `https://www.grinddistrict.app`

Only the public interfaces below are documented here. App-internal account, payment, wallet, analytics ingestion, admin and credential issuance routes are not public integration contracts.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/release.json` | Running release identifier and build timestamp |
| GET | `/api/track?op=stats` | Public aggregate counts; not individual user data |
| GET | `/mcp/catalog` | MCP tool schemas and annotations |
| GET | `/mcp` | MCP setup guide in a browser |
| POST | `/mcp` | MCP JSON-RPC over Streamable HTTP |
| GET | `/verify/{serial}.json` | Read-only credential record check |

Examples:

```bash
curl -fsS https://www.grinddistrict.app/release.json
curl -fsS 'https://www.grinddistrict.app/api/track?op=stats'
curl -fsS https://www.grinddistrict.app/mcp/catalog
```

Aggregate counts reflect public service counters, not an independently audited active-user cohort. Treat missing or unavailable values as unknown. Cache responsibly, retry with backoff and do not scrape individuals. No uptime SLA is promised. For credential response meanings, see [verification](credentials.md). For tool calls, use [MCP](mcp.md).
