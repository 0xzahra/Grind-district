// Optional Studio-only checkout for isolated Base Sepolia. Never signs, sends,
// switches networks or updates the player's real/saved game balance.
import { GAME_CREDIT_TEST_CHAIN, GAME_CREDIT_CONFIRMATIONS } from './gameCreditFulfillment.ts'
import { GAME_CREDIT_PACK_CENTS, gameCreditPackQuote, type GameCreditPackCents } from './gameCreditPacks.ts'
import { GRIND_TREASURY_VAULT, GRIND_LEDGER, TREASURY_SAFE, BASE_USDC } from './grindConfig.ts'
import {testCatalogItem,type TestPurchase} from './studioTestCatalog.ts'
export const STUDIO_TEST_USDC = '0x036cbd53842c5426634e7929541ec2318f3dcf7e'
const address = (s:unknown):s is string=>typeof s==='string'&&/^0x[0-9a-f]{40}$/i.test(s)&&!/^0x0{40}$/i.test(s)
const hashPattern=/^0x[0-9a-f]{64}$/i,uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const forbidden=[GRIND_TREASURY_VAULT,GRIND_LEDGER,TREASURY_SAFE,BASE_USDC,STUDIO_TEST_USDC].map(a=>a.toLowerCase())
const same=(a:string,b:string)=>a.toLowerCase()===b.toLowerCase()
export type TestCheckoutOrder={orderId:string;chainId:number;token:string;payer:string;payee:string;amountRaw:string;expiresAt:number;quote:ReturnType<typeof gameCreditPackQuote>}
export type TestCheckoutReceipt={already:boolean;orderId:string;gameDollars:number;feeCents:number;totalCents:number}
export type TestSession={account:string;payer:string;token:string}
type Requester=(body:Record<string,unknown>,token:string)=>Promise<unknown>
export type TestCheckoutDeps={session:()=>Promise<TestSession|null>;request:Requester;now?:()=>number}
const record=(v:unknown):Record<string,unknown>=>{if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Invalid test checkout response');return v as Record<string,unknown>}
/** Fail closed on a miswired preview. Server must additionally enforce independent test app/branch/DB config. */
export function testCheckoutBuildEnabled(env:Record<string,unknown>,studio:boolean){
 return studio&&env.VITE_STUDIO_PACK_TESTNET_ENABLED==='1'&&typeof env.VITE_STUDIO_PACK_TEST_PRIVY_APP_ID==='string'&&env.VITE_STUDIO_PACK_TEST_PRIVY_APP_ID.length>0&&env.VITE_STUDIO_PACK_TEST_PRIVY_APP_ID===env.VITE_PRIVY_APP_ID
}
export function parseTestOrder(raw:unknown,chosen:GameCreditPackCents,payer:string,now:number,allowExpired=false):TestCheckoutOrder {
 const o=record(raw),q=gameCreditPackQuote(chosen),rq=record(o.quote)
 if(o.testOnly!==true||o.chainId!==GAME_CREDIT_TEST_CHAIN||typeof o.orderId!=='string'||!uuid.test(o.orderId)||!address(o.payer)||!same(o.payer,payer)||!address(o.payee)||same(o.payee,payer)||forbidden.includes(o.payee.toLowerCase())||typeof o.token!=='string'||!same(o.token,STUDIO_TEST_USDC)||o.amountRaw!==(BigInt(chosen)*10000n).toString()||typeof o.expiresAt!=='number'||!Number.isSafeInteger(o.expiresAt)||(!allowExpired&&o.expiresAt<=now)||o.expiresAt>now+31*60*1000||Object.entries(q).some(([k,v])=>rq[k]!==v))throw Error('Test checkout details failed safety checks; do not transfer')
 return {orderId:o.orderId,chainId:GAME_CREDIT_TEST_CHAIN,token:STUDIO_TEST_USDC,payer:o.payer,payee:o.payee,amountRaw:o.amountRaw,expiresAt:o.expiresAt,quote:q}
}
export function parseTestReceipt(raw:unknown,order:TestCheckoutOrder):TestCheckoutReceipt {
 const r=record(raw),q=order.quote
 if(r.testOnly!==true||r.orderId!==order.orderId||typeof r.already!=='boolean'||r.gameDollars!==q.gameDollars||r.feeCents!==q.feeCents||r.totalCents!==q.totalCents)throw Error('Test receipt did not match this order; refresh the test balance')
 return {orderId:order.orderId,already:r.already,gameDollars:q.gameDollars,feeCents:q.feeCents,totalCents:q.totalCents}
}
export function makeTestCheckout(deps:TestCheckoutDeps){
 const get=async()=>{const s=await deps.session();if(!s?.account||!address(s.payer)||!s.token)throw Error('Sign in with an isolated test account and linked test wallet');return s}
 const owner=(before:TestSession,after:TestSession)=>{if(before.account!==after.account||!same(before.payer,after.payer))throw Error('Test wallet or account changed; reopen checkout')}
 let current:{order:TestCheckoutOrder;session:TestSession}|null=null
 let generation=0
 return {
  reset(){generation++;current=null},
  async create(chosen:GameCreditPackCents){const gen=++generation;current=null;const session=await get(),raw=await deps.request({op:'studio-pack-create',payer:session.payer,totalCents:chosen},session.token),after=await get();owner(session,after);if(gen!==generation)throw Error('Checkout changed');const order=parseTestOrder(raw,chosen,session.payer,deps.now?.()??Date.now());current={order,session};return order},
  async resume(id:string){if(!uuid.test(id))throw Error('Enter a valid test order ID');const gen=++generation;current=null;const session=await get(),raw=await deps.request({op:'studio-pack-resume',orderId:id},session.token),after=await get();owner(session,after);if(gen!==generation)throw Error('Checkout changed');const r=record(raw),q=record(r.quote),chosen=q.totalCents;if(r.orderId!==id||!GAME_CREDIT_PACK_CENTS.includes(chosen as GameCreditPackCents))throw Error('Invalid test order');const order=parseTestOrder(raw,chosen as GameCreditPackCents,session.payer,deps.now?.()??Date.now(),true);current={order,session};return order},
  async confirm(tx:string){if(!hashPattern.test(tx))throw Error('Enter a valid Base Sepolia transaction hash');const active=current,gen=generation;if(!active)throw Error('Open a test order first');const before=await get();owner(active.session,before);const raw=await deps.request({op:'studio-pack-confirm',orderId:active.order.orderId,hash:tx},before.token);const after=await get();owner(before,after);if(gen!==generation)throw Error('Checkout changed');return parseTestReceipt(raw,active.order)},
  async buy(sku:string):Promise<TestPurchase>{const item=testCatalogItem(sku),before=await get(),r=record(await deps.request({op:'studio-pack-buy',sku:item.sku},before.token)),after=await get();owner(before,after);if(r.testOnly!==true||r.sku!==item.sku||r.cost!==item.cost||typeof r.already!=='boolean'||typeof r.balance!=='number'||!Number.isSafeInteger(r.balance)||r.balance<0)throw Error('Invalid isolated test purchase receipt');return {sku:item.sku,cost:item.cost,already:r.already,balance:r.balance}},
  async inventory(){const before=await get(),r=record(await deps.request({op:'studio-pack-inventory'},before.token)),after=await get();owner(before,after);if(r.testOnly!==true||!Array.isArray(r.owned)||r.owned.some(x=>typeof x!=='string'))throw Error('Invalid test inventory');return [...new Set(r.owned.map(x=>testCatalogItem(x).sku))]},
  async balance(){const before=await get(),r=record(await deps.request({op:'studio-pack-balance'},before.token)),after=await get();owner(before,after);if(r.testOnly!==true||typeof r.gameDollars!=='number'||!Number.isSafeInteger(r.gameDollars)||r.gameDollars<0)throw Error('Invalid test ledger balance');return r.gameDollars}
 }
}
export function defaultTestCheckout(){return makeTestCheckout({
 async session(){const account=localStorage.getItem('gd.privy.userId')??'';if(!account||account.startsWith('near:'))return null;const [{verifyGameWalletAddress},{accessToken}]=await Promise.all([import('./privyWallet.ts'),import('./login.ts')]);const [payer,token]=await Promise.all([verifyGameWalletAddress(),accessToken()]);if(!payer||!token||localStorage.getItem('gd.privy.userId')!==account)return null;return {account,payer,token}},
 async request(body,token){const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),20000);try{const r=await fetch('/api/topup-confirm',{method:'POST',headers:{'content-type':'application/json',authorization:`Bearer ${token}`},body:JSON.stringify(body),signal:ctrl.signal});const j=record(await r.json());if(!r.ok)throw Error(typeof j.error==='string'&&j.error.length<200?j.error:'Test checkout unavailable');return j}finally{clearTimeout(timer)}}
})}
export {GAME_CREDIT_CONFIRMATIONS}
