# Market catalog (Studio preview)
The Playground uses the existing CoinGecko proxy and free/demo configuration. The full active list is fetched lazily from /coins/list, cached for six hours at the server/edge/client, and searched locally by name, symbol or unique CoinGecko ID. Lists are paged 40 at a time. Individual USD quotes and OHLC are loaded on demand; unavailable prices are never fabricated for new catalog assets.

Chart Lab supports real catalog OHLC in CoinGecko's 30-minute and 4-hour resolutions; daily bars are formed only from six aligned complete 4-hour bars. Unsupported timeframe controls are disabled for these assets; CoinGecko OHLC has no volume. Existing supported exchange-pair charts and independent fictional drills and Market Evidence scenarios remain intact. Intrabar replay is a simulation, not actual tick history.

Spot/Perps and DeFi use selected reference prices to seed play-money scenarios, not actual exchange order books or availability. Catalog LPs, staking and collateral options are explicitly hypothetical; yield, fees, LTV and funding are model assumptions. Wallet, token creation and venue lessons can browse all catalog assets without changing network-specific training tokens or claiming every coin is supported by every blockchain. No real funds, signatures or live orders.

Reference: https://docs.coingecko.com/demo/reference/coins-list and https://docs.coingecko.com/demo/reference/coins-id-ohlc.
