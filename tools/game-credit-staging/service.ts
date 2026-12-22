// Server-side staging checkout service. No public HTTP route is enabled yet.
// Every call requires a freshly verified identity from the isolated test login.
import { randomUUID } from 'node:crypto'
import { gameCreditPackQuote } from '../../src/gameCreditPacks.ts'
import { GAME_CREDIT_TEST_CHAIN, prepareGameCreditOrder, verifyGameCreditPayment, type Address, type PurchaseOrder, type VerifiedReceipt } from '../../src/gameCreditFulfillment.ts'
import { BASE_SEPOLIA_USDC } from './receipt.ts'
import {testCatalogItem,type TestPurchase} from '../../src/studioTestCatalog.ts'
export type TestIdentity = { userId:string; linkedEvmWallets:readonly string[] }
export type StageReceipt = { already:boolean; orderId:string; gameDollars:number; feeCents:number; totalCents:number }
export type StageStore = {
  create(order:PurchaseOrder):Promise<void>;
  get(id:string,userId:string):Promise<PurchaseOrder|null>;
  settle(orderId:string,userId:string,hash:string):Promise<StageReceipt>;
  balance(userId:string):Promise<number>;
  buy(userId:string,sku:string):Promise<TestPurchase>;
  inventory(userId:string):Promise<string[]>;
}
export interface StageDeps {
  authenticate(token:string):Promise<TestIdentity|null>;
  head():Promise<bigint>;
  readReceipt(hash:string):Promise<VerifiedReceipt>;
  store:StageStore;
  now?():number;
}
export function makeStageCheckout(deps:StageDeps,testPayee:Address){
  const identify=async(token:string)=>{const i=token?await deps.authenticate(token):null;if(!i?.userId)throw new Error('Sign in to the test account');return i}
  const scope={chainId:GAME_CREDIT_TEST_CHAIN,usdc:BASE_SEPOLIA_USDC,payee:testPayee}
  const publicOrder=(order:PurchaseOrder)=>({orderId:order.id,chainId:order.chainId,token:order.token,payer:order.payer,payee:order.payee,amountRaw:(BigInt(order.totalCents)*10000n).toString(),expiresAt:order.expiresAt,quote:gameCreditPackQuote(order.totalCents)})
  return {
    async create(token:string,payer:Address,totalCents:number){
      const i=await identify(token)
      const quote=gameCreditPackQuote(totalCents), head=await deps.head()
      const order=prepareGameCreditOrder({id:randomUUID(),userId:i.userId,payer,linkedWallets:i.linkedEvmWallets,totalCents:quote.totalCents,head,now:deps.now?.()??Date.now()},scope)
      await deps.store.create(order)
      // The TEST transaction parameters are displayed for an explicit player confirmation.
      // No wallet signer is accepted and no transaction is created or sent here.
      return publicOrder(order)
    },
    async resume(token:string,orderId:string){
      const i=await identify(token),order=await deps.store.get(orderId,i.userId)
      if(!order||!i.linkedEvmWallets.some(a=>a.toLowerCase()===order.payer))throw new Error('Order not found')
      return publicOrder(order)
    },
    async confirm(token:string,orderId:string,hash:string){
      const i=await identify(token)
      const order=await deps.store.get(orderId,i.userId)
      if(!order||!i.linkedEvmWallets.some(a=>a.toLowerCase()===order.payer))throw new Error('Order not found')
      const receipt=await deps.readReceipt(hash)
      if(receipt.hash.toLowerCase()!==hash.toLowerCase())throw new Error('Wrong transaction receipt')
      const verified=verifyGameCreditPayment(order,i.userId,receipt)
      return deps.store.settle(verified.orderId,verified.userId,verified.txHash)
    },
    async balance(token:string){return deps.store.balance((await identify(token)).userId)},
    async buy(token:string,sku:string){const i=await identify(token);return deps.store.buy(i.userId,testCatalogItem(sku).sku)},
    async inventory(token:string){const i=await identify(token);return deps.store.inventory(i.userId)}
  }
}
