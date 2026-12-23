import { node } from './fieldExercise.ts'
import { addLiquidity, sampleSwap, removeQuote, type PoolPosition } from './liquidityLab.ts'
const usd=(x:number)=>x.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2})
const qty=(x:number)=>x.toLocaleString('en-US',{maximumFractionDigits:4})

/** A full add/trade/remove loop inside the simulated market venue desk. */
export function liquidityPractice() {
  const box=node('section','','gd-pool-position')
  const title=node('h3','Provide liquidity'), prompt=node('p'), choices=node('div','','gd-venues-quantity')
  const state=node('div'), live=node('p','','gd-venues-result')
  choices.setAttribute('role','group'); choices.setAttribute('aria-label','Pool exercise controls')
  live.setAttribute('role','status')
  let pos: PoolPosition | null=null,removed=false
  const btn=(label:string,run:()=>void)=>{const b=node('button',label);b.type='button';b.onclick=run;return b}
  function draw(message:string) {
    choices.replaceChildren(); state.replaceChildren(); live.textContent=message
    if(!pos){
      prompt.textContent='The pool starts with 1,000 DIST and $10,000. Add equal values of both assets. Only these exercise balances change.'
      for(const n of [5,20,50])choices.append(btn(n+' DIST + '+usd(n*10),()=>{pos=addLiquidity(n);draw('Liquidity added. Your share of the pool stays the same as traders swap.')}))
      return
    }
    const v=removeQuote(pos), rows=node('dl')
    for (const [label,value] of [
      ['Pool ratio','1 DIST = '+usd(v.price)],['Your pool share',(100*pos.fraction).toFixed(2)+'%'],
      [removed?'Removed':'If removed now',qty(v.units)+' DIST + '+usd(v.dollars)],['At the pool price',usd(v.value)],
      ['If you just held',usd(v.hold)],['Pool minus holding',usd(v.netVsHold)],
      ['Trading fees attributed to your share',qty(v.feeUnits)+' DIST + '+usd(v.feeDollars)],
      ['Difference without fees',v.ilPct.toFixed(2)+'%'],
    ])rows.append(node('dt',label),node('dd',value))
    state.append(rows)
    prompt.textContent=removed?'Position closed. No funds or rewards leave this practice desk.':'You own part of both reserves. Try a sample trade, then compare your share with simply holding your original assets.'
    if(removed) choices.append(btn('New pool',()=>{pos=null;removed=false;draw('A fresh fictional pool.')}))
    else {
      if(pos.swaps<8)for(const [side,label] of [['buy','Trader buys DIST'],['sell','Trader sells DIST']] as const)choices.append(btn(label,()=>{pos=sampleSwap(pos!,side);draw('Swap '+pos.swaps+' filled. The 0.3% fee stayed in the pool.')}))
      choices.append(btn('Remove my liquidity',()=>{if(removed)return;removed=true;window.dispatchEvent(new CustomEvent('gd:recap-practice',{detail:'defi'}));draw('Both assets returned: '+qty(v.units)+' DIST and '+usd(v.dollars)+'.')}))
    }
  }
  const note=node('details')
  note.append(node('summary','Why did my result change?'),node('p','When a trader buys DIST, the pool holds less DIST and more dollars. The ratio moves, so withdrawing can give you less value than simply holding. The difference before fees is called impermanent loss; removing makes the difference real for this position.'),node('p','Fees stay in reserves and can offset some or all of the difference. They are already counted in the withdrawal, not an extra payment. The pool’s own fictional price is used for both comparisons; gas and outside markets are excluded.'))
  box.append(title,prompt,choices,state,live,note);draw('Choose a deposit to start.')
  return box
}
