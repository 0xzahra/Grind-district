// Optional zero-cost test setup. Read real Base Sepolia deployment bytecode and install it ONLY on a fresh local Anvil.
import {strict as assert} from 'node:assert'
import {createPublicClient,http,type Hex} from 'viem'
import {baseSepolia} from 'viem/chains'
import {EAS_TEST_RPC,EAS_TEST_CHAIN,EAS_TEST_ADDRESS,EAS_TEST_REGISTRY} from '../src/easCertificateProof.ts'
const local=process.env.EAS_LOCAL_FORK_RPC||'http://127.0.0.1:8547'
assert(process.env.EAS_SNAPSHOT_INSTALL==='1'&&/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(local),'Explicit local snapshot test required')
const rpc=async(method:string,params:unknown[]=[])=>{const r=await fetch(local,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})});const j=await r.json();if(j.error)throw Error(j.error.message);return j.result}
assert(await rpc('anvil_nodeInfo'));assert.equal(Number(BigInt(await rpc('eth_chainId'))),EAS_TEST_CHAIN)
const client=createPublicClient({chain:baseSepolia,transport:http(EAS_TEST_RPC,{timeout:20000})})
assert.equal(await client.getChainId(),EAS_TEST_CHAIN)
const slot='0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc' as const
for(const address of [EAS_TEST_REGISTRY,EAS_TEST_ADDRESS]){
 const empty=await rpc('eth_getCode',[address,'latest']);assert(empty==='0x','Use a fresh local test chain; never overwrite existing code')
 const impl=await client.getStorageAt({address,slot});assert(impl&&impl.length===66)
 const code=await client.getCode({address:('0x'+impl.slice(-40)) as Hex});assert(code&&code.length>1000)
 await rpc('anvil_setCode',[address,code])
}
console.log('Local EVM seeded with actual Base Sepolia EAS implementation bytecode. No public writes.')
