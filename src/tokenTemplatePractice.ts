import {node as n} from './fieldExercise.ts'
import {issueTrial,validTemplate,type TrialTemplate} from './playgroundWorkspaceData.ts'
const button=(text:string,fn:()=>void)=>{const b=n('button',text);b.type='button';b.onclick=fn;return b}
function num(name:string,initial:number,min:number,max:number){
 const input=n('input');input.type='number';input.min=String(min);input.max=String(max);input.step='1';input.value=String(initial)
 const label=n('label',name);label.append(input);return {label,input}
}
function templateText(t:TrialTemplate,rust:boolean) {
 return rust
 ? '// Rust · pure rules, not a deployable Solana program\n'+
 'const CAP: u64 = '+t.cap+';\nconst MAX_PER_CALL: u64 = '+t.perCall+';\nconst SHARE: u64 = '+t.communityPercent+';\n'+
 'fn preview(issued: u64, qty: u64) -> Option<(u64, u64)> {\n'+
 '  let next = issued.checked_add(qty)?;\n  if qty == 0 || qty > MAX_PER_CALL || next > CAP { return None }\n'+
 '  let community = next * SHARE / 100 - issued * SHARE / 100;\n  Some((community, qty - community))\n}'
 : '// Solidity · pure rules, not a deployable token\n'+
 'uint256 constant CAP = '+t.cap+';\nuint256 constant MAX_PER_CALL = '+t.perCall+';\nuint256 constant SHARE = '+t.communityPercent+';\n'+
 'function preview(uint256 issued, uint256 qty) internal pure returns (uint256, uint256) {\n'+
 '  require(issued <= CAP && qty > 0 && qty <= MAX_PER_CALL && qty <= CAP - issued);\n'+
 '  uint256 community = (issued + qty) * SHARE / 100 - issued * SHARE / 100;\n  return (community, qty - community);\n}'
}
export function mountTokenTemplate(host:HTMLElement,technical:boolean,leave:()=>void,complete:()=>void){
 const cap=num('Total supply cap',100,10,10000),max=num('Maximum per issue',40,1,10000),share=num('Community allocation (%)',70,1,99),qty=num('Units to issue',40,1,10000)
 const net=n('select');net.add(new Option('Ethereum · Solidity'));net.add(new Option('Solana · Rust'));const network=n('label','Code example');network.append(net)
 const preview=n('details'),source=n('pre');preview.open=technical;preview.append(n('summary','Inspect the rules in code'),source)
 const summary=n('p'),out=n('p','','pws-status');out.setAttribute('role','status')
 const config=n('section'),issue=n('section');issue.hidden=true
 let rule:TrialTemplate|null=null,count=0,awarded=false
 const prepare=()=>{
   const value={cap:cap.input.valueAsNumber,perCall:max.input.valueAsNumber,communityPercent:share.input.valueAsNumber}
   if(!validTemplate(value)){out.textContent='Set a whole cap from 10 to 10,000, an issue limit at or below the cap and a community share from 1 to 99%.';return}
   rule=value;count=0;awarded=false;config.hidden=true;issue.hidden=false
   source.textContent=templateText(value,net.selectedIndex===1);qty.input.value=String(value.perCall)
   summary.textContent='Issued 0 / '+value.cap+' · community share '+value.communityPercent+'%';out.textContent='Template ready. Try one request within the issue limit, then one above it.'
 }
 const split=()=>{
   if(!rule)return
   const result=issueTrial(rule,count,qty.input.valueAsNumber)
   if(!result){out.textContent='Request declined. Check remaining supply and the maximum per issue. The recorded supply did not change.';return}
   count=result.next;summary.textContent='Issued '+count+' / '+rule.cap+' · remaining '+(rule.cap-count)
   out.textContent='Simulated issue: '+result.community+' units to the community and '+result.studio+' to the studio.'
   if(!awarded){awarded=true;complete()}
 }
 config.append(n('p','One token template can enforce the same supply and allocation rules across several issues. Set the rules before any units are issued.'),network,cap.label,max.label,share.label,button('Prepare local template',prepare))
 issue.append(summary,preview,qty.label,button('Try issuing demo units',split),button('Discard template and edit',()=>{rule=null;count=0;config.hidden=false;issue.hidden=true;out.textContent='Old simulation discarded. Adjust the rules.'}))
 host.append(button('Back to token creation',leave),n('strong','Launchpad template lab'),config,issue,out,n('small','This runs the template logic locally. It does not deploy a token, create a production launchpad, execute arbitrary code or sign anything.'))
}
