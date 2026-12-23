import {strict as assert} from 'node:assert'
import {decodeFunctionData,hashDomain,recoverTypedDataAddress,type Address,type Hex} from 'viem'
import {privateKeyToAccount} from 'viem/accounts'
import {ATTEST_TYPES,easTestKey,makeTestProof} from '../api/_certEas.ts'
import {EAS_TEST_CHAIN,EAS_TEST_UID,EAS_TEST_SCHEMA,EAS_TEST_REGISTRY,EAS_TEST_SCHEMA_ABI,EAS_TEST_DOMAIN,EAS_TEST_ADDRESS,EAS_TEST_ZERO_UID,EAS_TEST_DELEGATED_ABI,encodeProof,credentialCommitment,decodeProof,validateProof,testSchemaMatches,registerPreviewSchema,checkPreparedProof,type ProofAttestation} from '../src/easCertificateProof.ts'
const nowMs=Date.now(),now=Math.floor(nowMs/1000),c={certId:'SYNTHETIC TEST FIXTURE - NEVER ISSUED',courseId:'section-1',issuedMs:nowMs-1000}
const key=('0x'+'11'.repeat(32)) as Hex,issuer=privateKeyToAccount(key).address,recipient=('0x'+'22'.repeat(20)) as Address
const e={VERCEL_ENV:'preview',CERT_EAS_TEST:'1',CERT_EAS_TEST_SCHEMA_UID:EAS_TEST_UID,CERT_EAS_TEST_ISSUER_KEY:key}
assert.equal(easTestKey(e),key)
for(const m of [{VERCEL_ENV:'production'},{CERT_EAS_TEST:'0'},{CERT_EAS_TEST_SCHEMA_UID:EAS_TEST_ZERO_UID},{CERT_EAS_TEST_ISSUER_KEY:''},{CERT_SIGNER_PRIVATE_KEY:key}])assert.equal(easTestKey({...e,...m}),null)
assert(!/username|email|serial|certId|playerName/.test(EAS_TEST_SCHEMA))
assert.equal(EAS_TEST_CHAIN,84532)
assert.equal(EAS_TEST_UID,'0xdb007b484dd5d64d0e12d1d1ad9b200517eead6d4c87c509f2ceb5e65a8aef33')
assert.equal(hashDomain({domain:EAS_TEST_DOMAIN,types:{EIP712Domain:[{name:'name',type:'string'},{name:'version',type:'string'},{name:'chainId',type:'uint256'},{name:'verifyingContract',type:'address'}]}}),'0x4aecaf3275007137dbaff9f0085cf9c42e171e3c4488cdb442d3ef6ab672ca71')
const s=decodeFunctionData({abi:EAS_TEST_SCHEMA_ABI,data:registerPreviewSchema()});assert.equal(s.functionName,'register');assert.equal(s.args[0],EAS_TEST_SCHEMA)
assert(testSchemaMatches({uid:EAS_TEST_UID,resolver:('0x'+'00'.repeat(20)) as Address,revocable:true,schema:EAS_TEST_SCHEMA}))
const data=encodeProof(c);assert(!Buffer.from(data.slice(2),'hex').toString('utf8').includes(c.certId));assert.equal(decodeProof(data).credentialHash,credentialCommitment(c.certId));assert.throws(()=>encodeProof({...c,courseId:'fake'}))
const prepared=await makeTestProof(key,recipient,c,7n,nowMs)
assert.equal(prepared.to,EAS_TEST_ADDRESS);assert.equal(prepared.chainId,84532);assert.equal(checkPreparedProof(prepared,recipient,c.certId,c.courseId,now),prepared.calldata)
for(const m of [{chainId:8453},{to:EAS_TEST_REGISTRY},{schema:EAS_TEST_ZERO_UID},{testOnly:false}])assert.throws(()=>checkPreparedProof({...prepared,...m},recipient,c.certId,c.courseId,now))
assert.throws(()=>checkPreparedProof(prepared,recipient,'other-certificate',c.courseId,now))
const dec=decodeFunctionData({abi:EAS_TEST_DELEGATED_ABI,data:prepared.calldata}).args[0],sig=(dec.signature.r+dec.signature.s.slice(2)+dec.signature.v.toString(16).padStart(2,'0')) as Hex
const recovered=await recoverTypedDataAddress({domain:EAS_TEST_DOMAIN,types:ATTEST_TYPES,primaryType:'Attest',message:{attester:dec.attester,schema:dec.schema,recipient:dec.data.recipient,expirationTime:dec.data.expirationTime,revocable:dec.data.revocable,refUID:dec.data.refUID,data:dec.data.data,value:dec.data.value,nonce:7n,deadline:dec.deadline},signature:sig});assert.equal(recovered,issuer)
const proof:ProofAttestation={uid:('0x'+'33'.repeat(32)) as Hex,schema:EAS_TEST_UID,time:BigInt(now),expirationTime:0n,revocationTime:0n,refUID:EAS_TEST_ZERO_UID,recipient,attester:issuer,revocable:true,data}
assert(validateProof(proof,c,recipient,issuer,now))
for(const m of [{revocationTime:1n},{expirationTime:BigInt(now-1)},{schema:EAS_TEST_ZERO_UID},{uid:EAS_TEST_ZERO_UID},{recipient:issuer},{attester:recipient},{revocable:false},{data:encodeProof({...c,certId:'other'})}])assert(!validateProof({...proof,...m},c,recipient,issuer,now))
console.log('EAS test proof: privacy schema, chain and live-attestation domain, dedicated signer gates, exact prepared payload, signature and revocation/expiry/identity checks passed')
