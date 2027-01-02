// Assemble the reviewed city plate without putting a large binary in one Git blob.
// Runs before the normal development and production builds.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
const expected = '896e55db298f00ad601c8ea6f53ccff652cc2ddf4e383261d8ab8fdef1e33342'
const output = resolve('public/campus/films/city-walk-track-v1.mp4')
const hash = data => createHash('sha256').update(data).digest('hex')
if (!existsSync(output) || hash(readFileSync(output)) !== expected) {
  const data = Buffer.concat(Array.from({length:5},(_,i) =>
    readFileSync(resolve('assets/lesson-tour/part-'+String(i).padStart(2,'0')+'.bin'))))
  if (hash(data) !== expected) throw new Error('Lesson tour asset checksum mismatch')
  mkdirSync(resolve('public/campus/films'), {recursive:true})
  writeFileSync(output+'.tmp', data)
  renameSync(output+'.tmp', output)
}
