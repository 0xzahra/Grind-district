import { defineConfig } from 'vite'
export default defineConfig({
 define:{__BUILD__:JSON.stringify('studio-study-qa'),__PREVIEW__:true,__STUDIO_TITLE__:true},
 build:{copyPublicDir:false,rollupOptions:{input:['tools/studio-shots/study-test.html']}}
})
