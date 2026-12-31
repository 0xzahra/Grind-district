# Developer guide

## Before you start

The source lives in the [Grind District repository](https://github.com/0xzahra/Grind-district). The [contribution guide](https://github.com/0xzahra/Grind-district/blob/main/CONTRIBUTING.md) specifies Node 26 and the committed npm lockfile. Read the [security policy](https://github.com/0xzahra/Grind-district/blob/main/SECURITY.md) before reporting a vulnerability.

The commands below start a local development build. They do not deploy the game or connect a real player account.

## Start the game locally

1. Install Node 26 and npm.
2. Open a terminal and clone the repository.
3. Install the locked dependencies and start Vite.

```sh
git clone https://github.com/0xzahra/Grind-district.git
cd Grind-district
npm ci
npm run dev
```

4. Open the local address printed by Vite. Use the guest route to explore the first lesson.
5. If a service is unavailable, read [the example environment settings](https://github.com/0xzahra/Grind-district/blob/main/.env.example). Copy only the settings needed for your local work into an untracked local environment file. Do not use production credentials for testing or put server secrets in a variable beginning with `VITE_`.

## Find the code

| Area | Start here | What to inspect |
| --- | --- | --- |
| Lessons | [src/courses.ts](https://github.com/0xzahra/Grind-district/blob/main/src/courses.ts) | Lesson content, questions and imports of other course collections |
| Game state | [src/state.ts](https://github.com/0xzahra/Grind-district/blob/main/src/state.ts) | Player actions, balances and progression |
| Account boundary | [api/profile.ts](https://github.com/0xzahra/Grind-district/blob/main/api/profile.ts) | Authenticated profile and credential operations |
| Build | [vite.config.ts](https://github.com/0xzahra/Grind-district/blob/main/vite.config.ts) | Build metadata and environment-specific behavior |
| Checks | [package.json](https://github.com/0xzahra/Grind-district/blob/main/package.json) | Available scripts and their checks |
| Design | [Game Design Document](GDD.md) | Product decisions and dated release history |

## Check a change

1. Create a focused branch from the current main branch.
2. Change the relevant source and add or update the corresponding tests.
3. Run the project checks and build locally.

```sh
npm run check
npm run build
```

4. Open the affected route in the local game. Check the interaction on narrow and wide layouts. Record what passed and what still needs a physical device check.
5. Open a pull request with the reason for the change, the test results and any remaining risk. A preview build is not a production release.

For a Studio layout build, follow the preview environment instructions in the contribution guide. Do not use production credentials.

## Public interfaces

The [release manifest](https://www.grinddistrict.app/release.json) identifies the deployed version. The [MCP catalog](https://www.grinddistrict.app/mcp/catalog) lists the exposed tools. See [MCP integration](mcp-guide.md) for client setup.

```sh
curl -fsS https://www.grinddistrict.app/release.json
curl -fsS https://www.grinddistrict.app/mcp/catalog
```

Use documented public interfaces only. Internal account and credential routes are not public integration contracts. Never share private keys, recovery phrases or session tokens in an issue.
