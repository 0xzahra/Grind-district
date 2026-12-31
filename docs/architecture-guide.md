# Architecture

## System overview

The browser runs the city and learning interface. TypeScript and Three.js support the 3D scene, while Vite builds the client. Server routes handle protected operations. Supabase supports persistence for configured services, and Vercel hosts the application.

![Learning journey from exploration to a CV record](https://raw.githubusercontent.com/0xzahra/Grind-district/main/docs/illustrations/learning-flow.svg)

## Learning flow

| Stage | Responsibility |
| --- | --- |
| Lesson | The client displays the selected lesson. |
| Practice | The learner completes the activity or knowledge check. |
| Verification | The server checks required assessment evidence for a verified credential. |
| Record | The in-game CV displays the resulting learning record. |

## Security boundaries

Client progress alone does not prove a server graded assessment. Simulated balances are separate from real funds. Optional wallet actions require their own confirmation.

## Source map

* [Client source](https://github.com/0xzahra/Grind-district/tree/main/src)
* [Server routes](https://github.com/0xzahra/Grind-district/tree/main/api)
* [Database migrations](https://github.com/0xzahra/Grind-district/tree/main/supabase)
* [Tests](https://github.com/0xzahra/Grind-district/tree/main/tests)
