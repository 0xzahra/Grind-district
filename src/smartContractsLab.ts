import { beginStandalonePractice, finishStandalonePractice } from './track.ts'
// Grind District Playground: Smart Contracts and Transaction Builder practice lab.
// Tab 1 Smart Contracts Explorer (Solidity and Rust), Tab 2 Transaction Builder and Calldata Lab.
// Practice only · Play money. Nothing here is signed on, sent to, or read from any real chain.

import './smartContractsLab.css'

export type ScTab = 'explorer' | 'builder'
export type ScLang = 'solidity' | 'rust'

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => {
  const n = document.createElement(tag)
  if (cls) n.className = cls
  if (text) n.textContent = text
  return n
}
const btn = (text: string, cls = '') => {
  const b = el('button', text, cls)
  b.type = 'button'
  return b
}

// ---------------------------------------------------------------- keccak-256 (for function selectors and EIP-55 checksums)
const RC = [1n, 0x8082n, 0x800000000000808an, 0x8000000080008000n, 0x808bn, 0x80000001n, 0x8000000080008081n, 0x8000000000008009n, 0x8an, 0x88n, 0x80008009n, 0x8000000an, 0x8000808bn, 0x800000000000008bn, 0x8000000000008089n, 0x8000000000008003n, 0x8000000000008002n, 0x8000000000000080n, 0x800an, 0x800000008000000an, 0x8000000080008081n, 0x8000000000008080n, 0x80000001n, 0x8000000080008008n]
const ROT = [[0, 36, 3, 41, 18], [1, 44, 10, 45, 2], [62, 6, 43, 15, 61], [28, 55, 25, 21, 56], [27, 20, 39, 8, 14]]
const MASK = (1n << 64n) - 1n
const rotl = (x: bigint, n: number) => n === 0 ? x : (((x << BigInt(n)) | (x >> BigInt(64 - n))) & MASK)

/** Keccak-256 of bytes, returned as lowercase hex. */
export function keccak256(bytes: Uint8Array): string {
  const s: bigint[] = new Array(25).fill(0n)
  const rate = 136
  const msg = [...bytes, 0x01]
  while (msg.length % rate !== rate - 1) msg.push(0)
  msg.push(0x80)
  for (let off = 0; off < msg.length; off += rate) {
    for (let i = 0; i < rate / 8; i++) {
      let v = 0n
      for (let j = 7; j >= 0; j--) v = (v << 8n) | BigInt(msg[off + i * 8 + j])
      s[i] ^= v
    }
    for (let r = 0; r < 24; r++) {
      const C = [0, 1, 2, 3, 4].map(x => s[x] ^ s[x + 5] ^ s[x + 10] ^ s[x + 15] ^ s[x + 20])
      const D = [0, 1, 2, 3, 4].map(x => C[(x + 4) % 5] ^ rotl(C[(x + 1) % 5], 1))
      for (let i = 0; i < 25; i++) s[i] ^= D[i % 5]
      const B: bigint[] = new Array(25)
      for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) B[y + 5 * ((2 * x + 3 * y) % 5)] = rotl(s[x + 5 * y], ROT[x][y])
      for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) s[x + 5 * y] = B[x + 5 * y] ^ ((~B[(x + 1) % 5 + 5 * y]) & MASK & B[(x + 2) % 5 + 5 * y])
      s[0] ^= RC[r]
    }
  }
  let out = ''
  for (let i = 0; i < 4; i++) {
    let v = s[i]
    for (let j = 0; j < 8; j++) { out += (v & 0xffn).toString(16).padStart(2, '0'); v >>= 8n }
  }
  return out
}
const utf8 = (t: string) => new TextEncoder().encode(t)
/** First 4 bytes of the keccak-256 hash of a function signature. */
export const selectorOf = (sig: string) => keccak256(utf8(sig)).slice(0, 8)

/** EIP-55 mixed-case checksum form of an EVM address. */
export function toChecksum(addr: string): string {
  const a = addr.toLowerCase().replace(/^0x/, '')
  const h = keccak256(utf8(a))
  return '0x' + [...a].map((c, i) => parseInt(h[i], 16) >= 8 ? c.toUpperCase() : c).join('')
}

// ---------------------------------------------------------------- explorer content
type Line = { code: string; title?: string; does?: string; risk?: string; lesson?: [string, string] }
type Pattern = { id: string; name: string; blurb: string; solidity: Line[]; rust: Line[] }

const L = (code: string, title?: string, does?: string, risk?: string, lesson?: [string, string]): Line => ({ code, title, does, risk, lesson })

