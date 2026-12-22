import {defineConfig} from 'vite'
export default defineConfig({define:{__STUDIO_TITLE__:'true',__PREVIEW__:'true',__BUILD__:JSON.stringify('film-render-local')},build:{rollupOptions:{input:['tools/campus-film/set.html']}}})
