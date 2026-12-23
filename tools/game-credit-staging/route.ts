// Intentionally disabled unless an operator provisions dedicated TEST credentials.
// Uses the existing topup-confirm function, not a new serverless route or production ledger.
import { PrivyClient } from '@privy-io/server-auth'
import { createClient } from '@supabase/supabase-js'
import { makeStageCheckout } from './service.ts'
import { readConfirmedTestnetReceipt, testnetClient } from './receipt.ts'
import { stagedPackStore } from './supabase-store.ts'
import { GRIND_TREASURY_VAULT, GRIND_LEDGER, TREASURY_SAFE } from '../../src/grindConfig.ts'
import type { Address } from '../../src/gameCreditFulfillment.ts'
import type { Hash } from 'viem'
type Req={method?:string;headers:Record<string,string|undefined>;body?:Record<string,unknown>}
type Res={status(n:number):{json(b:unknown):void}}
export async function studioPackTestRoute(req:Req,res:Res){
 const env=process.env
 // Explicit preview branch AND isolated known database AND test-only credentials, no fallback.
 if(env.VERCEL_ENV!=='preview'||env.VERCEL_GIT_COMMIT_REF!=='studio-redesign'||env.STUDIO_PACK_TESTNET_ENABLED!=='1')return res.status(503).json({error:'Testnet checkout is not enabled'})
 // Reuse only the existing isolated preview identity/database, with explicit matching allowlists.
 const url=env.STUDIO_PACK_TEST_DB_URL, key=env.SUPABASE_SERVICE_ROLE_KEY, app=env.STUDIO_PACK_TEST_PRIVY_APP_ID, secret=env.PRIVY_APP_SECRET, payee=env.STUDIO_PACK_TEST_PAYEE, rpc=env.STUDIO_PACK_TEST_RPC_URL
 const isolated=env.SUPABASE_URL===url&&env.PRIVY_APP_ID===app&&env.VITE_PRIVY_APP_ID===app&&env.VITE_STUDIO_PACK_TEST_PRIVY_APP_ID===app
 if(!isolated||url!=='https://novzyykmegckramhxrgt.supabase.co'||!key||!app||!secret||!/^0x[0-9a-f]{40}$/i.test(payee??'')||!rpc||payee?.toLowerCase()===GRIND_TREASURY_VAULT||payee?.toLowerCase()===GRIND_LEDGER||payee?.toLowerCase()===TREASURY_SAFE.toLowerCase())return res.status(503).json({error:'Isolated checkout configuration required'})
 if(req.method!=='POST')return res.status(405).json({error:'POST only'})
 const bearer=(req.headers.authorization??'').replace(/^Bearer\s+/i,'');if(!bearer)return res.status(401).json({error:'Sign in to your test account'})
 const auth=new PrivyClient(app,secret),client=testnetClient(rpc),db=createClient(url,key,{auth:{persistSession:false}})
 const stage=makeStageCheckout({
  authenticate:async token=>{try{const id=(await auth.verifyAuthToken(token)).userId,u=await auth.getUser(id);return {userId:id,linkedEvmWallets:u.linkedAccounts.flatMap(a=>a.type==='wallet'&&(a as {chainType?:string}).chainType==='ethereum'?[(a as {address:string}).address]:[])}}catch{return null}},
  head:async()=>{if(await client.getChainId()!==84532)throw Error('Wrong RPC network');return client.getBlockNumber({cacheTime:0})},
  readReceipt:hash=>readConfirmedTestnetReceipt(client,hash as Hash),store:stagedPackStore(db)
 },payee as Address)
 const b=req.body??{};try{
  if(b.op==='studio-pack-create')return res.status(200).json({testOnly:true,...await stage.create(bearer,String(b.payer??'') as Address,Number(b.totalCents))})
  if(b.op==='studio-pack-resume')return res.status(200).json({testOnly:true,...await stage.resume(bearer,String(b.orderId??''))})
  if(b.op==='studio-pack-confirm')return res.status(200).json({testOnly:true,...await stage.confirm(bearer,String(b.orderId??''),String(b.hash??''))})
  if(b.op==='studio-pack-buy')return res.status(200).json({testOnly:true,...await stage.buy(bearer,String(b.sku??''))})
  if(b.op==='studio-pack-inventory')return res.status(200).json({testOnly:true,owned:await stage.inventory(bearer)})
  if(b.op==='studio-pack-balance')return res.status(200).json({testOnly:true,gameDollars:await stage.balance(bearer)})
  return res.status(400).json({error:'Unknown test checkout operation'})
 }catch(e){const msg=(e as Error).message;const known=['Sign in to the test account','Order not found','Waiting for confirmations','Waiting for Base L1 finality','USDC transfer does not match this order','Choose a listed game credit pack','Authenticated payer wallet required','Wrong test network','Wrong RPC network','Payment missing, reverted, too old or expired','Wrong transaction receipt','Test payment not credited; check order or retry','Unknown test catalog item','Insufficient isolated test credits','Test catalog purchase unavailable','Test inventory unavailable'];return res.status(msg==='Sign in to the test account'?401:msg==='Order not found'?404:409).json({error:known.includes(msg)?msg:'Test checkout unavailable; try again later'})}
}
