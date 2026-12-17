# Creator workshop: release a print without a wallet

In **NFT basics**, open **Tools → NFT creator workshop**. In **Playground**, pick **NFT & Creator Launchpad**. The same optional English workshop opens from either route. The technical view adds the network, metadata and permission details. Closing the workshop keeps the lesson paused or returns to the existing lab attempt.

## A pair exercise for Campus

One learner prepares a digital print called *Kano at dusk*. The other is the gallery curator. Before each decision, the curator asks: **What will change, and what stays the same?**

1. **Choose the work.** What did the artist agree to? Distinguish permission to exhibit a poster once from permission to release an edition.
2. **Take the gallery offline.** Try both storage plans. Explain why a token can survive even if its picture disappears.
3. **Read the request.** Compare the intended action with the network, contract and operator shown. Would matching artwork alone establish provenance?
4. **Write the listing.** Explain one creative choice and one thing a collector may do with the print. Neither an asking price nor a nickname for a popular collection promises a sale.
5. **Compare outcomes.** Keep the same asking price, then switch between no buyer and one buyer. Can an edition sell yet leave its creator worse off? Change the price and explain the difference.

The 2-credit mint cost and 5% market fee are fictional assumptions. Nothing is uploaded, signed, minted, sold, or saved. Workshop choices are not assessment answers and have no effect on certificates, balances or reputation. The existing practical check still uses the exhibition budget. Original lesson clips, recorded narration and Hausa/Yorùbá examples are unchanged.

## Why these examples

- [Zahra’s creator guide](https://0xzahra.medium.com/how-to-upload-your-artwork-mint-sell-your-nfts-complete-guide-205566173b08) inspired the artist’s journey. Platform screens, availability and fees can change. The exercise teaches the decisions rather than copying a marketplace.
- [ERC-721](https://eips.ethereum.org/EIPS/eip-721) defines token ownership and approvals, including collection-wide permissions. [Base’s network ID](https://docs.base.org/base-chain/api-reference/ethereum-json-rpc-api/eth_chainId) gives context for the example. A and B are not real contract addresses.
- [IPFS persistence](https://docs.ipfs.tech/concepts/persistence/) distinguishes addressing content from keeping it available. [Bitcoin inscriptions](https://docs.ordinals.com/inscriptions.html) illustrate a different storage design.
- [The joint US Copyright Office and USPTO report](https://www.uspto.gov/sites/default/files/documents/Joint-USPTO-USCO-Report-on-NFTs-and-Intellectual-Property.pdf) distinguishes intellectual property from token ownership. The personal display terms here are fictional, not a universal licence.
- [ERC-2981](https://eips.ethereum.org/EIPS/eip-2981) provides royalty information without enforcing payment. [ERC-5192](https://eips.ethereum.org/EIPS/eip-5192) illustrates transfer locks, not legal identity verification.

## Checks

Run `node --experimental-strip-types --import ./scripts/ts-hooks.mjs tests/nft-workshop.check.ts`. With Playwright installed separately, run `node tests/nft-workshop.browser.cjs` and `BROWSER=webkit node tests/nft-workshop.browser.cjs`. They use the public lesson page and a local Campus harness, not a hosted wallet or an actual phone.
