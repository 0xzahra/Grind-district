# Developer guide

## Read the source

Open the [repository](https://github.com/0xzahra/Grind-district) and read its [README](https://github.com/0xzahra/Grind-district#readme). Review the [contribution rules](https://github.com/0xzahra/Grind-district/blob/main/CONTRIBUTING.md) before changing code.

## Run locally

Use a local development environment with Node.js and npm. Check the repository package settings for the supported runtime.

```bash
git clone https://github.com/0xzahra/Grind-district.git
cd Grind-district
npm ci
npm run dev
```

Open the local URL printed by Vite. Some account and server features require environment configuration. Read the repository's example configuration and keep secrets out of Git. Do not point tests at production accounts or databases.

## Public interfaces

The [release manifest](https://www.grinddistrict.app/release.json) identifies the deployed version. The [MCP catalog](https://www.grinddistrict.app/mcp/catalog) describes available tools. The [MCP endpoint](https://www.grinddistrict.app/mcp) accepts protocol requests. See [MCP integration](mcp-guide.md) for setup.

```bash
curl -fsS https://www.grinddistrict.app/release.json
curl -fsS https://www.grinddistrict.app/mcp/catalog
```

Use only documented public interfaces. Internal account, payment and credential issuance routes are not public integration contracts.

## Contribute a change

1. Create a branch from the current main branch.
2. Make a focused change and review the relevant tests.
3. Run the checks described in the contribution guide.
4. Open a pull request with the purpose, test evidence and remaining risks.

Read the [security policy](https://github.com/0xzahra/Grind-district/blob/main/SECURITY.md) for reporting security issues.
