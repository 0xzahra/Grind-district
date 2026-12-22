import {defineConfig} from 'vite'
export default defineConfig({define:{__STUDIO_TITLE__:'true',__PREVIEW__:'true',__BUILD__:JSON.stringify('meme-local')},build:{rollupOptions:{input:['tools/studio-shots/meme-library-test.html']}}})
