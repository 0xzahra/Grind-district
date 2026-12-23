/** Optional local Base Sepolia fork integration test. Never signs or broadcasts to a public RPC. */
import {strict as assert} from 'node:assert'
import {createPublicClient,createWalletClient,http,parseAbi,decodeEventLog,type Hex,type Address} from 'viem'
import {baseSepolia} from 'viem/chains'
import {privateKeyToAccount} from 'viem/accounts'
import {makeTestProof} from '../api/_certEas.ts'
import {EAS_TEST_SCHEMA_ABI,EAS_TEST_REGISTRY,EAS_TEST_UID,EAS_TEST_SCHEMA,EAS_TEST_RESOLVER,EAS_TEST_ADDRESS,EAS_TEST_READ_ABI,EAS_TEST_CHAIN,testSchemaMatches,validateProof} from '../src/easCertificateProof.ts'
const url=process.env.EAS_LOCAL_FORK_RPC||'http://127.0.0.1:8547'
assert(/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(url),'Refuse every non-local endpoint')
const rpc=async(method:string,params:unknown[]=[])=>{const r=await fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',method,params,id:1})});const j=await r.json();if(j.error)throw Error(j.error.message);return j.result}
assert(await rpc('anvil_nodeInfo'),'Refuse an endpoint that is not a local Anvil fork')
assert.equal(Number(BigInt(await rpc('eth_chainId'))),EAS_TEST_CHAIN)
const pub=createPublicClient({chain:baseSepolia,transport:http(url)}),accounts=await rpc('eth_accounts') as Address[],recipient=accounts[1]!,owner=accounts[0]!
const wallet=createWalletClient({account:owner,chain:baseSepolia,transport:http(url)})
const waitReceipt=async(hash:Hex)=>{for(let i=0;i<70;i++){try{return await pub.getTransactionReceipt({hash})}catch{await new Promise(r=>setTimeout(r,1000))}}throw Error('Local fork receipt timed out')}
const existing=await pub.readContract({address:EAS_TEST_REGISTRY,abi:EAS_TEST_SCHEMA_ABI,functionName:'getSchema',args:[EAS_TEST_UID]})
if(!testSchemaMatches(existing)){
 const tx=await wallet.writeContract({address:EAS_TEST_REGISTRY,abi:EAS_TEST_SCHEMA_ABI,functionName:'register',args:[EAS_TEST_SCHEMA,EAS_TEST_RESOLVER,true]})
 assert.equal((await waitReceipt(tx)).status,'success')
}
assert(testSchemaMatches(await pub.readContract({address:EAS_TEST_REGISTRY,abi:EAS_TEST_SCHEMA_ABI,functionName:'getSchema',args:[EAS_TEST_UID]})))
const key=('0x'+'11'.repeat(32)) as Hex,issuer=privateKeyToAccount(key)
const nonce=await pub.readContract({address:EAS_TEST_ADDRESS,abi:EAS_TEST_READ_ABI,functionName:'getNonce',args:[issuer.address]})
const c={certId:'LOCAL-FORK-ONLY SYNTHETIC CREDENTIAL',courseId:'section-1',issuedMs:Date.now()-1000}
const prepared=await makeTestProof(key,recipient,c,nonce)
const tx=await wallet.sendTransaction({to:EAS_TEST_ADDRESS,data:prepared.calldata,value:0n})
const receipt=await waitReceipt(tx);assert.equal(receipt.status,'success')
let uid:Hex|undefined
for(const log of receipt.logs){if(log.address.toLowerCase()!==EAS_TEST_ADDRESS.toLowerCase())continue;try{const e=decodeEventLog({abi:EAS_TEST_READ_ABI,eventName:'Attested',data:log.data,topics:log.topics});if(e.args.schemaUID===EAS_TEST_UID)uid=e.args.uid}catch{/* ignore unrelated */}}
assert(uid)
const proof=await pub.readContract({address:EAS_TEST_ADDRESS,abi:EAS_TEST_READ_ABI,functionName:'getAttestation',args:[uid]});assert(validateProof(proof,c,recipient,issuer.address))
await rpc('anvil_setBalance',[issuer.address,'0x56BC75E2D63100000'])
const issuerWallet=createWalletClient({account:issuer,chain:baseSepolia,transport:http(url)})
const revokeAbi=parseAbi(['function revoke((bytes32 schema,(bytes32 uid,uint256 value) data) request) payable'])
const revokedTx=await issuerWallet.writeContract({address:EAS_TEST_ADDRESS,abi:revokeAbi,functionName:'revoke',args:[{schema:EAS_TEST_UID,data:{uid,value:0n}}]});assert.equal((await waitReceipt(revokedTx)).status,'success')
const revoked=await pub.readContract({address:EAS_TEST_ADDRESS,abi:EAS_TEST_READ_ABI,functionName:'getAttestation',args:[uid]});assert(revoked.revocationTime>0n&&!validateProof(revoked,c,recipient,issuer.address))
console.log('LOCAL EVM ONLY: actual EAS runtime registered schema, accepted delegated attestation, verified matching credential and rejected revoked proof. No public transaction.')
