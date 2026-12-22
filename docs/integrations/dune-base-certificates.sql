-- Public onchain query for Dune, Base mainnet, Grind District certificate ERC-721.
-- Verify contract ABI, event signatures and canonical chain before publication.
-- Query is a draft, not an executed dashboard. Zero rows means no matching events,
-- not a failed query. This does not measure learning completion or player retention.
WITH certificate_mints AS (
    SELECT
        date_trunc('day', block_time) AS day,
        tx_hash,
        varbinary_substring(topic2, 13, 20) AS recipient,
        topic3 AS token_id
    FROM base.logs
    WHERE contract_address = 0xBEC44b497b5D4696644A5ad581804476CB20808f
      AND topic0 = 0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef
      AND topic1 = 0x0000000000000000000000000000000000000000000000000000000000000000
      AND topic3 IS NOT NULL
)
SELECT day, count(*) AS mint_events,
       count(DISTINCT token_id) AS distinct_token_ids,
       count(DISTINCT tx_hash) AS mint_transactions,
       count(DISTINCT recipient) AS daily_distinct_wallets
FROM certificate_mints
GROUP BY 1
ORDER BY 1 DESC;
