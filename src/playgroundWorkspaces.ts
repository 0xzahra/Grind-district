import { node } from './fieldExercise.ts'
import { coachBar } from './coachBar.ts'
import { practiceBadge } from './practiceBadge.ts'
import { mountTokenTemplate } from './tokenTemplatePractice.ts'
import { mountMakerStudio } from './makerStudio.ts'
import { makePracticeWallet, practiceMoney, type PracticeWallet } from './practiceWallet.ts'
import { encodeSet,inspectSet,toyContract,toyRustData,workspaceLabels,type Workspace } from './playgroundWorkspaceData.ts'
import { mountNftMarketplacePractice } from './nftMarketplacePractice.ts'
import { mountWalletPractice, type TrainingSide } from './walletPracticeUi.ts'
import { buildSmartContractsLearnSection, mountPlaygroundExtraWorkspace } from './playgroundCategories.ts'
import './playgroundWorkspaces.css'

const btn=(s:string,fn:()=>void)=>{const b=node('button',s);b.type='button';b.onclick=fn;return b}
const recap=(type:string)=>window.dispatchEvent(new CustomEvent('gd:recap-practice',{detail:type}))
const help=(s:string)=>node('p',s,'pws-help')
const strongly=(s:string)=>node('strong',s)
const select=(label:string,values:string[])=>{const l=node('label',label);const s=node('select');s.setAttribute('aria-label',label);for(const v of values)s.add(new Option(v));l.append(s);return {l,s}}
const number=(label:string,initial:string)=>{const l=node('label',label),i=node('input');i.type='number';i.min='1';i.max='100';i.step='1';i.value=initial;l.append(i);return {l,i}}
const row=(...children:HTMLElement[])=>{const d=node('div','','pws-row');d.append(...children);return d}
const titles:Record<Workspace,string>={
  wallet:'Inspect every request on the device before confirming.',
  marketplace:'Open a listing. Check price, rights and collection before buying.',
  token:'Choose who the token is for, how many units exist and how the supply is split.',
  vibeCoding:'Keep prompts small, test with fake data first, and never paste secrets.',
  brand:'Keep your bio clear, pin real proof of work, and review before posting.',
  p2p:'Stay inside escrow and verify settled funds directly in your own bank app.',
  arbitrage:'Compare gross spreads against fees, gas, slippage, and transfer delay.',
  contracts:'Compare destination and transaction data. A valid-looking address is not proof that it is the intended recipient.',
}

