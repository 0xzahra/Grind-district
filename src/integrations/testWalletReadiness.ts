// Explicitly read-only EIP-1193 compatibility check for a testnet session.
// A mock passing this check is NOT evidence of a WalletConnect or BitGo pairing.
// The caller must initiate pairing separately. No chain switching, account request or signing.
export const TEST_NETWORK_ID=84532
export type ReadOnlyWalletProvider={request(input:{method:'eth_chainId'|'eth_accounts'}):Promise<unknown>}
export type WalletReadiness={state:'ready';chainId:number;account:string}|{state:'wrong-network'|'not-connected'|'invalid-response'|'unavailable'}
export async function inspectTestWallet(provider:ReadOnlyWalletProvider|undefined):Promise<WalletReadiness>{
  if(!provider)return {state:'unavailable'}
  try{
    const chain=await provider.request({method:'eth_chainId'})
    if(typeof chain!=='string'||!/^0x[0-9a-f]+$/i.test(chain))return {state:'invalid-response'}
    const chainId=Number(chain)
    if(chainId!==TEST_NETWORK_ID)return {state:'wrong-network'}
    const accounts=await provider.request({method:'eth_accounts'})
    if(!Array.isArray(accounts))return {state:'invalid-response'}
    if(!accounts.length)return {state:'not-connected'}
    const account:unknown=accounts[0]
    if(accounts.length!==1||typeof account!=='string'||!/^0x[0-9a-f]{40}$/i.test(account)||/^0x0{40}$/i.test(account))return {state:'invalid-response'}
    // Re-check route to catch a chain change while the account query was in flight.
    if(await provider.request({method:'eth_chainId'})!==chain)return {state:'wrong-network'}
    return {state:'ready',chainId,account}
  }catch{return {state:'unavailable'}}
}
