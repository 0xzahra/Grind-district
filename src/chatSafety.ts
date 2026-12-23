// Conservative in-game safety prompts, not a scam classifier. No network calls,
// no persistent scan, no links automatically opened and no message sent anywhere.
export type ChatWarning = 'link'|'secret'|'advance-fee'
export function chatWarnings(text:string): ChatWarning[] {
 const t=String(text??'').normalize('NFKC').replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F]/g,'').toLowerCase()
 const result:ChatWarning[]=[]
 if(/(?:https?:\/\/|www\.|\b(?:[a-z0-9][a-z0-9-]*\.)+(?:com|net|org|app|xyz|io|dev|link|gg|me|cash|finance|site|top|click|ng)\b)/i.test(t))result.push('link')
 if(/(?:seed\s*phrase|recovery\s*phrase|private\s*key|wallet\s*password|verification\s*code|one[- ]time\s*code|\botp\b)/i.test(t))result.push('secret')
 if(/(?:upfront|advance)\s*(?:fee|payment)|(?:pay|send)\s*(?:a\s*)?(?:fee|deposit)\s*(?:first|before|to\s+unlock)|guaranteed\s*(?:profit|return)/i.test(t))result.push('advance-fee')
 return result
}
export function agentChatAllowed(text:string):boolean {
 // Agents may teach safety, but cannot post external URLs in nearby chat.
 const warnings=chatWarnings(text)
 if(warnings.includes('link'))return false
 // Strong request patterns only. Allow explicit protective statements.
 const t=text.normalize('NFKC').replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F]/g,'').toLowerCase()
 const ask=/\b(?:send|share|paste|enter|give|tell)\s+(?:me\s+|us\s+|your\s+|the\s+|me\s+your\s+|us\s+your\s+){0,3}(?:seed\s*phrase|recovery\s*phrase|private\s*key|wallet\s*password|verification\s*code|otp)\b/g
 for(const m of t.matchAll(ask)){
  const before=t.slice(Math.max(0,(m.index??0)-24),m.index)
  if(!/(?:\bnever|\bdo not|\bdon't)\s*$/.test(before))return false
 }

 if(warnings.includes('advance-fee'))return false
 return true
}
