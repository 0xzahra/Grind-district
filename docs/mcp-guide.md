# MCP integration

## Overview

The Model Context Protocol lets compatible clients discover the tools exposed by Grind District. A connection does not grant access to a player's account.

## Connect

1. Visit the [MCP setup page](https://www.grinddistrict.app/mcp).
2. Add `https://www.grinddistrict.app/mcp` as a remote server using the HTTP transport supported by your client.
3. Connect and list the tools.
4. Read each tool's description and input schema before calling it.

## Inspect the catalog

```sh
curl -fsS https://www.grinddistrict.app/mcp/catalog
```

{% hint style="info" %}
Use the current catalog as the source of truth for available tools. Start with a read-only tool and review permission prompts before any action that changes state.
{% endhint %}

## Troubleshooting

If a call fails, check the transport, request format and tool schema. Never send private keys or recovery phrases in tool arguments.
