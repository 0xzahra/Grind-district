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
export const toyContract='0x000000000000000000000000000000000000dEaD'
// Known Solidity selector for set(uint256), followed by its ABI-encoded word.
export const encodeSet=(n:number)=>'0x60fe47b1'+BigInt(n).toString(16).padStart(64,'0')
export function inspectSet(recipient:string,data:string):{ok:boolean;message:string} {
  if(recipient.toLowerCase()!==toyContract.toLowerCase())return {ok:false,message:'Recipient mismatch. Choose the exercise contract, not the sample personal address.'}
  if(!/^0x[0-9a-fA-F]{72}$/.test(data)||data.slice(0,10).toLowerCase()!=='0x60fe47b1')
    return {ok:false,message:'Data does not match set(uint256): expected its selector and one 32-byte word.'}
  const n=BigInt('0x'+data.slice(10))
  return {ok:true,message:'Decoded set('+n.toString()+'). This would replace the demonstration counter; no currency would move.'}
}
export const toyRustData=(n:number)=>[1,...Array.from({length:8},(_,i)=>Number(BigInt(n)>>BigInt(i*8)&255n))].map(v=>v.toString(16).padStart(2,'0')).join(' ')
export const sampleMarket=[
  {id:'indigo-7',name:'Indigo square',group:'City textiles',maker:'Demo dye studio',price:8,serial:'7 / 12',art:'indigo',licence:'Display only; no commercial rights.'},
  {id:'tram-3',name:'Last tram',group:'Street prints',maker:'Demo tram studio',price:5,serial:'3 / 8',art:'tram',licence:'Personal display and sharing with attribution.'},
  {id:'courtyard-2',name:'After the rain',group:'Courtyard studies',maker:'Demo plaza studio',price:12,serial:'2 / 10',art:'courtyard',licence:'Display only; copyright stays with the artist.'},
] as const

export const workspaceLabels = {
  wallet: 'Wallets',
  marketplace: 'NFT Marketplace',
  token: 'Token Launchpad',
  vibeCoding: 'Vibe Coding',
  brand: 'Profile & Social Media / Personal Brand',
  p2p: 'P2P',
  arbitrage: 'Arbitrage',
  contracts: 'Smart Contracts',
} as const
export type Workspace = keyof typeof workspaceLabels
export const isWorkspace = (key: string): key is Workspace => Object.prototype.hasOwnProperty.call(workspaceLabels, key)

// Exact 13 clean Playground categories (InfoFi is intentionally hidden from Playground).
export const PLAYGROUND_CATEGORY_IDS = [
  'risk',
  'wallet',
  'marketplace',
  'token',
  'agents',
  'vibeCoding',
  'daos',
  'brand',
  'scams',
  'airdrops',
  'p2p',
  'arbitrage',
  'contracts',
] as const
export type PlaygroundCategoryId = typeof PLAYGROUND_CATEGORY_IDS[number]

// Whole-unit, immutable-cap classroom template. No addresses, network or SDK.
export type TrialTemplate={cap:number;perCall:number;communityPercent:number}
export function validTemplate(t:TrialTemplate) {
  return Number.isSafeInteger(t.cap)&&t.cap>=10&&t.cap<=10000
    &&Number.isSafeInteger(t.perCall)&&t.perCall>=1&&t.perCall<=t.cap
    &&Number.isSafeInteger(t.communityPercent)&&t.communityPercent>=1&&t.communityPercent<=99
}
export function issueTrial(t:TrialTemplate,already:number,quantity:number) {
  if(!validTemplate(t)||!Number.isSafeInteger(already)||already<0||already>t.cap||
    !Number.isSafeInteger(quantity)||quantity<1||quantity>t.perCall||quantity>t.cap-already)return null
  const next=already+quantity
  // Allocate from the cumulative total so splitting requests cannot change
  // the final allocation through rounding. Remainder goes to the studio.
  const community=Math.floor(next*t.communityPercent/100)-Math.floor(already*t.communityPercent/100)
  return {next,community,studio:quantity-community}
}
