// NEAR sign-in, top-up and certificate mint stay hidden until the shared flag is turned back on.
import { readFileSync } from 'node:fs'
import { NEAR_ENABLED } from '../src/nearGate.ts'
if (NEAR_ENABLED) throw new Error('NEAR_ENABLED must stay off until it is time to show NEAR again')
const files = ['src/login.ts', 'src/topup.ts', 'src/certMint.ts', 'src/ui.ts']
for (const f of files) {
  const src = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')
  if (!src.includes("from './nearGate.ts'") || !src.includes('NEAR_ENABLED')) throw new Error(`${f} must consult NEAR_ENABLED`)
}
const login = readFileSync(new URL('../src/login.ts', import.meta.url), 'utf8')
if (!login.includes('if (NEAR_ENABLED) stack.append(nearButton())')) throw new Error('the NEAR sign-in button must only be appended when NEAR_ENABLED is on')
const topup = readFileSync(new URL('../src/topup.ts', import.meta.url), 'utf8')
if (!topup.includes('NEAR_ENABLED && nearTopupOn()')) throw new Error('the NEAR top-up tab must stay behind the flag')
const mint = readFileSync(new URL('../src/certMint.ts', import.meta.url), 'utf8')
if (!mint.includes('NEAR_ENABLED && nearMintOn()')) throw new Error('the NEAR mint chip must stay behind the flag')

console.log('near-gate ok')
