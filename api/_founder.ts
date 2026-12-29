import { PrivyClient } from '@privy-io/server-auth'
import { collectPublicStats } from './_stats.js'
import { collectFunnel } from './_funnel.js'
import { previewJourney, previewTotals } from './_previewStats.js'

type Linked = { type: string; address?: string | null; email?: string | null; verifiedAt?: Date | string | number | null; firstVerifiedAt?: Date | string | number | null; latestVerifiedAt?: Date | string | number | null }
type Identity = { id: string; linkedAccounts: Linked[] }
export function founderIdentityAllowed(user: Identity, email: string): boolean {
  const expected = email.trim().toLowerCase()
  if (!expected) return false
  return user.linkedAccounts.some(a => {
    const verified = a.latestVerifiedAt ?? a.verifiedAt ?? a.firstVerifiedAt
    const found = a.type === 'email' ? a.address : a.type === 'google_oauth' ? a.email : undefined
    return !!verified && Number.isFinite(new Date(verified).getTime()) && new Date(verified).getTime() > 0 && typeof found === 'string' && found.trim().toLowerCase() === expected
  })
}
type Req = { method?: string; headers?: Record<string, string | string[] | undefined> }
type Res = { status(n: number): { json(b: unknown): void }; setHeader?: (k: string, v: string) => void }
export async function founderHandler(op: string, req: Req, res: Res) {
  res.setHeader?.('Cache-Control', 'private, no-store, max-age=0')
  res.setHeader?.('Vary', 'Authorization')
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET only' })
  const email = process.env.GD_FOUNDER_EMAIL?.trim()
  const id = process.env.PRIVY_APP_ID ?? process.env.VITE_PRIVY_APP_ID
  const secret = process.env.PRIVY_APP_SECRET
  const auth = req.headers?.authorization
  if (!email || !id || !secret || typeof auth !== 'string' || !/^Bearer\s+\S+$/i.test(auth)) return res.status(401).json({ error: 'Access unavailable' })
  try {
    const privy = new PrivyClient(id, secret)
    const { userId } = await privy.verifyAuthToken(auth.replace(/^Bearer\s+/i, ''))
    const user = await privy.getUser(userId)
    if (!user || user.id !== userId || !founderIdentityAllowed(user, email)) return res.status(403).json({ error: 'Access unavailable' })
  } catch { return res.status(401).json({ error: 'Access unavailable' }) }
  if (op === 'founder-access') return res.status(200).json({ allowed: true })
  try {
    const [totals, funnel] = process.env.VERCEL_ENV === 'preview'
      ? await Promise.all([previewTotals(), previewJourney(14)])
      : await Promise.all([collectPublicStats(), collectFunnel(14)])
    if (!totals || !funnel || 'error' in totals || 'error' in funnel) return res.status(503).json({ error: 'Analytics unavailable' })
    const journey = 'steps' in funnel ? {
      firstSessions: funnel.firstSessions,
      steps: funnel.steps.map(s => ({ id: s.id, label: s.label, reached: s.reached, pct: s.pct })),
      retention: { d1: funnel.retention.d1, d7: funnel.retention.d7, d30: funnel.retention.d30 },
      generatedAt: funnel.generatedAt, windowDays: funnel.windowDays,
    } : {
      firstSessions: funnel.firstSessions,
      steps: Object.entries(funnel.reached).map(([id, reached]) => ({ id, label: ({ enter_city: 'Entered the city', lesson_start: 'Started a lesson', lesson_complete: 'Passed a lesson', cv_seen: 'Saw CV or certificate' } as Record<string,string>)[id] ?? id, reached, pct: typeof reached === 'number' && typeof funnel.firstSessions === 'number' && funnel.firstSessions > 0 ? reached / funnel.firstSessions * 100 : null })),
      retention: null, generatedAt: funnel.generatedAt, windowDays: funnel.windowDays,
    }
    // Explicit aggregate fields only; no user, wallet, referral identity or spend records.
    return res.status(200).json({
      totals: { visitors: totals.visitorsAll, accounts: totals.registered, learners: totals.learners, lessons: totals.lessonsPassed, certificates: totals.certificates, baseMints: totals.baseSource === 'unavailable' ? null : totals.mintsBase },
      journey, preview: process.env.VERCEL_ENV === 'preview',
    })
  } catch { return res.status(503).json({ error: 'Analytics unavailable' }) }
}
