/** The private checker classifies an explicit vocabulary, not a person. */
export const roleSkills = [
  { id:'code', name:'Writing or maintaining software', terms:['javascript','typescript','python','solidity','software development','web development','coding','built an app'] },
  { id:'data', name:'Analysing data', terms:['sql','excel','spreadsheets','data analysis','analytics','dashboards','power bi','tableau'] },
  { id:'research', name:'Checking sources and writing research', terms:['fact checking','fact checked','literature review','research','source verification','analyst'] },
  { id:'write', name:'Writing and editing', terms:['editing','journalism','copywriting','documentation','content writing','wrote articles'] },
  { id:'design', name:'Designing visuals or interfaces', terms:['figma','graphic design','ui design','ux design','wireframes','illustration','photoshop'] },
  { id:'video', name:'Making video or audio content', terms:['video editing','video production','podcast','storyboarding','premiere pro'] },
  { id:'teach', name:'Teaching or facilitating', terms:['teaching','teacher','tutor','tutoring','facilitated workshops','training workshops','curriculum'] },
  { id:'support', name:'Supporting customers or communities', terms:['customer support','moderation','community management','moderated','customer service','help desk'] },
  { id:'partner', name:'Building partnerships', terms:['partnerships','business development','relationship management','sales','partner outreach'] },
  { id:'projects', name:'Organising projects or events', terms:['project management','event planning','coordinated events','project coordination','operations planning'] },
  { id:'test', name:'Testing products or reviewing security', terms:['quality assurance','product testing','usability testing','security review','code review','security testing'] },
  { id:'infra', name:'Running servers or deployments', terms:['linux','docker','kubernetes','system administration','server maintenance','infrastructure','continuous integration'] },
  { id:'ai', name:'Evaluating AI output', terms:['response ranking','prompt writing','llm evaluation','ai evaluation','model evaluations','data annotation'] },
] as const
export type RoleSkill = typeof roleSkills[number]['id']

const routes = [
  { id:'builder', skills:['code','test','projects','design','ai'] },
  { id:'researcher', skills:['data','research','write','ai'] },
  { id:'educator', skills:['teach','write','support'] },
  { id:'designer', skills:['design','video','test'] },
  { id:'community', skills:['support','projects','teach'] },
  { id:'creator', skills:['write','video','design'] },
  { id:'bd', skills:['partner','projects','support'] },
  { id:'dao', skills:['partner','research','projects'] },
  { id:'bughunter', skills:['test','code','research'] },
  { id:'validator', skills:['infra','code','test'] },
] as const satisfies readonly { id:string; skills:readonly RoleSkill[] }[]
export type SuggestedRole = typeof routes[number]['id']
export const EXCERPT_LIMIT = 8_000
const BYTE_LIMIT = 16_384

/** A convenience, not an anonymizer. The learner still reviews the preview. */
export function maskCvContacts(text: string): string {
  return text
    .replace(/\b[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.[\p{L}]{2,}\b/gu,'[contact removed]')
    .replace(/\b(?:https?:\/\/|www\.)[^\s<>]+/gi,'[link removed]')
    .replace(/(?:\+?\d[ ().-]?){8,15}(?!\d)/g,'[number removed]')
}

const words = (text: string) => text.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
export function detectRoleSkills(excerpt: string): Map<RoleSkill,string> {
  const haystack = ' ' + words(maskCvContacts(excerpt.slice(0,EXCERPT_LIMIT))) + ' '
  const found = new Map<RoleSkill,string>()
  for (const skill of roleSkills) {
    const term = skill.terms.find(phrase => haystack.includes(' ' + words(phrase) + ' '))
    if (term) found.set(skill.id, term)
  }
  return found
}

export function suggestRoleRoutes(checked: ReadonlySet<RoleSkill>) {
  return routes.map(({id,skills}) => ({ id, matches: skills.filter(skill => checked.has(skill)) }))
    .filter(route => route.matches.length > 0).sort((a,b) => b.matches.length-a.matches.length).slice(0,4)
}

export async function readPlainCv(file: Pick<File,'name'|'size'|'type'|'arrayBuffer'>): Promise<string> {
  if (!/\.txt$/i.test(file.name) || (file.type && file.type.split(';')[0] !== 'text/plain')) {
    throw new Error('Choose a plain .txt excerpt or a PDF with selectable text. Word and images aren’t supported.')
  }
  if (!file.size || file.size > BYTE_LIMIT) throw new Error('Choose a non-empty text excerpt under 16 KB.')
  const bytes = await file.arrayBuffer()
  if (bytes.byteLength > BYTE_LIMIT) throw new Error('Choose a text excerpt under 16 KB.')
  let contents: string
  try { contents = new TextDecoder('utf-8',{fatal:true}).decode(bytes) }
  catch { throw new Error('Save the excerpt as UTF-8 plain text, or paste the skills section instead.') }
  // Reject binary controls and obvious renamed document containers rather than parsing them.
  if (/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(contents) || /^(?:%PDF-|\{\\rtf|<!doctype |<html\b)/i.test(contents.trimStart())) {
    throw new Error('This is not plain text. Paste a few skill or project lines instead.')
  }
  if (!contents.trim() || contents.length > EXCERPT_LIMIT) throw new Error('Use up to 8,000 characters from your experience or skills section.')
  return contents
}
