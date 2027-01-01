import assert from 'node:assert/strict'
import {stageConfig} from './preview-config.ts'
const ref='abcdefghijklmnopqrst'
const env={VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'studio-resale-staging',RESALE_STAGE_MODE:'isolated',RESALE_STAGE_PROJECT_REF:ref,RESALE_STAGE_SUPABASE_URL:'https://'+ref+'.supabase.co',RESALE_STAGE_SUPABASE_SERVICE_ROLE_KEY:'test-only',SUPABASE_URL:'https://zyxwvutsrqponmlkjihg.supabase.co',RESALE_STAGE_TEST_PLAYERS:'["test-player"]',RESALE_STAGE_ALLOWED_BUYS:'["makeup:kit"]',RESALE_STAGE_ALLOWED_BUNDLES:'["offer"]',RESALE_STAGE_ALLOWED_COURSES:'["internet"]',RESALE_STAGE_ALLOWED_EVENTS:'["2027-01-01-Demo day"]'}
assert(stageConfig(env)?.players.has('test-player'))
for(const change of [
 {VERCEL_ENV:'production'},{VERCEL_GIT_COMMIT_REF:'main'},{RESALE_STAGE_MODE:''},
 {SUPABASE_URL:env.RESALE_STAGE_SUPABASE_URL},{SUPABASE_URL:''},
 {RESALE_STAGE_SUPABASE_URL:'https://evil.example'},{RESALE_STAGE_PROJECT_REF:'wrong'},
 {RESALE_STAGE_TEST_PLAYERS:'[]'},{RESALE_STAGE_ALLOWED_BUYS:'not json'},{RESALE_STAGE_ALLOWED_EVENTS:'[]'},
 {RESALE_STAGE_SUPABASE_SERVICE_ROLE_KEY:''}
])assert.equal(stageConfig({...env,...change}),null)
console.log('PASS isolated preview configuration and production/branch deny gates')
