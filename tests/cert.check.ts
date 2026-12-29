// Certificates: id codec (v2 + old date-only ids), metadata, renderer, voucher signing, server records
// (public page renders only from a record). No chain, no money, no network: an in-memory stand-in for Supabase.
import { hashTypedData, recoverTypedDataAddress } from 'viem'
import { privateKeyToAccount } from 'viem/accounts'
import { encodeCertId, decodeCertId, certSerial, issuedWat, issuedIso, certMetadata, certImageUrl, CERT_W, CERT_H } from '../api/_certArt.ts'
import { CERT_COURSES, CERT_RANKS } from '../api/_certCourses.ts'
import { setCertDbForTests, issueCert, findCert, recordExamPass, hasExamPass, ownedCertificates } from '../api/_certStore.ts'
import { canonicalCert, baseVoucher, signBaseVoucher, VOUCHER_TYPES, certDomain, b58decode, b58encode } from '../api/_certVoucher.ts'
import { renderCertPng } from '../api/_certRender.ts'
import { SKILL_ORDER, SKILL_META, RANKS } from '../src/logic.ts'

let pass = 0, fail = 0
const ok = (c: boolean, m: string) => { if (c) { pass++; console.log('  ok', m) } else { fail++; console.log('  FAIL', m) } }

// Course list mirror
ok(SKILL_ORDER.every((id) => CERT_COURSES[id] === SKILL_META[id].title) && Object.keys(CERT_COURSES).length === SKILL_ORDER.length, `api/_certCourses.ts matches SKILL_META (${SKILL_ORDER.length}); rerun scripts/gen-cert-courses.ts if not`)
ok(JSON.stringify(CERT_RANKS) === JSON.stringify(RANKS.map((r) => r.label)), 'ranks mirror')

// Codec
const at = Date.parse('2026-11-11T08:42:13Z')
const d = { n: 'Amina Bello', u: 'amina', c: 'spot', t: 'Spot trading', at }
const id = encodeCertId(d)
const back = decodeCertId(id)!
ok(back.v === 2 && back.n === 'Amina Bello' && back.at === at && back.d === '2026-11-11', 'v2 round trip keeps timestamp')
ok(encodeCertId(d) === id, 'id is stable')
ok(issuedWat(back) === '11 November 2026, 09:42 WAT', `WAT ${issuedWat(back)}`)
ok(issuedIso(back) === '2026-11-11T09:42:13+01:00', `ISO ${issuedIso(back)}`)
const late = decodeCertId(encodeCertId({ ...d, at: Date.parse('2026-11-11T23:30:00Z') }))!
ok(late.d === '2026-11-12' && issuedWat(late).startsWith('12 November 2026, 00:30'), 'WAT date rolls over at UTC 23:00')
// Old v1 id exactly as the previous game produced it (btoa of JSON, date only)
const v1 = Buffer.from(JSON.stringify({ n: 'Amina Bello', u: 'amina', r: 'Crab', c: 'risk', t: 'Risk sizing', d: '2026-10-02' })).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const old = decodeCertId(v1)!
ok(old && old.v === 1 && old.d === '2026-10-02' && old.at === undefined && old.t === 'Risk sizing', 'old date-only id decodes')
ok(issuedWat(old) === '2 October 2026' && issuedIso(old) === '2026-10-02', 'old id shows the date only')
const uni = decodeCertId(encodeCertId({ ...d, n: 'Ọlá "Ade" \\ Ñ' }))!
ok(uni.n === "Ọlá 'Ade' / Ñ", `unicode kept, quote/backslash swapped: ${uni.n}`)
ok(decodeCertId('not*valid') === null && decodeCertId('') === null && decodeCertId('e30') === null, 'garbage rejected')
ok(/^GD-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(certSerial(back)) && certSerial(back) === certSerial(decodeCertId(id)!), `serial ${certSerial(back)}`)
ok(certSerial(back) !== certSerial({ ...back, c: 'risk' }), 'serial differs per course')

// Metadata
const m = certMetadata(id, back, 'base')
const attr = (k: string) => m.attributes.find((a) => a.trait_type === k)?.value
ok(m.image === certImageUrl(id) && m.image.startsWith('https://www.grinddistrict.app/cert/'), 'image url on www')
ok(m.external_url === `https://www.grinddistrict.app/cert/${id}`, 'external_url')
ok(attr('Course') === 'Spot trading' && attr('Course ID') === 'spot' && attr('Player') === 'Amina Bello' && attr('Username') === '@amina', 'identity attributes')
ok(!m.attributes.some((a) => /rank/i.test(a.trait_type)) && !/rank/i.test(JSON.stringify(m)), 'no rank in metadata')
ok(!('r' in decodeCertId(id)!) && !('r' in JSON.parse(Buffer.from(id, 'base64url').toString())), 'new ids carry no rank')
ok(!('r' in old), 'old ids with a rank decode without it')
ok(attr('Issued (WAT)') === '11 November 2026, 09:42 WAT' && attr('Issued (ISO-8601)') === '2026-11-11T09:42:13+01:00' && attr('Chain') === 'Base' && attr('Issuer') === 'Grind District' && attr('Certificate ID') === id, 'time, chain, issuer, id')
ok(/practice credential/i.test(m.description) && /not an accredited/i.test(m.description) && !/withdraw|earn money/i.test(m.description), 'honest description')