export const PATTERNS: Pattern[] = [
  {
    id: 'transfer', name: 'Token Transfer', blurb: 'Moves tokens from the caller to someone else.',
    solidity: [
      L('function transfer(address to, uint256 amount) public returns (bool) {', 'Function start', 'Anyone can call this function. It takes who receives the tokens and how many.', 'If the function is public and has no checks, anyone can try to call it with any inputs.', ['apps', 'Blockchain Applications']),
      L('    require(to != address(0), "Cannot send to zero");', 'Zero address check', 'Stops tokens from being sent to the zero address, where nobody can ever use them again.', 'Without this check, a typo can burn tokens forever.', ['wallets', 'Wallet safety & seed phrases']),
      L('    require(balanceOf[msg.sender] >= amount, "Not enough");', 'Balance check', 'Makes sure the sender really owns enough tokens before anything moves.', 'In Solidity 0.8 and later the next subtraction also stops if it would go below zero, but older code can wrap around to a huge number.', ['records', 'Reading a transfer']),
      L('    balanceOf[msg.sender] -= amount;', 'Take from sender', 'Subtracts the amount from the sender balance.', 'Unchecked math in old contracts caused famous overflow bugs. Always use a safe compiler version.', ['chainBlocks', 'What a blockchain is']),
      L('    balanceOf[to] += amount;', 'Give to receiver', 'Adds the same amount to the receiver balance.', 'If this line ran before the sender was charged, some bugs could let tokens be created from nothing.', ['records', 'Reading a transfer']),
      L('    emit Transfer(msg.sender, to, amount);', 'Log the transfer', 'Writes a public record so wallets and block explorers can show the transfer.', 'Apps that trust logs without checking can be fooled by fake tokens that emit the same event.', ['explorer', 'Reading a block explorer (Basescan)']),
      L('    return true;', 'Finish', 'Tells the caller the transfer worked.', 'Some old tokens return nothing, so apps must handle both styles.', ['apps', 'Blockchain Applications']),
      L('}'),
    ],
    rust: [
      L('pub fn transfer(ctx: Context<Transfer>, amount: u64) -> Result<()> {', 'Instruction start', 'A Solana program instruction. The accounts it may touch are listed in the Transfer struct.', 'If the accounts are not checked, a caller can pass accounts that belong to someone else.', ['apps', 'Blockchain Applications']),
      L('    let from = &mut ctx.accounts.from;', 'Sender token account', 'Loads the token account the tokens leave from.', 'The program must confirm this account is owned by the token program, or fake accounts can be used.', ['solCheck', 'Check a token before you buy']),
      L('    let to = &mut ctx.accounts.to;', 'Receiver token account', 'Loads the token account that receives the tokens.', 'Sending to the wrong token account, such as one for a different token, can lose the tokens.', ['wallets', 'Wallet safety & seed phrases']),
      L('    require!(from.amount >= amount, ErrorCode::NotEnough);', 'Balance check', 'Makes sure the sender has enough tokens.', 'Without it, the subtraction below could fail or, in unchecked builds, wrap around.', ['records', 'Reading a transfer']),
      L('    from.amount = from.amount.checked_sub(amount).unwrap();', 'Take from sender', 'Subtracts safely and stops the program if the result would be negative.', 'Plain subtraction in release builds can wrap around to a huge number.', ['chainBlocks', 'What a blockchain is']),
      L('    to.amount = to.amount.checked_add(amount).unwrap();', 'Give to receiver', 'Adds safely and stops if the result would be too large.', 'Unchecked addition can overflow back to a small number.', ['records', 'Reading a transfer']),
      L('    Ok(())', 'Finish', 'Returns success so the transaction is kept.', 'If any earlier check failed, the whole transaction is rolled back.', ['explorer', 'Reading a block explorer (Basescan)']),
      L('}'),
    ],
  },
  {
    id: 'mint', name: 'NFT Mint Cap', blurb: 'Mints an NFT only while the collection is not full.',
    solidity: [
      L('function mint(address to) public payable {', 'Mint function', 'Anyone can call it to mint one NFT to an address, usually by paying the mint price.', 'If payment is not checked, people can mint for free.', ['nfts', 'NFT basics']),
      L('    require(msg.value == price, "Wrong price");', 'Price check', 'Checks the caller paid exactly the mint price.', 'A weak price check lets minters underpay.', ['nfts', 'NFT basics']),
      L('    require(totalMinted < MAX_SUPPLY, "Sold out");', 'Mint cap', 'Stops minting once the collection reaches its maximum supply.', 'Without a cap, the supply can grow forever and every NFT loses scarcity.', ['nfts', 'NFT basics']),
      L('    require(mintedBy[msg.sender] < 3, "Limit reached");', 'Per wallet limit', 'Lets each wallet mint at most three.', 'Bots can use many wallets to get around a per wallet limit.', ['scams', 'Spotting scams & rug pulls']),
      L('    totalMinted += 1;', 'Count the mint', 'Increases the minted count before the NFT is created.', 'Updating counts after an outside call can open the door to reentrancy.', ['apps', 'Blockchain Applications']),
      L('    mintedBy[msg.sender] += 1;', 'Count per wallet', 'Records that this wallet minted one more.', 'If the counter uses the receiver instead of the caller, limits can be dodged.', ['nfts', 'NFT basics']),
      L('    _safeMint(to, totalMinted);', 'Create the NFT', 'Creates the NFT and gives it to the receiver.', 'Safe mint calls the receiver if it is a contract, so state must already be updated.', ['nfts', 'NFT basics']),
      L('}'),
    ],
    rust: [
      L('pub fn mint_nft(ctx: Context<MintNft>) -> Result<()> {', 'Instruction start', 'Mints one NFT using the accounts passed in.', 'Every account in the struct needs the right owner and signer checks.', ['nfts', 'NFT basics']),
      L('    let cfg = &mut ctx.accounts.config;', 'Collection settings', 'Loads the saved settings, including how many NFTs exist and the cap.', 'If this account is not checked, a fake settings account could raise the cap.', ['solCheck', 'Check a token before you buy']),
      L('    require!(cfg.minted < cfg.max_supply, ErrorCode::SoldOut);', 'Mint cap', 'Stops minting once the cap is reached.', 'Without the cap the collection can grow without limit.', ['nfts', 'NFT basics']),
      L('    require!(ctx.accounts.payer.lamports() >= cfg.price, ErrorCode::WrongPrice);', 'Price check', 'Checks the payer has enough SOL for the mint price.', 'Missing payment checks let people mint for free.', ['nfts', 'NFT basics']),
      L('    cfg.minted = cfg.minted.checked_add(1).unwrap();', 'Count the mint', 'Adds one to the minted count safely.', 'Unchecked math can overflow in release builds.', ['chainBlocks', 'What a blockchain is']),
      L('    mint_to_collection(...)?;', 'Create the NFT', 'Creates the NFT token in the buyer token account.', 'The mint authority must be the program itself, not a person who could mint extra.', ['solCheck', 'Check a token before you buy']),
      L('    Ok(())', 'Finish', 'Returns success.', 'Any failed check cancels the whole transaction.', ['explorer', 'Reading a block explorer (Basescan)']),
      L('}'),
    ],
  },
  {
    id: 'escrow', name: 'Escrow Vault', blurb: 'Holds funds until both sides finish a deal.',
    solidity: [
      L('function deposit() public payable {', 'Deposit', 'The buyer locks money in the vault.', 'Anyone can deposit, so the vault must remember who paid.', ['p2pSharks', 'P2P and OTC sharks']),
      L('    require(deposits[msg.sender] == 0, "Already funded");', 'One deposit only', 'Stops a second deposit from overwriting the first.', 'Overwriting could trap the first payment.', ['apps', 'Blockchain Applications']),
      L('    deposits[msg.sender] = msg.value;', 'Record the deposit', 'Saves how much this buyer locked.', 'If the record is wrong, the release step pays the wrong amount.', ['records', 'Reading a transfer']),
      L('}', ''),
      L('function withdraw() public {', 'Withdraw', 'The buyer takes locked money back if the deal fails.', 'This is the classic place where reentrancy attacks happen.', ['scams', 'Spotting scams & rug pulls']),
      L('    uint256 amount = deposits[msg.sender];', 'Read the balance', 'Looks up how much the caller locked.', 'Only the caller should be able to withdraw their own deposit.', ['custody', 'Custody']),
      L('    require(amount > 0, "Nothing locked");', 'Something to withdraw', 'Stops empty withdrawals.', 'Without it, repeated calls can still trigger outside code.', ['apps', 'Blockchain Applications']),
      L('    deposits[msg.sender] = 0;', 'Clear first', 'Sets the balance to zero before sending money. This is the checks, effects, interactions pattern.', 'If money is sent before the balance is cleared, a malicious contract can call withdraw again and drain the vault. That is reentrancy.', ['scams', 'Spotting scams & rug pulls']),
      L('    (bool ok, ) = msg.sender.call{value: amount}("");', 'Send the money', 'Sends the locked money back to the caller.', 'The receiver can run code during this call, so the vault must already be updated.', ['wallets', 'Wallet safety & seed phrases']),
      L('    require(ok, "Send failed");', 'Check the send', 'Makes sure the money really moved.', 'Ignoring a failed send leaves records and money out of sync.', ['records', 'Reading a transfer']),
      L('}'),
    ],
    rust: [
      L('pub fn release(ctx: Context<Release>) -> Result<()> {', 'Release instruction', 'Pays the seller once the buyer confirms the deal.', 'Every account must be checked so funds go to the right person.', ['p2pSharks', 'P2P and OTC sharks']),
      L('    require!(ctx.accounts.escrow.buyer == ctx.accounts.buyer.key(), ErrorCode::WrongBuyer);', 'Buyer check', 'Makes sure the saved buyer matches the account passed in.', 'Without it, someone else could pretend to be the buyer.', ['custody', 'Custody']),
      L('    require!(ctx.accounts.buyer.is_signer, ErrorCode::MissingSigner);', 'Signer check', 'Makes sure the buyer actually approved this transaction with their key.', 'A missing signer check lets anyone release funds without the buyer agreeing.', ['wallets', 'Wallet safety & seed phrases']),
      L('    require!(!ctx.accounts.escrow.released, ErrorCode::AlreadyReleased);', 'Only once', 'Stops the escrow from paying out twice.', 'Without it, funds could be released again and again.', ['scams', 'Spotting scams & rug pulls']),
      L('    ctx.accounts.escrow.released = true;', 'Mark as released', 'Records that the payout happened before moving money.', 'Updating after the payout can allow repeats.', ['apps', 'Blockchain Applications']),
      L('    **escrow_vault.lamports.borrow_mut() -= amount;', 'Take from vault', 'Moves SOL out of the program vault.', 'The vault must be owned by the program, or the balance can be faked.', ['custody', 'Custody']),
      L('    **seller.lamports.borrow_mut() += amount;', 'Pay the seller', 'Adds the same SOL to the seller.', 'Paying the wrong seller account loses the money.', ['records', 'Reading a transfer']),
      L('    Ok(())', 'Finish', 'Returns success.', 'A failed check rolls everything back.', ['explorer', 'Reading a block explorer (Basescan)']),
      L('}'),
    ],
  },
  {
    id: 'claim', name: 'Allowlist Claim', blurb: 'Lets approved wallets claim once.',
    solidity: [
      L('function claim(bytes32[] calldata proof) public {', 'Claim function', 'An approved wallet claims its tokens by showing a Merkle proof.', 'Claims are a common target for fake airdrop sites.', ['airdrops', 'Airdrops']),
      L('    require(!claimed[msg.sender], "Already claimed");', 'Claim once', 'Stops the same wallet from claiming twice.', 'Without it, one wallet can drain the claim pool.', ['airdrops', 'Airdrops']),
      L('    bytes32 leaf = keccak256(abi.encodePacked(msg.sender));', 'Build the leaf', 'Hashes the caller address to check it against the allowlist.', 'Using an address typed by the caller instead of msg.sender lets people claim for others.', ['chainBlocks', 'What a blockchain is']),
      L('    require(MerkleProof.verify(proof, root, leaf), "Not on list");', 'Allowlist check', 'Checks the proof shows this wallet is on the approved list.', 'A wrong root or weak proof check lets anyone claim.', ['airdrops', 'Airdrops']),
      L('    claimed[msg.sender] = true;', 'Mark claimed', 'Records the claim before sending tokens.', 'Marking after the transfer can allow a second claim through reentrancy.', ['scams', 'Spotting scams & rug pulls']),
      L('    token.transfer(msg.sender, CLAIM_AMOUNT);', 'Send the tokens', 'Sends the claim amount to the caller.', 'The contract must hold enough tokens, and the transfer result should be checked.', ['records', 'Reading a transfer']),
      L('}'),
    ],
    rust: [
      L('pub fn claim(ctx: Context<Claim>) -> Result<()> {', 'Claim instruction', 'An approved wallet claims its tokens.', 'Fake claim pages often ask for your recovery phrase. A real claim never needs it.', ['airdrops', 'Airdrops']),
      L('    require!(ctx.accounts.claimer.is_signer, ErrorCode::MissingSigner);', 'Signer check', 'Makes sure the claimer approved with their own key.', 'A missing signer check lets anyone claim on behalf of another wallet.', ['wallets', 'Wallet safety & seed phrases']),
      L('    require!(ctx.accounts.allow_entry.owner_wallet == ctx.accounts.claimer.key(), ErrorCode::NotAllowed);', 'Allowlist check', 'Checks the allowlist entry belongs to this claimer.', 'If the entry account is not checked, a fake entry can pass.', ['airdrops', 'Airdrops']),
      L('    require!(!ctx.accounts.allow_entry.claimed, ErrorCode::AlreadyClaimed);', 'Claim once', 'Stops a second claim.', 'Without it the pool can be drained.', ['airdrops', 'Airdrops']),
      L('    ctx.accounts.allow_entry.claimed = true;', 'Mark claimed', 'Records the claim before tokens move.', 'Order matters to prevent repeats.', ['scams', 'Spotting scams & rug pulls']),
      L('    transfer_claim_tokens(&ctx)?;', 'Send the tokens', 'Moves the claim tokens to the claimer token account.', 'Token accounts must be checked for the right mint.', ['solCheck', 'Check a token before you buy']),
      L('    Ok(())', 'Finish', 'Returns success.', 'A failed check rolls everything back.', ['explorer', 'Reading a block explorer (Basescan)']),
      L('}'),
    ],
  },
]

