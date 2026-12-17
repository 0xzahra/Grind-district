import { randomUUID } from 'node:crypto'
import { offer, fixtureMode, orderLifeMs } from './offer.mjs'

// Deliberately not real payment or asset addresses. No RPC networking, signing or keys.
export const syntheticMerchant = '0x' + '2'.repeat(40)
export const syntheticUsdc = '0x' + '3'.repeat(40)
const day = 86_400_000
const hashOk = h => typeof h === 'string' && /^0x[0-9a-f]{64}$/.test(h)
const uuidOk = id => typeof id === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)
const answer = (status, state, body = {}) => ({ status, body: { state, ...body } })

// Provider-side synthetic receipt. The production equivalent must supply the trusted chain, contract, exact
// token Transfer AND an event binding it to the authoritative order, not a sender's screenshot or typed total.
function receiptState(receipt, tx, order) {
  if (!receipt || (receipt.chainId === offer.chainId && receipt.hash === tx && receipt.confirmations === 0)) return 'pending'
  if (receipt.chainId !== offer.chainId || receipt.hash !== tx) return 'review'
  if (receipt.success !== true) return 'failed'
  if (!Number.isSafeInteger(receipt.confirmations) || receipt.confirmations < 2) return 'pending'
  if (receipt.checkout !== syntheticMerchant || receipt.order !== order.id || receipt.payer !== order.payer || !Number.isSafeInteger(receipt.paidAt)) return 'review'
  if (receipt.paidAt < Number(order.opened_at_ms) || receipt.paidAt > Number(order.ends_at_ms)) return 'review'
  const exact = receipt.transfers?.filter(t => t.asset === syntheticUsdc && t.payer === order.payer && t.receiver === syntheticMerchant) ?? []
  if (exact.length !== 1 || exact[0].micro !== Number(order.paid_due_micro)) return 'review'
  return 'verified'
}

export function syntheticCheckout(db, deps) {
  const row = async (sql, params) => (await db.query(sql, params)).rows[0]
  const orderFor = (id, user) => row('select * from starter_fixture.orders where id=$1 and account_id=$2', [id,user])
  const balance = async a => Number((await row('select play_credits from starter_fixture.balances where account_id=$1',[a]))?.play_credits ?? 0)
  function owns(actor) { return actor?.adult === true && typeof actor.id === 'string' && actor.id.startsWith('fixture:') }
  const quote = actor => deps.mode() === fixtureMode && owns(actor) ? answer(200,'available',{offer}) : answer(503,'unavailable')

  const open = async (actor, body) => {
    if (!owns(actor)) return answer(401,'sign_in_required')
    if (deps.mode() !== fixtureMode) return answer(503,'unavailable')
    if (body.packageId !== offer.packageId || body.mode !== offer.mode) return answer(409,'quote_changed')
    if (Object.keys(body).some(k=>!['packageId','mode','payer'].includes(k))) return answer(400,'quote_changed')
    if (body.payer !== actor.verifiedPayer) return answer(403,'wallet_not_verified')
    const id = randomUUID(), now = deps.now()
    await db.query('insert into starter_fixture.orders(id,account_id,payer,package_id,paid_due_micro,play_credits,opened_at_ms,ends_at_ms,state) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
      [id,actor.id,actor.verifiedPayer,offer.packageId,offer.totalMicro,offer.playCredits,now,now+orderLifeMs,'awaiting'])
    return answer(200,'awaiting',{id,expiresAt:now+orderLifeMs,offer})
  }
  const cancel = async (actor, id) => {
    if (!owns(actor) || !uuidOk(id)) return answer(404,'not_found')
    const saved = await row("update starter_fixture.orders set state='cancelled' where id=$1 and account_id=$2 and state='awaiting' and payment_attempt is null returning id", [id,actor.id])
    if (saved) return answer(200,'cancelled')
    const current = await orderFor(id,actor.id)
    if (!current) return answer(404,'not_found')
    if (current.state === 'cancelled') return answer(200,'cancelled')
    return answer(409,current.state === 'confirmed' ? 'confirmed' : 'pending',{note:'Do not pay again. Check this order.'})
  }
  const check = async (actor, id, tx) => {
    if (!owns(actor) || !uuidOk(id)) return answer(404,'not_found')
    if (!hashOk(tx)) return answer(400,'invalid_transaction')
    let order = await orderFor(id,actor.id)
    if (!order) return answer(404,'not_found')
    if (order.state === 'confirmed') return await row('select order_id from starter_fixture.grants where order_id=$1 and payment_tx=$2',[id,tx])
      ? answer(200,'confirmed',{playCredits:offer.playCredits,balance:await balance(actor.id)}) : answer(409,'review')
    if (order.state === 'cancelled') {
      const late = await deps.receipt(tx)
      return receiptState(late,tx,order) === 'verified' ? answer(409,'review',{note:'A payment on a cancelled order needs review. Do not pay again.'}) : answer(200,'cancelled')
    }
    const saved = await row("update starter_fixture.orders set state='pending', payment_attempt=$3 where id=$1 and account_id=$2 and state in ('awaiting','pending','failed') and (payment_attempt is null or payment_attempt=$3) returning *",
      [id,actor.id,tx])
    if (!saved) {
      order = await orderFor(id,actor.id)
      if (order.state === 'confirmed' && order.payment_attempt === tx) return answer(200,'confirmed',{playCredits:offer.playCredits,balance:await balance(actor.id)})
      return answer(409,'pending',{note:'Check the earlier payment. Do not pay again.'})
    }
    order = saved
    let receipt
    try { receipt = await deps.receipt(tx) } catch { return answer(503,'pending',{note:'Could not verify yet. Do not pay again.'}) }
    const verdict = receiptState(receipt,tx,order)
    if (verdict === 'pending') return answer(202,'pending',{note:'Awaiting payment confirmations. Do not pay again.'})
    if (verdict === 'failed') {
      await db.query("update starter_fixture.orders set state='failed', payment_attempt=null where id=$1 and account_id=$2 and state='pending' and payment_attempt=$3",[id,actor.id,tx])
      return answer(400,'failed',{note:'The transaction reverted. This order has not been charged by that transaction.'})
    }
    if (verdict === 'review') return answer(409,'review',{note:'This receipt does not match the order. Do not pay again.'})
    try {
      const posted = await row('select starter_fixture.post_grant($1,$2,$3,$4,$5,$6,$7) as state',
        [id,actor.id,tx,offer.totalMicro,receipt.paidAt,Math.floor(deps.now()/day),deps.cap])
      if (posted.state !== 'confirmed') return answer(posted.state === 'review' ? 409 : 202,posted.state,{note:'Do not pay again. Check this order.'})
      return answer(200,'confirmed',{playCredits:offer.playCredits,balance:await balance(actor.id)})
    } catch {
      return answer(503,'pending',{note:'Credit not verified yet. Retry this receipt without paying again.'})
    }
  }
  const wallet = async actor => owns(actor) ? answer(200,'ready',{balance:await balance(actor.id)}) : answer(401,'sign_in_required')
  const buy = async (actor,id) => owns(actor) && uuidOk(id)
    ? answer(200,(await row('select starter_fixture.buy_watch($1,$2) as state',[id,actor.id])).state,{balance:await balance(actor.id)})
    : answer(401,'sign_in_required')
  return { quote, open, cancel, check, wallet, buy }
}
