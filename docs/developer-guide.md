# Developer guide

## Prerequisites

Use the Node.js version specified in the [contribution guide](https://github.com/0xzahra/Grind-district/blob/main/CONTRIBUTING.md) and the repository's npm lockfile.

## Run locally

1. Clone the public repository.
2. Install the locked dependencies.
3. Start the development server.

```sh
git clone https://github.com/0xzahra/Grind-district.git
cd Grind-district
npm ci
npm run dev
```

4. Open the local address printed by Vite.

{% hint style="warning" %}
Keep credentials out of source control. Use only the configuration required for local development. Never put server secrets in variables prefixed with VITE_.
{% endhint %}

## Find the source

| Area | File |
| --- | --- |
| Lessons | [src/courses.ts](https://github.com/0xzahra/Grind-district/blob/main/src/courses.ts) |
| Game state | [src/state.ts](https://github.com/0xzahra/Grind-district/blob/main/src/state.ts) |
| Build | [vite.config.ts](https://github.com/0xzahra/Grind-district/blob/main/vite.config.ts) |
| Scripts | [package.json](https://github.com/0xzahra/Grind-district/blob/main/package.json) |

## Validate a change

```sh
npm run check
npm run build
```

Check the affected interaction on narrow and wide layouts. Follow the [contribution guide](https://github.com/0xzahra/Grind-district/blob/main/CONTRIBUTING.md) when opening a pull request.

## Public integration

Use the [MCP integration guide](mcp-guide.md) to discover the supported tools. Do not include credentials in examples or issue reports.
