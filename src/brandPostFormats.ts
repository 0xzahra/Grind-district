// Authored prompts, not templates that write a post for the learner.
export const POST_FORMATS = {
  Mistake: {
    prompt: 'Name one mistake and what it cost or confused. Then say what you do differently now.',
    shape: 'What I got wrong.\n\nWhat I do differently now.',
  },
  'Before/after': {
    prompt: 'Describe the same thing before and after your change. Name the change you made.',
    shape: 'Before, this was hard to do.\n\nAfter the change, here is what got easier.',
  },
  'How-to': {
    prompt: 'Start with a task you have actually done. Explain the first useful step and how to tell if it worked.',
    shape: 'What you can do and who it helps.\n\nThe steps to try, plus a way to check.',
  },
  Numbers: {
    prompt: 'Use one checked number. Say what you counted, over what period, and what it does or does not show.',
    shape: 'One number and how I measured it.\n\nWhat it tells us, and one limit.',
  },
  Framework: {
    prompt: 'Name a short checklist or way of making a decision. Show when you used it and one exception.',
    shape: 'The decision this checklist helps with.\n\nThe checks I use, and when they are not enough.',
  },
} as const
export type PostFormat = keyof typeof POST_FORMATS

// Checks visible layout only. It does not identify authors, evaluate source
// material, require an AI declaration, or block paste, dictation or editing.
export type PostFormatIssue = 'empty' | 'paragraphs' | 'spacing' | 'punctuation'
const letter = /\p{L}/u
const identifierOnly = /^(?:(?:https?:\/\/|#|@)\S+)(?:[ \t]+(?:https?:\/\/|#|@)\S+)*$/u
const sentenceEnd = /\p{Sentence_Terminal}[\p{Pe}\p{Pf}"']*$/u
const socialSuffix = /(?:[ \t]+(?:https?:\/\/|#|@)\S+)+$/u
const emojiSuffix = /[ \t]*(?:[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\ufe0f\u200d][ \t]*)+$/u
export function postFormatIssue(draft: string): PostFormatIssue | null {
  const text = draft.replace(/\r\n?/g, '\n')
  if (!text.trim()) return 'empty'
  if (text !== text.trim() || /[ \t]$/m.test(text) || /\n[ \t]*\n[ \t]*\n/.test(text)) return 'spacing'
  const paragraphs = text.split('\n\n').map(p => p.split('\n').filter(line => !identifierOnly.test(line.trim())).join('\n').trim())
  const prose = paragraphs.filter(p => letter.test(p))
  if (prose.length < 2) return 'paragraphs'
  return prose.some(p => !sentenceEnd.test(p.replace(socialSuffix, '').replace(emojiSuffix, '').trimEnd())) ? 'punctuation' : null
}
