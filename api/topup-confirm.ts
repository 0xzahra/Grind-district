import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { ledgerOperatorStatus, OPERATOR_NOT_CONFIGURED } from './_ledgerOperator.js'
import { PrivyClient } from '@privy-io/server-auth'
import { confirmTopup, type Store } from './_grind.js'
import {
  ORDER_TTL_MS, PRESET_MILLI_ETH, encodeUsdcCustom, encodeEthAmount, matchPaymentLogs, pickOrderForPayment, orderPublic,
  TRANSFER_TOPIC, ETH_DEPOSITED, TREASURY, USDC, type ChainLog,
} from './_topupAuto.js'
import { nearRoute } from './_nearRoute.js'
import { gaslessRoute } from './_gasless.js'
import { railsRoute } from './_railsRoute.js'
import { provePayer, type ProofDeps } from './_payerProof.js'

// Automatic top-up: exact preset amount (e.g. 5 USDC = 5000000) + connected payer address.
// Server finds Transfer/EthDeposited from that payer to the treasury, verifies via confirmTopup, credits once.
// Oldest open order of equal amount wins when the same wallet has several. No decimal matching codes.
type Req = {
  method?: string
  body?: Record<string, unknown>
  query?: Record<string, string | string[] | undefined>
  headers: Record<string, string | undefined>
}
type Res = { status(n: number): { json(b: unknown): void } }

const rpcUrl = () => process.env.BASE_RPC_URL ?? 'https://mainnet.base.org'
const topicAddr = (a: string) => '0x' + a.slice(2).toLowerCase().padStart(64, '0')

async function rpc(method: string, params: unknown[]): Promise<any> {
  const r = await fetch(rpcUrl(), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) })
  const j = (await r.json()) as { result?: any; error?: { message: string } }
  if (j.error) throw new Error(j.error.message)
  return j.result
}

async function authUserId(headers: Req['headers']): Promise<string | null> {
  const appId = process.env.PRIVY_APP_ID ?? process.env.VITE_PRIVY_APP_ID
  const token = (headers.authorization ?? '').replace(/^Bearer\s+/i, '')
  if (!appId || !process.env.PRIVY_APP_SECRET || !token) return null
  try { return (await new PrivyClient(appId, process.env.PRIVY_APP_SECRET).verifyAuthToken(token)).userId } catch { return null }
}

const privy = () => {
  const appId = process.env.PRIVY_APP_ID ?? process.env.VITE_PRIVY_APP_ID
  return appId && process.env.PRIVY_APP_SECRET ? new PrivyClient(appId, process.env.PRIVY_APP_SECRET) : null
}
/** Wallet ownership checks for top-up orders (see _payerProof.ts). Tests swap these out. */
export const proofDeps: ProofDeps = {
  async linked(userId) {
    const c = privy()
    if (!c) return []
    const u = await c.getUser(userId)
    return u.linkedAccounts.flatMap((a) => (a.type === 'wallet' && (a as { chainType?: string }).chainType === 'ethereum' ? [(a as { address: string }).address] : []))
  },
  async verify(address, message, signature) {
    const { createPublicClient, http } = await import('viem')
    const { base } = await import('viem/chains')
    // viem checks plain signatures and smart-wallet ones (ERC-1271 / ERC-6492) against Base.
    return createPublicClient({ chain: base, transport: http(rpcUrl()) }).verifyMessage({ address: address as `0x${string}`, message, signature: signature as `0x${string}` })
  },
}
/** Optional injection for tests: database client and auth. */
export const testHooks: { db?: SupabaseClient; auth?: (h: Req['headers']) => Promise<string | null>; confirm?: typeof confirmTopup } = {}

function store(db: SupabaseClient): Store {
  return {
    async get(h) { const { data } = await db.from('topups').select('status,credit_micro').eq('tx_hash', h).maybeSingle(); return data },
    async claim(row) { const { error } = await db.from('topups').insert(row); return !error },
    async update(h, patch) { await db.from('topups').update(patch).eq('tx_hash', h) },
  }
}

