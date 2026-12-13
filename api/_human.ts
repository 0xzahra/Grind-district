import type { SupabaseClient } from '@supabase/supabase-js'

// Developer-side "real human, not a bot" check. A player counts as a verified human only when:
// 1. their account is a Privy user (privy_user_id starts with did:privy:), which means they signed in with an
//    email or social login that Privy verified (guests and NEAR-only sign-ins do not qualify), and
// 2. that Privy user claimed a username (api/claim-username.ts, which verifies the Privy token server-side).
// The username is looked up on the server; nothing the client sends about itself is trusted.
// Bot heuristics with what exists today: Messages already rate-limits sends (8/min, 200/day) and this lookup
// is rate-limited per caller below.
// TODO(Zahra): a real anti-bot service (for example Privy's built-in Cloudflare Turnstile captcha on sign-in,
// switched on in the Privy dashboard, or a separate captcha with its own secret key) needs a setting or key only
// Zahra has. Not added here.
export const PRIVY_PREFIX = 'did:privy:'
export const isPrivyUser = (userId: string | null | undefined): boolean => typeof userId === 'string' && userId.startsWith(PRIVY_PREFIX)

export async function verifiedHuman(db: SupabaseClient, username: string): Promise<boolean> {
  const { data, error } = await db.from('players').select('privy_user_id').ilike('username', username).limit(1)
  if (error || !data?.length) return false
  return isPrivyUser((data[0] as { privy_user_id?: string }).privy_user_id)
}

// Per-instance limiter: at most LIMIT lookups a minute from one caller.
const LIMIT = 90
const hits = new Map<string, { n: number; t: number }>()
export function humanLookupAllowed(caller: string, now = Date.now()): boolean {
  const h = hits.get(caller)
  if (!h || now - h.t > 60_000) { hits.set(caller, { n: 1, t: now }); if (hits.size > 5000) hits.clear(); return true }
  h.n += 1
  return h.n <= LIMIT
}
