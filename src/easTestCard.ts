import {createPublicClient,http,type Hex,type Address} from 'viem'
import {baseSepolia} from 'viem/chains'
import {EAS_TEST_ADDRESS,EAS_TEST_REGISTRY,EAS_TEST_CHAIN,EAS_TEST_UID,EAS_TEST_RPC,EAS_TEST_EXPLORER,EAS_TEST_SCHEMA_ABI,testSchemaMatches,checkPreparedProof} from './easCertificateProof.ts'
import './easTestCard.css'

type Request=(body:Record<string,unknown>)=>Promise<Record<string,unknown>>
export function renderEasTestCard(course:string,certId:string,request:Request):HTMLElement{
 const card=document.createElement('section');card.className='eas-test-card'
 const el=<K extends keyof HTMLElementTagNameMap>(t:K,s:string)=>{const e=document.createElement(t);e.textContent=s;return e}
 const btn=(s:string,cb:()=>void)=>{const b=el('button',s);b.type='button';b.className='gm-link';b.onclick=cb;return b}
 const status=el('p','Check the test schema before preparing a proof. No transaction is sent by this check.');status.setAttribute('role','status')
 const info=el('p','Optional earned-course proof on Base Sepolia (test only). It contains a certificate commitment, section and issue time, not your name, username, email or certificate link. Your chosen wallet is publicly visible. No token is minted. Test ETH may be needed only if you choose to submit.')
 const title=el('strong','EAS course proof · preview only')
 const buttons=document.createElement('div');buttons.className='eas-test-actions'
 const link=el('a','EAS testnet explorer');link.href=EAS_TEST_EXPLORER;link.target='_blank';link.rel='noopener noreferrer'
 const consent=el('label','');const box=document.createElement('input');box.type='checkbox';consent.append(box,document.createTextNode(' I consent to an optional, public Base Sepolia test proof.'))
 const check=btn('Check test schema',()=>void run(async()=>{
  const client=createPublicClient({chain:baseSepolia,transport:http(EAS_TEST_RPC,{timeout:9000,retryCount:1})})
  if(await client.getChainId()!==EAS_TEST_CHAIN)throw Error('Could not verify the test network')
  const schema=await client.readContract({address:EAS_TEST_REGISTRY,abi:EAS_TEST_SCHEMA_ABI,functionName:'getSchema',args:[EAS_TEST_UID]})
  if(!testSchemaMatches(schema)){status.textContent='The candidate privacy-preserving schema is not registered yet. Test proof submission is disabled.';return}
  const result=await request({action:'status'})
  if(result.ready!==true){status.textContent='Test schema exists; the dedicated test issuer is not configured. Nothing can be sent.';return}
  status.textContent='Testnet schema and issuer configured. Consent before preparing your earned-section proof.';prep.hidden=false;consent.hidden=false
 }))
 const prep=btn('Prepare test proof',()=>void run(async()=>{
  if(!box.checked)throw Error('Select the consent box first.')
  if(!course.startsWith('section-'))throw Error('An earned Campus section certificate is required.')
  const {gameWalletSigner}=await import('./privyWallet.ts');const wallet=await gameWalletSigner()
  const raw=await request({action:'prepare',course,certId,to:wallet.address,consent:true})
  const calldata=checkPreparedProof(raw,wallet.address,certId,course)
  prepared={address:wallet.address,calldata};status.textContent='Prepared for '+wallet.address.slice(0,6)+'…'+wallet.address.slice(-4)+' on Base Sepolia only. Review the wallet prompt in the next step. No money or NFT is sent.';send.hidden=false
 }))
 const send=btn('Review & submit TEST proof',()=>void run(async()=>{
  if(!prepared||!box.checked)throw Error('Prepare and consent to the test proof again.')
  const pending=prepared
  const {gameWalletSigner}=await import('./privyWallet.ts'),wallet=await gameWalletSigner()
  if(wallet.address.toLowerCase()!==pending.address.toLowerCase())throw Error('Wallet changed. Prepare the proof again.')
  const p=wallet.provider,chain='0x'+EAS_TEST_CHAIN.toString(16)
  const initial=String(await p.request({method:'eth_chainId'})).toLowerCase()
  if(initial!==chain)await p.request({method:'wallet_switchEthereumChain',params:[{chainId:chain}]})
  if(String(await p.request({method:'eth_chainId'})).toLowerCase()!==chain)throw Error('Wallet did not switch to Base Sepolia. Nothing sent.')
  const accounts=await p.request({method:'eth_accounts'}) as string[]
  if(!Array.isArray(accounts)||!accounts.some(a=>a.toLowerCase()===pending.address.toLowerCase()))throw Error('Linked wallet changed. Nothing sent.')
  if(!box.checked)throw Error('Consent was withdrawn. Nothing sent.')
  // Disarm before a wallet request; a timed-out submission must be verified before retrying.
  prepared=null;send.hidden=true;prep.hidden=true
  const hash=String(await p.request({method:'eth_sendTransaction',params:[{from:pending.address,to:EAS_TEST_ADDRESS,data:pending.calldata,chainId:chain,value:'0x0'}]}))
  if(!/^0x[0-9a-fA-F]{64}$/.test(hash))throw Error('Wallet response uncertain. Check the wallet transaction history before trying again.')
  tx.value=hash;txRow.hidden=false;status.textContent='Test transaction submitted. Verify the receipt after confirmation.'
 }))
 const tx=el('input','');tx.type='text';tx.placeholder='0x… Base Sepolia transaction hash';tx.setAttribute('aria-label','Base Sepolia test transaction hash');tx.spellcheck=false
 const verify=btn('Verify testnet receipt',()=>void run(async()=>{
  if(!box.checked)throw Error('Explicit consent required.')
  if(!/^0x[0-9a-fA-F]{64}$/.test(tx.value.trim()))throw Error('Enter a Base Sepolia transaction hash.')
  const {gameWalletSigner}=await import('./privyWallet.ts'),wallet=await gameWalletSigner()
  const r=await request({action:'verify',course,certId,to:wallet.address,hash:tx.value.trim(),consent:true})
  if(r.verified!==true||r.testOnly!==true||r.chainId!==EAS_TEST_CHAIN||r.schema!==EAS_TEST_UID||typeof r.uid!=='string'||!/^0x[0-9a-fA-F]{64}$/.test(r.uid))throw Error('No matching verified test proof.')
  const a=el('a','View verified test attestation');a.href=EAS_TEST_EXPLORER+'/attestation/view/'+r.uid;a.target='_blank';a.rel='noopener noreferrer';status.replaceChildren(document.createTextNode('Verified issuer proof on Base Sepolia. '),a)
 }))
 const txRow=document.createElement('div');txRow.className='eas-test-actions';txRow.append(tx,verify)
 let prepared:{address:Address,calldata:Hex}|null=null,busy=false
 async function run(f:()=>Promise<void>){if(busy)return;busy=true;for(const b of [check,prep,send,verify])b.disabled=true;try{await f()}catch(e){status.textContent=(e as Error).message||'Could not check test proof.'}finally{busy=false;for(const b of [check,prep,send,verify])b.disabled=false}}
 prep.hidden=true;send.hidden=true;consent.hidden=true;txRow.hidden=true
 // A returning user can paste a prior test receipt once readiness and consent are found.
 box.onchange=()=>{if(!box.checked){prepared=null;send.hidden=true}txRow.hidden=!box.checked}
 buttons.append(check,prep,send,link);card.append(title,info,consent,buttons,txRow,status);return card
}
