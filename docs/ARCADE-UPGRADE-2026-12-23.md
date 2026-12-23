# Grind Immersion — Studio preview iteration

Free, no-wallet first-person arcade experiences. Players choose Orbit Run, Reef Drift or District Explorer at Grind Park. The simulation is original Three.js gameplay rather than a prerecorded image. Orbit and Reef show a clear linked sequence of illuminated gates, a progress line, immediate catch/miss feedback, streaks, medal result and device-local personal best. Each replay changes its lane sequence; none of the replay results modify reputation, earned credits, accounts or wallets. Comfort mode avoids banking and bobbing. A menu can pause and exit; leaving the venue disposes the simulator and its WebGL resources.

Orbit's lit tunnel, bands of planetary terrain and cockpit, and Reef's textured seabed, coral garden, swimming shoals and soft light shafts use shared and instanced geometry and small procedural textures. On sustained slow frames the simulator reduces pixel density, preserving mechanics. While the opaque arcade dialog is open, the hidden city pauses its own rendering. District Explorer continues to reuse the main city's renderer and collision logic. A new five-landmark visit counter is session-only; exit restores the player and camera.

## Performance testing

For the Studio preview only, append `?perf=1` to the ordinary game address and enter the city. The opt-in local display shows measured active FPS, worst frame interval, draw calls, triangles, texture count and pixel ratio. It is not telemetry and sends nothing to a server. Desktop software-WebGL and emulated mobile viewport checks do not establish physical-phone FPS. Test on a real device in plaza, travel, interiors and arcade before making a hardware speed claim. The new graphics/arcade remain on preview until player feedback and approval.

## Verification

Build and TypeScript checks; unit tests cover boundaries, gates, route diversity, score and medals. Browser checks exercise the actual park entry, Orbit and Reef controls, pause, exit, and the original world navigation. No real money or external transactions are part of the arcade.
