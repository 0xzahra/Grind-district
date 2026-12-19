// Preview robots use a verified session, never a caller-supplied email, wallet, or player row.
import { createHash } from 'node:crypto'
const digest = (v: string) => createHash('sha256').update(v).digest('hex')
export function robotOwnerKey(app: string, subject: string): string | null {
  if (!app || !/^did:privy:[a-zA-Z0-9_-]{1,128}$/.test(subject)) return null
  return 'previewprivy:' + digest(app + '\0' + subject)
}
export function previewLabel(id: string): string { return 'Robot-' + digest('robot-label:' + id).slice(0,12) }
export const verifiedOwner = (key: unknown) => typeof key === 'string' && /^previewprivy:[a-f0-9]{64}$/.test(key)
export async function verifyPreviewOwner(token: string): Promise<string | null> {
  if (!token || token.length > 8192 || token.startsWith('gda_')) return null
  // Use the existing, maintained SDK and require the dedicated preview app. No production fallback.
  const app = process.env.GD_TEST_AGENTS_PRIVY_APP_ID, secret = process.env.GD_TEST_AGENTS_PRIVY_SECRET
  if (!app || !secret || app !== process.env.VITE_PRIVY_APP_ID) return null
  const { PrivyClient } = await import('@privy-io/server-auth')
  try { const claims = await new PrivyClient(app, secret).verifyAuthToken(token)
    return robotOwnerKey(app, claims.userId)
  } catch { return null }
}
