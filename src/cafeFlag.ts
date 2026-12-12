// The Grind Café beside McGrind was merged into McGrind (12 Dec): one place with a glass show window, a coffee bar
// and the café's daily market board. False keeps the old glass pavilion built in code but out of the city; True
// brings it back as its own place. Nothing was deleted.
export const SHOW_GRANT_CAFE = false as boolean
/** What the coffee bar and the daily board are called in the city. */
export const CAFE_NAME = SHOW_GRANT_CAFE ? 'Grind Café' : 'McGrind coffee bar'
