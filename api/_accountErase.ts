import type { SupabaseClient } from '@supabase/supabase-js'
import { BUCKET as DM_BUCKET } from './_dmMedia.js'

// Sequential, checked cleanup. Keep the player row until all dependent
// deletions succeed; if identity deletion fails afterwards, the authenticated
// endpoint can retry with no player row. Never accept a username from a client.
export async function erasePlayerData(
  db: SupabaseClient, userId: string, username: string | null,
  removeIdentity: () => Promise<void>,
): Promise<void> {
  if (!userId) throw new Error('missing account')
  if (username !== null && !/^[a-z0-9_]{3,16}$/.test(username)) throw new Error('invalid stored username')
  const checked = async (operation: PromiseLike<{ error: unknown }>) => {
    const result = await operation
    if (result.error) throw new Error('data cleanup failed')
  }
  for (const table of ['player_progress', 'player_grants', 'cert_passes', 'reward_wallets', 'wallets']) {
    await checked(db.from(table).delete().eq('privy_user_id', userId))
  }
  if (username) {
    for (const table of ['certificates', 'public_profiles']) {
      await checked(db.from(table).delete().eq('username', username))
    }
    await checked(db.from('messages').delete().or(`sender.eq.${username},recipient.eq.${username}`))
    await checked(db.from('message_blocks').delete().or(`blocker.eq.${username},blocked.eq.${username}`))
    await checked(db.from('referrals').delete().or(`invitee_username.eq.${username},inviter_username.eq.${username}`))
    const bucket = db.storage.from(DM_BUCKET)
    // Remove each first page before listing again; offset pagination would skip
    // files as they disappear. Refuse success if the bounded sweep is exhausted.
    for (let page = 0; ; page++) {
      const list = await bucket.list(username, { limit: 1000 })
      if (list.error) {
        const error = list.error as { statusCode?: string | number; message?: string }
        // A bucket not yet created contains no media. Other failures must
        // remain failures, not be mistaken for an empty listing.
        if (String(error.statusCode) === '404' && /bucket not found/i.test(error.message ?? '')) break
        throw new Error('media listing failed')
      }
      if (!list.data) throw new Error('media listing failed')
      if (!list.data.length) break
      if (page >= 20) throw new Error('media cleanup incomplete')
      const files = list.data.filter(f => f.id && f.name).map(f => `${username}/${f.name}`)
      // Uploads are stored directly under the username. An unexpected folder
      // needs manual review rather than silently leaving data behind.
      if (files.length !== list.data.length) throw new Error('unexpected media folder')
      const removed = await bucket.remove(files)
      if (removed.error) throw new Error('media removal failed')
    }
  }
  await checked(db.from('players').delete().eq('privy_user_id', userId))
  await removeIdentity()
}