// Renderer (server twin of the in-game canvas)
const png = await renderCertPng(back, id)
ok(png.subarray(1, 4).toString() === 'PNG' && png.readUInt32BE(16) === CERT_W && png.readUInt32BE(20) === CERT_H, `renders ${CERT_W}x${CERT_H} PNG (${Math.round(png.length / 1024)} KB)`)
const small = await renderCertPng(old, v1, 600)
ok(small.readUInt32BE(16) === 600, 'renders old ids and small sizes')
const weird = await renderCertPng({ n: '', u: '', c: '', t: '' }, 'x', 400)
ok(weird.length > 1000, 'renderer does not throw on empty data')

// Canonical cert on the server
const save = { name: 'Amina Bello', skills: { spot: { passed: true } }, activities: [{ at, label: 'Passed Spot trading' }] }
const c1 = canonicalCert(save, 'amina', 'spot', encodeCertId({ ...d, at: at + 999_000, t: 'Harvard MBA' }), at + 10_000_000)
ok(c1.ok && c1.id === id, 'server rebuilds title + pass time from the save')
ok(!canonicalCert({ ...save, skills: {} }, 'amina', 'spot', id).ok, 'does not issue new individual lesson certificates')
ok(!canonicalCert(save, 'bob', 'spot', id).ok, 'refuses someone else’s certificate')
ok(!canonicalCert(save, 'amina', 'nope', id).ok, 'refuses unknown course')
const c2 = canonicalCert({ ...save, activities: [] }, 'amina', 'spot', id, at + 1000)
ok(c2.ok && c2.data.at === at && !('r' in c2.data), 'device time used when log rolled off; no rank')
const c3 = canonicalCert(save, 'amina', 'spot', '', at + 10_000_000)
ok(c3.ok && c3.id === id, 'issues with no device hint')

// Base EIP-712: matches the Solidity hash (contracts/test/GrindCertificate.t.sol test_hashMatchesServer)
const fixed = { to: '0x000000000000000000000000000000000000000A', courseId: 'spot', courseTitle: 'Spot trading', playerName: 'Amina Bello', username: 'amina', rank: 'Dolphin', issuedAt: 1794386533n, issuedWat: '11 November 2026, 09:42 WAT', serial: 'GD-RN02-9BHY', certId: 'eyJ2IjoyLCJuIjoiQW1pbmEifQ', deadline: 1794390133n } as const
const domain = certDomain(31337, '0x00000000000000000000000000000000000c0ffe')
const digest = hashTypedData({ domain, types: VOUCHER_TYPES, primaryType: 'Voucher', message: fixed })
ok(digest === '0xcd16a44ecdc830e8789f80cf649350f88f6254025635caedefa35b6ec4d9daab', `EIP-712 digest equals the Solidity hashVoucher (${digest})`)
const key = '0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d' as const // public anvil test key #1, never funded
const bv = baseVoucher('0x000000000000000000000000000000000000000A', id, back, at)
const sig = await signBaseVoucher(key, 8453, '0x00000000000000000000000000000000000c0ffe', bv)
const who = await recoverTypedDataAddress({ domain: certDomain(8453, '0x00000000000000000000000000000000000c0ffe'), types: VOUCHER_TYPES, primaryType: 'Voucher', message: bv, signature: sig })
ok(who === privateKeyToAccount(key).address, 'voucher recovers to signer')
ok(bv.rank === '', 'voucher sends an empty rank (contract field kept, nothing shown)')
ok(bv.issuedAt === BigInt(Math.floor(at / 1000)) && bv.deadline > bv.issuedAt && bv.serial === certSerial(back) && bv.issuedWat === issuedWat(back), 'voucher carries the same fields as the art')

// base58 helpers (still used to check addresses)
ok(b58encode(b58decode('3yMApqCuCjXDWPrbjfR5mjCPTHqFG8Pux1TxQrEM35jj')) === '3yMApqCuCjXDWPrbjfR5mjCPTHqFG8Pux1TxQrEM35jj', 'base58 round trip')

// In-memory stand-in for the Supabase tables the certificate code uses.
type Row = Record<string, unknown>
const tables: Record<string, Row[]> = { certificates: [], players: [{ privy_user_id: 'did:privy:amina', username: 'amina' }], player_progress: [{ privy_user_id: 'did:privy:amina', save }] }
function q(t: string) {
  const f: Array<[string, unknown]> = []; const includes: Array<[string,unknown[]]> = []; let lim = Infinity; let pendingUpdate: Row | null = null
  const rows = () => (tables[t] ??= []).filter((r) => f.every(([k, v]) => r[k] === v) && includes.every(([k,v])=>v.includes(r[k]))).slice(0, lim)
  const b = {
    select: () => b, order: () => b,
    update: (row: Row) => { pendingUpdate = row; return b },
    eq: (k: string, v: unknown) => { f.push([k, v]); return b },
    in: (k:string,v:unknown[])=>{includes.push([k,v]);return b},
    limit: (n: number) => { lim = n; return b },
    maybeSingle: async () => { const r = rows(); return r.length > 1 ? { data: null, error: { message: 'many' } } : { data: r[0] ?? null, error: null } },
    then: (ok: (v: unknown) => void) => { const result = rows(); if (pendingUpdate) result.forEach(row => Object.assign(row, pendingUpdate)); return ok({ data: result, error: null }) },
    upsert: async (row: Row, o: { onConflict: string }) => {
      const T = (tables[t] ??= [])
      const keys = o.onConflict.split(',')
      if (T.some((r) => keys.every((k) => r[k] === row[k]))) return { error: null }
      if (t === 'certificates' && row.source === 'issued' && T.some((r) => r.source === 'issued' && r.username === row.username && r.course_id === row.course_id)) return { error: { message: 'dup' } }
      T.push({ ...row }); return { error: null }
    },
  }
  return b
}
const memDb = { from: q } as never
setCertDbForTests(memDb)