async function runConfirm(db: SupabaseClient, hash: `0x${string}`, from: string, userId: string | null, orderId: string | null) {
  // LEDGER_OPERATOR_ADDRESS must be set and match the operator key; otherwise nothing is credited.
  const op = ledgerOperatorStatus()
  if (!op.configured) return { ok: false as const, code: 503, error: OPERATOR_NOT_CONFIGURED, operator: false }
  const r = await (testHooks.confirm ?? confirmTopup)({ hash, rpc: rpcUrl(), operatorKey: op.key, store: store(db), userId, from })
  if (!r.ok) return r
  // A payment recorded earlier without an owner (someone else confirmed it first) goes to the owner of the order that
  // was opened for this wallet; an owned record is never moved.
  if (r.already && orderId && userId) await db.from('topups').update({ privy_user_id: userId }).eq('tx_hash', hash).is('privy_user_id', null)
  if (orderId) {
    await db.from('topup_orders').update({
      status: 'credited',
      tx_hash: hash,
      player: from.toLowerCase(),
      credit_micro: Math.round(r.creditUsd * 1e6),
      credited_at: new Date().toISOString(),
      error: null,
    }).eq('id', orderId)
  }
  return { ok: true as const, already: r.already, creditUsd: r.creditUsd, asset: r.asset, feeUsd: r.feeUsd, player: r.player, orderId }
}

