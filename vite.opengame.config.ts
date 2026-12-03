// OpenGame export only (not the live site): the same game, built so every file it loads is found relative to
// index.html. scripts/opengame-export.mjs runs this and then makes the remaining paths relative. The live
// build (vite.config.ts, Vercel) is unchanged.
import { defineConfig, mergeConfig } from 'vite'
import live from './vite.config.ts'

export default mergeConfig(live, defineConfig({
  base: './',
  build: { outDir: 'opengame-export', emptyOutDir: true },
}))