// Page routes (api/page.ts) render only from server records.
const page = (await import('../api/page.ts')).default
const call = async (query: Record<string, string>) => {
  const out: { code: number; headers: Record<string, string>; body: string | Buffer } = { code: 0, headers: {}, body: '' }
  await page({ query, url: `/cert/${query.id}` }, { setHeader: (k, v) => { out.headers[k] = v }, status: (n) => ({ send: (b) => { out.code = n; out.body = b } }) })
  return out
}
const invalid = (o: { code: number; body: string | Buffer; headers: Record<string, string> }) => o.code === 404 && o.headers['cache-control'] === 'no-store'
// Unissued and made-up links are not valid
const madeUp = encodeCertId({ n: 'Sample Tester', u: 'sampletester', c: 'internet', t: 'Advanced Smart Contract Auditing', at })
const madeUp2 = encodeCertId({ n: 'Sample Tester', u: 'amina', c: 'spot', t: 'Spot trading', at })
const madeUpHtml = await call({ kind: 'cert', id: madeUp })
ok(invalid(madeUpHtml) && String(madeUpHtml.body).includes('Invalid certificate') && !String(madeUpHtml.body).includes('Sample Tester'), 'made-up link (made-up course title) shows Invalid certificate')
ok(invalid(await call({ kind: 'cert', id: 'GD-ZZ00-ZZ00' })), 'unissued serial is invalid')
ok(invalid(await call({ kind: 'cert', id: madeUp2 })), 'real player + real course but a made-up name is invalid')
ok(invalid(await call({ kind: 'certpng', id: madeUp })) && invalid(await call({ kind: 'certmeta', id: madeUp })), 'made-up image + metadata are invalid')
// New credential records require valid completion evidence, not merely a local completion record.
const noPass = await issueCert(memDb, 'did:privy:amina', 'amina', 'spot', '', true)
ok(!noPass.ok && noPass.status === 403 && tables.certificates.length === 0, 'incomplete evidence cannot authorize a new legacy credential')
tables.cert_passes = [{ privy_user_id: 'did:privy:amina', course_id: 'spot', username: 'amina', source:'backfill-cert', score:null, of_total:null }]
ok((await hasExamPass(memDb, 'did:privy:amina', 'spot')) === false, 'historical credentials are not fresh assessment evidence')
ok(await recordExamPass(memDb, 'did:privy:amina', 'amina', 'spot', 4, 4), 'genuine graded pass updates a historical record')
ok((await hasExamPass(memDb, 'did:privy:amina', 'spot')) === true && (await hasExamPass(memDb, 'did:privy:amina', 'risk')) === false, 'pass lookup is per player and course')
await recordExamPass(memDb, 'did:privy:amina', 'amina', 'spot', 3, 4)
ok((tables.cert_passes ?? []).filter((r) => r.privy_user_id === 'did:privy:amina' && r.course_id === 'spot').length === 1 && tables.cert_passes[0].score === 4, 'first pass is kept')
// Issue from the synced save (no rank anywhere)
const iss = await issueCert(memDb, 'did:privy:amina', 'amina', 'spot', '', true)
ok(iss.ok && iss.row.cert_id === id && iss.row.serial === certSerial(back) && tables.certificates.length === 1, 'server issues one record from the synced save')
const again = await issueCert(memDb, 'did:privy:amina', 'amina', 'spot', encodeCertId({ ...d, n: 'Someone Else' }))
ok(again.ok && again.row.cert_id === id && tables.certificates.length === 1, 'asking again returns the same record')
ok(!(await issueCert(memDb, 'did:privy:amina', 'amina', 'risk', '')).ok, 'does not issue new individual lesson certificates')
ok(!Object.keys(tables.certificates[0]).some((k) => /rank/i.test(k)), 'record has no rank')
// Real certificate resolves by id and by printed serial
const html = await call({ kind: 'cert', id })
ok(html.code === 200 && String(html.body).includes(`/cert/${id}/image.png`) && String(html.body).includes('og:image" content="https://www.grinddistrict.app/cert/'), 'public page shows the image and uses it for OG')
ok(String(html.body).includes('11 November 2026, 09:42 WAT') && String(html.body).includes(certSerial(back)) && String(html.body).includes('Not minted yet'), 'public page lists timestamp, serial, mint state')
ok(!/rank|dolphin|shrimp rank/i.test(String(html.body).replace(/shrimp\.png/g, '')), 'public page shows no rank')
const bySerial = await call({ kind: 'cert', id: certSerial(back) })
ok(bySerial.code === 200 && String(bySerial.body).includes('Amina Bello') && String(bySerial.body).includes(certSerial(back)), `printed serial /cert/${certSerial(back)} resolves`)
ok((await call({ kind: 'cert', id: certSerial(back).toLowerCase() })).code === 200, 'serial is case-insensitive')
const meta = await call({ kind: 'certmeta', id, chain: 'near' })
const mj = JSON.parse(String(meta.body))
ok(meta.code === 200 && mj.attributes.some((a: { trait_type: string; value: string }) => a.trait_type === 'Chain' && a.value === 'NEAR') && !/rank/i.test(String(meta.body)), 'meta.json route, no rank')
const img = await call({ kind: 'certpng', id, w: '800' })
ok(img.code === 200 && img.headers['content-type'] === 'image/png' && (img.body as Buffer).readUInt32BE(16) === 800, 'image.png route')
ok((await call({ kind: 'certpng', id: certSerial(back) })).code === 200, 'image by serial')
ok(invalid(await call({ kind: 'certpng', id: 'bad' })), 'bad id is a 404')
// Editing any field of a real link makes it invalid
const edits: Record<string, unknown> = { n: 'Amina Belo', u: 'amin', c: 'risk', t: 'Spot Trading', d: '2026-11-12', at: at + 1, v: 3 }
const raw = JSON.parse(Buffer.from(id, 'base64url').toString())
let allBad = true
for (const [k, v] of Object.entries(edits)) {
  const e = Buffer.from(JSON.stringify({ ...raw, [k]: v })).toString('base64url')
  const o = await call({ kind: 'cert', id: e })
  if (!invalid(o)) { allBad = false; console.log('   edited field still valid:', k) }
}
// The same real certificate in the older link format (it carried a rank) still opens; the rank is not shown.
const oldFmt = Buffer.from(JSON.stringify({ v: 2, n: raw.n, u: raw.u, r: 'Dolphin', c: raw.c, t: raw.t, d: raw.d, at: raw.at })).toString('base64url')
const oldBadRank = Buffer.from(JSON.stringify({ v: 2, n: raw.n, u: raw.u, r: 'Galaxy Brain', c: raw.c, t: raw.t, d: raw.d, at: raw.at })).toString('base64url')
const oldBadDate = Buffer.from(JSON.stringify({ v: 2, n: raw.n, u: raw.u, r: 'Dolphin', c: raw.c, t: raw.t, d: '2026-11-12', at: raw.at })).toString('base64url')
ok(invalid(await call({ kind: 'cert', id: oldBadRank })) && invalid(await call({ kind: 'cert', id: oldBadDate })), 'older-format link with a made-up rank or edited date is invalid')
const of = await call({ kind: 'cert', id: oldFmt })
ok(of.code === 200 && !/dolphin/i.test(String(of.body)) && String(of.body).includes(certSerial(back)), 'older-format link of a real certificate still works, no rank shown')
ok(allBad, `editing any field (${Object.keys(edits).join(', ')}) shows invalid`)
// Links shared before records existed: accepted once, only if the synced save backs every field
tables.player_progress.push({ privy_user_id: 'did:privy:bola', save: { name: 'Bola Ade', skills: { risk: { passed: true } }, activities: [{ at: at - 86_400_000, label: 'Passed Risk sizing' }] } })
tables.players.push({ privy_user_id: 'did:privy:bola', username: 'bola' })
const legacy = Buffer.from(JSON.stringify({ v: 2, n: 'Bola Ade', u: 'bola', r: 'Crab', c: 'risk', t: 'Risk sizing', d: '2026-11-10', at: at - 86_400_000 })).toString('base64url')
ok(invalid(await call({ kind: 'cert', id: legacy })) && !(tables.certificates ?? []).some((r) => r.username === 'bola'), 'old link with a passed save but no exam pass is invalid and not recorded')
await recordExamPass(memDb, 'did:privy:bola', 'bola', 'risk', 4, 4)
const legacyEdit = Buffer.from(JSON.stringify({ v: 2, n: 'Bola Ade', u: 'bola', r: 'Crab', c: 'risk', t: 'Risk sizing', d: '2026-11-10', at: at - 86_400_001 })).toString('base64url')
ok(invalid(await call({ kind: 'cert', id: legacyEdit })), 'old link with an edited time is invalid')
const lp = await call({ kind: 'cert', id: legacy })
ok(lp.code === 200 && String(lp.body).includes('Bola Ade') && !/crab|rank/i.test(String(lp.body)), 'old real link still works, rank no longer shown')
ok((await findCert(memDb, legacy))?.source === 'legacy-save', 'old real link recorded')
const ghost = Buffer.from(JSON.stringify({ v: 2, n: 'Nobody', u: 'nobody', c: 'risk', t: 'Risk sizing', at })).toString('base64url')
ok(invalid(await call({ kind: 'cert', id: ghost })), 'old-style link for an unknown player is invalid')
const old2 = Buffer.from(JSON.stringify({ v: 2, n: 'Bola Ade', u: 'bola', c: 'risk', t: 'Risk sizing', at: at - 86_400_000 + 5 })).toString('base64url')
ok(invalid(await call({ kind: 'cert', id: old2 })), 'a second, different old link for the same course is invalid')

