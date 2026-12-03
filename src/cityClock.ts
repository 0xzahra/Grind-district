// The city's own clock: the sky's day phase (main.ts) as an hour of the in-game day, so residents' routines follow the
// sun the player sees, not the phone's clock. Phase 0.25 is sunrise (6:00), 0.5 noon, 0.75 sunset (18:00).
let phase = 0.5

export const setCityPhase = (p: number): void => { if (Number.isFinite(p)) phase = ((p % 1) + 1) % 1 }
/** Hour of the in-game day, 0 to 24. */
export const cityHour = (): number => phase * 24
