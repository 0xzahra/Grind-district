// Class quizzes (src/classQuiz.ts): codes, a run's order, results (right answers, then speed), the results file,
// and that whatever arrives over the wire is clipped and checked before a screen draws it.
import { newCode, cleanCode, isCode, cleanText, cleanQuiz, fromLesson, prepareRun, tally, questionStats, commonSlip, resultsCsv, readSt, readJoin, readAns, ordinal, LIMITS, type ClassQuiz, type Player } from '../src/classQuiz.ts'

let pass = 0, fail = 0
const check = (c: boolean, m: string) => { if (c) pass++; else { fail++; console.log('  FAIL', m) } }
let seed = 7
const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }

// Codes: six characters, no look-alikes, and what a mentee types is tidied.
{
  const c = newCode(rand)
  check(isCode(c), `new code is a code (${c})`)
  check(!/[01IOL]/.test(c), 'no look-alike characters')
  check(cleanCode(' ab c-d2 3 ') === 'ABCD23', `typed code tidied (${cleanCode(' ab c-d2 3 ')})`)
  check(!isCode('ABC'), 'short code rejected')
  check(cleanCode('abcdefghjk') === 'ABCDEF', 'long code clipped')
}

// Text from anyone: one line, no control or direction characters.
{
  check(cleanText('  Ada\n‮Lovelace\u0000  ', 24) === 'Ada Lovelace', `cleaned (${cleanText('  Ada\n‮Lovelace\u0000  ', 24)})`)
  check(cleanText('x'.repeat(50), LIMITS.name).length === LIMITS.name, 'name clipped')
}

const lesson = { id: 'spot', questions: [
  { prompt: 'What do you hold after a spot buy?', choices: ['A contract', 'The coin', 'A debt'], answer: 1, hint: 'Spot is the asset itself.' },
  { prompt: 'The spread is:', choices: ['A fee', 'The bid-ask gap'], answer: 1, hint: 'Look at the gap.' },
] }

// A quiz from a lesson keeps the answers and the why; a bad quiz file is cleaned or refused.
{
  const qs = fromLesson(lesson)
  check(qs.length === 2 && qs[0]!.answer === 1 && qs[0]!.why === 'Spot is the asset itself.' && qs[0]!.from === 'spot', 'lesson questions carried over')
  check(cleanQuiz({ title: 'x', qs: [] }) === null, 'no questions: refused')
  const q = cleanQuiz({ title: '  Week 3 ', secs: 999, qs: [...qs, { prompt: 'bad', choices: ['only one'], answer: 0 }, { prompt: 'out of range', choices: ['a', 'b'], answer: 5 }] })!
  check(q.qs.length === 2, 'bad questions dropped')
  check(q.title === 'Week 3' && q.secs === 30, 'title trimmed, odd timer back to 30 s')
  check(cleanQuiz({ qs: Array.from({ length: 80 }, () => qs[0]) })!.qs.length === LIMITS.qs, 'capped at the question limit')
}

const quiz: ClassQuiz = { id: 'abcd1234', title: 'Spot basics', secs: 20, shuffleQ: true, shuffleA: true, qs: fromLesson(lesson), at: 0 }

// A run: shuffled, but every question still knows its right answer.
{
  for (let k = 0; k < 20; k++) {
    const run = prepareRun(quiz, rand)
    check(run.length === 2, 'run has every question')
    for (const r of run) check(r.choices[r.answer] === quiz.qs[r.src]!.choices[quiz.qs[r.src]!.answer], 'right answer follows the shuffle')
  }
  const plain = prepareRun({ ...quiz, shuffleQ: false, shuffleA: false }, rand)
  check(plain[0]!.prompt === quiz.qs[0]!.prompt && plain[0]!.answer === 1, 'no shuffle keeps the order')
}