// A display rename preserves the date and valid legacy link, not arbitrary old titles or unverified work.
const historicTitle = 'The trilemma tightrope'
const historicUser = 'khadija'
const historicUid = 'did:privy:khadija'
const historicAt = at - 100_000
const historicSave = { name: 'Khadija Lawal', skills: { trilemma: { passed: true } }, activities: [{ at: historicAt, label: 'Passed ' + historicTitle }] }
const historicDoc = { n: historicSave.name, u: historicUser, c: 'trilemma', t: historicTitle, at: historicAt }
tables.player_progress.push({ privy_user_id: historicUid, save: historicSave })
tables.players.push({ privy_user_id: historicUid, username: historicUser })
const didRename = canonicalCert(historicSave, historicUser, 'trilemma', '', at)
ok(didRename.ok && didRename.data.t === 'Blockchain trilemma' && didRename.data.at === historicAt, 'a new trilemma certificate uses the new title and original recorded pass time')
const historicId = encodeCertId(historicDoc)
ok(invalid(await call({ kind: 'cert', id: historicId })), 'an older trilemma link still needs a verified exam pass')
await recordExamPass(memDb, historicUid, historicUser, 'trilemma', 3, 3)
const movedTime = encodeCertId({ ...historicDoc, at: historicAt + 1 })
const unknownTitle = encodeCertId({ ...historicDoc, t: historicTitle + '!' })
const wrongCourse = encodeCertId({ ...historicDoc, c: 'risk' })
ok(invalid(await call({ kind: 'cert', id: movedTime })) && invalid(await call({ kind: 'cert', id: unknownTitle })) && invalid(await call({ kind: 'cert', id: wrongCourse })), 'historical alias does not validate a changed time, invented title or different course')
const historicRow = await findCert(memDb, historicId)
ok(historicRow?.cert_id === historicId && historicRow?.course_title === historicTitle && historicRow?.source === 'legacy-save', 'a valid historic trilemma link preserves its credential ID and title')

