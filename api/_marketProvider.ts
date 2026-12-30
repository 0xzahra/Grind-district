// One commercial-data continuity switch. Explicit environment or isolated preview;
// no expiry assumptions for a future replacement key, no free CoinGecko key fallback.
export function useCoinLore(env:NodeJS.ProcessEnv=process.env, now=Date.now()):boolean {
 if(env.GD_MARKET_PROVIDER==='coinlore')return true
 if(env.GD_MARKET_PROVIDER==='coingecko'&&env.COINGECKO_PRO_API_KEY){
  const expiry=Date.parse(env.COINGECKO_PRO_EXPIRES_AT??'')
  return Number.isFinite(expiry)&&now>=expiry
 }
 if(env.VERCEL_ENV==='preview'&&env.VERCEL_GIT_COMMIT_REF==='market-continuity')return true
 const expiry=Date.parse(env.COINGECKO_PRO_EXPIRES_AT??'')
 return !env.COINGECKO_PRO_API_KEY||(Number.isFinite(expiry)&&now>=expiry)
}
export const LORE_CREDIT='Data provided by CoinLore'
export const LORE_URL='https://www.coinlore.com/'