export default async function handler(req: Req, res: Res) {
  // Independent Base Sepolia-only staging checkout; cannot access the live mint path.
  if (String(req.body?.op ?? '').startsWith('studio-pack-')) return (await import('../tools/game-credit-staging/route.js')).studioPackTestRoute(req, res)
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!testHooks.db && (!url || !key)) return res.status(503).json({ error: 'top-ups are not configured' })
  const db = testHooks.db ?? createClient(url!, key!, { auth: { persistSession: false } })
  // NEAR mainnet top-ups (off until NEAR_TOPUP_ACCOUNT is set). Same function: Vercel Hobby caps at 12 functions.
  if ((req.method === 'GET' && req.query?.near) || (req.method === 'POST' && String(req.body?.op ?? '').startsWith('near-'))) {
    return nearRoute(req, res, db, await authUserId(req.headers))
  }
  // Gas-free Base calls via CDP Paymaster (bundler + paymaster JSON-RPC proxy): 503 until CDP_PAYMASTER_URL is set.
  if (req.query?.aa) return gaslessRoute(req, res, req.method === 'GET' ? null : await authUserId(req.headers))
  // Optional rails (Solana Pay, NEAR Intents): each answers 503 until its env var is set.
  if ((req.method === 'GET' && req.query?.rails) || (req.method === 'POST' && /^(intents|sol)-/.test(String(req.body?.op ?? '')))) {
    return railsRoute(req, res, db, await authUserId(req.headers))
  }

  if (req.method === 'GET') {
    // Is the ledger operator configured? (true/false only; never the address or key)
    if (req.query?.operator) return res.status(200).json({ configured: ledgerOperatorStatus().configured })
    const orderId = String(req.query?.order ?? '')
    if (orderId && /^[0-9a-f-]{36}$/i.test(orderId)) {
      const { data } = await db.from('topup_orders').select('*').eq('id', orderId).maybeSingle()
      if (!data) return res.status(404).json({ error: 'order not found' })
      if (data.status === 'waiting' && new Date(data.expires_at).getTime() < Date.now()) {
        await db.from('topup_orders').update({ status: 'expired' }).eq('id', orderId).eq('status', 'waiting')
        data.status = 'expired'
      }
      return res.status(200).json(orderPublic(data))
    }
    const player = String(req.query?.player ?? '').toLowerCase()
    if (!/^0x[0-9a-f]{40}$/.test(player)) return res.status(400).json({ error: 'bad player' })
    const { data } = await db.from('topups').select('tx_hash,asset,credit_micro,credited_at').eq('player', player).eq('status', 'credited').order('credited_at', { ascending: false }).limit(50)
    return res.status(200).json({ topups: (data ?? []).map((t) => ({ hash: t.tx_hash, asset: t.asset, credit: Number(t.credit_micro) / 1e6, at: t.credited_at })) })
  }

  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' })
  const body = req.body ?? {}
  const opName = String(body.op ?? 'confirm')
  const userId = await (testHooks.auth ?? authUserId)(req.headers)

  if (opName === 'create') {
    // No new top-up orders while the ledger operator is not configured: the payment could not be credited.
    if (!ledgerOperatorStatus().configured) return res.status(503).json({ error: OPERATOR_NOT_CONFIGURED, operator: false })
    const asset = String(body.asset ?? 'USDC').toUpperCase() === 'ETH' ? 'ETH' : 'USDC'
    const from = String(body.from ?? '').toLowerCase()
    if (!/^0x[0-9a-f]{40}$/.test(from)) return res.status(400).json({ error: 'connect your wallet first' })
    // The order is for the caller's own wallet only: linked to their account, or confirmed with a wallet signature.
    const proof = await provePayer(from, userId, body.sig, body.issued, proofDeps)
    if (!proof.ok) return res.status(403).json(proof)
    try {
      let amountRaw: bigint
      let tag: string
      if (asset === 'USDC') {
        // Any amount the player chooses (default 5 in the UI), 1..1000 USDC, up to 2 decimals.
        // Credit = the USDC actually received in the tx minus the 2% fee (confirmTopup reads the Transfer).
        const dollars = Number(body.dollars)
        amountRaw = encodeUsdcCustom(dollars)
        tag = String(Math.round(dollars * 100)).padStart(6, '0') // legacy column; not used for matching
      } else {
        const milliEth = Number(body.milliEth)
        if (!PRESET_MILLI_ETH.includes(milliEth as (typeof PRESET_MILLI_ETH)[number])) return res.status(400).json({ error: 'pick 0.001, 0.005 or 0.01 ETH' })
        amountRaw = encodeEthAmount(milliEth)
        tag = String(milliEth).padStart(6, '0')
      }
      const row = {
        privy_user_id: userId,
        player: from,
        asset,
        amount_raw: amountRaw.toString(),
        tag,
        status: 'waiting',
        expires_at: new Date(Date.now() + ORDER_TTL_MS).toISOString(),
      }
      const { data, error } = await db.from('topup_orders').insert(row).select('*').single()
      if (error || !data) return res.status(500).json({ error: 'could not create order' })
      return res.status(200).json(orderPublic(data))
    } catch (e) {
      return res.status(400).json({ error: (e as Error).message || 'bad amount' })
    }
  }

  if (opName === 'scan') {
    const orderId = String(body.orderId ?? '')
    if (!/^[0-9a-f-]{36}$/i.test(orderId)) return res.status(400).json({ error: 'bad order' })
    const { data: order } = await db.from('topup_orders').select('*').eq('id', orderId).maybeSingle()
    if (!order) return res.status(404).json({ error: 'order not found' })
    if (order.status === 'credited') return res.status(200).json({ ...orderPublic(order), ok: true, already: true, creditUsd: Number(order.credit_micro ?? 0) / 1e6 })
    if (order.status === 'expired' || (order.status === 'waiting' && new Date(order.expires_at).getTime() < Date.now())) {
      if (order.status === 'waiting') await db.from('topup_orders').update({ status: 'expired' }).eq('id', orderId)
      return res.status(410).json({ error: 'order expired; start a new top-up' })
    }
    const player = String(order.player ?? '').toLowerCase()
    if (!/^0x[0-9a-f]{40}$/.test(player)) return res.status(400).json({ error: 'order has no payer wallet' })
    const amountRaw = BigInt(String(order.amount_raw))

    if (order.tx_hash && /^0x[0-9a-f]{64}$/.test(order.tx_hash)) {
      const credited = await runConfirm(db, order.tx_hash as `0x${string}`, player, order.privy_user_id ?? null, orderId)
      if (!credited.ok) return res.status(credited.code).json({ error: credited.error, detected: true, txHash: order.tx_hash })
      return res.status(200).json({ ...credited, message: 'Credited' })
    }

    const head = parseInt(await rpc('eth_blockNumber', []), 16)
    const createdMs = new Date(order.created_at).getTime()
    const lookback = Math.min(5000, Math.max(80, Math.floor((Date.now() - createdMs) / 1500) + 40))
    const fromBlock = Math.max(0, head - lookback)
    const safeHead = Math.max(fromBlock, head - 2)
    const fromTopic = topicAddr(player)
    const toTopic = topicAddr(TREASURY)
    let logs: ChainLog[] = []
    if (order.asset === 'USDC') {
      logs = (await rpc('eth_getLogs', [{
        address: USDC,
        fromBlock: '0x' + fromBlock.toString(16),
        toBlock: '0x' + safeHead.toString(16),
        topics: [TRANSFER_TOPIC, fromTopic, toTopic],
      }])) as ChainLog[]
    } else {
      logs = (await rpc('eth_getLogs', [{
        address: TREASURY,
        fromBlock: '0x' + fromBlock.toString(16),
        toBlock: '0x' + safeHead.toString(16),
        topics: [ETH_DEPOSITED, fromTopic],
      }])) as ChainLog[]
    }
    const hit = matchPaymentLogs({ logs: logs ?? [], asset: order.asset, amountRaw, from: player })
    if (!hit) return res.status(200).json({ ...orderPublic(order), ok: false, waiting: true, message: 'Waiting for payment…' })

    // Load sibling open orders (same payer + asset + exact amount) and any order already holding this tx.
    // Only the same account's orders compete for a payment: one account's payment never fills another's order.
    let sib = db.from('topup_orders')
      .select('id,created_at,status,tx_hash')
      .eq('player', player)
      .eq('asset', order.asset)
      .eq('amount_raw', amountRaw.toString())
      .in('status', ['waiting', 'detected', 'credited'])
    sib = order.privy_user_id ? sib.eq('privy_user_id', order.privy_user_id) : sib.is('privy_user_id', null)
    const { data: siblings } = await sib
    const openOrders = (siblings ?? []).filter((o) => o.status === 'waiting' || o.status === 'detected')
    const ordersByTx: Record<string, string> = {}
    for (const o of siblings ?? []) {
      if (o.tx_hash) ordersByTx[String(o.tx_hash).toLowerCase()] = o.id
    }
    const pick = pickOrderForPayment({ openOrders, scannedOrderId: orderId, txHash: hit.hash, ordersByTx })
    if (!pick.ok) {
      if (pick.reason === 'tx_taken') {
        return res.status(200).json({ ...orderPublic(order), ok: false, waiting: true, message: 'Waiting for payment…' })
      }
      if (pick.reason === 'not_oldest') {
        // Credit belongs to an older open order — still waiting on this one.
        return res.status(200).json({ ...orderPublic(order), ok: false, waiting: true, message: 'Waiting for payment…' })
      }
      return res.status(200).json({ ...orderPublic(order), ok: false, waiting: true, message: 'Waiting for payment…' })
    }

    // Claim tx on the winning order only if still free (unique tx_hash index).
    const claim = await db.from('topup_orders').update({ status: 'detected', tx_hash: hit.hash })
      .eq('id', pick.orderId)
      .in('status', ['waiting', 'detected'])
      .is('tx_hash', null)
    // If unique constraint fails because another row got the hash, treat as taken.
    void claim

    const { data: winner } = await db.from('topup_orders').select('*').eq('id', pick.orderId).maybeSingle()
    if (winner?.tx_hash && winner.tx_hash.toLowerCase() !== hit.hash) {
      return res.status(200).json({ ...orderPublic(order), ok: false, waiting: true, message: 'Waiting for payment…' })
    }
    if (!winner?.tx_hash) {
      // Race: set explicitly; unique index rejects double claim.
      const { error: claimErr } = await db.from('topup_orders').update({ status: 'detected', tx_hash: hit.hash }).eq('id', pick.orderId)
      if (claimErr) return res.status(200).json({ ...orderPublic(order), ok: false, waiting: true, message: 'Waiting for payment…' })
    }

    const credited = await runConfirm(db, hit.hash as `0x${string}`, player, (winner ?? order).privy_user_id ?? null, pick.orderId)
    if (!credited.ok) {
      await db.from('topup_orders').update({ error: credited.error }).eq('id', pick.orderId)
      return res.status(credited.code).json({ error: credited.error, detected: true, txHash: hit.hash, message: 'Payment detected…' })
    }
    // If we credited a different (older) order, report waiting for the scanned one unless it's the same.
    if (pick.orderId !== orderId) {
      return res.status(200).json({ ...orderPublic(order), ok: false, waiting: true, message: 'Waiting for payment…' })
    }
    return res.status(200).json({ ...credited, message: 'Credited' })
  }

  const hash = String(body.hash ?? '')
  if (!/^0x[0-9a-fA-F]{64}$/.test(hash)) return res.status(400).json({ error: 'bad hash' })
  const from = String(body.from ?? '')
  if (!/^0x[0-9a-fA-F]{40}$/.test(from)) return res.status(400).json({ error: 'connect the wallet you paid from' })
  const orderId = body.orderId ? String(body.orderId) : null
  // Who the credit belongs to: the order's owner (the order was opened for a wallet its owner proved), never simply
  // whoever calls. Without an order, only a wallet linked to the caller's own account counts as theirs.
  let owner: string | null = null
  if (orderId) {
    if (!/^[0-9a-f-]{36}$/i.test(orderId)) return res.status(400).json({ error: 'bad order' })
    const { data: order } = await db.from('topup_orders').select('*').eq('id', orderId).maybeSingle()
    if (!order) return res.status(404).json({ error: 'order not found' })
    if (String(order.player ?? '').toLowerCase() !== from.toLowerCase()) return res.status(403).json({ error: 'this top-up was opened for another wallet' })
    if (order.status === 'credited') {
      if (String(order.tx_hash ?? '').toLowerCase() !== hash.toLowerCase()) return res.status(409).json({ error: 'this top-up was already paid with another transaction' })
      return res.status(200).json({ ok: true, already: true, creditUsd: Number(order.credit_micro ?? 0) / 1e6, asset: order.asset, orderId })
    }
    if (order.tx_hash && String(order.tx_hash).toLowerCase() !== hash.toLowerCase()) return res.status(409).json({ error: 'this top-up is already linked to another payment' })
    // A payment already recorded on another order is not claimed a second time.
    const { data: other } = await db.from('topup_orders').select('id').eq('tx_hash', hash.toLowerCase()).neq('id', orderId).limit(1)
    if ((other ?? []).length) return res.status(409).json({ error: 'this payment is already linked to another top-up' })
    owner = (order.privy_user_id as string | null) ?? null
  } else if (userId) {
    const mine = (await proofDeps.linked(userId).catch(() => [] as string[])).map((a) => a.toLowerCase())
    owner = mine.includes(from.toLowerCase()) ? userId : null
  }
  const r = await runConfirm(db, hash.toLowerCase() as `0x${string}`, from, owner, orderId)
  if (!r.ok) return res.status(r.code).json({ error: r.error })
  res.status(200).json(r)
}
