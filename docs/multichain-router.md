# Certificate router (single source of truth)

The code version of this page is `src/chains/router.ts` (typed, no secrets, used by the game and the server).
If this page and that file disagree, the file wins and this page gets fixed.

Certificates are minted on **Base mainnet only**. There is no chain picker.

## Routes

| Route | Network | Contract | Standard | Wallet | Gas | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `base` | Base mainnet (8453) | `0xBEC44b497b5D4696644A5ad581804476CB20808f` (`VITE_CERT_NFT_BASE`) | ERC-721 soulbound (ERC-5192), EIP-712 voucher | Privy EVM | Player pays; Builder Code `bc_ke1fy1yi` on the calldata; CDP Paymaster built but off | **Live** |
| `base-eas` | Base mainnet | EAS predeploy `0x4200…0021`, schema uid in `CERT_EAS_SCHEMA_UID` | EAS delegated attestation, alongside the NFT | Privy EVM | Player pays; Builder Code on the calldata | **Built, off** (schema not registered) |
| `near-legacy` | NEAR (legacy) | `VITE_CERT_NFT_NEAR` | NEP-171 soulbound | none | none | **Read-only.** Certificates minted on NEAR earlier still show on their public page and in the mint panel. Nothing new is minted. |

### Retired

- The certificate contracts on OP Mainnet, Arbitrum One, Robinhood Chain, Polygon PoS and BNB Chain are retired. Their
  owner was a deployer wallet that is no longer safe. The game never offers them, signs for them or trusts their
  records again (`RETIRED_CERT_CONTRACTS`), whatever the env says.
- NEAR minting (testnet and mainnet) and the Solana devnet certificate record are no longer offered. The NEAR
  contract is read only for legacy display.
- The Base Sepolia switch (`VITE_CERT_NFT_BASE_CHAIN=84532`) is gone: the server signs for chain 8453 only.

## Wallet model

- **Base:** the player's Privy embedded wallet. The server signs a voucher only for a wallet linked to the player's
  Privy account. The voucher names the chain id and contract, so it cannot be replayed elsewhere.

## How a mint is gated

1. The player passes the course in the game and then the short certificate exam, graded on the server. The pass is
   recorded in `cert_passes` and the player gets a short-lived pass ticket.
2. `POST /api/profile?op=cert-voucher` (`api/_certMint.ts`) checks sign-in, the server certificate record, the
   pass ticket, that the wallet is the player's own, and that this username and course is not minted yet. Any chain
   other than Base is refused. Only then does it sign a voucher for the Base contract.
3. The contract checks the voucher signature, the contract it names, the receiver and the expiry, and mints at most
   one certificate per username and course. Tokens cannot be transferred or approved.

## Environment

| Variable | Where | Meaning |
| --- | --- | --- |
| `VITE_CERT_NFT_BASE` | build + server | Base certificate contract |
| `CERT_SIGNER_PRIVATE_KEY` | server only | EVM voucher signer for Base (also the EAS attester) |
| `CERT_BASE_RPC` | server | Optional Base RPC override (server reads only) |
| `VITE_CERT_NFT_NEAR` | build + server | Legacy NEAR certificate contract, read only |
| `CERT_NEAR_RPC` | server | Optional RPC override for the legacy NEAR read |
| `CERT_EAS`, `CERT_EAS_SCHEMA_UID` | server | EAS on Base: both needed; the uid must equal the uid of `CERT_EAS_SCHEMA` |
| `VITE_GASLESS`, `CDP_PAYMASTER_URL` | build / server | CDP Paymaster gas-free route (both needed). Off |

No longer read by the code (safe to remove from Vercel once the owner confirms): `VITE_CERT_NFT_ARBITRUM`,
`VITE_CERT_NFT_OPTIMISM`, `VITE_CERT_NFT_ROBINHOOD`, `VITE_CERT_NFT_POLYGON`, `VITE_CERT_NFT_BSC`, `CERT_RPC_*`,
`VITE_CERT_NFT_BASE_CHAIN`, `VITE_CERT_NFT_NEAR_MAINNET`, `CERT_NEAR_MAINNET_RPC`, `VITE_CERT_SOLANA_PROGRAM`,
`CERT_SOLANA_SIGNER_KEY`, `CERT_SOLANA_AUTO`, `CERT_SOLANA_CLUSTER`, `CERT_SOLANA_RPC`. `CERT_NEAR_SIGNER_KEY` is no
longer used for NEAR vouchers, but `api/_certExam.ts` still falls back to it for exam tickets when `CERT_EXAM_KEY` is
unset, so set `CERT_EXAM_KEY` before removing it.

## Turning a route on

- **EAS on Base:** register `CERT_EAS_SCHEMA` (revocable, no resolver) on the Base SchemaRegistry `0x4200…0020`, then
  set `CERT_EAS=1` and `CERT_EAS_SCHEMA_UID`. The voucher response then also carries a signed `attestByDelegation`
  request with the Builder Code appended; the game still needs a step to send it.
- **CDP Paymaster:** set `CDP_PAYMASTER_URL` (server) and build with `VITE_GASLESS=1`.

## Rollback

The route is switched by env: unset the variable and redeploy (or promote the previous deployment in Vercel).
Contracts are never redeployed over: `grinddistrict-passport.testnet` is left as it is. Certificates already minted
stay valid on their own chain.
