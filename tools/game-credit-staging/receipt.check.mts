import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { BASE_SEPOLIA_USDC, readConfirmedTestnetReceipt, testnetClient } from './receipt.ts'
const payer='0x1111111111111111111111111111111111111111', payee='0x2222222222222222222222222222222222222222'
const hash=('0x'+'ab'.repeat(32)) as `0x${string}`
const blockHash='0x'+'cd'.repeat(32), wrongHash='0x'+'ef'.repeat(32)
const topic=(a:string)=>'0x'+a.slice(2).padStart(64,'0')
let chain='0x14a34', canonical=blockHash, status='0x1', finalNumber='0x67', removed=false
const methods:string[]=[]
const server=createServer((req,res)=>{let body='';req.on('data',c=>body+=c);req.on('end',()=>{
 const {id,method,params}=JSON.parse(body);methods.push(method)
 let result:unknown
 if(method==='eth_chainId')result=chain
 if(method==='eth_blockNumber')result='0x70'
 if(method==='eth_getTransactionReceipt')result={transactionHash:hash,blockHash,blockNumber:'0x64',transactionIndex:'0x0',from:payer,to:BASE_SEPOLIA_USDC,cumulativeGasUsed:'0x5208',gasUsed:'0x5208',effectiveGasPrice:'0x1',type:'0x2',status,logsBloom:'0x'+'00'.repeat(256),logs:[{address:BASE_SEPOLIA_USDC,topics:['0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef',topic(payer),topic(payee)],data:'0x'+(5000000).toString(16).padStart(64,'0'),blockHash,blockNumber:'0x64',transactionHash:hash,transactionIndex:'0x0',logIndex:'0x0',removed}]}
 if(method==='eth_getBlockByNumber')result=params[0]==='finalized'?{hash:blockHash,number:finalNumber,timestamp:'0x6553f101',transactions:[]}:{hash:canonical,number:'0x64',timestamp:'0x6553f100',transactions:[]}
 res.setHeader('content-type','application/json');res.end(JSON.stringify({jsonrpc:'2.0',id,...(result===undefined?{error:{code:-32601,message:'Unexpected RPC method'}}:{result})}))
})})
await new Promise<void>(r=>server.listen(0,'127.0.0.1',r))
try{
 const addr=server.address();if(!addr||typeof addr==='string')throw Error('no server')
 const client=testnetClient(`http://127.0.0.1:${addr.port}`)
 const r=await readConfirmedTestnetReceipt(client,hash)
 assert.equal(r.chainId,84532);assert.equal(r.confirmations,13);assert.equal(r.finalized,true);assert.equal(r.finalizedBlock,103n);assert.equal(r.blockHash,blockHash);assert.equal(r.success,true);assert.equal(r.transfers.length,1);assert.equal(r.transfers[0].amount,5000000n);assert.equal(r.transfers[0].from.toLowerCase(),payer);assert.equal(r.transfers[0].to.toLowerCase(),payee)
 finalNumber='0x63';assert.equal((await readConfirmedTestnetReceipt(client,hash)).finalized,false);finalNumber='0x67';removed=true;await assert.rejects(()=>readConfirmedTestnetReceipt(client,hash),/confirmation changed/);removed=false;canonical=wrongHash;await assert.rejects(()=>readConfirmedTestnetReceipt(client,hash),/confirmation changed/)
 canonical=blockHash;status='0x0';assert.equal((await readConfirmedTestnetReceipt(client,hash)).success,false)
 chain='0x2105';await assert.rejects(()=>readConfirmedTestnetReceipt(client,hash),/Wrong RPC network/)
 assert.deepEqual([...new Set(methods)].sort(),['eth_blockNumber','eth_chainId','eth_getBlockByNumber','eth_getTransactionReceipt'].sort())
 console.log('PASS: RPC receipt parsing, official test USDC transfers, confirmations derived from chain, canonical block/reorg and wrong-network rejection; only read RPC methods called.')
}finally{server.closeAllConnections();await new Promise<void>(r=>server.close(()=>r()))}
