// Dedicated test database adapter. Callers must supply the isolated staging client.
import type { SupabaseClient } from '@supabase/supabase-js'
import type { StageStore, StageReceipt } from './service.ts'
import type { TestPurchase } from '../../src/studioTestCatalog.ts'
import type { PurchaseOrder } from '../../src/gameCreditFulfillment.ts'
export function stagedPackStore(db:SupabaseClient):StageStore{
  return {
    async create(o){
      const {error}=await db.from('studio_pack_orders').insert({id:o.id,user_id:o.userId,payer:o.payer,total_cents:o.totalCents,chain_id:o.chainId,token:o.token,payee:o.payee,opened_after_block:o.openedAfterBlock.toString(),expires_at:new Date(o.expiresAt).toISOString()})
      if(error)throw new Error('Could not open test order')
    },
    async get(id,userId){
      if(!/^[0-9a-f-]{36}$/i.test(id))return null
      const {data,error}=await db.from('studio_pack_orders').select('id,user_id,payer,total_cents,chain_id,token,payee,opened_after_block,expires_at').eq('id',id).eq('user_id',userId).maybeSingle()
      if(error)throw new Error('Order unavailable')
      if(!data)return null
      return {id:data.id,userId:data.user_id,payer:data.payer,totalCents:data.total_cents,chainId:data.chain_id,token:data.token,payee:data.payee,openedAfterBlock:BigInt(data.opened_after_block),expiresAt:new Date(data.expires_at).getTime()} as PurchaseOrder
    },
    async settle(proof){
      const {data,error}=await db.rpc('studio_pack_settle_v2',{p_order:proof.orderId,p_user:proof.userId,p_hash:proof.txHash,p_block:proof.block.toString(),p_block_hash:proof.blockHash,p_finalized:proof.finalizedBlock.toString(),p_paid_at:new Date(proof.blockTimestamp).toISOString(),p_cents:proof.totalCents})
      if(error)throw new Error('Test payment not credited; check order or retry')
      return data as StageReceipt
    },
    async buy(userId,sku){
      const {data,error}=await db.rpc('studio_pack_test_buy',{p_user:userId,p_sku:sku})
      if(error)throw Error(error.message.includes('Insufficient isolated test credits')?'Insufficient isolated test credits':'Test catalog purchase unavailable')
      return data as TestPurchase
    },
    async inventory(userId){const {data,error}=await db.from('studio_pack_test_purchases').select('sku').eq('user_id',userId);if(error)throw Error('Test inventory unavailable');return (data??[]).map(r=>String(r.sku))},
    async balance(userId){
      const {data,error}=await db.from('studio_pack_balances').select('game_dollars').eq('user_id',userId).maybeSingle()
      if(error)throw new Error('Test balance unavailable')
      const n=Number(data?.game_dollars??0)
      if(!Number.isSafeInteger(n)||n<0)throw new Error('Unexpected balance')
      return n
    }
  }
}