// ---------------------------------------------------------------- builder model
export const NETWORKS = [
  { id: 'Base', native: 'ETH', gas: 21000, price: 0.006, usd: 3200 },
  { id: 'Ethereum', native: 'ETH', gas: 21000, price: 12, usd: 3200 },
  { id: 'Solana', native: 'SOL', gas: 0, price: 0, usd: 150 },
  { id: 'Arbitrum', native: 'ETH', gas: 21000, price: 0.1, usd: 3200 },
  { id: 'Polygon', native: 'POL', gas: 21000, price: 30, usd: 0.4 },
  { id: 'BNB Chain', native: 'BNB', gas: 21000, price: 1, usd: 600 },
] as const
export type NetId = typeof NETWORKS[number]['id']

type ArgDef = { name: string; type: 'address' | 'uint256' | 'address[]'; label: string; value: string }
type FnDef = { id: string; sig: string; gas: number; args: ArgDef[] }

const FRIEND = '0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc'
const TOKEN_B = '0x4200000000000000000000000000000000000006'

export const FUNCTIONS: FnDef[] = [
  { id: 'transfer', sig: 'transfer(address,uint256)', gas: 65000, args: [
    { name: 'to', type: 'address', label: 'to (who gets the tokens)', value: FRIEND },
    { name: 'amount', type: 'uint256', label: 'amount (in token units)', value: '25' },
  ] },
  { id: 'approve', sig: 'approve(address,uint256)', gas: 46000, args: [
    { name: 'spender', type: 'address', label: 'spender (who may spend)', value: '' },
    { name: 'amount', type: 'uint256', label: 'amount (allowance)', value: '100' },
  ] },
  { id: 'mint', sig: 'mint(uint256)', gas: 52000, args: [
    { name: 'amount', type: 'uint256', label: 'amount (how many to mint)', value: '1' },
  ] },
  { id: 'swap', sig: 'swapExactTokensForTokens(uint256,uint256,address[],address,uint256)', gas: 150000, args: [
    { name: 'amountIn', type: 'uint256', label: 'amountIn (tokens you pay)', value: '10' },
    { name: 'amountOutMin', type: 'uint256', label: 'amountOutMin (least you accept)', value: '9' },
    { name: 'path', type: 'address[]', label: 'path (token addresses, comma separated)', value: '' },
    { name: 'to', type: 'address', label: 'to (who receives the swap)', value: '' },
    { name: 'deadline', type: 'uint256', label: 'deadline (minutes from now)', value: '20' },
  ] },
]

