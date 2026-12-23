# Earned course proofs — EAS test preview

The optional proof complements the existing certificate and CV. It records a verifiable commitment to an earned Campus section on Ethereum Attestation Service (EAS), not a token, financial asset, or tradeable NFT. The preview does not alter the current Base mainnet mint or player progression.

## Test network and schema

- Network: Base Sepolia (84532); EAS predeploy `0x4200000000000000000000000000000000000021`; Schema Registry `0x4200000000000000000000000000000000000020`.
- Candidate schema: `bytes32 credentialHash,string courseId,uint64 issuedAt`, revocable, zero resolver.
- UID: `0xdb007b484dd5d64d0e12d1d1ad9b200517eead6d4c87c509f2ceb5e65a8aef33`.
- `credentialHash = keccak256(UTF8("grinddistrict:eas:credential:v2:" + certId))`. No raw certificate ID, name, username, email, serial or certificate link is encoded. The opted-in recipient wallet is public; the commitment can be matched by someone who already has the certificate.
- Read-only RPC check on 23 December 2026 verified chain 84532, both deployed contracts, and the EIP-712 domain separator. The schema is now **registered on public Base Sepolia** and the registry record exactly matches the expected UID, revocable=true, zero resolver and schema string. [Registration transaction](https://sepolia.basescan.org/tx/0xef62dd8026beb343761db84b0075b6c72da1028ffa0e3fdbf4feffdf2525ab45), block 75418641. Dedicated preview test issuer: `0xea1e6b235e7e769A0c8Be3d917af9E411a0dCA24`. No real learner credential has been fabricated or issued.

Use the [official EAS schema instructions](https://docs.attest.org/docs/tutorials/create-a-schema) and [Base Sepolia explorer](https://base-sepolia.easscan.org/). A dedicated testnet wallet registered the exact schema using free test ETH bridged from Ethereum Sepolia; no mainnet funds were used. The zero-value registration transaction is to `0x4200000000000000000000000000000000000020`, method `register(string,address,bool)`, arguments above. Do not fund or use the production certificate wallet for testing.

## Safety and activation

- Only the Studio preview UI exposes the test card. The issuer and activation variables are configured for that Git branch and preview environment only. Server-side issuance, including verification, requires Vercel preview, `CERT_EAS_TEST=1`, exact `CERT_EAS_TEST_SCHEMA_UID`, and `CERT_EAS_TEST_ISSUER_KEY` configured as a separate test-only secret. The latter cannot equal the existing mint signer. Never put a private key in client code or a chat.
- The user must explicitly opt in, sign in, have an attached EVM account, finish all required server-graded lessons for a non-retired Campus section, and own the matching issued certificate. The server independently checks the graded passes and wallet. It only prepares an EIP-712 delegated request; it never sends a blockchain transaction. The next button checks the exact Base Sepolia chain and EAS calldata, then opens the user's wallet; failed switching never falls back to mainnet.
- A receipt is verified directly against Base Sepolia EAS events and the attestation record: matching schema, trusted issuer, recipient, commitment, section, issue time, valid expiry and no revocation. Only then show an explorer proof link. Test proofs are not added to the production CV and cannot claim real-world accreditation.
- Mainnet issuance stays disabled. The older archive adapter includes public username and raw certificate fields; do not enable it as a substitute for this privacy-preserving schema. Before future production activation, confirm issuer ownership, gas responsibility, revocation and duplicate-proof policy, consent language, and legal/privacy review.

## Automated checks

`tests/eas-test-proof.check.mts` uses a synthetic fixture and verifies the Base Sepolia domain, schema UID, privacy encoding, dedicated signer/environment gate, delegated signature recovery, exact calldata and wrong-network refusal, and issuer/recipient/revocation/expiry checks. No real credential or wallet transaction is created by these checks.

The full contract lifecycle was also exercised on a fresh local Anvil chain seeded with the public Base Sepolia EAS implementation runtime (no public transaction): schema registration, delegated attestation, receipt proof verification, then revocation and refusal of the revoked proof. To reproduce, start a fresh Anvil chain with chain ID 84532 on localhost only, set `EAS_LOCAL_FORK_RPC` to its local HTTP endpoint, run `EAS_SNAPSHOT_INSTALL=1 node --experimental-strip-types tests/eas-runtime-snapshot.mts`, then `node --experimental-strip-types --import ./scripts/ts-hooks.mjs tests/eas-fork.check.mts`. Alternatively run the latter against an isolated local Base Sepolia fork. Both scripts explicitly refuse a public RPC write target.
