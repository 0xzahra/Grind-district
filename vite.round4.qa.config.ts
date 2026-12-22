import base from './vite.config.ts'
import {defineConfig} from 'vite'
export default defineConfig({...base,build:{...base.build,rollupOptions:{input:['tools/studio-shots/wallet-packs-test.html','tools/studio-shots/architecture-qa.html','tools/studio-shots/character-test.html','tools/studio-shots/metro-test.html','tools/studio-shots/hd.html','tools/studio-shots/upper.html','tools/studio-shots/study-test.html']}}})