export const MAX_UINT = (1n << 256n) - 1n
const ZERO = '0x' + '0'.repeat(40)

export const PRESETS = [
  { id: 'safe', name: 'Safe Vault', evm: '0x5a7e1c0ffee0ddba11cafe5afe7a0175afe7a017', sol: 'SafEVauLt1111111111111111111111111111111111' },
  { id: 'router', name: 'DEX Router', evm: '0x7a250d5630b4cf539739df2c5dacb4c659f2488d', sol: 'RouterDex11111111111111111111111111111111111' },
  { id: 'checksum', name: 'Wrong Checksum', evm: '', sol: 'WrongO0Il1111111111111111111111111111111111' },
  { id: 'zero', name: 'Zero Address', evm: ZERO, sol: '11111111111111111111111111111111' },
] as const

/** Flip the case of the first letter in a checksummed address so the checksum no longer matches. */
export function breakChecksum(addr: string): string {
  const good = toChecksum(addr)
  const chars = [...good]
  for (let i = 2; i < chars.length; i++) {
    if (/[a-f]/i.test(chars[i])) { chars[i] = chars[i] === chars[i].toLowerCase() ? chars[i].toUpperCase() : chars[i].toLowerCase(); break }
  }
  return chars.join('')
}

export type AddrCheck = { ok: boolean; kind: 'ok' | 'zero' | 'checksum' | 'format'; note: string }
const B58 = /^[1-9A-HJ-NP-Za-km-z]+$/

export function checkAddress(input: string, solana: boolean): AddrCheck {
  const a = input.trim()
  if (solana) {
    if (a === PRESETS[3].sol) return { ok: false, kind: 'zero', note: 'This is the Solana zero address. Tokens sent here can never be recovered.' }
    if (!B58.test(a) || a.length < 32 || a.length > 44) return { ok: false, kind: 'format', note: 'This is not a valid Solana address. Solana addresses use base58 letters and numbers, never 0, O, I or l.' }
    return { ok: true, kind: 'ok', note: 'Valid Solana address format.' }
  }
  if (!/^0x[0-9a-fA-F]{40}$/.test(a)) return { ok: false, kind: 'format', note: 'This is not a valid address. An EVM address starts with 0x and has 40 hex characters.' }
  if (a.toLowerCase() === ZERO) return { ok: false, kind: 'zero', note: 'This is the zero address. Tokens sent here are burned and can never be recovered.' }
  const body = a.slice(2)
  const mixed = body !== body.toLowerCase() && body !== body.toUpperCase()
  if (mixed && toChecksum(a) !== a) return { ok: false, kind: 'checksum', note: 'The capital letters do not match the address checksum. This often means a typo, so check every character.' }
  return { ok: true, kind: 'ok', note: mixed ? 'Valid address with a correct checksum.' : 'Valid address format.' }
}

const hexWord = (v: bigint) => v.toString(16).padStart(64, '0')
const addrWord = (a: string) => a.toLowerCase().replace(/^0x/, '').padStart(64, '0')

export function parseAmount(t: string): bigint | null {
  const s = t.trim().toLowerCase()
  if (s === 'max' || s === 'unlimited' || s === 'infinite') return MAX_UINT
  if (!/^\d+$/.test(s)) return null
  try { const v = BigInt(s); return v <= MAX_UINT ? v : null } catch { return null }
}

export type Part = { hex: string; label: string; detail: string; kind: 'selector' | 'arg' | 'meta' }
export type Encoded = { hex: string; parts: Part[]; errors: string[] }

