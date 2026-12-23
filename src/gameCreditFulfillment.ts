// Shared, pure fulfillment rules for an isolated game-credit checkout.
// Never use a legacy GRIND mint, wallet key, or production chain here.
import { gameCreditPackQuote } from './gameCreditPacks.ts'

export const GAME_CREDIT_TEST_CHAIN = 84532 // Base Sepolia only.
export const GAME_CREDIT_CONFIRMATIONS = 12
export type Address = `0x${string}`
export type PaymentScope = Readonly<{chainId: number; usdc: Address; payee: Address}>
export type PurchaseOrder = Readonly<{
  id: string; userId: string; payer: Address; totalCents: number;
  chainId: number; token: Address; payee: Address; openedAfterBlock: bigint; expiresAt: number;
}>
export type Transfer = Readonly<{token: Address; from: Address; to: Address; amount: bigint}>
export type VerifiedReceipt = Readonly<{
  hash: string; chainId: number; block: bigint; blockTimestamp: number;
  confirmations: number; finalized: boolean; blockHash: string; finalizedBlock: bigint; success: boolean; transfers: readonly Transfer[];
}>
const validAddress = (value: string) => /^0x[0-9a-f]{40}$/i.test(value) && !/^0x0{40}$/i.test(value)
const same = (a: string,b: string) => a.toLowerCase() === b.toLowerCase()
const validHash = (value: string) => /^0x[0-9a-f]{64}$/i.test(value)
const uuid = (value:string)=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)

/** Caller MUST supply freshly authenticated identity and server-owned wallet links.
 * Client-provided prices, payer claims and destination addresses are untrusted. */
export function prepareGameCreditOrder(input: {id:string; userId:string; payer:Address; linkedWallets:readonly string[]; totalCents:number; head:bigint; now:number},scope:PaymentScope):PurchaseOrder {
  if(scope.chainId!==GAME_CREDIT_TEST_CHAIN||!validAddress(scope.usdc)||!validAddress(scope.payee)||same(scope.usdc,scope.payee)) throw new Error('Isolated Base Sepolia configuration required')
  if(!uuid(input.id)||!input.userId||!validAddress(input.payer)||!input.linkedWallets.some(a=>same(a,input.payer))||same(input.payer,scope.payee))throw new Error('Authenticated payer wallet required')
  if(input.head<0n||!Number.isSafeInteger(input.now))throw new Error('Invalid order time or block')
  const quote=gameCreditPackQuote(input.totalCents)
  return { id:input.id,userId:input.userId,payer:input.payer.toLowerCase() as Address,totalCents:quote.totalCents,chainId:scope.chainId,token:scope.usdc.toLowerCase() as Address,payee:scope.payee.toLowerCase() as Address,openedAfterBlock:input.head,expiresAt:input.now+30*60*1000 }
}

/** Receipts must be obtained independently from a trusted RPC for the configured chain;
 * never accept a client-supplied receipt, price or confirmation count. */
export function verifyGameCreditPayment(order:PurchaseOrder,callerId:string,receipt:VerifiedReceipt) {
  if(!callerId||callerId!==order.userId)throw new Error('Order not found')
  if(order.chainId!==GAME_CREDIT_TEST_CHAIN||receipt.chainId!==order.chainId)throw new Error('Wrong test network')
  if(!validHash(receipt.hash)||!receipt.success||receipt.block<=order.openedAfterBlock||!Number.isSafeInteger(receipt.blockTimestamp)||receipt.blockTimestamp>order.expiresAt)throw new Error('Payment missing, reverted, too old or expired')
  if(!Number.isSafeInteger(receipt.confirmations)||receipt.confirmations<GAME_CREDIT_CONFIRMATIONS)throw new Error('Waiting for confirmations')
  if(receipt.finalized!==true||!validHash(receipt.blockHash)||typeof receipt.finalizedBlock!=='bigint'||receipt.finalizedBlock<receipt.block)throw new Error('Waiting for Base L1 finality')
  const q=gameCreditPackQuote(order.totalCents)
  // A single exact transfer to this order's destination from its verified payer.
  // Reject extra or partial transfers rather than guessing how to split them.
  const hits=receipt.transfers.filter(t=>same(t.token,order.token)&&same(t.to,order.payee))
  if(hits.length!==1||!same(hits[0].from,order.payer)||hits[0].amount!==BigInt(q.totalCents)*10000n)throw new Error('USDC transfer does not match this order')
  return {orderId:order.id,userId:order.userId,chainId:order.chainId,txHash:receipt.hash.toLowerCase(),block:receipt.block,blockHash:receipt.blockHash.toLowerCase(),finalizedBlock:receipt.finalizedBlock,blockTimestamp:receipt.blockTimestamp,totalCents:q.totalCents,feeCents:q.feeCents,gameDollars:q.gameDollars}
}
