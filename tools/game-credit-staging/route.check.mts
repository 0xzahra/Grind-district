import assert from 'node:assert/strict'
import { studioPackTestRoute } from './route.ts'
const old={...process.env};const fields=['VERCEL_ENV','VERCEL_GIT_COMMIT_REF','STUDIO_PACK_TESTNET_ENABLED','STUDIO_PACK_TEST_DB_URL','SUPABASE_SERVICE_ROLE_KEY','SUPABASE_URL','PRIVY_APP_ID','VITE_PRIVY_APP_ID','VITE_STUDIO_PACK_TEST_PRIVY_APP_ID','STUDIO_PACK_TEST_PRIVY_APP_ID','PRIVY_APP_SECRET','STUDIO_PACK_TEST_PAYEE','STUDIO_PACK_TEST_RPC_URL']
try{
 for(const k of fields)delete process.env[k]
 let n=0;let body:unknown;const res={status(code:number){n=code;return {json(b:unknown){body=b}}}}
 const req={method:'POST',headers:{},body:{op:'studio-pack-create',totalCents:500}}
 await studioPackTestRoute(req,res);assert.equal(n,503);assert.match(JSON.stringify(body),/not enabled/)
 Object.assign(process.env,{VERCEL_ENV:'production',VERCEL_GIT_COMMIT_REF:'studio-redesign',STUDIO_PACK_TESTNET_ENABLED:'1'});await studioPackTestRoute(req,res);assert.equal(n,503)
 Object.assign(process.env,{VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'main'});await studioPackTestRoute(req,res);assert.equal(n,503)
 Object.assign(process.env,{VERCEL_GIT_COMMIT_REF:'studio-redesign',STUDIO_PACK_TEST_DB_URL:'https://wrong.example'});await studioPackTestRoute(req,res);assert.equal(n,503);assert.match(JSON.stringify(body),/Isolated/)
 Object.assign(process.env,{STUDIO_PACK_TEST_DB_URL:'https://novzyykmegckramhxrgt.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'dummy',SUPABASE_URL:'https://novzyykmegckramhxrgt.supabase.co',STUDIO_PACK_TEST_PRIVY_APP_ID:'dummy',PRIVY_APP_ID:'dummy',VITE_PRIVY_APP_ID:'dummy',VITE_STUDIO_PACK_TEST_PRIVY_APP_ID:'dummy',PRIVY_APP_SECRET:'dummy',STUDIO_PACK_TEST_PAYEE:'0x'+'11'.repeat(20),STUDIO_PACK_TEST_RPC_URL:'http://127.0.0.1:9'});await studioPackTestRoute(req,res);assert.equal(n,401);assert.match(JSON.stringify(body),/Sign in/);process.env.PRIVY_APP_ID='wrong-app';await studioPackTestRoute(req,res);assert.equal(n,503);process.env.PRIVY_APP_ID='dummy';process.env.SUPABASE_URL='https://wrong.example';await studioPackTestRoute(req,res);assert.equal(n,503)
 console.log('PASS: staging route disabled by default; production, wrong branch, wrong database, and missing auth rejected before network calls')
}finally{for(const k of fields){if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k]}}