/** Encode EVM calldata: 4-byte selector followed by 32-byte words. */
export function encodeCall(fn: FnDef, values: string[], solana: boolean): Encoded {
  const errors: string[] = []
  if (solana) {
    // Solana instructions use an 8-byte Anchor discriminator, sha256("global:<name>") is not needed for practice,
    // so a stable practice discriminator derived from keccak is shown instead.
    const disc = keccak256(utf8('global:' + fn.id)).slice(0, 16)
    const parts: Part[] = [{ hex: disc, label: 'Instruction discriminator (8 bytes)', detail: 'Tells the Solana program which instruction to run: ' + fn.id + '.', kind: 'selector' }]
    let hex = disc
    for (const [i, arg] of fn.args.entries()) {
      const raw = values[i] ?? ''
      let piece = ''
      if (arg.type === 'uint256') {
        const v = parseAmount(raw)
        if (v === null) { errors.push(arg.name + ' must be a whole number.'); piece = '00'.repeat(8) }
        else { let x = v & ((1n << 64n) - 1n); const b: string[] = []; for (let k = 0; k < 8; k++) { b.push((x & 0xffn).toString(16).padStart(2, '0')); x >>= 8n } piece = b.join('') }
        parts.push({ hex: piece, label: arg.name + ' (u64, 8 bytes)', detail: 'The number ' + (parseAmount(raw) ?? 0n).toString() + ', stored smallest byte first.', kind: 'arg' })
      } else {
        parts.push({ hex: '(accounts list)', label: arg.name + ' (passed as accounts)', detail: 'On Solana, addresses travel in the instruction accounts list, not inside the data.', kind: 'meta' })
        continue
      }
      hex += piece
    }
    return { hex: '0x' + hex, parts, errors }
  }
  const sel = selectorOf(fn.sig)
  const parts: Part[] = [{ hex: sel, label: 'Function selector (4 bytes)', detail: 'The first 4 bytes of the hash of ' + fn.sig + '. It tells the contract which function to run.', kind: 'selector' }]
  const head: string[] = []
  const tail: string[] = []
  const headCount = fn.args.length
  let tailOffset = headCount * 32
  fn.args.forEach((arg, i) => {
    const raw = (values[i] ?? '').trim()
    if (arg.type === 'address') {
      if (!/^0x[0-9a-fA-F]{40}$/.test(raw)) errors.push(arg.name + ' must be an address starting with 0x and 40 hex characters.')
      const w = addrWord(/^0x[0-9a-fA-F]{40}$/.test(raw) ? raw : ZERO)
      head.push(w)
      parts.push({ hex: w, label: arg.name + ' (address, 32 bytes)', detail: 'The address ' + (raw || '(empty)') + ', padded on the left with zeros to fill 32 bytes.', kind: 'arg' })
    } else if (arg.type === 'uint256') {
      const v = parseAmount(raw)
      if (v === null) errors.push(arg.name + ' must be a whole number.')
      const w = hexWord(v ?? 0n)
      head.push(w)
      const shown = v === MAX_UINT ? 'the largest possible number, which apps treat as unlimited' : (v ?? 0n).toString()
      parts.push({ hex: w, label: arg.name + ' (uint256, 32 bytes)', detail: 'The number ' + shown + ', written in hex and padded on the left with zeros.', kind: 'arg' })
    } else {
      const list = raw.split(',').map(x => x.trim()).filter(Boolean)
      if (list.length < 2) errors.push('path needs at least two token addresses, separated by a comma.')
      list.forEach(x => { if (!/^0x[0-9a-fA-F]{40}$/.test(x)) errors.push('Each path entry must be a valid address.') })
      const off = hexWord(BigInt(tailOffset))
      head.push(off)
      parts.push({ hex: off, label: arg.name + ' offset (32 bytes)', detail: 'Points to where the list starts, ' + tailOffset + ' bytes after the selector.', kind: 'meta' })
      const len = hexWord(BigInt(list.length))
      tail.push(len)
      parts.push({ hex: len, label: arg.name + ' length (32 bytes)', detail: 'The list has ' + list.length + ' token addresses.', kind: 'meta' })
      list.forEach((x, k) => {
        const w = addrWord(x)
        tail.push(w)
        parts.push({ hex: w, label: arg.name + '[' + k + '] (address, 32 bytes)', detail: 'Token ' + (k + 1) + ' in the swap route: ' + x + '.', kind: 'arg' })
      })
      tailOffset += 32 * (1 + list.length)
    }
  })
  const body = head.join('') + tail.join('')
  return { hex: '0x' + sel + body, parts, errors }
}

export type Warning = { tone: 'bad' | 'warn' | 'good'; text: string }
export type SimInput = { network: NetId; recipient: string; value: string; fnId: string; args: string[] }

export function feeEstimate(network: NetId, fnId: string) {
  const n = NETWORKS.find(x => x.id === network)!
  const fn = FUNCTIONS.find(f => f.id === fnId)!
  if (network === 'Solana') {
    const sol = 0.000005 + 0.000001 * fn.args.length
    return { units: 'compute units about ' + (20000 + fn.gas / 10).toLocaleString('en-US'), fee: sol.toFixed(6) + ' SOL', usd: '$' + (sol * n.usd).toFixed(4) }
  }
  const gas = fn.gas
  const fee = gas * n.price / 1e9
  return { units: gas.toLocaleString('en-US') + ' gas at ' + n.price + ' gwei', fee: (fee < 0.000001 ? fee.toFixed(9) : fee.toFixed(6)).replace(/(\..*?[1-9])0+$/, '$1') + ' ' + n.native, usd: '$' + (fee * n.usd < 0.0001 ? (fee * n.usd).toFixed(6) : (fee * n.usd).toFixed(4)) }
}

