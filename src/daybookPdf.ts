import { timeLabel } from './dayRecap.ts'
import { daybookLabel, privateDaybookSections, type DaybookPage } from './daybookModel.ts'

// PDF core fonts use WinAnsi. Text is escaped as hexadecimal bytes, not interpolated into PDF commands.
const winExtras = '€\u0000‚ƒ„…†‡ˆ‰Š‹Œ\u0000Ž\u0000\u0000‘’“”•–—˜™š›œ\u0000žŸ'
const replacements:Record<string,string>={'−':'-','✓':'+','→':'>','↔':'-','\u00a0':' '}
function pdfString(s:string):string {
  let out=''
  for(const char of s.normalize('NFC')){
    const cp=char.codePointAt(0)!
    const extra=winExtras.indexOf(char)
    const latin=char.normalize('NFKD').replace(/\p{Mark}/gu,'')
    const n=cp>=32&&cp<127||cp>=160&&cp<=255?cp:extra>=0&&cp>127?128+extra
      :(replacements[char]??(/^[ -~]$/.test(latin)?latin:'?')).charCodeAt(0)
    out += n.toString(16).padStart(2,'0')
  }
  return '<'+out+'>'
}
function wrap(s:string, width=46):string[]{
  const lines:string[]=[];let line=''
  for(const word of s.split(/\s+/).filter(Boolean)){
    const chars=[...word]
    if(chars.length>width) {
      if(line){lines.push(line);line=''}
      while(chars.length>width)lines.push(chars.splice(0,width).join(''))
      line=chars.join('');continue
    }
    const next=line?line+' '+word:word
    if([...next].length>width&&line){lines.push(line);line=word}else line=next
  }
  if(line)lines.push(line)
  return lines
}
type Line={label:string;y:number;font:number;size:number;ink:string}
const ink='0.10 0.18 0.14', soft='0.28 0.37 0.32', green='0.06 0.28 0.19', gold='0.62 0.47 0.24'
const heading=(label:string,y:number)=>({label,y,font:3,size:11,ink:green})
const text=(line:Line,x=62)=>'BT /F'+line.font+' '+line.size+' Tf '+line.ink+' rg 1 0 0 1 '+x+' '+line.y+' Tm '+pdfString(line.label)+' Tj ET\n'

/** Generate a local PDF using only one selected day's typed summary. No browser state or remote actions. */
export function makeDaybookPdf(page:DaybookPage,includeCounts=false):Uint8Array<ArrayBuffer> {
  const pages:Line[][]=[[]]
  let rows=pages[0]!,y=655
  function ensure(n:number,section?:string){
    if(y-n>=93)return
    rows=[];pages.push(rows);y=655
    if(section){rows.push(heading(section+' (continued)',y));y-=20}
  }
  const active=page.activeMs&&page.activeMs>0?timeLabel(page.activeMs):'Not recorded'
  rows.push(heading('ACTIVE PLAY',y),{label:active,y:y-26,font:2,size:22,ink});y-=63
  const publicRows=privateDaybookSections(page,includeCounts)
  if(!publicRows.length)rows.push({label:'No shareable activity recorded for this date.',y,font:1,size:11,ink:soft})
  for(const section of publicRows){
    ensure(42)
    rows.push(heading(section.label.toUpperCase(),y));y-=20
    for(const label of section.rows){
      const lines=wrap(label)
      ensure(lines.length*17,section.label)
      for(const line of lines){rows.push({label:line,y,font:1,size:11,ink});y-=17}
    }
    y-=17
  }

  // The document is entirely ASCII PDF syntax. Byte offsets are exact JS string offsets.
  const objects=[
    '<< /Type /Catalog /Pages 2 0 R /Lang (en) >>',
    '',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    '<< /Title (Grind District Daybook) /Subject (Selected day activity summary) >>',
  ]
  const refs:number[]=[]
  for(const [index,lines] of pages.entries()){
    const content=objects.length+1
    const label=daybookLabel(page.day,'en-GB')
    const stream = '0.99 0.98 0.95 rg 0 0 595 842 re f\n'
      + green+' rg 0 828 595 14 re f\n'
      + gold+' RG 0.65 w 55 691 m 540 691 l S 55 71 m 540 71 l S\n'
      + text({label:'GRIND DISTRICT  /  PRIVATE DAYBOOK',y:780,font:3,size:11,ink:green})
      + text({label:label,y:737,font:2,size:28,ink})
      + text({label:index?'SELECTED DAY  /  CONTINUED':'SELECTED DAY  /  ACTIVITY SUMMARY',y:713,font:1,size:10,ink:soft})
      + lines.map(line=>text(line)).join('')
      + text({label:'Selected date only  ·  Generated on this device',y:47,font:1,size:9,ink:soft})
      + text({label:'Page '+(index+1)+' of '+pages.length,y:47,font:1,size:9,ink:soft},475)
    objects.push('<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream')
    refs.push(objects.length+1)
    objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents '+content+' 0 R >>')
  }
  objects[1]='<< /Type /Pages /Count '+refs.length+' /Kids ['+refs.map(r=>r+' 0 R').join(' ')+'] >>'
  let body='%PDF-1.4\n';const offsets=[0]
  for(const [i,object] of objects.entries()){offsets.push(body.length);body+=(i+1)+' 0 obj\n'+object+'\nendobj\n'}
  const start=body.length
  body+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'
  for(const offset of offsets.slice(1))body+=String(offset).padStart(10,'0')+' 00000 n \n'
  body+='trailer\n<< /Size '+offsets.length+' /Root 1 0 R /Info 6 0 R >>\nstartxref\n'+start+'\n%%EOF\n'
  return new TextEncoder().encode(body)
}