// Voucher route: refuses honestly when no signer/contract is configured
const { certVoucher } = await import('../api/_certMint.ts')
const fakeDb = memDb
const resOf = () => { const o = { code: 0, body: {} as Record<string, unknown> }; return { o, res: { status: (n: number) => ({ json: (b: unknown) => { o.code = n; o.body = b as Record<string, unknown> } }) } } }
// Production builds have the Base mint env set too: this assertion is about the unconfigured case, so unset
// it here (this check runs in its own process; the values are set again just below for the signed cases).
delete process.env.VITE_CERT_NFT_BASE; delete process.env.CERT_SIGNER_PRIVATE_KEY
let r = resOf()
await certVoucher({ chain: 'base', course: 'spot', certId: id, to: '0x000000000000000000000000000000000000000A' }, r.res, fakeDb as never, 'did:privy:amina', 'amina', async () => [])
ok(r.o.code === 503 && r.o.body.live === false, 'no Base signer/contract: 503, not a fake success')
process.env.VITE_CERT_NFT_BASE = '0x00000000000000000000000000000000000c0ffe'
process.env.CERT_SIGNER_PRIVATE_KEY = key
r = resOf()
await certVoucher({ chain: 'base', course: 'spot', certId: id, to: '0x000000000000000000000000000000000000000B' }, r.res, fakeDb as never, 'did:privy:amina', 'amina', async () => ['0x000000000000000000000000000000000000000A'])
ok(r.o.code === 403 && /not linked/.test(String(r.o.body.error)), 'refuses a wallet not linked to the account')
r = resOf()
await certVoucher({ chain: 'base', course: 'risk', certId: encodeCertId({ ...d, c: 'risk', t: 'Risk sizing' }), to: '0x000000000000000000000000000000000000000A' }, r.res, fakeDb as never, 'did:privy:amina', 'amina', async () => ['0x000000000000000000000000000000000000000A'])
ok(r.o.code === 404 && /completed Campus sections/.test(String(r.o.body.error)), 'does not issue new individual lesson certificates')
delete process.env.VITE_CERT_NFT_BASE; delete process.env.CERT_SIGNER_PRIVATE_KEY
delete process.env.VITE_CERT_NFT_NEAR; delete process.env.CERT_NEAR_SIGNER_KEY
r = resOf()
await certVoucher({ chain: 'near', course: 'spot', certId: id, receiver: 'amina.testnet' }, r.res, fakeDb as never, 'near:amina.testnet', 'amina', async () => [])
ok(r.o.code === 400 && /Base only/.test(String(r.o.body.error)), 'NEAR minting is gone: refused, Base only')