/** Practice dry run. Returns warnings and whether the transaction would fail. */
export function simulate(s: SimInput): { warnings: Warning[]; fails: boolean; encoded: Encoded } {
  const solana = s.network === 'Solana'
  const fn = FUNCTIONS.find(f => f.id === s.fnId)!
  const encoded = encodeCall(fn, s.args, solana)
  const warnings: Warning[] = []
  let fails = false
  const rc = checkAddress(s.recipient, solana)
  if (!rc.ok) { warnings.push({ tone: 'bad', text: 'Recipient: ' + rc.note }); fails = true }
  const val = Number(s.value.trim() || '0')
  if (!Number.isFinite(val) || val < 0) { warnings.push({ tone: 'bad', text: 'Value must be zero or a positive number.' }); fails = true }
  else if (val > 0 && fn.id !== 'mint') warnings.push({ tone: 'warn', text: 'You are also sending ' + val + ' ' + NETWORKS.find(n => n.id === s.network)!.native + ' with a token function. Most token calls expect a value of 0.' })
  encoded.errors.forEach(e => { warnings.push({ tone: 'bad', text: e }); fails = true })
  fn.args.forEach((arg, i) => {
    const raw = (s.args[i] ?? '').trim()
    if (arg.type === 'address' && raw) {
      const c = checkAddress(raw, solana && false)
      if (!c.ok && !(solana && c.kind === 'format')) {
        if (c.kind === 'zero') warnings.push({ tone: 'bad', text: arg.name + ': this is the zero address. Tokens sent or approved here are lost.' })
        else warnings.push({ tone: 'bad', text: arg.name + ': ' + c.note })
      }
    }
    if (arg.type === 'address[]') raw.split(',').map(x => x.trim()).filter(Boolean).forEach(x => {
      const c = checkAddress(x, false)
      if (c.kind === 'checksum') warnings.push({ tone: 'warn', text: 'path: ' + x + ' has a wrong checksum.' })
    })
  })
  if (fn.id === 'approve') {
    const v = parseAmount(s.args[1] ?? '')
    if (v !== null && v > (1n << 255n)) warnings.push({ tone: 'bad', text: 'Unlimited approval. This lets the spender move all of this token from your wallet, now and later, until you revoke it.' })
    else if (v !== null && v > 1000000n) warnings.push({ tone: 'warn', text: 'This allowance is very large. Approve only what the app needs.' })
  }
  if (fn.id === 'swap') {
    const min = parseAmount(s.args[1] ?? '')
    if (min === 0n) warnings.push({ tone: 'warn', text: 'amountOutMin is 0, so there is no slippage protection and you could receive almost nothing.' })
  }
  if (fn.id === 'mint') warnings.push({ tone: 'warn', text: 'Minting creates new tokens. Check that the contract only lets the right people mint.' })
  if (!warnings.some(w => w.tone !== 'good')) warnings.push({ tone: 'good', text: 'No safety problems found in this practice transaction. Still read every line before signing.' })
  return { warnings, fails, encoded }
}

// ---------------------------------------------------------------- UI
type Receipt = { n: number; network: string; fn: string; to: string; status: string; fee: string; hash: string; signed: boolean }

const state = {
  tab: 'explorer' as ScTab,
  lang: 'solidity' as ScLang,
  pattern: 'transfer',
  pick: -1,
  network: 'Base' as NetId,
  recipient: toChecksum(PRESETS[0].evm),
  value: '0',
  fnId: 'transfer',
  args: {} as Record<string, string[]>,
  simulated: null as null | ReturnType<typeof simulate>,
  receipts: [] as Receipt[],
}

function defaultArgs(fn: FnDef): string[] {
  return fn.args.map(a => {
    if (a.value) return a.type === 'address' ? toChecksum(a.value) : a.value
    if (a.name === 'spender') return toChecksum(PRESETS[1].evm)
    if (a.name === 'to') return toChecksum(FRIEND)
    if (a.name === 'path') return toChecksum(TOKEN_B) + ', ' + toChecksum('0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee')
    return ''
  })
}
const argsFor = (id: string) => state.args[id] ?? (state.args[id] = defaultArgs(FUNCTIONS.find(f => f.id === id)!))

