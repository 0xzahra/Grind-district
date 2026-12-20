// Search authored teaching paragraphs only. Never index assessment questions, choices or answers.
export type MentorLesson = { id: string; title: string; cv: string; paragraphs: readonly string[] }
export function makeMentorLessonSearch(lessons: readonly MentorLesson[]) {
  const STOP = new Set('the and for are but not you your with that this what why how when where who which whom does did can could should would will have has had was were been being from into about than then them they their there these those its it\'s just also more most some any all very much many like make made get got tell explain give show please really thing things way ways mean means meaning know need want use used using one two lot okay ok hey hello example examples real simple simply difference between work works'.split(' '))
  const stem = (w: string) => w.replace(/ies$/, 'y').replace(/(?<=[a-z]{3})(es|s)$/, '')
  const terms = (s: string) => [...new Set(s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').split(' ').filter((w) => w.length > 2 && !STOP.has(w)).map(stem))]
  const sentences = (p: string) => (p.replace(/(\w)\.(?=\w)/g, '$1\u0007').match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g) ?? [p]).map((x) => x.split('\u0007').join('.').trim()).filter(Boolean)
  type Para = { lesson: MentorLesson; text: string; words: Set<string> }
  let corpus: { paras: Para[]; idf: Map<string, number> } | null = null
  function lessonCorpus() {
    if (corpus) return corpus
    const paras: Para[] = []
    for (const l of lessons) for (const p of l.paragraphs) if (!/^Sources?:/i.test(p.trim())) paras.push({ lesson: l, text: p, words: new Set(terms(`${p} ${l.title}`)) })
    const df = new Map<string, number>()
    for (const p of paras) for (const w of p.words) df.set(w, (df.get(w) ?? 0) + 1)
    const idf = new Map<string, number>()
    for (const [w, n] of df) idf.set(w, Math.log((paras.length + 1) / (n + 0.5)))
    return (corpus = { paras, idf })
  }
  const clip = (list: string[], max = 440) => { let out = ''; for (const s of list) { if (out && (out + ' ' + s).length > max) break; out = out ? `${out} ${s}` : s } return out }
  return function lessonAnswer(q: string, lessonId: string): { answer: string; by: string } {
    const here = lessons.find((l) => l.id === lessonId)
    const own = here ? here.paragraphs.filter((p) => !/^Sources?:/i.test(p.trim())) : []
    const ownSentences = own.flatMap(sentences)
    const from = (l: { title: string }) => `Zahra · from the lesson "${l.title}"`
    const low = q.toLowerCase()
    // Never financial advice, the same rule as the AI.
    if (/\bshould i (buy|sell|invest|ape)|\b(good|best) (time|coin|investment) to\b|\bwill (it|\w+) (go up|pump|moon|crash)|price prediction|\bwhat (coin|token) (should|to) buy/.test(low)) return { answer: 'I never tell anyone to buy or sell: nobody knows where a price goes next. What I can do is explain how it works and what to check first. Try practising on the Trade desk with in-game money, and take the trading lessons at Campus.', by: 'Zahra' }
    if (/^\s*(hi|hello|hey|salam|assalam|good (morning|afternoon|evening))\b/.test(low) && q.split(' ').length < 5) return { answer: `Hi! Ask me anything about Web3${here ? ` or "${here.title}"` : ''}. For example: what is a wallet, or how do I spot a scam?`, by: 'Zahra' }
    if (here) {
      if (/simpl|plain|easy|eli5|understand|confus|what does (this|it) mean/.test(low)) return { answer: `In short: ${clip(sentences(own[0] ?? '').slice(0, 2), 300)}${own[1] ? ` ${clip(sentences(own[1]).slice(0, 1), 200)}` : ''}`, by: from(here) }
      if (/example|real life|real world|instance/.test(low)) {
        const ex = ownSentences.filter((s) => /for example|e\.g\.|imagine|say you|such as|like a|when you|\$\d|\d%/i.test(s))
        return { answer: clip(ex.length ? ex.slice(0, 2) : sentences(own[1] ?? own[0] ?? '').slice(0, 2)), by: from(here) }
      }
      if (/career|job|\bcv\b|hire|hired|employ|work|money|earn/.test(low)) {
        const job = ownSentences.filter((s) => /job|career|role|team|hire|employ|work|build|company/i.test(s))
        return { answer: `Pass this lesson and "${here.cv}" goes on your in-game CV. A verified certificate is separate: sign in and pass the required checks for the whole section. ${job.length ? clip(job.slice(0, 1), 240) : 'Teams hiring in Web3 look for people who understand exactly this, and can explain it simply.'}`, by: from(here) }
      }
      if (/check|before|safe|risk|careful|scam|avoid|mistake/.test(low)) {
        const tips = ownSentences.filter((s) => /check|verify|never|always|before|scam|risk|careful|test|only|avoid/i.test(s))
        if (tips.length) return { answer: clip(tips.slice(0, 3)), by: from(here) }
      }
    }
    const want = terms(q)
    if (!want.length) return { answer: here ? `Ask me about "${here.title}", or anything in Web3: wallets, scams, trading, DAOs, careers.` : 'Ask me anything in Web3: wallets, scams, trading, DAOs, careers.', by: 'Zahra' }
    const { paras, idf } = lessonCorpus()
    // Words the lessons never use weigh the most: a question that is mostly about something else is not answered
    // from a lucky one-word match ("who won the match" must not quote "match the address").
    const rare = Math.log((paras.length + 1) / 0.5)
    const total = want.reduce((t, w) => t + (idf.get(w) ?? rare), 0)
    const defining = /^(what|whats|what's|define|meaning)\b/.test(low.trim())
    let best: { p: Para; s: string; next: string } | null = null, top = 0
    for (const p of paras) {
      const ss = sentences(p.text)
      ss.forEach((s, i) => {
        const sw = new Set(terms(s))
        let hit = 0
        for (const w of want) if (sw.has(w) || p.words.has(w)) hit += (sw.has(w) ? 1 : 0.45) * (idf.get(w) ?? 0)
        // "What is X": a sentence that says what X is ("X is…", "X means…", "called X") wins.
        if (defining && want.some((w) => new RegExp(`^(an? |the |your )?([a-z-]+ ){0,2}${w}[a-z]*( \\([^)]*\\))? (is|are|means|refers)\\b|called (an? )?${w}`, 'i').test(s))) hit *= 1.8
        if (here && p.lesson.id === here.id) hit *= 1.4
        if (hit > top) { top = hit; best = { p, s, next: ss[i + 1] ?? '' } }
      })
    }
    const found = best as { p: Para; s: string; next: string } | null
    if (!found || top < 1.2 || top / Math.max(1, total) < 0.55) return { answer: `That one is not in my lessons yet, so I will not guess. ${here ? `Try asking about "${here.title}", or ` : 'Try asking '}about wallets, scams, trading, DAOs or Web3 careers.`, by: 'Zahra' }
    return { answer: clip(found.next && found.s.length < 220 ? [found.s, found.next] : [found.s]), by: from(found.p.lesson) }
  }

}