// A section needs all of its required lessons and the authenticated player's graded results.
const ada = 'did:privy:ada'
tables.players.push({privy_user_id:ada,username:'ada'})
const sectionSave = {name:'Ada',activities:[],skills:{internet:{passed:true},money:{passed:true},webEras:{passed:false}}}
tables.player_progress.push({privy_user_id:ada,save:sectionSave})
const incomplete = await issueCert(memDb,ada,'ada','section-1')
ok(!incomplete.ok && incomplete.status===403,'an incomplete Campus section does not issue')
sectionSave.skills.webEras.passed = true
for (const course of ['internet','money']) await recordExamPass(memDb,ada,'ada',course,4,4)
await recordExamPass(memDb,'did:privy:other','other','webEras',4,4)
const stillMissing = await issueCert(memDb,ada,'ada','section-1')
ok(!stillMissing.ok && stillMissing.missing?.join(',')==='webEras','another player’s quiz result cannot satisfy a section')
await recordExamPass(memDb,ada,'ada','webEras',4,4)
const section = await issueCert(memDb,ada,'ada','section-1')
const repeatSection = await issueCert(memDb,ada,'ada','section-1')
ok(section.ok && repeatSection.ok && section.row.cert_id===repeatSection.row.cert_id && section.row.course_title==='The Internet','completed section issues once')
if (section.ok) ok((await call({kind:'cert',id:section.row.serial})).code===200,'issued section serial verifies on the public page')
ok(!(await issueCert(memDb,'did:privy:other','ada','section-1')).ok,'another account cannot fetch an owned section credential')
ok((await issueCert(memDb,'did:privy:amina','amina','spot')).ok,'earlier issued lesson still retrievable')
// A second browser may not have recovered its local lessons yet. The verified account's
// saved certificate must still be available, without writing or changing its progress.
const ownedBefore = JSON.stringify(tables.certificates)
const savedDeviceProgress = tables.player_progress.findIndex(r=>r.privy_user_id===ada)
const [oldProgress] = tables.player_progress.splice(savedDeviceProgress,1)
const deviceTwo = await ownedCertificates(memDb, ada)
const otherDevice = await ownedCertificates(memDb, 'did:privy:other')
const olderAccount = await ownedCertificates(memDb, 'did:privy:amina')
ok(deviceTwo.ok && deviceTwo.certificates.length===1 && section.ok && deviceTwo.certificates[0]?.serial===section.row.serial, 'fresh device recovers current section from the same account without local progress')
ok(otherDevice.ok && otherDevice.certificates.length===0, 'different signed-in account sees only its own certificates')
ok(olderAccount.ok && olderAccount.certificates.some(c=>c.course_id==='spot'), 'legacy issued lesson stays in owned history')
ok(JSON.stringify(tables.certificates)===ownedBefore, 'account history is read-only')
tables.player_progress.push(oldProgress)


// Completion-authorized certificate flow. Isolated read-only RPC response; no real chain calls or transaction.
const originalFetch = globalThis.fetch
globalThis.fetch = (async () => new Response(JSON.stringify({result:'0x'+'0'.repeat(64)}), {headers:{'content-type':'application/json'}})) as typeof fetch
if (section.ok) {
  process.env.VITE_CERT_NFT_BASE = '0x00000000000000000000000000000000000c0ffe'
  process.env.CERT_SIGNER_PRIVATE_KEY = key
  const sr = resOf()
  await certVoucher({ chain: 'base', course: 'section-1', certId: section.row.cert_id, to: '0x000000000000000000000000000000000000000A' }, sr.res, memDb as never, ada, 'ada', async () => ['0x000000000000000000000000000000000000000A'])
  ok(sr.o.code === 200 && typeof sr.o.body.signature === 'string' && (sr.o.body.voucher as { courseId?: string })?.courseId === 'section-1', 'completed section certificate gets a signed Base mint voucher')
  const retained = tables.cert_passes.find(r => r.privy_user_id === ada && r.course_id === 'webEras')!
  const original = {...retained}
  Object.assign(retained, {source:'backfill-cert',score:null,of_total:null})
  ok((await issueCert(memDb,ada,'ada','section-1')).ok, 'existing credential history remains readable')
  const pending = resOf()
  await certVoucher({chain:'base',course:'section-1',certId:section.row.cert_id,to:'0x000000000000000000000000000000000000000A'}, pending.res, memDb as never, ada,'ada',async()=>['0x000000000000000000000000000000000000000A'])
  ok(pending.o.code===403 && !pending.o.body.signature && Array.isArray(pending.o.body.missing), 'missing verified completion does not authorize a new mint')
  Object.assign(retained, original)
  const sw = resOf()
  await certVoucher({ chain: 'base', course: 'section-1', certId: section.row.cert_id, to: '0x000000000000000000000000000000000000000B' }, sw.res, memDb as never, ada, 'ada', async () => ['0x000000000000000000000000000000000000000A'])
  ok(sw.o.code === 403 && /not linked/.test(String(sw.o.body.error)), 'section voucher still refuses a wallet not linked to the account')
  delete process.env.VITE_CERT_NFT_BASE; delete process.env.CERT_SIGNER_PRIVATE_KEY
}
globalThis.fetch = originalFetch

