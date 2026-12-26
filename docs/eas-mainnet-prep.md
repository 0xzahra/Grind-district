# Earned course proofs: Base mainnet preparation (disabled)

Prepared 26 December 2026 on branch `eas-mainnet-prep`, based on `main` at `388c26a`. This complements the existing certificate mint and CV. It does not replace either, and it is not wired into any API route, the mint, or the CV. Nothing here was deployed to production.

## Base Sepolia status (read-only check, 26 December 2026)

- Chain 84532. EAS `0x4200000000000000000000000000000000000021` and Schema Registry `0x4200000000000000000000000000000000000020` are deployed. The domain separator matches `EAS` / `1.3.0` / 84532.
- Schema UID `0xdb007b484dd5d64d0e12d1d1ad9b200517eead6d4c87c509f2ceb5e65a8aef33` is registered, revocable, zero resolver, schema `bytes32 credentialHash,string courseId,uint64 issuedAt`. [Registration transaction](https://sepolia.basescan.org/tx/0xef62dd8026beb343761db84b0075b6c72da1028ffa0e3fdbf4feffdf2525ab45). [Schema on the EAS explorer](https://base-sepolia.easscan.org/schema/view/0xdb007b484dd5d64d0e12d1d1ad9b200517eead6d4c87c509f2ceb5e65a8aef33).
- The dedicated preview test issuer `0xea1e6b235e7e769A0c8Be3d917af9E411a0dCA24` has sent two Base Sepolia transactions: the schema registration, and a 0.001 test-ETH transfer. Its EAS nonce is 0. The EAS explorer lists no attestations for this schema and none by this issuer.

## Authenticated earned-certificate test on Base Sepolia: not completed

The public test needs all of the following, and none of them was available without a transaction or a key this preparation must not use:

1. A signed-in Grind District account that has actually finished every required server-graded lesson of a Campus section and owns that issued certificate. No certificate was fabricated.
2. That learner's explicit consent, and their linked EVM wallet signing and sending `attestByDelegation` on Base Sepolia. The server only prepares the delegated request; the learner's wallet submits it.
3. For revocation, a transaction signed by the test issuer key `CERT_EAS_TEST_ISSUER_KEY`, which exists only as a Vercel secret for Preview on `studio-redesign`. That key was not read or used.

No public Base Sepolia transaction was submitted.

Local-only checks (fresh Anvil, no public transaction, synthetic fixtures labelled never issued):

- Existing `tests/eas-test-proof.check.mts` passed.
- Existing `tests/eas-fork.check.mts` on Base Sepolia EAS runtime: schema registration, delegated attestation, receipt verification, revocation, and rejection of the revoked proof.
- Replay: resubmitting the same signed delegated request was rejected after the issuer nonce advanced from 1 to 2. A newly signed request for the same credential and recipient was accepted as a second, different attestation. EAS prevents replaying one signed request, but the app has no duplicate-proof check yet. A duplicate policy was still needed before production; it is now prepared below (Duplicate-proof prevention).

## Base mainnet (read-only check, 26 December 2026)

- Chain 8453. Official Base predeploys, listed in the [Base predeploy specification](https://docs.base.org/specifications/base-protocol/execution/predeploys) and the [EAS contract list](https://docs.attest.org/docs/quick--start/contracts): EAS `0x4200000000000000000000000000000000000021`, Schema Registry `0x4200000000000000000000000000000000000020`. Both have code. [EAS on BaseScan](https://basescan.org/address/0x4200000000000000000000000000000000000021), [Schema Registry on BaseScan](https://basescan.org/address/0x4200000000000000000000000000000000000020).
- Domain separator `0x6c7caf493ff74dde1783161593c0911e74bb65fce09f90837a991e7282d9e71c` matches `EAS` / `1.3.0` / 8453.
- The identical schema is **not registered** on Base mainnet. `getSchema` returns an empty record, and the [EAS explorer](https://base.easscan.org/schema/view/0xdb007b484dd5d64d0e12d1d1ad9b200517eead6d4c87c509f2ceb5e65a8aef33) has no schema for this UID.
- Expected UID, identical to Base Sepolia because the UID does not include the chain: `0xdb007b484dd5d64d0e12d1d1ad9b200517eead6d4c87c509f2ceb5e65a8aef33`.

### Unsigned registration transaction, for approval only

- To: `0x4200000000000000000000000000000000000020`
- Method: `register(string schema, address resolver, bool revocable)`
- Arguments: `"bytes32 credentialHash,string courseId,uint64 issuedAt"`, `0x0000000000000000000000000000000000000000`, `true`
- Value: 0
- Calldata: `0x60d7a2780000000000000000000000000000000000000000000000000000000000000060000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000010000000000000000000000000000000000000000000000000000000000000036627974657333322063726564656e7469616c486173682c737472696e6720636f7572736549642c75696e74363420697373756564417400000000000000000000`
- Estimated gas: 146,744 (eth_estimateGas on Base mainnet). At the gas price observed on 26 December 2026 (0.006 gwei) plus the L1 data fee, the total is about 0.00000088 ETH, roughly $0.0014 at about $1,556 per ETH. Gas prices change.
- Not submitted. Needs Zahra's approval, and a funded sender that is not the production certificate owner Safe unless she chooses it.

### Production issuer

A separate production issuer is required. It must not be the certificate mint signer, and it must not be the Base Sepolia test issuer `0xea1e6b235e7e769A0c8Be3d917af9E411a0dCA24`. No production issuer has been created, because creating one means generating and storing a new key. The prepared gate reads a public issuer address from `CERT_EAS_MAINNET_ISSUER_ADDRESS` and rejects the Sepolia test issuer and the mint signer.

With delegated attestations the learner's wallet submits the proof and pays that gas, as in the Sepolia preview. On the local mainnet runtime an attestation used about 325,543 gas and a revocation about 72,856 gas. Who pays, and whether the issuer ever submits directly, is still Zahra's decision.

## Privacy

The on-chain data is `credentialHash`, `courseId` and `issuedAt`. `credentialHash = keccak256(UTF8("grinddistrict:eas:credential:v2:" + certId))`. No name, username, email, raw certificate ID, serial or certificate link is encoded. The recipient wallet is public, and someone who already holds the certificate can match the commitment. The older adapter schema in `api/_certEas.ts` (`string username,string courseId,string courseTitle,string certId,string serial,uint64 issuedAt`) stays off and is not used here.

## Code

- `api/_certEasMainnet.ts`: mainnet constants, unsigned registration plan, schema matcher, and gates. `EAS_MAINNET_ISSUANCE_ENABLED` is `false`, so `easMainnetIssuer` always returns null and `prepareMainnetProof` always refuses. Not imported by any route.
- `tests/eas-mainnet-prep.check.mts`: offline checks of the identical schema and UID, the mainnet domain, the unsigned registration plan, the disabled gate and the privacy encoding.
- The existing mint, CV, and Base Sepolia preview code are unchanged.

## Still needs Zahra

1. An authenticated, consented earned-certificate test on Base Sepolia, submitted by the learner's own wallet, then receipt verification.
2. Approval to revoke that test attestation with the test issuer, to verify revocation on the public test network.
3. Review and approve the prepared duplicate-proof policy below, and approve applying its migration.
4. Approval of the exact mainnet schema registration transaction, the sender, and its gas.
5. Creation and approval of a separate production issuer, and who pays gas.
6. Approval of production activation. Mainnet issuance stays disabled until then.

## Duplicate-proof prevention (prepared 26 December 2026, not wired, not applied)

Policy: one course proof per credential commitment per chain, whatever recipient wallet submits it. The deterministic key is `keccak256(abi.encode(chainId, schemaUid, credentialHash))`, where `credentialHash` is the existing commitment `keccak256("grinddistrict:eas:credential:v2:" + certId)`.

- `api/_certEasDuplicate.ts`: `prepareProofOnce(store, { credential, network, knownAttestations })`. The first request atomically claims the key and returns the unsigned proof data (`outcome: 'prepared'`). Any later or concurrent request for the same commitment returns `outcome: 'duplicate'` with the existing record and reason `in-progress`, `already-issued`, or `already-attested-onchain` (when a known active attestation for the commitment is supplied). A revoked prior on-chain attestation does not block. `confirmProofIssued` records the attestation UID idempotently. `releaseReservation` frees only a reservation that was never submitted, so a learner can retry.
- Base mainnet requests are refused with `MainnetIssuanceDisabledError` while `EAS_MAINNET_ISSUANCE_ENABLED` is false, and nothing is stored.
- Records hold only the key, commitment, public `courseId`, `issuedAt`, chain, status and attestation UID. No name, email, username or raw certificate ID.
- `supabase/migrations/20261226130000_eas_credential_proofs.sql`: table with `PRIMARY KEY (proof_key)` and `UNIQUE (chain_id, schema_uid, credential_hash)`, RLS on, service role only. Prepared only, not applied to any database.
- Not imported by any route, the certificate mint, the CV, or the Base Sepolia preview path. Wiring it into issuance is a later reviewed change.
- `tests/eas-duplicate-proof.check.mts`: offline checks for first request, repeats, 25 concurrent calls, release and retry, on-chain duplicates, the mainnet refusal, and zero PII.
