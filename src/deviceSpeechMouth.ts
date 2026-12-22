// A lightweight visual cue for browser speech synthesis. Word boundaries
// are real engine events where available; the letter-level shape is only an
// approximation, not phoneme alignment. No microphone, extra audio, or network.
export function deviceSpeechMouth(text:string,rate:number) {
  const words=Array.from(text.matchAll(/\S+/gu),m=>({text:m[0],index:m.index!}))
  const span=(word:string)=>Math.max(.14,Math.min(1.2,word.length*.072/Math.max(.6,rate)))
  const shape=(word:string,seconds:number)=>{
    const duration=span(word)
    if(seconds<0||seconds>=duration)return 0
    const x=seconds/duration*Math.max(1,word.length),i=Math.min(word.length-1,Math.floor(x)),p=x-i
    const c=word[i]??'',base=/[aeiouy]/i.test(c)?.9:/[bmp]/i.test(c)?.1:/[,.!?;:]/.test(c)?0:.46
    return base*Math.sin(Math.PI*(.14+.72*p))
  }
  let started=-1,boundary=-1,word='',pausedAt=-1
  return {
    start(now:number){started=now;boundary=-1;pausedAt=-1;word=''},
    boundary(index:number,now:number){
      if(started<0||!Number.isFinite(index))return
      const w=words.find(v=>index>=v.index&&index<v.index+v.text.length)??words.find(v=>v.index>=index)
      if(w){word=w.text;boundary=now}
    },
    pause(now:number){if(started>=0&&pausedAt<0)pausedAt=now},
    resume(now:number){if(pausedAt>=0){const delay=Math.max(0,now-pausedAt);started+=delay;if(boundary>=0)boundary+=delay;pausedAt=-1}},
    end(){started=-1;boundary=-1;word='';pausedAt=-1},
    value(now:number){
      if(started<0||pausedAt>=0)return 0
      if(boundary>=0)return shape(word,(now-boundary)/1000)
      // Engines without boundary events still use the actual start/end/pause
      // events; the fallback uses only the authored text and speaking rate.
      let elapsed=(now-started)/1000
      for(const w of words){
        const seconds=span(w.text)
        if(elapsed<seconds)return shape(w.text,elapsed)
        elapsed-=seconds+.035
        if(elapsed<0)return 0
      }
      return 0
    }
  }
}
