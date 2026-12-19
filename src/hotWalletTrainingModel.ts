// All identifiers and balances in these exercises are fixtures. No providers,
// key material, EIP-1193 connections, RPC calls, or wallet adapters.
export type WalletDemo = { available: number; connected: boolean; allowance: number; received: boolean }
export const startWallet=():WalletDemo=>({available:20,connected:false,allowance:0,received:false})
export type WalletAction='receive'|'send'|'connect'|'disconnect'|'approve'|'revoke'
export function walletStep(s:WalletDemo,op:WalletAction,amount=0):[WalletDemo,string] {
  if(op==='receive') return s.received?[s,'That sample receipt has already settled.']:[{...s,available:s.available+5,received:true},'Payment settled: 5 demo credits received from Campus.']
  if(op==='connect')return [{...s,connected:true},'Practice app connected. Connection alone cannot spend your credits.']
  if(op==='disconnect')return [{...s,connected:false},'App disconnected. Disconnecting does not revoke an earlier allowance.']
  if(op==='revoke')return [{...s,allowance:0},'Spending allowance reset to zero.']
  if(!Number.isSafeInteger(amount)||amount<1||amount>100)return [s,'Enter a whole amount from 1 to 100.']
  if(op==='approve')return s.connected?[{...s,allowance:amount},'Practice spending cap set. No credits moved.']:[s,'Connect the sample app before setting a spending cap.']
  if(amount>s.available)return [s,'Not enough demo credits. Nothing moved.']
  return [{...s,available:s.available-amount},amount+' demo credits sent to the selected sample contact.']
}