// Certificate exam (api/_certExam.ts): graded on the server, a pass ticket for the voucher
{
  const { EXAM_BANK } = await import('../api/_certExamBank.ts')
  const { COURSES } = await import('../src/courses.ts')
  const mirror = COURSES.every((c) => JSON.stringify(EXAM_BANK[c.id]) === JSON.stringify(c.questions.map((q) => [q.prompt, q.choices, q.answer]))) && Object.keys(EXAM_BANK).length === COURSES.length
  ok(mirror, `api/_certExamBank.ts matches the lessons (${COURSES.length} courses); rerun scripts/gen-cert-exam.ts if not`)
  const { startExam, gradeExam, checkTicket, passMark, renewPass } = await import('../api/_certExam.ts')
  delete process.env.CERT_NEAR_SIGNER_KEY; delete process.env.CERT_SIGNER_PRIVATE_KEY; delete process.env.CERT_EXAM_KEY
  const off = startExam('amina', 'spot')
  ok(!off.ok && off.status === 503, 'no signer key: exams are honestly off')
  process.env.CERT_EXAM_KEY = 'test-only-exam-key'
  const t0 = Date.parse('2026-11-15T12:00:00Z')
  const renewed = await renewPass(memDb, 'did:privy:amina', 'amina', 'spot', t0)
  ok(checkTicket('amina', 'spot', renewed, t0).ok, 'stored graded pass renews the owner’s ticket')
  ok(!await renewPass(memDb, 'did:privy:other', 'other', 'spot', t0), 'no renewal without a server record')
  ok(!await renewPass(memDb, 'did:privy:amina', 'amina', 'risk', t0), 'a different lesson cannot renew this ticket')
  const { lessonAnswers } = await import('../src/certExam.ts')
  for (const course of COURSES) {
    const paper = startExam('amina', course.id, t0)
    if (!paper.ok) throw Error('Missing course paper')
    const picks = course.questions.map(q => q.answer)
    const reordered = lessonAnswers(course.questions, picks, paper.paper.questions)
    const result = gradeExam('amina', course.id, paper.paper.token, reordered, t0)
    ok(result.ok && result.result.score === picks.length, 'lesson choices survive shuffling: ' + course.id)
    ok(lessonAnswers(course.questions, [], paper.paper.questions) === null, 'missing choices rejected: ' + course.id)
  }
  const s1 = startExam('Amina', 'spot', t0)
  ok(s1.ok && s1.paper.questions.length === EXAM_BANK.spot!.length, 'paper has every question of the course')
  ok(s1.ok && !/"answer"|,\s*\d+\]\]/.test(JSON.stringify(s1.paper.questions)), 'paper carries no answers')
  ok(passMark(3) === 3 && passMark(4) === 3 && passMark(5) === 4 && passMark(8) === 6, 'pass mark: three in four, rounded up')
  if (s1.ok) {
    const right = s1.paper.questions.map((q) => { const b = EXAM_BANK.spot!.find((x) => x[0] === q.prompt)!; return q.choices.indexOf(b[1][b[2]]!) })
    const g = gradeExam('amina', 'spot', s1.paper.token, right, t0 + 60_000)
    ok(g.ok && g.result.passed && g.result.score === right.length && typeof g.result.ticket === 'string', 'right answers pass and earn a ticket')
    const ticket = g.ok ? g.result.ticket : ''
    ok(checkTicket('amina', 'spot', ticket, t0 + 120_000).ok, 'ticket is accepted for the same player and course')
    ok(!checkTicket('bola', 'spot', ticket, t0 + 120_000).ok, 'ticket is refused for another player')
    ok(!checkTicket('amina', 'risk', ticket, t0 + 120_000).ok, 'ticket is refused for another course')
    ok(!checkTicket('amina', 'spot', ticket, t0 + 31 * 60_000 + 60_000).ok, 'ticket expires after 30 minutes')
    ok(!checkTicket('amina', 'spot', String(ticket).replace(/^(.{4})(.)/, (_, a, c) => a + (c === 'x' ? 'y' : 'x')), t0 + 120_000).ok, 'a tampered ticket is refused')
    ok(!checkTicket('amina', 'spot', undefined, t0).ok, 'no ticket, no voucher')
    const wrong = right.map((k, i) => (i === 0 || i === 1 ? (k + 1) % s1.paper.questions[i]!.choices.length : k))
    const w = gradeExam('amina', 'spot', s1.paper.token, wrong, t0 + 60_000)
    ok(w.ok && !w.result.passed && !w.result.ticket && w.result.missed.length === 2, 'two wrong answers fail with no ticket, and say which')
    ok(!gradeExam('bola', 'spot', s1.paper.token, right, t0 + 60_000).ok, "another player cannot hand in this paper")
    ok(!gradeExam('amina', 'spot', s1.paper.token, right, t0 + (s1.paper.seconds + 5) * 1000).ok, 'a paper handed in after the time limit is refused')
    ok(!gradeExam('amina', 'spot', s1.paper.token, right.slice(1), t0 + 60_000).ok, 'every question must be answered')
  }
  delete process.env.CERT_EXAM_KEY
}

