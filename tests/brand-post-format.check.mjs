import assert from 'node:assert/strict'
import { POST_FORMATS, postFormatIssue } from '../src/brandPostFormats.ts'

assert.deepEqual(Object.keys(POST_FORMATS), ['Mistake', 'Before/after', 'How-to', 'Numbers', 'Framework'])
assert.equal(new Set(Object.values(POST_FORMATS).map(({ prompt }) => prompt)).size, 5)
for (const { shape } of Object.values(POST_FORMATS)) assert.equal(postFormatIssue(shape), null)
for (const [input, issue] of [
  ['', 'empty'],
  ['  \n  ', 'empty'],
  ['One polished paragraph. It ends here!', 'paragraphs'],
  ['First line.\nSecond line.', 'paragraphs'],
  ['First paragraph.\n\nhttps://example.test', 'paragraphs'],
  ['First paragraph.\n\n123?', 'paragraphs'],
  [' First paragraph.\n\nSecond paragraph.', 'spacing'],
  ['First paragraph. \n\nSecond paragraph.', 'spacing'],
  ['First paragraph.\n\n\nSecond paragraph.', 'spacing'],
  ['First paragraph.\n\nNo ending', 'punctuation'],
  ['No ending\n\nSecond paragraph?', 'punctuation'],
  ['First paragraph.\r\n\r\nDoes the second work?', null],
  ['“One change.”\n\nI tracked it for 2.5 days.', null],
  ['这是第一段。\n\n这是第二段！', null],
  ['First paragraph.\n\nSecond paragraph.\n\nhttps://example.test #work', null],
  ['First paragraph.\n\nSecond paragraph. 🙌🏽 #work', null],
  ['First paragraph.\n\nSecond paragraph 🙌🏽 #work', 'punctuation'],
  ['First, find the report.\n\n1. Look at the total.\n2. Check the date.', null],
  ['First, I tested the draft.\n\nThen I checked it on a phone.\nhttps://example.test', null],
]) assert.equal(postFormatIssue(input), issue, input)
console.log('PASS five authoring formats and visible formatting checks only')
