// The GrindLedger operator wallet that credits top-ups. Underscore = not a Vercel function.
// The address comes only from LEDGER_OPERATOR_ADDRESS (no default in code). While it is missing or invalid, or the
// server's operator key does not belong to it, top-ups are refused with "operator not configured" instead of
// failing later. Never logs or returns the key; only the address comparison result is used.
import { privateKeyToAccount } from 'viem/accounts'

type Env = Record<string, string | undefined>
const ZERO = /^0x0{40}$/

/** The configured operator address (lower case), or null while LEDGER_OPERATOR_ADDRESS is unset or invalid. */
export function ledgerOperatorAddress(env: Env = process.env): `0x${string}` | null {
  const a = String(env.LEDGER_OPERATOR_ADDRESS ?? '').trim().toLowerCase()
  return /^0x[0-9a-f]{40}$/.test(a) && !ZERO.test(a) ? (a as `0x${string}`) : null
}

/** Ready only when the address is set and the operator key on the server belongs to that address. */
export function ledgerOperatorStatus(env: Env = process.env): { configured: true; key: `0x${string}` } | { configured: false } {
  const addr = ledgerOperatorAddress(env)
  const key = String(env.GRIND_OPERATOR_KEY ?? '').trim()
  if (!addr || !/^0x[0-9a-fA-F]{64}$/.test(key)) return { configured: false }
  try {
    if (privateKeyToAccount(key as `0x${string}`).address.toLowerCase() !== addr) return { configured: false }
  } catch { return { configured: false } }
  return { configured: true, key: key as `0x${string}` }
}

export const OPERATOR_NOT_CONFIGURED = 'operator not configured'