// Base Builder Code on the certificate mint (src/builderCode.ts)
{
  const { Attribution } = await import('ox/erc8021')
  const { BUILDER_CODE, BUILDER_SUFFIX, withBuilderCode } = await import('../src/builderCode.ts')
  ok(Attribution.toDataSuffix({ codes: [BUILDER_CODE] }) === `0x${BUILDER_SUFFIX}`, 'builder code suffix matches the ERC-8021 encoding')
  ok(withBuilderCode('0xabcd').endsWith(BUILDER_SUFFIX) && withBuilderCode('0xabcd').startsWith('0xabcd'), 'mint calldata keeps its arguments and ends with the builder code')
}


const { WORLDS, campusDisplaySections, campusTopics, campusTopicLessons, sectionCredential, sectionCredentials, missingSectionLessons } = await import('../src/campusSections.ts')
const careerSection = sectionCredential('section-career-web3')!
ok(campusDisplaySections.map(w => w.title).join('|') === 'The Internet|Blockchain|Blockchain Layers and Uses|Careers in Web3|The Scam That Taught Me|Wallet Basics', 'existing certificate sections retain order; Wallet Basics is appended')
ok(sectionCredentials.filter(s => s.world === 5 || s.world === 6).length === 1 && sectionCredential('section-5')?.retired && sectionCredential('section-6')?.retired, 'Careers in Web3 replaces two older section awards without removing their definitions')
ok(sectionCredential('section-7')?.required.join('|') === 'wallets|custody|explorer|solCheck|records', 'Wallet Basics certificate requires all five lessons')
const careerSkills = Object.fromEntries(careerSection.required.map(id => [id, { passed: true }]))
ok(canonicalCert({ name: 'Amina', skills: careerSkills }, 'amina', careerSection.id).ok, 'combined certificate accepts the completed section')
ok(missingSectionLessons(careerSection.id, { ...careerSkills, memes: undefined })?.includes('memes') && !canonicalCert({name:'Amina', skills:{...careerSkills,memes:undefined}}, 'amina',careerSection.id).ok, 'combined certificate requires the former Career lessons too')

const topics = new Map(campusTopics.map(topic => [topic.title, campusTopicLessons(topic)]))
const originalLessons = WORLDS.flatMap(w => [...w.missions, ...(w.boss ? [w.boss] : []), ...(w.extra?.missions ?? [])])
const shownLessons = [...topics.values()].flat()
ok(topics.get('Wallet Basics')?.join('|') === 'wallets|custody|explorer|solCheck|records' && !topics.get('The Scam That Taught Me')?.includes('wallets'), 'wallets have an independent Campus topic')
ok([...topics.keys()].join('|') === 'The Internet|Blockchain|Careers in Web3|Trading|Wallet Basics|The Scam That Taught Me', 'Campus topic layout merges Blockchain and gives Trading its own topic')
ok(new Set(shownLessons).size === shownLessons.length && [...shownLessons].sort().join() === [...originalLessons].sort().join(), 'topic reorganization preserves every course exactly once')
ok(['layers','apps','stables','nfts','daos','carbon'].every(id => topics.get('Blockchain')?.some(x => x === id)) && ['spot','risk','memes','marketCaps','flowRead','topDown','cycleRisk'].every(id => topics.get('Trading')?.some(x => x === id)), 'applications and the marked trading lessons stay with their subjects')

// Test-only account and in-memory DB. A new section cannot issue from a client-edited save alone.
const sectionTestUser='did:privy:fixture-section', sectionTestHandle='fixture_section'
const sectionSkills=Object.fromEntries(sectionCredential('section-1')!.required.map(id=>[id,{passed:true}]))
tables.players.push({privy_user_id:sectionTestUser,username:sectionTestHandle})
tables.player_progress.push({privy_user_id:sectionTestUser,save:{name:'Synthetic test fixture',skills:sectionSkills,activities:[]}})
const beforeSection=await issueCert(memDb,sectionTestUser,sectionTestHandle,'section-1')
ok(!beforeSection.ok&&beforeSection.status===403&&beforeSection.missing?.length===3,'section cannot issue without all three server-graded checks')
for(const lesson of sectionCredential('section-1')!.required)await recordExamPass(memDb,sectionTestUser,sectionTestHandle,lesson,4,4)
const sectionIssued=await issueCert(memDb,sectionTestUser,sectionTestHandle,'section-1')
ok(sectionIssued.ok&&sectionIssued.row.course_id==='section-1','verified section issues in isolated fixture only')
if(sectionIssued.ok){
  const found=await call({kind:'verify',id:sectionIssued.row.serial})
  const body=JSON.parse(String(found.body));ok(found.code===200&&body.status==='record_found'&&body.scope==='section'&&body.requirements.length===3,'section serial reports three required lessons without claiming accreditation or mint')
  ok(!('username' in body)&&!('player_name' in body),'public verifier does not return private identity')
  const again=await issueCert(memDb,sectionTestUser,sectionTestHandle,'section-1');ok(again.ok&&again.row.cert_id===sectionIssued.row.cert_id,'section issuance remains idempotent')
}
const { isCoursePassLabel } = await import('../src/courseTitleHistory.ts')
ok(isCoursePassLabel('apps','Blockchain Applications','Passed Run a tiny town: Web3 apps') && isCoursePassLabel('agents','AI Agents','Passed Agents'), 'renamed lessons recognize prior passes under original titles')

console.log(`cert: ${pass} passed, ${fail} failed`)
if (fail) process.exit(1)
