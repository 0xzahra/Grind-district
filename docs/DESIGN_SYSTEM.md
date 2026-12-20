# GrindOS visual and spatial UI

Grind District is a 3D city, not a stack of web pages. Preserve city mechanics, game state,
all existing routes, light and dark themes and reduced-motion settings. Change surfaces
in small, reversible passes, preview first. Previously hidden features stay hidden in code.

- **Surfaces:** Use obsidian glass and a locally scoped 14px backdrop blur when performance
  allows. Use 2px corners or a 6px chamfer on major panels and hardware bezels. Reserve
  full circles for real circular controls and indicators such as the Mentor orb and Needs
  rings. Core UI icons are 2px monochrome SVGs. Use brand green as an accent, not a wall
  of colour. Semantic amber and red are for warning and danger.
- **Type:** Space Grotesk for menus and headings, JetBrains Mono for balances, keycaps,
  market telemetry and timestamps. Both are self-hosted, using SIL Open Font License
  distributions (licenses alongside font files). Let system fonts cover other scripts.
- **Space:** Keep the live city and avatar visible behind overlays. In the later onboarding
  and drawer pass, gently reframe the avatar/NPC where appropriate. Do not use global
  positioned header selectors; Conference rooms use their own dialog headers.
- **Feedback:** Use the shared Web Audio cues after a real gesture. Respect City sound
  preferences and preserve existing ambience, music and Mentor speech.
- **Accessibility:** On phone and desktop, verify legible wrapping, keyboard focus,
  touch targets, route callbacks and safe-area padding. Respect reduced motion and do
  not use colour as the only status cue. Check 390×844 and 1280×800 before review.
- **Pass 1:** Tokens, guardrails, audio and the compact Learn & Live cards. Pass 2
  (onboarding, city HUD, world markers, drawer) needs explicit approval of the preview.

## Tactical Deck

Group existing city actions into Live, Learn, Trade and ID & Gear.
Use existing route handlers and keyboard focus, preserve touch targets, and keep nonessential city controls out of the viewport. Chart colours in Campus illustrate values, not forecasts.
