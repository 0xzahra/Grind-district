// Original, synthetic one-hour bars for the Campus wick/close lesson.
// Each tuple is [open, high, low, close, volume]; the hour is the array index plus 08:00.
export const campusBars = [
 [96.8,97.8,96.1,97.5,410], [97.5,98.7,97.2,98.4,510],
 [98.4,98.8,97.3,97.8,565], [97.8,99.6,97.5,99.3,685],
 [99.3,99.7,98.4,98.7,490], [98.7,99.9,98.3,99.6,720],
 [99.6,102,98.5,99,1160], [99,102.7,98.9,101,920],
 [101,101.4,97,98,1280],
] as const
export const wickProbe = 6
export const decisionLevel = 100
export const campusChartDescription =
 'Simulated hourly candlestick chart. At 14:00 UTC the wick reaches 102, but the candle closes at 99, below the 100 level.'

export function drawCampusCandleChart(g: CanvasRenderingContext2D, seconds: number, showAfter = false, compact = false, overlay = false) {
 const xAt = (i: number) => 72 + i * 63
 const yAt = (v: number) => 88 + (104 - v) * 29
 const left = 42, right = 627, volBase = 379
 const visible = showAfter ? Math.min(campusBars.length, 7 + Math.floor(Math.max(0, seconds) / 1.6)) : 7
 const end = campusBars[visible - 1]!
 const line = (x1:number,y1:number,x2:number,y2:number,color:string,width=1) => {
  g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=color;g.lineWidth=width;g.stroke()
 }
 const text = (value:string,x:number,y:number,color='#456058',size=20,bold=false,align:CanvasTextAlign='left') => {
  g.textAlign=align;g.textBaseline='middle';g.fillStyle=color
  g.font=(bold?'700 ':'500 ')+size+'px Arial, sans-serif';if(overlay){g.lineWidth=4;g.strokeStyle='#fffdf7';g.lineJoin='round';g.strokeText(value,x,y)}g.fillText(value,x,y)
 }
 g.save()
 if(overlay)g.clearRect(0,0,720,540);else{g.fillStyle='#f8f4e8';g.fillRect(0,0,720,compact?430:540)}
 g.fillStyle='#fffdf7';g.fillRect(left,72,right-left,volBase-72)
 text('PRACTICE  /  1H',left,31,'#0a2c21',25,true)
 text('SIMULATED · NOT LIVE',right,31,'#456058',20,true,'right')
 text('O '+end[0]+'   H '+end[1]+'   L '+end[2]+'   C '+end[3],left,61,'#36554a',21)
 for (const price of [104,102,100,98,96]) {
  const y=yAt(price)
  g.setLineDash(price===decisionLevel?[7,5]:[])
  line(left,y,right,y,price===decisionLevel?'#a18043':'#e0e6da',price===decisionLevel?2:1)
  g.setLineDash([])
  text(String(price),648,y,price===decisionLevel?'#745623':'#456058',22,price===decisionLevel)
 }
 g.fillStyle='#e7ca7e33';g.fillRect(xAt(wickProbe)-25,73,50,volBase-73)
 for (const i of [0,2,4,6,8]) {
  const x=xAt(i)
  line(x,73,x,volBase,'#e5ebe1')
  text(String(8+i).padStart(2,'0')+':00',x,402,'#456058',21,false,'center')
 }
 line(left,335,right,335,'#d7e2d8',1.5)
 text('VOL',left+4,349,'#456058',15,true)
 text('UTC',667,402,'#456058',17,true,'center')
 for (let i=0;i<visible;i++) {
  const [open,high,low,close,volume]=campusBars[i]!
  const x=xAt(i), rising=close>=open, color=rising?'#167b66':'#bb4744'
  line(x,yAt(high),x,yAt(low),color,3)
  g.fillStyle=color;g.fillRect(x-12,Math.min(yAt(open),yAt(close)),24,Math.max(2,Math.abs(yAt(open)-yAt(close))))
  g.globalAlpha=.35;g.fillRect(x-12,volBase-volume/34,24,volume/34);g.globalAlpha=1
 }
 if(!compact) {
  const note = visible===9 ? 'Next close: 98, back under 100' : visible===8 ? 'Next close: 101, above 100' : 'High 102 · Close 99 · No close above 100'
  g.fillStyle='#0a2c21';g.fillRect(left,438,right-left,65)
  text(note,(left+right)/2,471,'#fff9ec',25,true,'center')
 }
 g.restore()
}
