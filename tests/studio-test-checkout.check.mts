import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {STUDIO_TEST_CATALOG,testCatalogItem} from '../src/studioTestCatalog.ts'
import { makeTestCheckout,parseTestOrder,parseTestReceipt,testCheckoutBuildEnabled,STUDIO_TEST_USDC } from '../src/studioTestCheckout.ts'
import { GAME_CREDIT_TEST_CHAIN } from '../src/gameCreditFulfillment.ts'
import { gameCreditPackQuote } from '../src/gameCreditPacks.ts'
import { GRIND_TREASURY_VAULT, GRIND_LEDGER, TREASURY_SAFE, BASE_USDC } from '../src/grindConfig.ts'
const payer='0x'+'11'.repeat(20),payee='0x'+'22'.repeat(20),hash='0x'+'ab'.repeat(32),orderId='eeee0000-0000-0000-0000-000000000001',now=1000000
const raw={testOnly:true,orderId,chainId:GAME_CREDIT_TEST_CHAIN,payer,payee,token:STUDIO_TEST_USDC,amountRaw:'5000000',expiresAt:now+1800000,quote:gameCreditPackQuote(500)}
assert.equal(testCheckoutBuildEnabled({},true),false)
const env={VITE_STUDIO_PACK_TESTNET_ENABLED:'1',VITE_STUDIO_PACK_TEST_PRIVY_APP_ID:'test-app',VITE_PRIVY_APP_ID:'test-app'}
assert.equal(testCheckoutBuildEnabled(env,true),true);assert.equal(testCheckoutBuildEnabled(env,false),false);assert.equal(testCheckoutBuildEnabled({...env,VITE_PRIVY_APP_ID:'other'},true),false)
const quote=parseTestOrder(raw,500,payer,now);assert.equal(quote.payee,payee)
for(const mutation of [{testOnly:false},{chainId:8453},{token:BASE_USDC},{payee:GRIND_TREASURY_VAULT},{payee:GRIND_LEDGER},{payee:TREASURY_SAFE},{payee:STUDIO_TEST_USDC},{payee:payer},{payee:'0x'+'00'.repeat(20)},{payer:payee},{amountRaw:'5000001'},{orderId:'bad'},{expiresAt:now-1},{quote:{...raw.quote,gameDollars:999999}}])assert.throws(()=>parseTestOrder({...raw,...mutation},500,payer,now),/safety checks/)
const response={testOnly:true,already:false,orderId,gameDollars:10000,feeCents:10,totalCents:500};assert.equal(parseTestReceipt(response,quote).gameDollars,10000);assert.throws(()=>parseTestReceipt({...response,gameDollars:50000},quote))
let session={account:'test-account',payer,token:'fake-test-bearer'},calls:Record<string,unknown>[]=[];let ledger=0;let resumeExpired=false;const owned=new Set<string>()
const controller=makeTestCheckout({session:async()=>session,now:()=>now,request:async(body,token)=>{assert.equal(token,'fake-test-bearer');calls.push(body);switch(body.op){case 'studio-pack-create':return raw;case 'studio-pack-resume':return {...raw,expiresAt:resumeExpired?now-1:raw.expiresAt};case 'studio-pack-confirm':{const already=ledger>0;ledger=10000;return {...response,already}}case 'studio-pack-balance':return {testOnly:true,gameDollars:ledger};case 'studio-pack-inventory':return {testOnly:true,owned:[...owned]};case 'studio-pack-buy':{const item=testCatalogItem(String(body.sku));const already=owned.has(item.sku);if(!already){if(ledger<item.cost)throw Error('Insufficient isolated test credits');ledger-=item.cost;owned.add(item.sku)}return {testOnly:true,sku:item.sku,cost:item.cost,already,balance:ledger}}default:throw Error('unexpected')}}})
await assert.rejects(()=>controller.confirm(hash),/Open a test order/);await controller.create(500);assert.deepEqual(calls[0],{op:'studio-pack-create',payer,totalCents:500});assert.equal(await controller.balance(),0)
await assert.rejects(()=>controller.confirm('bad'),/valid Base Sepolia/);assert.equal((await controller.confirm(hash)).already,false);assert.equal((await controller.confirm(hash)).already,true);assert.equal(await controller.balance(),10000)
assert.deepEqual(calls.find(c=>c.op==='studio-pack-confirm'),{op:'studio-pack-confirm',orderId,hash})
controller.reset();resumeExpired=true;await controller.resume(orderId);assert.equal((await controller.confirm(hash)).already,true)
const item=await controller.buy('boutique:run-abaya-emerald');assert.equal(item.balance,9520);assert.equal((await controller.buy('boutique:run-abaya-emerald')).already,true);assert.equal((await controller.buy('realty:duplex')).balance,20);await assert.rejects(()=>controller.buy('boutique:watch-gold'),/Insufficient/);assert.deepEqual(await controller.inventory(),['boutique:run-abaya-emerald','realty:duplex']);assert.deepEqual(calls.find(c=>c.op==='studio-pack-buy'),{op:'studio-pack-buy',sku:'boutique:run-abaya-emerald'});
for(const item of STUDIO_TEST_CATALOG){const [category,id]=item.sku.split(':');const source=readFileSync(new URL(category==='boutique'?'../src/wardrobe.ts':'../src/homesShop.ts',import.meta.url),'utf8');const line=source.split('\n').find(l=>l.includes(`id: '${id}'`));assert(line?.includes(`${category==='boutique'?'usd':'price'}: ${item.cost}`));assert(line?.includes(item.label))}
const count=calls.length;session={...session,account:'wrong'};await assert.rejects(()=>controller.confirm(hash),/changed/);assert.equal(calls.length,count)
assert(calls.every(c=>!('recipient' in c)&&!('privateKey' in c)&&!('signature' in c)))
console.log('PASS: optional test-app build gate, exact test chain/token/quote/payee, changed identity, test receipt retry/resume, authoritative isolated balance, test-only purchases using existing prices, and no send/signing method')
