import { defineConfig, mergeConfig } from 'vite'
import base from './vite.config'
export default defineConfig(mergeConfig(base,{server:{hmr:false,watch:null}}))
