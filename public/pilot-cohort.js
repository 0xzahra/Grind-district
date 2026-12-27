const $=id=>document.getElementById(id);
const fields=['capacity','attendees','started','passed','practice','certificates'];
let result=null;
const number=id=>$(id).value.trim()===''?null:Number($(id).value);
const pct=(a,b)=>b===0?'—':Math.round(100*a/b)+'%';
function draw(d){
  const enabled=!!d;$('download').disabled=!enabled;$('print').disabled=!enabled;
  $('report-name').textContent=d?d.name+' · '+d.date:'Enter the workshop details to compute results.';
  $('attendance-rate').textContent=d?pct(d.attendees,d.capacity):'—';
  $('attendance-note').textContent=d?`${d.attendees} of ${d.capacity} places`:'No verified input';
  $('completion-rate').textContent=d?pct(d.passed,d.started):'—';
  $('completion-note').textContent=d?`${d.passed} of ${d.started} starts`:'No verified input';
  $('practice-rate').textContent=d?pct(d.practice,d.attendees):'—';
  $('practice-note').textContent=d?`${d.practice} of ${d.attendees} attendees`:'No verified input';
  $('certificate-count').textContent=d?String(d.certificates):'—';
  $('quote-report').textContent=d&&d.quote!==null?'Non-binding proposed fee: '+new Intl.NumberFormat('en',{style:'currency',currency:d.currency}).format(d.quote):'';
}
function reject(msg){result=null;$('errors').textContent=msg;draw(null)}
$('cohort-form').addEventListener('submit',e=>{
  e.preventDefault();const d={name:$('cohort-name').value.trim(),date:$('cohort-date').value,currency:$('currency').value,quote:number('quote')};
  for(const f of fields)d[f]=number(f);
  if(!d.name||!d.date){reject('Enter a cohort name and date.');return}
  if(fields.some(f=>!Number.isSafeInteger(d[f])||d[f]<0||d[f]>100000)){reject('Enter a whole number of 0 or greater in every count.');return}
  if(d.attendees>d.capacity||d.started>d.attendees||d.passed>d.started||d.practice>d.attendees||d.certificates>d.passed){reject('Check the count order: attendance ≤ places, starts ≤ attendees, passes ≤ starts, practice ≤ attendees, certificates ≤ passes.');return}
  if(d.quote!==null&&(!Number.isFinite(d.quote)||d.quote<0||d.quote>1000000000)){reject('Enter a valid non-negative quotation, or leave it blank.');return}
  result=d;$('errors').textContent='Report calculated from your entered aggregate counts.';draw(result)
});
$('cohort-form').addEventListener('input',()=>{if(result){result=null;draw(null);$('errors').textContent='Inputs changed. Prepare the report again.'}});
$('clear-cohort').addEventListener('click',()=>{$('cohort-form').reset();result=null;draw(null);$('errors').textContent='Cleared.'});
const cell=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
$('download').onclick=()=>{if(!result)return;const d=result;
 const rows=[['Cohort','Date',...fields,'Currency','Non-binding quote','Source'],[d.name,d.date,...fields.map(k=>d[k]),d.currency,d.quote??'','Manually entered aggregate counts; not audited']];
 const url=URL.createObjectURL(new Blob([rows.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='grind-district-cohort-report.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$('print').onclick=()=>{if(result)window.print()};
