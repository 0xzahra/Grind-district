// Offline-testable staging adapter. Read-only RPC; never constructs, signs or sends a payment.
import { createPublicClient, http, erc20Abi, parseEventLogs, type Hash } from 'viem'
import { baseSepolia } from 'viem/chains'
import { GAME_CREDIT_TEST_CHAIN, type VerifiedReceipt } from '../../src/gameCreditFulfillment.ts'
export const BASE_SEPOLIA_USDC='0x036cbd53842c5426634e7929541ec2318f3dcf7e' as const
export function testnetClient(rpcUrl:string){return createPublicClient({chain:baseSepolia,transport:http(rpcUrl,{timeout:8000,retryCount:1})})}
export async function readConfirmedTestnetReceipt(client:ReturnType<typeof testnetClient>,hash:Hash):Promise<VerifiedReceipt>{
  if(!/^0x[0-9a-f]{64}$/i.test(hash))throw new Error('Invalid transaction hash')
  if(await client.getChainId()!==GAME_CREDIT_TEST_CHAIN)throw new Error('Wrong RPC network')
  const [receipt,head,finalized]=await Promise.all([client.getTransactionReceipt({hash}),client.getBlockNumber({cacheTime:0}),client.getBlock({blockTag:'finalized'})])
  if(receipt.transactionHash.toLowerCase()!==hash.toLowerCase()||head<receipt.blockNumber)throw new Error('Receipt unavailable')
  const block=await client.getBlock({blockNumber:receipt.blockNumber})
  if(block.hash!==receipt.blockHash||block.number!==receipt.blockNumber)throw new Error('Payment confirmation changed; try again')
  if(finalized.number===null||!finalized.hash||finalized.number>head)throw new Error('Could not verify finalized block')
  if(receipt.logs.some(l=>l.removed||l.blockHash!==receipt.blockHash||l.transactionHash?.toLowerCase()!==hash.toLowerCase()))throw new Error('Payment confirmation changed; try again')
  const transfers=parseEventLogs({abi:erc20Abi,logs:receipt.logs.filter(l=>l.address.toLowerCase()===BASE_SEPOLIA_USDC),eventName:'Transfer',strict:true}).map(l=>({token:l.address,from:l.args.from,to:l.args.to,amount:l.args.value}))
  return {hash:receipt.transactionHash,chainId:GAME_CREDIT_TEST_CHAIN,block:receipt.blockNumber,blockTimestamp:Number(block.timestamp)*1000,confirmations:Number(head-receipt.blockNumber+1n),finalized:finalized.number>=receipt.blockNumber,blockHash:receipt.blockHash,finalizedBlock:finalized.number,success:receipt.status==='success',transfers}
}
