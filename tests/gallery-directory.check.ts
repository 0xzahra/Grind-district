import assert from 'node:assert/strict'
import {coingeckoHandler} from '../api/_coingecko.js'
const calls:string[]=[]
const saved=globalThis.fetch
try{
 globalThis.fetch=(async (input:RequestInfo|URL)=>{const url=new URL(String(input));calls.push(url.pathname+url.search)
  if(url.pathname.endsWith('/asset_platforms'))return Response.json([{id:'base',name:'Base',shortname:'BASE',chain_identifier:8453,native_coin_id:'ethereum'},{id:'base',name:'duplicate'},{id:'../invalid',name:'invalid'},{id:'network-no-native',name:'Network',chain_identifier:null,native_coin_id:null},{id:'ShibChain',name:'ShibChain'},{id:'',name:'Mavryk Network'}])
  if(url.pathname.endsWith('/coins/markets'))return Response.json([{id:'dogecoin',name:'Dogecoin',symbol:'doge',current_price:0.05,market_cap_rank:10},{id:'bad/path',name:'untrusted',symbol:'x'}])
  if(url.pathname.endsWith('/nfts/list'))return Response.json([{id:'cryptopunks',name:'CryptoPunks',symbol:'PUNK',asset_platform_id:'ethereum',contract_address:'0x123'},{id:'cryptopunks',name:'duplicate',asset_platform_id:'ethereum'},{id:'bad/path',name:'unsafe',asset_platform_id:'ethereum'},{id:'pudgy-penguins',name:'Pudgy Penguins',symbol:'PENGUIN',asset_platform_id:'ethereum',contract_address:'https://bad.test'}])
  if(url.pathname.endsWith('/nfts/cryptopunks'))return Response.json({id:'cryptopunks',image:{small:'https://coin-images.coingecko.com/nft_contracts/images/270/small/punk.png?1'}})
  if(url.pathname.endsWith('/nfts/unsafe'))return Response.json({id:'unsafe',image:{small:'https://unverified.test/nft.png'}})
  throw Error('unexpected upstream')}) as typeof fetch
 const run=async (query:Record<string,string>,method='GET')=>{let code=0,body:any;await coingeckoHandler({method,query},{setHeader(){},status(n){code=n;return{json(v){body=v}}}});return {code,body}}
 const networks=await run({op:'cg-chain-platforms'});assert.equal(networks.code,200);assert.equal(networks.body.networks.length,4);assert.equal(networks.body.networks[0].chainId,8453);assert.equal(networks.body.networks[0].nativeCoinId,'ethereum');assert.equal(networks.body.networks[1].nativeCoinId,null);assert.match(networks.body.credit,/CoinGecko/)
 const bad=await run({op:'cg-meme-catalog',page:'101'});assert.equal(bad.code,400);assert.equal(calls.length,1)
 const memes=await run({op:'cg-meme-catalog',page:'2'});assert.equal(memes.code,200);assert.deepEqual(memes.body.coins.map((r:any)=>r.id),['dogecoin']);assert.equal(memes.body.more,false);assert.match(calls[1]!,/category=meme-token&order=market_cap_desc&per_page=100&page=2/)
 assert.equal((await run({op:'cg-meme-catalog'},'POST')).code,405)
 const nfts=await run({op:'cg-nft-catalog',page:'2'});assert.equal(nfts.code,200);assert.equal(nfts.body.collections.length,2);assert.equal(nfts.body.collections[0].contract,'0x123');assert.equal(nfts.body.collections[1].contract,null);assert.match(calls[2]!,/nfts\/list\?order=h24_volume_usd_desc&per_page=100&page=2/);assert.equal((await run({op:'cg-nft-catalog',page:'1001'})).code,400);assert.equal((await run({op:'cg-nft-catalog'},'POST')).code,405)
 const thumbs=await run({op:'cg-nft-thumbnails',ids:'cryptopunks,unsafe'});assert.equal(thumbs.code,200);assert.deepEqual(thumbs.body.images,[{id:'cryptopunks',image:'https://coin-images.coingecko.com/nft_contracts/images/270/small/punk.png?1'}]);assert.equal((await run({op:'cg-nft-thumbnails',ids:'bad/path'})).code,400);assert.equal((await run({op:'cg-nft-thumbnails',ids:'cryptopunks'},'POST')).code,405)
 console.log('Gallery catalog: fixed read-only upstream, validated network identities, meme category paging, no untrusted IDs, attribution: PASS')
}finally{globalThis.fetch=saved}
