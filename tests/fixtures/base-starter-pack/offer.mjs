// Isolated proof only. Not imported by Vite, /api or the real wallet.
export const fixtureMode = 'isolated-starter-pack-v1'
export const packageId = 'base-native-usdc-starter-v1'
export const orderLifeMs = 15 * 60_000
const subtotalMicro = 5_000_000
const feeBps = 200
const feeMicro = Math.floor(subtotalMicro * feeBps / 10_000)
export const offer = Object.freeze({
  mode: fixtureMode, packageId, paymentNetwork: 'Base Mainnet', chainId: 8453,
  asset: 'native USDC', subtotalMicro, feeBps, feeMicro, totalMicro: subtotalMicro + feeMicro,
  playCredits: 10_000, separateBaseGas: true, testOnly: true,
})
export function verifiedQuote(raw) {
  if (!raw || Object.entries(offer).some(([k, value]) => raw[k] !== value)) return null
  return offer
}
export function displayQuote(raw) {
  const q = verifiedQuote(raw)
  if (!q) return 'Starter pack unavailable. Do not send funds.'
  const usd = micro => '$' + (micro / 1_000_000).toFixed(2)
  return `Synthetic checkout only. Base Mainnet native USDC — Subtotal ${usd(q.subtotalMicro)} + ${usd(q.feeMicro)} (2%) = ${(q.totalMicro / 1_000_000).toFixed(2)} USDC. Base gas is separate. You receive ${q.playCredits.toLocaleString('en-US')} non-withdrawable play credits. No wallet or payment is available here.`
}
