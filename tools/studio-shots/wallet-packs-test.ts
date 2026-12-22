import '../../src/style.css'
import '../../src/cityBalanceCompact.css'
import { studioRealWalletCard, renderStudioBuyBalance } from '../../src/studioWalletPacks.ts'
import { makeTestCheckout,STUDIO_TEST_USDC } from '../../src/studioTestCheckout.ts'
import {testCatalogItem} from '../../src/studioTestCatalog.ts'
import { gameCreditPackQuote,type GameCreditPackCents } from '../../src/gameCreditPacks.ts'
import { readGameWalletFunds, GAME_WALLET_KEY } from '../../src/privyWallet.ts'
const app=document.querySelector<HTMLElement>('#app')!
app.style.cssText='max-width:510px;margin:12px auto;padding:0 10px;box-sizing:border-box;color:#103d2c;background:#f8f4e8;border-radius:18px'
const title=document.createElement('h2');title.textContent='Wallet · sample test account';title.style.cssText='padding:12px;font-size:21px;color:#15392e'
const play=document.createElement('p');play.id='play-money';play.textContent='In-game balance: $89.00 · Play money only';play.style.cssText='padding:8px 12px;font-size:16px;color:#15392e'
// Exercise the real RPC helper against an in-memory mock, not a network or wallet.
;(window as unknown as {qaReadOnlyRpc:()=>Promise<unknown>}).qaReadOnlyRpc=async()=>{
 const address='0x0000000000000000000000000000000000000123',old=window.fetch,requests:unknown[]=[]
 const previous=localStorage.getItem(GAME_WALLET_KEY)
 localStorage.setItem(GAME_WALLET_KEY,address)
 try{
   window.fetch=async (url,init)=>{
    const p=JSON.parse(String(init?.body));requests.push({url:String(url),method:p.method,params:p.params})
    const result=p.method==='eth_getBalance'?'0x'+(2400000000000000n).toString(16):'0x'+(15300000n).toString(16)
    return new Response(JSON.stringify({result}),{status:200})
   }
   const balances=await readGameWalletFunds(address);let mismatch=false
   try{await readGameWalletFunds('0x0000000000000000000000000000000000000456')}catch{mismatch=true}
   return {balances,requests,mismatch}
 }finally{window.fetch=old;if(previous===null)localStorage.removeItem(GAME_WALLET_KEY);else localStorage.setItem(GAME_WALLET_KEY,previous)}
}
const target=document.createElement('div')
// Separate fixture, only activated by the QA query parameter; never a hosted checkout.
const testMode=new URLSearchParams(location.search).has('test-ledger')
const payer='0x'+'11'.repeat(20),payee='0x'+'22'.repeat(20),id='eeee0000-0000-0000-0000-000000000001';let ledger=0,quote=gameCreditPackQuote(500),calls:unknown[]=[];const owned=new Set<string>()
const testCheckout=makeTestCheckout({session:async()=>({account:'fixture-test-account',payer,token:'fake-test-bearer'}),request:async(body)=>{calls.push(body);const order=()=>({testOnly:true,orderId:id,chainId:84532,payer,payee,token:STUDIO_TEST_USDC,amountRaw:(BigInt(quote.totalCents)*10000n).toString(),expiresAt:Date.now()+1800000,quote});switch(body.op){case 'studio-pack-create':quote=gameCreditPackQuote(body.totalCents as GameCreditPackCents);return order();case 'studio-pack-resume':return order();case 'studio-pack-confirm':{const already=ledger>0||owned.size>0;if(!already)ledger=quote.gameDollars;return {testOnly:true,orderId:id,already,...quote}}case 'studio-pack-balance':return {testOnly:true,gameDollars:ledger};case 'studio-pack-inventory':return {testOnly:true,owned:[...owned]};case 'studio-pack-buy':{const item=testCatalogItem(String(body.sku));const already=owned.has(item.sku);if(!already){if(ledger<item.cost)throw Error('Insufficient isolated test credits');ledger-=item.cost;owned.add(item.sku)}return {testOnly:true,sku:item.sku,cost:item.cost,already,balance:ledger}}default:throw Error('Unexpected QA request')}}})
;(window as unknown as {testCheckoutCalls:()=>unknown[]}).testCheckoutCalls=()=>calls
const card=studioRealWalletCard({signedIn:true,onBuy:()=>renderStudioBuyBalance(target,testMode?{testCheckout}:{}),address:async()=> '0x0000000000000000000000000000000000000123',funds:async()=>({usdc:'15.30',eth:'0.0024'})})
app.append(title,play,card,target)
document.body.dataset.qaReady='true'