export function openColdWalletTraining(back:()=>void) {
  // Gadgets offers free training, not a catalog item or a receipt in player data.
  openPracticeWorkspace('wallet',makePracticeWallet(0),false,back,{walletStart:'cold',logPractice:false})
}
export function openPracticeWorkspace(kind:Workspace,wallet:PracticeWallet,tech:boolean,back:()=>void,
  options: {walletStart?:TrainingSide;logPractice?:boolean} = {}) {
  const d=node('dialog','','pws');d.setAttribute('aria-label',workspaceLabels[kind]);d.addEventListener('keydown',e=>e.stopPropagation())
  d.dataset.workspace=kind
  const h=node('header'),heading=node('div','','pws-header-heading')
  heading.append(node('h2',workspaceLabels[kind]),practiceBadge());h.append(heading,btn('Close',()=>d.close()))
  const content=node('section','','pws-content'),guide=coachBar(titles[kind],false,true,true)
  const status=node('p','','pws-status');status.setAttribute('role','status')
  const announce=(s:string,cue='Read the result of that practice action before deciding what to do next.')=>{status.textContent=s;guide.say(cue)}
  let cleanup:undefined|(()=>void)
  const clear=()=>{cleanup?.();cleanup=undefined;content.replaceChildren();status.textContent=''}
  d.dataset.mode=tech?'technical':'guided'
  d.append(h,content)
  // Vibe Coding shows its own step feedback; keep the tappable Zahra portrait, not a second coach rail.
  if (kind !== 'vibeCoding') d.append(status,guide.bar)
  document.body.append(d);d.showModal()
  d.onclose=()=>{cleanup?.();guide.dismiss();d.remove();back()}

  if(kind==='wallet'){
    mountWalletPractice(content,options.walletStart??'hot',announce,()=>{
      if(options.logPractice!==false) recap('wallet')
    })
  }else if(kind==='contracts'){
    const eth=()=>{
      clear();const code=node('pre','contract Demo {\n  uint256 public counter;\n  function set(uint256 n) external {\n    counter = n;\n  }\n}');const a=number('Value to put in the counter','7')
      const to=select('Recipient',['Exercise contract','Different sample address']);const data=node('textarea')
      data.setAttribute('aria-label','Transaction data');data.spellcheck=false;data.value=encodeSet(7)
      const recipient=node('code',toyContract);to.s.onchange=()=>{recipient.textContent=to.s.selectedIndex?'0x0000000000000000000000000000000000000001':toyContract;status.textContent=''}
      content.append(row(strongly('Ethereum · Solidity'),btn('Solana · Rust',sol)),help('Transaction building (local simulation only). The ABI describes a function. The recipient is the contract that receives the call; hex data describes what to do. These are training fixtures.'),...(tech?[code]:[]),node('code','ABI: function set(uint256 n)'),a.l,btn('Encode data',()=>{const n=Number(a.i.value);if(!Number.isSafeInteger(n)||n<0||n>100){announce('Choose a whole value from 0 to 100.');return}data.value=encodeSet(n);announce('Encoded: four-byte selector, then a 32-byte unsigned integer.')}),to.l,recipient,data,btn('Inspect transaction',()=>{const out=inspectSet(recipient.textContent!,data.value.trim());announce(out.message);if(out.ok)recap('contracts')}),buildSmartContractsLearnSection())
      a.i.min='0'
    }
    const sol=()=>{
      clear();const v=select('Counter value',['7','42','99'])
      const bytes=node('code',toyRustData(7));v.s.onchange=()=>{bytes.textContent=toyRustData(Number(v.s.value));status.textContent=''}
      content.append(row(btn('Ethereum · Solidity',eth),strongly('Solana · Rust')),help('Transaction building (local simulation only). Instruction tag 01 selects “set”; the next eight bytes store an unsigned number, least-significant byte first. Solana uses a program ID and account list, not an EVM ABI.'),...(tech?[node('pre','fn read_set(data: &[u8]) -> Option<u64> {\n  if data.len() != 9 || data[0] != 1 { return None }\n  Some(u64::from_le_bytes(data[1..].try_into().ok()?))\n}')]:[]),v.l,bytes,btn('Read instruction',()=>{announce('Set demo counter to '+v.s.value+'. Real programs must also verify account ownership and permission to update it.');recap('contracts')}),buildSmartContractsLearnSection())
    }
    eth()
  }else if(kind==='marketplace'){
    mountNftMarketplacePractice(content,wallet,announce,()=>recap('nfts'))
  }else if(kind==='vibeCoding'||kind==='brand'||kind==='p2p'||kind==='arbitrage'){
    mountPlaygroundExtraWorkspace(kind,content,announce,recap)
  }else{
    const intro=()=>{
      clear();content.append(node('p','Practice budget: '+practiceMoney(wallet.balance())),btn('Use sample $20 budget',()=>{wallet.useSampleBudget();intro()}),strongly('Token Launchpad · separate from NFT Marketplace'),help('Decide who needs the token, how many units exist, and who gets them before launching. A guided template can handle some launches (like Clanker, Sablier vesting, or OpenZeppelin Wizard). No token or launchpad is deployed here.'),btn('Practise supply and allocation',()=>{
        clear();cleanup=mountMakerStudio(content,{mode:'token',funds:wallet,onComplete:()=>recap('token'),onClose:intro,onCue:message=>guide.say(message)})
      }),btn('Build a launchpad rule template',()=>{clear();mountTokenTemplate(content,tech,intro,()=>recap('token'))}),btn('Explore the contract coding path',()=>openPracticeWorkspace('contracts',wallet,true,()=>d.focus())),help('A launchpad is an application for creating or distributing assets. Creating one token in a template is not the same as building a launchpad.'))
    }
    intro()
  }
}
