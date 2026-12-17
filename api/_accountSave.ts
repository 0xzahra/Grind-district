// Optimistic concurrency on the existing player_progress row. Only callers that
// already verified the account may call this with the stable, server-derived ID.
import { randomUUID } from 'node:crypto'
import type { SupabaseClient } from '@supabase/supabase-js'

type WriteResponse =
  | { status: 200; body: { ok: true; saveRevision: string } }
  | { status: 400 | 409 | 428 | 503; body: { error: string } }

const conflict = (): WriteResponse => ({ status: 409, body: { error: 'A newer account save exists. This device did not overwrite it.' } })
const unavailable = (): WriteResponse => ({ status: 503, body: { error: 'Progress sync unavailable. Your previous save was not replaced.' } })

export async function writeAccountSave(
  db: Pick<SupabaseClient, 'from'>, authenticatedUserId: string, save: unknown, expectedRevision: unknown,
): Promise<WriteResponse> {
  // Old tabs can't supply a baseline. Refuse the write rather than let an old
  // browser silently replace the current account. Its local copy stays intact.
  if (expectedRevision !== null && (typeof expectedRevision !== 'string' || !/^(?:v1|[a-f0-9-]{36})$/.test(expectedRevision))) {
    return { status: 428, body: { error: 'Reload the game to sync your account progress.' } }
  }
  if (!save || typeof save !== 'object' || Array.isArray(save) || JSON.stringify(save).length > 262_144) {
    return { status: 400, body: { error: 'Invalid account save.' } }
  }
  const saveRevision = randomUUID()
  const next = { save, version: saveRevision, updated_at: new Date().toISOString() }
  if (expectedRevision === null) {
    // Insert, never upsert: two devices starting at once must not both win.
    const added = await db.from('player_progress').insert({ privy_user_id: authenticatedUserId, ...next })
    if (added.error?.code === '23505') return conflict()
    if (added.error) return unavailable()
  } else {
    // Postgres rechecks this filter after a concurrent row update.
    const changed = await db.from('player_progress').update(next)
      .eq('privy_user_id', authenticatedUserId).eq('version', expectedRevision).select('version').maybeSingle()
    if (changed.error) return unavailable()
    if (!changed.data) return conflict()
  }
  return { status: 200, body: { ok: true, saveRevision } }
}
