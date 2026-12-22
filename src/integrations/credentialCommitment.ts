// Test-only privacy-first proposal. No signer, wallet, network or persistence.
// The established NFT and disabled EAS voucher routes are not imported here.
import { encodeAbiParameters, encodePacked, keccak256, type Hex } from 'viem'

export const TEST_EAS_CHAIN_ID = 84532
export const TEST_EAS_CONTRACT = '0x4200000000000000000000000000000000000021' as const
export const TEST_SCHEMA_REGISTRY = '0x4200000000000000000000000000000000000020' as const
export const TEST_CREDENTIAL_SCHEMA = 'bytes32 credentialCommitment'
export const TEST_CREDENTIAL_REVOCABLE = true
const zero = '0x0000000000000000000000000000000000000000' as const
export const TEST_CREDENTIAL_SCHEMA_UID = keccak256(encodePacked(['string','address','bool'],[TEST_CREDENTIAL_SCHEMA,zero,TEST_CREDENTIAL_REVOCABLE]))
const saltCheck = /^0x[0-9a-f]{64}$/i
const zero32 = '0x'+'00'.repeat(32)
// Salt must be generated privately; never reuse a salt or upload it to analytics.
// The certificate ID may embed username/display name: hash it, never ABI-encode it to a public record.
export function credentialCommitment(certificateId:string, salt:Hex):Hex {
  if(!certificateId || !saltCheck.test(salt) || salt.toLowerCase()===zero32) throw Error('A certificate ID and private random 32-byte salt are required.')
  return keccak256(encodeAbiParameters([{type:'string'},{type:'string'},{type:'bytes32'}],['Grind District credential v2',certificateId,salt]))
}
export function encodeTestCredential(commitment:Hex):Hex {
  if(!saltCheck.test(commitment)||commitment.toLowerCase()===zero32)throw Error('Invalid credential commitment.')
  return encodeAbiParameters([{type:'bytes32'}],[commitment])
}
// Public issuer and recipient still exist in EAS protocol metadata; neither can be hidden by the commitment schema.
export function verifyCredentialProof(input:{chainId:number;schema:Hex;attester:Hex;expectedIssuer:Hex;recipient:Hex;expectedRecipient:Hex;data:Hex;revocationTime:bigint;expirationTime:bigint;now:bigint;certificateId:string;salt:Hex}):boolean {
  const address=/^0x[0-9a-f]{40}$/i
  if(input.chainId!==TEST_EAS_CHAIN_ID||input.schema.toLowerCase()!==TEST_CREDENTIAL_SCHEMA_UID.toLowerCase()||!address.test(input.expectedIssuer)||!address.test(input.expectedRecipient)||input.expectedIssuer.toLowerCase()===zero||input.expectedRecipient.toLowerCase()===zero||input.attester.toLowerCase()!==input.expectedIssuer.toLowerCase()||input.recipient.toLowerCase()!==input.expectedRecipient.toLowerCase()||input.revocationTime!==0n||(input.expirationTime!==0n&&input.expirationTime<=input.now))return false
  try{return input.data.toLowerCase()===encodeTestCredential(credentialCommitment(input.certificateId,input.salt)).toLowerCase()}catch{return false}
}
