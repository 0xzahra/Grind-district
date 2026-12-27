// POST /api/profile?op=cert-voucher (auth already checked by profile.ts). Underscore = not a function.
// Body: { chain?: 'base', course, certId, to: 0x… }. Certificates are minted on Base mainnet only; any other chain
// is refused. A new signature requires verified server-graded completion, a linked wallet, mint configuration
// and an unminted credential. Existing public records remain readable.
import type { SupabaseClient } from '@supabase/supabase-js'
import { baseVoucher, signBaseVoucher } from './_certVoucher.js'
import { baseContract, baseChainId, mintedOnBase } from './_certChain.js'
import { easLive, easAttestationRequest } from './_certEas.js'
import { issueCert, rowData, verifiedCredentialCompletion } from './_certStore.js'
// Normal lesson assessment supplies the grade; a separate exam is only a recovery option for older records.

type Res = { status(n: number): { json(b: unknown): void } }
type Body = Record<string, unknown> & { chain?: unknown; course?: unknown; certId?: unknown; to?: unknown; ticket?: unknown }

export async function certVoucher(body: Body, res: Res, db: SupabaseClient, userId: string, username: string, linkedEvm: () => Promise<string[]>) {
  const chain = body.chain == null || body.chain === '' || body.chain === 'base' ? 'base' : null
  const course = String(body.course ?? '')
  // Completed Campus section certificates (section-*) can be minted on Base too (20 Dec 2026). issueCert below still
  // requires every required lesson of the section to be finished, and retired sections are refused.
  if (!chain) return res.status(400).json({ error: 'certificates are minted on Base only' })
  // The server certificate record (issued now if this is the first time) is what gets minted.
  const rec = await issueCert(db, userId, username, course, String(body.certId ?? ''), false)
  if (!rec.ok) return res.status(rec.status).json({ error: rec.error, ...(rec.exam ? { exam: true } : {}), ...(rec.missing ? { missing: rec.missing } : {}) })
  const c = { id: rec.row.cert_id, data: rowData(rec.row) }

  const contract = baseContract(), key = process.env.CERT_SIGNER_PRIVATE_KEY
  if (!contract || !key || !/^0x[0-9a-fA-F]{64}$/.test(key)) return res.status(503).json({ error: 'Base minting is not live yet', live: false })
  const to = String(body.to ?? '')
  if (!/^0x[0-9a-fA-F]{40}$/.test(to)) return res.status(400).json({ error: 'no Base wallet' })
  if (userId.startsWith('near:')) return res.status(403).json({ error: 'Base minting uses the game wallet from Google, X or email sign-in' })
  const mine = (await linkedEvm().catch(() => [] as string[])).map((a) => a.toLowerCase())
  if (!mine.includes(to.toLowerCase())) return res.status(403).json({ error: 'that wallet is not linked to your account' })
  const already = await mintedOnBase(c.data.u, course).catch(() => null)
  if (already) return res.status(200).json({ already, certId: c.id })
  // Recheck even for an existing or historical certificate. A synced save/record alone never authorizes a new signature.
  const completion = await verifiedCredentialCompletion(db, userId, course)
  if (!completion.ok) return res.status(completion.status).json({ error: completion.error, ...(completion.missing ? { missing: completion.missing } : {}) })
  const v = baseVoucher(to as `0x${string}`, c.id, c.data)
  const signature = await signBaseVoucher(key as `0x${string}`, baseChainId(), contract, v)
  // Optional EAS attestation alongside the NFT (off unless CERT_EAS=1 and the schema uid is set); same gate as the mint.
  const eas = easLive() ? await easAttestationRequest(key as `0x${string}`, to as `0x${string}`, c.id, c.data).catch(() => null) : null
  return res.status(200).json({ chain, contract, chainId: baseChainId(), certId: c.id, signature, voucher: { ...v, issuedAt: v.issuedAt.toString(), deadline: v.deadline.toString() }, ...(eas ? { eas } : {}) })
}

// Separately gated, explicitly opted-in testnet credential proof; no real wallet transfer, no mainnet mint.
import { easTestStatus,prepareTestProof,verifyTestProof } from './_certEas.js'
import { sectionCredential } from '../src/campusSections.js'
export async function certEasTest(body:Body,res:Res,db:SupabaseClient,userId:string,username:string,linkedEvm:()=>Promise<string[]>){
 if(process.env.VERCEL_ENV!=='preview')return res.status(404).json({error:'Test attestation preview only'})
 if(body.action==='status')return res.status(200).json(await easTestStatus())
 if(body.action!=='prepare'&&body.action!=='verify')return res.status(400).json({error:'Unknown test attestation action'})
 if(body.consent!==true)return res.status(400).json({error:'Explicit testnet attestation consent required'})
 const status=await easTestStatus();if(!status.ready)return res.status(503).json({error:'Test schema or dedicated issuer is not ready',...status})
 const course=String(body.course??''),section=sectionCredential(course),to=String(body.to??'')
 if(!section||section.retired)return res.status(403).json({error:'Only a completed Campus section is eligible'})
 if(!/^0x[0-9a-fA-F]{40}$/.test(to)||userId.startsWith('near:'))return res.status(403).json({error:'Use your linked EVM game wallet'})
 const mine=(await linkedEvm().catch(()=>[] as string[])).map(a=>a.toLowerCase())
 if(!mine.includes(to.toLowerCase()))return res.status(403).json({error:'Wallet is not linked to this signed-in account'})
 const completion=await verifiedCredentialCompletion(db,userId,course)
 if(!completion.ok)return res.status(completion.status).json({error:completion.error,...(completion.missing?{missing:completion.missing}:{})})
 const rec=await issueCert(db,userId,username,course,String(body.certId??''),false)
 if(!rec.ok)return res.status(rec.status).json({error:rec.error})
 if(rec.row.cert_id!==String(body.certId??''))return res.status(400).json({error:'Reload the verified certificate first'})
 const cred={certId:rec.row.cert_id,courseId:course,issuedMs:Number(rec.row.issued_ms)}
 try{
  if(body.action==='prepare')return res.status(200).json(await prepareTestProof(to as `0x${string}`,cred))
  const hash=String(body.hash??'');if(!/^0x[0-9a-fA-F]{64}$/.test(hash))return res.status(400).json({error:'Provide a Base Sepolia transaction hash'})
  return res.status(200).json(await verifyTestProof(hash as `0x${string}`,to as `0x${string}`,cred))
 }catch{return res.status(503).json({error:'Could not prepare or verify a matching Base Sepolia test proof. No transaction was sent by the server.'})}
}
