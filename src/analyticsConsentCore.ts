// Versioned consent evidence shared by the browser and the two optional ingestion routes.
export const ANALYTICS_NOTICE_VERSION = 1
export type AnalyticsReceipt = { version: number; at: string; choice: 'yes' | 'no' }
export function parseAnalyticsReceipt(value: unknown): AnalyticsReceipt | null {
  if (!value || typeof value !== 'object') return null
  const v = value as Partial<AnalyticsReceipt>
  if (v.version !== ANALYTICS_NOTICE_VERSION || (v.choice !== 'yes' && v.choice !== 'no') || typeof v.at !== 'string') return null
  const time = Date.parse(v.at)
  if (!Number.isFinite(time) || time > Date.now() + 60_000) return null
  return { version: v.version, at: v.at, choice: v.choice }
}
export function acceptedAnalyticsReceipt(value: unknown): AnalyticsReceipt | null {
  const receipt = parseAnalyticsReceipt(value)
  return receipt?.choice === 'yes' ? receipt : null
}
