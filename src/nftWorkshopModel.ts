// A single fictional edition. The market and fees are teaching assumptions,
// not a quote, a payment instruction, or an eligibility decision.
export const creatorSteps = [
  {
    title: 'Whose work is it?',
    brief: 'Kano Lights is a collection of digital prints. Pick a file you may release as one edition for a collector to display at home.',
    options: [
      { label: 'A friend’s poster', detail: 'Permission to exhibit it once', ready: false, note: 'That covers a show, not a token release. Ask for written permission or use an original.' },
      { label: 'Your own drawing', detail: 'Original artwork, no borrowed elements', ready: true, note: 'Keep the original and spell out the terms: personal display only. The collector does not get copyright.' },
    ],
    action: 'Prepare the file',
    technical: 'Example: dusk.png. Check the market’s size and format rules. Metadata describes the work. The licence says how a collector may use it.',
    more: 'A token can also stand for a ticket or membership. Check what the issuer promises to honour. A soulbound certificate stays with its wallet; it is not a government ID.',
  },
  {
    title: 'Can the picture disappear?',
    brief: 'The gallery’s computer goes offline after upload. Pick a storage plan that still lets a visitor load the picture and its description.',
    options: [
      { label: 'One gallery computer', detail: 'Only this computer keeps the files', ready: false, note: 'The token record can survive while its picture disappears. A file address alone cannot keep a copy online.' },
      { label: 'Two independent hosts', detail: 'Pin both files on each IPFS host', ready: true, note: 'The second host still serves both files in this outage. Pinning keeps a copy on a host. Check that it stays online.' },
    ],
    action: 'Check the release',
    technical: 'An IPFS content ID (CID) identifies content, not a server. The tokenURI can point to metadata whose image field points to a different CID. The contract may allow a new URI.',
    more: 'Some NFTs put data directly on a chain. Bitcoin inscriptions can embed content in a transaction. Do not assume every NFT stores its image on the network.',
  },
  {
    title: 'Read the mint request',
    brief: 'You want to mint one edition on Base with contract A. Which request matches? A and B are mock contracts. No signature needed.',
    options: [
      { label: 'Base · A · Mint one', detail: 'Network fee (gas): 2 practice credits', ready: true, note: 'The network, contract and action match. Minting creates a token record. It does not find you a buyer.' },
      { label: 'Base · B · Mint one', detail: 'Same picture and collection name', ready: false, note: 'The name and artwork match, but the contract does not. Compare it with the creator’s own record.' },
      { label: 'Base · A · Approve all', detail: 'Unknown operator requests transfers', ready: false, note: 'This could let an operator move all your tokens in this collection. It is not the mint you intended.' },
    ],
    action: 'Simulate mint',
    technical: 'On Base (chain ID 8453), an ERC-721 token is identified by its contract and token ID. A and B are stand-ins, not addresses. setApprovalForAll grants broad operator access for that collection.',
    more: 'On a real marketplace, verify the site and supported networks independently. Check wallet compatibility and network fees before any signature. Never enter recovery words on a marketplace.',
  },
  {
    title: 'Tell the story',
    brief: 'You minted #7 for 2 credits. This mock market takes 5% only if it sells. Set an asking price and choose a caption.',
    options: [
      { label: '“Guaranteed blue chip”', detail: 'Promises the price will double', ready: false, note: '“Blue chip” is an informal label, not a promise. A listing is an asking price, not evidence of a sale.' },
      { label: '“Kano at dusk”', detail: 'One digital edition. Personal display only.', ready: true, note: 'Show your process, explain the licence and share where the community welcomes it. No post or listing leaves this workshop.' },
    ],
    action: 'Simulate listing',
    technical: 'Some listings need a signature or an approval. Check the item, expiry, price and spender. Real fees vary by market and network.',
    more: 'A floor price is the lowest current asking price in a collection. A buyer may offer less or never appear. Check the market’s current terms rather than relying on an old tutorial.',
  },
] as const

export const mintCost = 2
export function creatorReceipt(ask: number, sold: boolean) {
  if (!Number.isInteger(ask) || ask < 1 || ask > 40) throw new RangeError('Use 1 to 40 practice credits')
  const received = sold ? ask : 0
  // Keep the example exact in hundredths of one fictional credit.
  const fee = received * 5
  return { received, fee: fee / 100, net: (received * 100 - fee - mintCost * 100) / 100, owner: sold ? 'Collector' : 'Artist' }
}
