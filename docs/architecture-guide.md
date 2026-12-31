# Architecture

## System overview

The browser runs the city and learning interface. TypeScript and Three.js support the 3D scene. Vite builds the client. Server handlers support account operations and other protected features. Supabase provides persistence for configured services. Vercel hosts the application and its server routes.

## Follow a lesson through the system

1. The client opens the selected lesson and displays the authored content.
2. The learner completes the check or practice action.
3. Where a verified credential is requested, the server checks the required assessment evidence.
4. The CV displays the resulting learning record. A public verifier can check an issued credential by its identifier.

## Trust boundaries

Client progress is not proof of a server-graded exam. Simulated money is not withdrawable cash. Wallet signatures and optional on-chain actions require their own confirmation. Never put server secrets in client code or commit them to the repository.

## Explore the source

* [Client source](https://github.com/0xzahra/Grind-district/tree/main/src)
* [Server routes](https://github.com/0xzahra/Grind-district/tree/main/api)
* [Database migrations](https://github.com/0xzahra/Grind-district/tree/main/supabase)
* [Tests](https://github.com/0xzahra/Grind-district/tree/main/tests)
* [Game Design Document](GDD.md)

The [release manifest](https://www.grinddistrict.app/release.json) identifies the deployed build. A branch may contain work that is not live.
