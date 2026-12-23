import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { prepareGameCreditOrder, verifyGameCreditPayment, GAME_CREDIT_TEST_CHAIN, type VerifiedReceipt } from '../src/gameCreditFulfillment.ts'
const payer='0x1111111111111111111111111111111111111111' as const
const payee='0x2222222222222222222222222222222222222222' as const
const usdc='0x3333333333333333333333333333333333333333' as const
const wrong='0x4444444444444444444444444444444444444444' as const
const hash=('0x'+'ab'.repeat(32))
const scope={chainId:GAME_CREDIT_TEST_CHAIN,usdc,payee}
const own={id:'11111111-1111-1111-1111-111111111111',userId:'test-player',payer,linkedWallets:[payer],totalCents:500,head:99n,now:1000000}
const a=prepareGameCreditOrder(own,scope)
const b=prepareGameCreditOrder({...own,id:'22222222-2222-2222-2222-222222222222'},scope)
const receipt:VerifiedReceipt={hash,chainId:GAME_CREDIT_TEST_CHAIN,block:100n,blockTimestamp:1001000,confirmations:12,finalized:true,blockHash:"0x"+"bc".repeat(32),finalizedBlock:110n,success:true,transfers:[{token:usdc,from:payer,to:payee,amount:5000000n}]}
assert.throws(()=>prepareGameCreditOrder(own,{...scope,chainId:8453}),/Sepolia/)
assert.throws(()=>prepareGameCreditOrder({...own,linkedWallets:[wrong]},scope),/payer/)
assert.throws(()=>prepareGameCreditOrder({...own,totalCents:499},scope),/listed/)
assert.throws(()=>verifyGameCreditPayment(a,'other',receipt),/not found/)
for(const r of [{...receipt,chainId:8453},{...receipt,confirmations:11},{...receipt,finalized:false},{...receipt,finalizedBlock:99n},{...receipt,blockHash:"invalid"},{...receipt,block:99n},{...receipt,blockTimestamp:a.expiresAt+1},{...receipt,success:false},{...receipt,hash:'not-a-hash'},{...receipt,transfers:[]},{...receipt,transfers:[{...receipt.transfers[0],from:wrong}]},{...receipt,transfers:[{...receipt.transfers[0],to:wrong}]},{...receipt,transfers:[{...receipt.transfers[0],token:wrong}]},{...receipt,transfers:[{...receipt.transfers[0],amount:4999999n}]},{...receipt,transfers:[{...receipt.transfers[0],amount:5000001n}]},{...receipt,transfers:[...receipt.transfers,...receipt.transfers]}])assert.throws(()=>verifyGameCreditPayment(a,own.userId,r))
const credit=verifyGameCreditPayment(a,own.userId,receipt)
assert.deepEqual([credit.totalCents,credit.feeCents,credit.gameDollars],[500,10,10000])
// Test the atomic, unique-receipt contract against a real isolated local SQL database.
// This is not the production database nor an RPC or a blockchain transaction.
const db=new DatabaseSync(':memory:')
db.exec(`CREATE TABLE credits(user_id TEXT PRIMARY KEY,balance INTEGER NOT NULL CHECK(balance>=0)); CREATE TABLE fulfilled(order_id TEXT PRIMARY KEY,user_id TEXT NOT NULL,chain_id INT NOT NULL,tx_hash TEXT NOT NULL,amount INT NOT NULL,UNIQUE(chain_id,tx_hash));`)
function fulfill(c:ReturnType<typeof verifyGameCreditPayment>){
  db.exec('BEGIN IMMEDIATE')
  try{
    const prior=db.prepare('SELECT * FROM fulfilled WHERE order_id=?').get(c.orderId)
    if(prior){if(prior.user_id!==c.userId||prior.chain_id!==c.chainId||prior.tx_hash!==c.txHash||prior.amount!==c.gameDollars)throw new Error('Order already settled differently');db.exec('COMMIT');return 'already'}
    db.prepare('INSERT INTO fulfilled VALUES(?,?,?,?,?)').run(c.orderId,c.userId,c.chainId,c.txHash,c.gameDollars)
    db.prepare('INSERT INTO credits VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET balance=balance+excluded.balance').run(c.userId,c.gameDollars)
    db.exec('COMMIT');return 'credited'
  }catch(e){db.exec('ROLLBACK');throw e}
}
assert.equal(fulfill(credit),'credited');assert.equal(fulfill(credit),'already')
assert.throws(()=>fulfill(verifyGameCreditPayment(b,own.userId,receipt)),/UNIQUE/)
assert.equal(db.prepare('SELECT balance FROM credits WHERE user_id=?').get(own.userId)?.balance,10000)
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM fulfilled').get()?.n,1)
assert.throws(()=>fulfill({...credit,txHash:'0x'+'cd'.repeat(32)}),/settled differently/)
assert.equal(db.prepare('SELECT balance FROM credits WHERE user_id=?').get(own.userId)?.balance,10000)
console.log('PASS: test-only receipt rules, wrong payer/network/asset/payee, partial/duplicate/expired payment, 12 confirmations, exact 10,000 credits, atomic replay and cross-order double-credit prevention. No real payment or mint.')
