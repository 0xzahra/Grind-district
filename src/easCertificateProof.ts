import {encodeAbiParameters,decodeAbiParameters,encodePacked,encodeFunctionData,decodeFunctionData,keccak256,toBytes,parseAbi,type Hex,type Address} from 'viem'
export const EAS_TEST_CHAIN=84532
export const EAS_TEST_RPC='https://sepolia.base.org'
export const EAS_TEST_EXPLORER='https://base-sepolia.easscan.org'
export const EAS_TEST_ADDRESS='0x4200000000000000000000000000000000000021' as const
export const EAS_TEST_REGISTRY='0x4200000000000000000000000000000000000020' as const
export const EAS_TEST_RESOLVER='0x0000000000000000000000000000000000000000' as const
export const EAS_TEST_ZERO_UID=('0x'+'00'.repeat(32)) as Hex
/** No name, username, email, raw certificate URL or serial. A verifier who already has a certificate can check the commitment. */
export const EAS_TEST_SCHEMA='bytes32 credentialHash,string courseId,uint64 issuedAt'
export const EAS_TEST_UID=keccak256(encodePacked(['string','address','bool'],[EAS_TEST_SCHEMA,EAS_TEST_RESOLVER,true]))
export const EAS_TEST_DOMAIN={name:'EAS',version:'1.3.0',chainId:EAS_TEST_CHAIN,verifyingContract:EAS_TEST_ADDRESS} as const
export const EAS_TEST_SCHEMA_ABI=parseAbi(['function getSchema(bytes32 uid) view returns ((bytes32 uid,address resolver,bool revocable,string schema))','function register(string schema,address resolver,bool revocable) returns (bytes32)'])
export const EAS_TEST_READ_ABI=parseAbi(['function getNonce(address) view returns (uint256)','function getAttestation(bytes32 uid) view returns ((bytes32 uid,bytes32 schema,uint64 time,uint64 expirationTime,uint64 revocationTime,bytes32 refUID,address recipient,address attester,bool revocable,bytes data))','event Attested(address indexed recipient,address indexed attester,bytes32 uid,bytes32 indexed schemaUID)'])
const fields=[{type:'bytes32'},{type:'string'},{type:'uint64'}] as const
export type ProofCredential={certId:string;courseId:string;issuedMs:number}
export const credentialCommitment=(certId:string)=>keccak256(toBytes('grinddistrict:eas:credential:v2:'+certId))
export function encodeProof(c:ProofCredential):Hex{
 if(!c.certId||!/^section-[a-z0-9-]+$/.test(c.courseId)||!Number.isSafeInteger(c.issuedMs)||c.issuedMs<1)throw Error('Invalid verified credential')
 return encodeAbiParameters(fields,[credentialCommitment(c.certId),c.courseId,BigInt(Math.floor(c.issuedMs/1000))])
}
export function decodeProof(data:Hex){const [credentialHash,courseId,issuedAt]=decodeAbiParameters(fields,data);return {credentialHash,courseId,issuedAt}}
export const registerPreviewSchema=()=>encodeFunctionData({abi:EAS_TEST_SCHEMA_ABI,functionName:'register',args:[EAS_TEST_SCHEMA,EAS_TEST_RESOLVER,true]})
export type ProofAttestation={uid:Hex;schema:Hex;time:bigint;expirationTime:bigint;revocationTime:bigint;refUID:Hex;recipient:Address;attester:Address;revocable:boolean;data:Hex}
export function validateProof(a:ProofAttestation,c:ProofCredential,recipient:Address,issuer:Address,now=Math.floor(Date.now()/1000)){
 if(a.uid===EAS_TEST_ZERO_UID||a.schema.toLowerCase()!==EAS_TEST_UID||a.recipient.toLowerCase()!==recipient.toLowerCase()||a.attester.toLowerCase()!==issuer.toLowerCase()||a.revocationTime!==0n||a.time<=0n||a.time>BigInt(now+60)||(a.expirationTime!==0n&&a.expirationTime<=BigInt(now))||!a.revocable||a.refUID!==EAS_TEST_ZERO_UID)return false
 try{const f=decodeProof(a.data);return f.credentialHash===credentialCommitment(c.certId)&&f.courseId===c.courseId&&f.issuedAt===BigInt(Math.floor(c.issuedMs/1000))}catch{return false}
}
export const testSchemaMatches=(s:{uid:Hex;resolver:Address;revocable:boolean;schema:string})=>s.uid===EAS_TEST_UID&&s.resolver===EAS_TEST_RESOLVER&&s.revocable&&s.schema===EAS_TEST_SCHEMA
export const EAS_TEST_DELEGATED_ABI=parseAbi(['function attestByDelegation((bytes32 schema,(address recipient,uint64 expirationTime,bool revocable,bytes32 refUID,bytes data,uint256 value) data,(uint8 v,bytes32 r,bytes32 s) signature,address attester,uint64 deadline) delegatedRequest) payable returns (bytes32)'])

export function checkPreparedProof(raw:Record<string,unknown>,recipient:Address,certId:string,course:string,now=Math.floor(Date.now()/1000)){
 if(raw.testOnly!==true||raw.chainId!==EAS_TEST_CHAIN||raw.to!==EAS_TEST_ADDRESS||raw.schema!==EAS_TEST_UID||typeof raw.calldata!=='string'||!/^0x[0-9a-fA-F]+$/.test(raw.calldata))throw Error('Not the isolated testnet proof')
 const data=raw.calldata as Hex,decoded=decodeFunctionData({abi:EAS_TEST_DELEGATED_ABI,data}),a=decoded.args[0]
 if(a.schema!==EAS_TEST_UID||a.data.recipient.toLowerCase()!==recipient.toLowerCase()||a.data.value!==0n||a.data.expirationTime!==0n||a.data.refUID!==EAS_TEST_ZERO_UID||!a.data.revocable||a.attester.toLowerCase()!==String(raw.attester).toLowerCase()||a.deadline<=BigInt(now)||a.deadline>BigInt(now+7200))throw Error('Proof payload failed safety checks')
 const f=decodeProof(a.data.data);if(f.credentialHash!==credentialCommitment(certId)||f.courseId!==course)throw Error('Proof does not match this certificate')
 return data
}
