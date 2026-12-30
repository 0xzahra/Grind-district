// Optional provider smoke checks. Public read-only data, no account, trade or key.
import assert from 'node:assert/strict'
import { coinLoreHandler,loreId,gameId } from '../api/_coinlore.ts'
import { useCoinLore } from '../api/_marketProvider.ts'
assert.equal(loreId('bitcoin'),'90')
assert.equal(loreId('cl-82537'),'82537')
assert.equal(loreId('polygon-ecosystem-token'),null)
assert.equal(loreId('internet-computer'),null)
assert.equal(loreId('unknown-symbol'),null)
assert.equal(gameId('90'),'bitcoin')
assert.equal(useCoinLore({VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'market-continuity',COINGECKO_PRO_API_KEY:'fixture'}),true)
assert.equal(useCoinLore({COINGECKO_PRO_API_KEY:'fixture',COINGECKO_PRO_EXPIRES_AT:'2027-01-01T00:00:00Z'},Date.parse('2027-01-01T00:01:00Z')),true)
const realFetch=globalThis.fetch
globalThis.fetch=(async (input,init)=>{assert.equal(new URL(String(input)).hostname,'api.coinlore.net');return realFetch(input,init)}) as typeof fetch
async function call(op:string,q:Record<string,string>={},status=200){
 let code=0,out:Record<string,any>={}
 const res={setHeader(){},status(n:number){code=n;return {json(b:unknown){out=b as Record<string,any>}}}}
 await coinLoreHandler({method:'GET',query:{op,...q}},res)
 assert.equal(code,status,op+' '+JSON.stringify(out).slice(0,160))
 console.log(op,code,out.credit??'',out.coins?.length??out.networks?.length??'',out.at??'')
 return out
}
const catalog=await call('cg-catalog');assert(catalog.coins.length>12000&&catalog.coins.some((x:any)=>x.id==='bitcoin'))
const search=await call('cg-search',{q:'solana'});assert(search.coins.some((x:any)=>x.id==='solana'))
const price=await call('cg-coin',{id:'bitcoin'});assert(price.usd>0&&price.at)
const prices=await call('cg-prices',{ids:'bitcoin,ethereum,solana,polygon-ecosystem-token'});assert(prices.prices.bitcoin.usd>0&&prices.prices.ethereum.usd>0&&prices.prices.solana.usd>0&&!prices.prices['polygon-ecosystem-token'])
const global=await call('cg-global');assert(global.total>global.total2&&global.total2>global.total3)
const daily=await call('cg-ohlc',{id:'bitcoin',days:'30',interval:'1D'});assert(daily.rows.length===30&&daily.rows[0][0]<daily.rows.at(-1)[0])
const chart=await call('cg-chart',{id:'bitcoin'});assert(chart.closes.length===48)
const analysis=await call('cg-analysis',{id:'bitcoin'});assert(analysis.closes.length>=180&&analysis.price>0&&analysis.fdv===0)
const meme=await call('cg-meme-catalog',{page:'1'});assert(meme.coins.length>0&&meme.coins.some((x:any)=>x.id==='dogecoin'))
const registry=await call('cg-chain-platforms');assert(registry.networks.length>2000&&registry.credit.includes('Ethereum Lists'))
await call('cg-nft-catalog',{page:'1'},503)
await call('cg-ohlc',{id:'bitcoin',days:'1'},503)
await call('cg-coin',{id:'polygon-ecosystem-token'},404)
console.log('PASS verified data, sources, identity, no fake quotes or unsupported candles, no CG traffic')
