// Data is curated, not discovered by ticker. Excludes lookalikes and undocumented wrappers.
type Deployment = { chain: string; kind: 'Mint' | 'Bridged mint' | 'Contract' | 'Bridged contract' | 'Native coin'; address?: string; explorer: string }
const sol = (address:string, bridged=false):Deployment => ({chain:'Solana',kind:bridged?'Bridged mint':'Mint',address,explorer:'https://solscan.io/token/'+address})
const evm = (chain:string, host:string, address:string, bridged=false):Deployment => ({chain,kind:bridged?'Bridged contract':'Contract',address,explorer:'https://'+host+'/token/'+address})
export const memeNetworks: Readonly<Record<string, readonly Deployment[]>> = {
  doge: [{chain:'Dogecoin',kind:'Native coin',explorer:'https://dogecoin.com/dogepedia/articles/what-is-dogecoin/'}],
  shib: [evm('Ethereum','etherscan.io','0x95aD61b0a150d79219dCF64E1E6Cc01f0B64C4cE')],
  pepe: [evm('Ethereum','etherscan.io','0x6982508145454ce325ddbe47a25d4ec3d2311933')],
  wif: [sol('EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm')],
  // Portal entries are matched to the Solana mint in Wormhole's own token list.
  bonk: [sol('DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263'),
    evm('Ethereum','etherscan.io','0x1151cb3d861920e07a38e03eead12c32178567f6',true),
    evm('BNB Smart Chain','bscscan.com','0xa697e272a73744b343528c3bc4702f2565b2f422',true),
    evm('Polygon','polygonscan.com','0xe5b49820e5a1063f6f4ddf851327b5e8b2301048',true)],
  popcat: [sol('7GCihgDB8fe6KNjn2MYtkzZcRjQ3t9GHdC8uHYmW2hr')],
  pengu: [sol('2zMMhcVQEXDtdE6vsFS7S7D5oUodfJHE8vd1gnBouauv'),
    evm('Ethereum','etherscan.io','0x6418c0dd099a9fda397c766304cdd918233e8847',true),
    evm('BNB Smart Chain','bscscan.com','0x6418c0dd099a9fda397c766304cdd918233e8847',true),
    evm('Abstract','abscan.org','0x9ebe3a824ca958e4b3da772d2065518f009cba62',true),
    evm('HyperEVM','hyperevmscan.io','0xfa44c2634ff17cbe26dc3007d36bd61c79068c14',true)],
  mog: [evm('Ethereum','etherscan.io','0xaaee1a9723aadb7afa2810263653a34ba2c21c7a'),
    evm('Base','basescan.org','0x2da56acb9ea78330f947bd57c54119debda7af71',true),
    sol('26VfKb7jjtdEdvfovoBijScoZmJbWWasFZkgfUD5w7cy',true),
    evm('BNB Smart Chain','bscscan.com','0x1d0a4821fdef156b0d051d08a166de5df2788cf7',true)],
  bome: [sol('ukHH6c7mMyiWCf1b9pnWe25TSpkDDt3H5pQZgZ74J82')],
}