// Results: most right first, then the faster time on right answers; equal results share a place.
{
  const run = prepareRun({ ...quiz, shuffleQ: false, shuffleA: false })
  const P = (pid: string, name: string, picks: Player['picks']): Player => ({ pid, name, passed: 2, picks, at: 0 })
  const players = [
    P('aaaaaa', 'Ada', [{ c: 1, ms: 4000 }, { c: 1, ms: 3000 }]),
    P('bbbbbb', 'Bola', [{ c: 1, ms: 2000 }, { c: 1, ms: 2000 }]),
    P('cccccc', 'Chidi', [{ c: 0, ms: 500 }, null]),
    P('dddddd', 'Dami', [{ c: 1, ms: 2000 }, { c: 1, ms: 2000 }]),
  ]
  const rows = tally(run, players)
  check(rows[0]!.name === 'Bola' && rows[1]!.name === 'Dami' && rows[0]!.rank === 1 && rows[1]!.rank === 1, 'a tie shares first place')
  check(rows[2]!.name === 'Ada' && rows[2]!.rank === 3, 'slower all-right is third')
  check(rows[3]!.name === 'Chidi' && rows[3]!.right === 0 && rows[3]!.answered === 1, 'a fast wrong answer does not help')
  const s = questionStats(run[0]!, 0, players)
  check(s.answered === 4 && s.right === 3 && s.pct === 75 && s.counts[0] === 1, 'per-question counts')
  check(commonSlip(run[0]!, s) === null, 'one slip is not worth a word')
  const s2 = { counts: [3, 1, 0], answered: 4, right: 1, pct: 25 }
  check(commonSlip({ ...run[0]!, choices: ['a', 'b', 'c'], answer: 1 }, s2)?.c === 0, 'a common wrong answer is flagged')

  const csv = resultsCsv('Spot "basics"', '3 Dec 2026', run, [...players, P('eeeeee', '=HYPERLINK("x")', [null, null])])
  const lines = csv.trim().split('\r\n')
  check(lines[0] === 'Quiz,"Spot ""basics""",Date,3 Dec 2026', `header quoted (${lines[0]})`)
  check(lines.some((l) => l.includes(`"'=HYPERLINK(""x"")"`)), 'a formula name cannot run in a spreadsheet')
  check(lines.some((l) => l.startsWith('1,Bola,2,2,100,4.0,2,B right,B right')), 'mentee row')
  check(lines.some((l) => l.startsWith('Q1,What do you hold after a spot buy?,B: The coin,4,3,75')), 'question row')
  check(ordinal(1) === '1st' && ordinal(2) === '2nd' && ordinal(3) === '3rd' && ordinal(11) === '11th' && ordinal(22) === '22nd', 'ordinals')
}

// The wire: a phone draws only what passes these checks.
{
  check(readSt({ ph: 'nope', h: 'abcdef12' }) === null, 'unknown phase dropped')
  check(readSt({ ph: 'q', h: 'BAD ID' }) === null, 'odd host id dropped')
  const st = readSt({ h: 'host1234', seq: 3, ph: 'q', t: 'T', n: 1, of: 9, np: 4, q: { p: 'P?', c: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] }, left: 9999, got: ['aaaaaa', '<img>'], me: { aaaaaa: [1, 2, 1], 'x y': [1, 1, 1] } })!
  check(st.q!.c.length === LIMITS.maxChoices && st.left === 600, 'choices and timer clipped')
  check(st.got!.length === 1 && Object.keys(st.me!).length === 1, 'bad ids dropped')
  check(readSt({ h: 'host1234', ph: 'reveal', rv: { a: 2, why: 'because', cnt: [1, 2, 3], from: '../x' } })!.rv!.from === undefined, 'odd lesson id dropped')
  check(readJoin({ pid: 'aaaaaa', name: '  ', passed: 3 }) === null, 'a blank name cannot join')
  check(readJoin({ pid: 'aaaaaa', name: 'Ada', passed: 1e9 })!.passed === 999, 'lessons passed clipped')
  check(readAns({ pid: 'aaaaaa', n: 2, c: 9 }) === null && readAns({ pid: 'aaaaaa', n: 2, c: 3 })!.c === 3, 'answers checked')
}

console.log(`class-quiz: ${pass} passed, ${fail} failed`)
if (fail) process.exit(1)
