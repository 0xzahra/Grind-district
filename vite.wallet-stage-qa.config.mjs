import base from './vite.config.ts'
import {defineConfig} from 'vite'
export default defineConfig({...base,build:{...base.build,rollupOptions:{input:['tools/studio-shots/wallet-packs-test.html']}}})