export function openSmartContractsLab(initialTab: ScTab = 'explorer', onClose?: () => void): void {
  document.querySelector('dialog.gd-sc-lab')?.remove()
  state.tab = initialTab
  state.simulated = null

  const dlg = el('dialog', '', 'gd-sc-lab')
  dlg.setAttribute('aria-label', 'Smart Contracts and Transaction Builder')
  dlg.addEventListener('keydown', e => e.stopPropagation())

  const head = el('div', '', 'sc-head')
  const headLeft = el('div', '', 'sc-head-left')
  headLeft.append(el('span', 'Smart Contracts & Transaction Builder', 'sc-title'))
  const tabs = el('div', '', 'sc-tabs')
  tabs.setAttribute('role', 'tablist')
  tabs.setAttribute('aria-label', 'Smart Contracts lab tab')
  const tabDefs: [ScTab, string, string][] = [['explorer', 'Contracts', 'Smart Contracts Explorer'], ['builder', 'Transactions', 'Transaction Builder']]
  for (const [id, short, full] of tabDefs) {
    const b = btn('', 'sc-tab')
    b.setAttribute('role', 'tab')
    b.dataset.tab = id
    b.setAttribute('aria-label', full)
    b.append(el('span', short, 'sc-tab-short'), el('span', full, 'sc-tab-full'))
    b.onclick = () => { state.tab = id; render(); scroll.scrollTop = 0 }
    tabs.append(b)
  }
  headLeft.append(tabs, el('span', 'Practice only · Play money', 'sc-practice-badge'))
  const headRight = el('div', '', 'sc-head-right')
  const resetBtn = btn('Reset', 'sc-reset-btn')
  const closeBtn = btn('×', 'sc-close-btn')
  closeBtn.setAttribute('aria-label', 'Close Smart Contracts and Transaction Builder')
  headRight.append(resetBtn, closeBtn)
  head.append(headLeft, headRight)

  const scroll = el('div', '', 'sc-scroll')
  const body = el('div', '', 'sc-body')
  scroll.append(body)
  const foot = el('div', '', 'sc-foot')
  const feedback = el('div', '', 'sc-feedback')
  feedback.setAttribute('aria-live', 'polite')
  foot.append(feedback, el('span', 'Practice only · Play money', 'sc-foot-badge'))
  dlg.append(head, scroll, foot)
  document.body.append(dlg)

  const say = (t: string) => { feedback.textContent = t }

  const lessonBtn = (id: string, title: string) => {
    const b = btn('', 'sc-lesson')
    b.dataset.lesson = id
    b.append(el('span', 'Campus lesson'), el('b', title), el('i', '›'))
    b.onclick = () => {
      document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach(d => { if (d !== dlg) d.close() })
      dlg.close()
      document.getElementById('gd-modal')?.remove()
      window.dispatchEvent(new CustomEvent('gd:course', { detail: id }))
    }
    return b
  }

  const card = (title: string, tag?: string) => {
    const c = el('section', '', 'sc-card')
    const h = el('div', '', 'sc-card-head')
    h.append(el('h3', title, 'sc-card-title'))
    if (tag) h.append(el('span', tag, 'sc-tag'))
    c.append(h)
    return c
  }
  const chips = <T extends string>(items: readonly (readonly [T, string])[], current: T, onPick: (v: T) => void, label: string, cls = '') => {
    const row = el('div', '', 'sc-chips ' + cls)
    row.setAttribute('role', 'group')
    row.setAttribute('aria-label', label)
    for (const [v, n] of items) {
      const b = btn(n, 'sc-chip')
      b.dataset.v = v
      b.setAttribute('aria-pressed', String(v === current))
      b.onclick = () => onPick(v)
      row.append(b)
    }
    return row
  }

  // ------------------------------------------------ explorer
  function renderExplorer() {
    const left = el('div', '', 'sc-col')
    const right = el('div', '', 'sc-col')
    const p = PATTERNS.find(x => x.id === state.pattern)!
    const lines = state.lang === 'solidity' ? p.solidity : p.rust

    const pick = card('Choose a contract')
    // Rust (Solana / Anchor) option hidden: Base only
    pick.append(chips<ScLang>([['solidity', 'Solidity (EVM)']], state.lang, v => { state.lang = v; state.pick = -1; render() }, 'Language', 'sc-lang'))
    pick.append(chips(PATTERNS.map(x => [x.id, x.name] as const), state.pattern, v => { state.pattern = v; state.pick = -1; render() }, 'Contract pattern', 'sc-patterns'))
    pick.append(el('p', p.blurb + ' Tap a highlighted line to see what it does.', 'sc-note'))
    left.append(pick)

    const code = card(p.name, state.lang === 'solidity' ? 'Solidity' : 'Rust')
    const list = el('div', '', 'sc-code')
    list.setAttribute('role', 'list')
    lines.forEach((ln, i) => {
      if (!ln.title) { const plain = el('div', '', 'sc-line plain'); plain.append(el('code', ln.code || ' ')); list.append(plain); return }
      const b = btn('', 'sc-line keyed')
      b.dataset.line = String(i)
      b.setAttribute('aria-pressed', String(state.pick === i))
      b.append(el('span', String(i + 1), 'sc-ln'), el('code', ln.code))
      b.setAttribute('aria-label', 'Line ' + (i + 1) + ': ' + ln.title)
      b.onclick = () => { state.pick = i; render(); if (innerWidth < 760) body.querySelector('.sc-explain')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }
      const row = el('div', '', 'sc-linewrap')
      row.setAttribute('role', 'listitem')
      row.append(b)
      list.append(row)
    })
    code.append(list)
    left.append(code)

    const ex = card('What this line does')
    ex.classList.add('sc-explain')
    const ln = state.pick >= 0 ? lines[state.pick] : undefined
    if (ln && ln.title) {
      ex.append(el('p', ln.title, 'sc-explain-title'))
      const pre = el('pre', '', 'sc-snippet')
      pre.append(el('code', ln.code.trim()))
      ex.append(pre)
      const a = el('div', '', 'sc-block')
      a.append(el('b', 'What it does'), el('p', ln.does ?? ''))
      const r = el('div', '', 'sc-block sc-risk')
      r.append(el('b', 'What could go wrong'), el('p', ln.risk ?? ''))
      ex.append(a, r)
      if (ln.lesson) ex.append(lessonBtn(ln.lesson[0], ln.lesson[1]))
    } else {
      ex.append(el('p', 'Tap any highlighted line in the code. You will see what it does, what could go wrong if it is coded badly, and a Campus lesson that explains the idea.', 'sc-note'))
      ex.append(lessonBtn('apps', 'Blockchain Applications'))
    }
    right.append(ex)
    body.append(left, right)
  }

  // ------------------------------------------------ builder
  function renderBuilder() {
    const left = el('div', '', 'sc-col')
    const right = el('div', '', 'sc-col')
    const solana = state.network === 'Solana'
    const fn = FUNCTIONS.find(f => f.id === state.fnId)!
    const args = argsFor(fn.id)
    const dirty = () => { state.simulated = null; signBtn.disabled = true }

    const form = card('Build a practice transaction')
    form.append(el('span', 'Network', 'sc-label'))
    form.append(chips(NETWORKS.filter(n => n.id !== 'Solana').map(n => [n.id, n.id] as const), state.network, v => {
      const wasSol = state.network === 'Solana'
      state.network = v
      if (wasSol !== (v === 'Solana')) state.recipient = v === 'Solana' ? PRESETS[0].sol : toChecksum(PRESETS[0].evm)
      state.simulated = null
      render()
    }, 'Practice network', 'sc-nets'))

    form.append(el('label', solana ? 'Program or recipient address' : 'Recipient (contract or wallet address)', 'sc-label'))
    const rec = el('input', '', 'sc-input sc-mono')
    rec.type = 'text'
    rec.spellcheck = false
    rec.autocomplete = 'off'
    rec.value = state.recipient
    rec.setAttribute('aria-label', 'Recipient address')
    rec.dataset.field = 'recipient'
    const recNote = el('p', '', 'sc-addr-note')
    const paintRec = () => {
      const c = checkAddress(rec.value, solana)
      recNote.textContent = c.note
      recNote.className = 'sc-addr-note ' + (c.ok ? 'good' : 'bad')
    }
    rec.oninput = () => { state.recipient = rec.value; dirty(); paintRec() }
    form.append(rec)
    const presets = el('div', '', 'sc-chips sc-presets')
    presets.setAttribute('aria-label', 'Recipient presets')
    for (const p of PRESETS) {
      const b = btn(p.name, 'sc-chip')
      b.dataset.preset = p.id
      b.onclick = () => {
        state.recipient = solana ? p.sol : p.id === 'checksum' ? breakChecksum(PRESETS[1].evm) : p.id === 'safe' || p.id === 'router' ? toChecksum(p.evm) : p.evm
        state.simulated = null
        render()
      }
      presets.append(b)
    }
    form.append(presets, recNote)
    paintRec()

    const vrow = el('div', '', 'sc-field')
    vrow.append(el('label', 'Value in ' + NETWORKS.find(n => n.id === state.network)!.native + ' sent with the call', 'sc-label'))
    const val = el('input', '', 'sc-input')
    val.type = 'text'
    val.inputMode = 'decimal'
    val.value = state.value
    val.setAttribute('aria-label', 'Value')
    val.dataset.field = 'value'
    val.oninput = () => { state.value = val.value; dirty() }
    vrow.append(val)
    form.append(vrow)

    form.append(el('label', solana ? 'Instruction' : 'ABI function', 'sc-label'))
    const sel = el('select', '', 'sc-input sc-fn')
    sel.setAttribute('aria-label', 'ABI function')
    for (const f of FUNCTIONS) {
      const o = el('option', f.sig)
      o.value = f.id
      if (f.id === fn.id) o.selected = true
      sel.append(o)
    }
    sel.onchange = () => { state.fnId = sel.value; state.simulated = null; render() }
    form.append(sel)

    fn.args.forEach((a, i) => {
      const f = el('div', '', 'sc-field')
      f.append(el('label', a.name + ': ' + a.label.replace(/^[a-zA-Z]+ /, ''), 'sc-label'))
      const inp = el('input', '', 'sc-input' + (a.type !== 'uint256' ? ' sc-mono' : ''))
      inp.type = 'text'
      inp.spellcheck = false
      inp.autocomplete = 'off'
      inp.value = args[i] ?? ''
      inp.dataset.arg = a.name
      inp.setAttribute('aria-label', a.name)
      inp.oninput = () => { args[i] = inp.value; dirty(); paintData() }
      f.append(inp)
      if (fn.id === 'approve' && a.name === 'amount') {
        const m = btn('Use unlimited amount', 'sc-mini')
        m.onclick = () => { args[i] = MAX_UINT.toString(); state.simulated = null; render() }
        f.append(m)
      }
      form.append(f)
    })

    const actions = el('div', '', 'sc-actions')
    const simBtn = btn('Simulate Transaction', 'sc-btn sc-primary')
    const signBtn = btn('Sign Practice Tx', 'sc-btn')
    signBtn.disabled = !state.simulated
    simBtn.onclick = () => {
      state.simulated = simulate({ network: state.network, recipient: state.recipient, value: state.value, fnId: fn.id, args })
      const r = state.simulated
      state.receipts.unshift({ n: state.receipts.length + 1, network: state.network, fn: fn.sig.split('(')[0], to: state.recipient, status: r.fails ? 'Simulation failed' : r.warnings.some(w => w.tone !== 'good') ? 'Simulated with warnings' : 'Simulated, looks safe', fee: feeEstimate(state.network, fn.id).fee, hash: '', signed: false })
      if (!r.fails) finishStandalonePractice('contracts')
      say(r.fails ? 'The dry run found a problem that would make this transaction fail.' : 'Dry run complete. Read the warnings before signing.')
      render()
      if (innerWidth < 760) body.querySelector('.sc-warnings')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    }
    signBtn.onclick = () => {
      if (!state.simulated) return
      const r = state.simulated
      const hash = '0x' + keccak256(utf8(state.network + state.recipient + fn.sig + args.join(',') + state.receipts.length))
      state.receipts.unshift({ n: state.receipts.length + 1, network: state.network, fn: fn.sig.split('(')[0], to: state.recipient, status: r.fails ? 'Practice tx reverted' : 'Practice tx confirmed', fee: feeEstimate(state.network, fn.id).fee, hash, signed: true })
      state.simulated = null
      say('Practice transaction signed with play money. Nothing was sent to a real network.')
      render()
    }
    actions.append(simBtn, signBtn)
    form.append(actions)
    left.append(form)

    // calldata
    const data = card(solana ? 'Instruction data' : 'Calldata', 'live hex')
    const hexOut = el('pre', '', 'sc-hex')
    hexOut.setAttribute('aria-label', 'Hex calldata')
    const breakdown = el('ol', '', 'sc-parts')
    data.append(hexOut, breakdown)
    const paintData = () => {
      const enc = encodeCall(fn, args, solana)
      hexOut.textContent = enc.hex
      breakdown.replaceChildren()
      for (const p of enc.parts) {
        const li = el('li', '', 'sc-part sc-part-' + p.kind)
        const top = el('div', '', 'sc-part-top')
        top.append(el('b', p.label))
        const code = el('code', p.hex)
        li.append(top, code, el('p', p.detail))
        breakdown.append(li)
      }
    }
    paintData()
    right.append(data)

    const fee = feeEstimate(state.network, fn.id)
    const feeCard = card('Fee estimate', state.network)
    const grid = el('div', '', 'sc-fee')
    for (const [k, v] of [['Work', fee.units], ['Network fee', fee.fee], ['About', fee.usd]]) {
      const c = el('div', '', 'sc-fee-item')
      c.append(el('span', k), el('b', v))
      grid.append(c)
    }
    feeCard.append(grid, el('p', 'Practice estimate only. Real fees change with network demand.', 'sc-note'))
    right.append(feeCard)

    const warn = card('Safety check')
    warn.classList.add('sc-warnings')
    if (state.simulated) {
      const ul = el('ul', '', 'sc-warn-list')
      for (const w of state.simulated.warnings) ul.append(el('li', w.text, 'sc-warn ' + w.tone))
      warn.append(ul)
    } else warn.append(el('p', 'Tap Simulate Transaction to run a practice dry run. Warnings appear here before you can sign.', 'sc-note'))
    right.append(warn)

    const log = card('Practice tx receipt log', state.receipts.length ? String(state.receipts.length) : '')
    if (!state.receipts.length) log.append(el('p', 'No practice transactions yet.', 'sc-note'))
    else {
      const ul = el('ul', '', 'sc-log')
      for (const r of state.receipts.slice(0, 8)) {
        const li = el('li', '', 'sc-log-item')
        const top = el('div', '', 'sc-log-top')
        top.append(el('b', '#' + r.n + ' ' + r.fn), el('span', r.status, 'sc-log-status' + (/failed|reverted/.test(r.status) ? ' bad' : /warnings/.test(r.status) ? ' warn' : ' good')))
        const short = r.to.length > 16 ? r.to.slice(0, 8) + '...' + r.to.slice(-6) : r.to
        li.append(top, el('span', r.network + ', to ' + short + ', fee ' + r.fee, 'sc-log-sub'))
        if (r.hash) li.append(el('code', 'Practice hash ' + r.hash.slice(0, 14) + '...' + r.hash.slice(-6), 'sc-log-hash'))
        ul.append(li)
      }
      log.append(ul)
    }
    right.append(log)
    body.append(left, right)
  }

  function render() {
    tabs.querySelectorAll<HTMLButtonElement>('.sc-tab').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === state.tab)))
    body.replaceChildren()
    if (state.tab === 'explorer') renderExplorer()
    else renderBuilder()
  }

  resetBtn.onclick = () => {
    state.lang = 'solidity'; state.pattern = 'transfer'; state.pick = -1
    state.network = 'Base'; state.recipient = toChecksum(PRESETS[0].evm); state.value = '0'; state.fnId = 'transfer'; state.args = {}; state.simulated = null; state.receipts = []
    say('Reset to the starting practice setup.')
    render()
  }
  closeBtn.onclick = () => dlg.close()
  dlg.addEventListener('close', () => { dlg.remove(); onClose?.() })

  render()
  dlg.showModal(); beginStandalonePractice('contracts')
}
