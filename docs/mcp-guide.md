# MCP integration

The Model Context Protocol lets compatible clients discover and call the tools exposed by Grind District. The endpoint is not a general account credential or permission to act as a player.

## Connect a client

1. Open [the MCP setup page](https://www.grinddistrict.app/mcp) and review the available instructions.
2. In your MCP client add the remote server URL `https://www.grinddistrict.app/mcp` using its supported HTTP transport.
3. Connect and list the tools. Inspect each tool's description and input schema before invoking it.
4. Test a read-only tool first. Follow any permission prompts for actions that change state.

## Inspect the catalog

```bash
curl -fsS https://www.grinddistrict.app/mcp/catalog
```

The catalog describes the currently exposed tools. Do not assume a tool is available from an old example. If a call fails, check the transport, request format and tool schema. Never include private keys or recovery phrases in tool arguments.
