# Privacy-first credentials and wallet compatibility
**23 December 2026. Status: isolated code prototypes and offline checks, not deployed or enabled.**

The existing optional EAS route is disabled. Its schema publishes usernames and an encoded certificate ID that itself contains identity data. An EAS attestation is public and permanent; revocation invalidates it rather than erasing it. Do not switch on the existing route.

## Candidate credential
- Use the [official EAS Base Sepolia deployments](https://docs.attest.org/docs/quick--start/contracts) (chain 84532); no production registration or signer access.
- Candidate schema: `bytes32 credentialCommitment`; revocable. A domain-separated salted commitment binds the private certificate ID; the course, username, display name, serial, time and email are not included. The protocol metadata still exposes issuer, recipient wallet and onchain time.
- Keep the randomly generated salt and credential ID private with the learner; disclosure is optional and only to the intended verifier. Don't put these into Dune, analytics, logs or a public URL. Use an independently reviewed encrypted storage/recovery design before real issuance.
- `src/integrations/credentialCommitment.ts` verifies against the expected issuer, recipient, testnet chain and schema, checks revocation/expiry, then opens the public commitment with a user-provided private proof. It performs no signing, network or account writes. The evidence source still needs a canonical chain-read client and finalized receipt verification; a mock is not chain evidence.
- Read-only Base Sepolia RPC verified chain ID 84532 and bytecode at both EAS predeploys. The candidate UID is `0x742c14848766227d56f86bd368ca692862eb8c8ee7f71984241d9f717f66aff3`; the testnet registry currently returns an empty record (not registered). Next: register the candidate once with a separate test-only funded wallet, and validate issuer/recipient binding and actual revocation on Base Sepolia. Wallet owner must control signing. No real account or production certificate is used.

## WalletConnect/BitGo
- The [Reown connection recipe](https://docs.reown.com/appkit/recipes/universal-connector) requires an appropriately configured project ID and allowed website origins. Don't copy a sample project ID into a live app.
- `src/integrations/testWalletReadiness.ts` is an isolated read-only EIP-1193 adapter: it checks a previously consented test session for its chain and account and rechecks the chain. It refuses wrong networks, ambiguous accounts, errors and disconnects. It never calls connect, chain switching, signing or sending methods. No existing Privy or wallet code has been modified.
- Next: owner configures a Reown project on the intended preview domain; deliberately pair a supported testnet wallet; verify BitGo wallet availability on Base Sepolia, disconnect, account change and unsupported methods. Test only, never assume that generic EIP-1193 or a mock equals BitGo support. No token, fees, transfer, production purchase or custody agreement has been made.

Run the isolated regression:
`node --experimental-strip-types tests/integration-readiness.check.mts`
