// Assemble the reviewed city plate without putting a large binary in one Git blob.
// Runs before the normal development and production builds.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
const expected = 'b32930a6266de5b84b3b7d519423248ee5d9c20357f4b50a37158591ca4aae8c'
const output = resolve('public/campus/films/city-walk-track-v1.mp4')
const hash = data => createHash('sha256').update(data).digest('hex')
if (!existsSync(output) || hash(readFileSync(output)) !== expected) {
  const data = Buffer.concat(Array.from({length:10},(_,i) =>
    readFileSync(resolve('assets/lesson-tour/part-'+String(i).padStart(2,'0')+'.bin'))))
  if (hash(data) !== expected) throw new Error('Lesson tour asset checksum mismatch')
  mkdirSync(resolve('public/campus/films'), {recursive:true})
  writeFileSync(output+'.tmp', data)
  renameSync(output+'.tmp', output)
}
