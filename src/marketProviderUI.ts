// Build switches explicitly with the server. In the isolated market-continuity
// preview the CoinGecko integration is not used or relabeled as another feed.
export const marketContinuity=typeof __MARKET_CONTINUITY__!=='undefined'&&__MARKET_CONTINUITY__
export const marketSource=marketContinuity?'CoinLore':'CoinGecko'
export const marketCredit=marketContinuity?'Data provided by CoinLore':'Data by CoinGecko API'
export const marketCreditUrl=marketContinuity?'https://www.coinlore.com/':'https://www.coingecko.com/en/api'
