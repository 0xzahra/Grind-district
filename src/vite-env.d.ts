/// <reference types="vite/client" />

/** This build's version (the deployed commit), set in vite.config.ts. */
declare const __BUILD__: string
/** A Vercel preview, never the production or local game. */
declare const __PREVIEW__: boolean
declare const __STUDIO_TITLE__: boolean

declare const __MARKET_CONTINUITY__: boolean
