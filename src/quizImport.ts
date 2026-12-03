// Reading a teacher's own file for the Teach desk: the text of a Word file (.docx), or a plain text / CSV file.
// A .docx is a zip with the document in word/document.xml; the browser's own DecompressionStream unpacks it, so
// no library is added. Loaded only when a teacher picks a file.

const u16 = (b: Uint8Array, o: number) => b[o]! | (b[o + 1]! << 8)
const u32 = (b: Uint8Array, o: number) => (b[o]! | (b[o + 1]! << 8) | (b[o + 2]! << 16) | (b[o + 3]! << 24)) >>> 0

/** One file out of a zip, by name. */
async function unzipOne(buf: ArrayBuffer, name: string): Promise<string | null> {
  const b = new Uint8Array(buf)
  // End of the central directory: scan back for its signature (the zip comment can follow it).
  let end = -1
  for (let i = b.length - 22; i >= Math.max(0, b.length - 66000); i--) if (u32(b, i) === 0x06054b50) { end = i; break }
  if (end < 0) return null
  const count = u16(b, end + 10)
  let p = u32(b, end + 16)
  for (let k = 0; k < count && p + 46 <= b.length; k++) {
    if (u32(b, p) !== 0x02014b50) return null
    const method = u16(b, p + 10), size = u32(b, p + 20), nLen = u16(b, p + 28), xLen = u16(b, p + 30), cLen = u16(b, p + 32), local = u32(b, p + 42)
    const fname = new TextDecoder().decode(b.subarray(p + 46, p + 46 + nLen))
    p += 46 + nLen + xLen + cLen
    if (fname !== name) continue
    if (u32(b, local) !== 0x04034b50) return null
    const start = local + 30 + u16(b, local + 26) + u16(b, local + 28)
    const data = b.subarray(start, start + size)
    if (method === 0) return new TextDecoder().decode(data)
    if (method !== 8 || typeof DecompressionStream === 'undefined') return null
    const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
    return await new Response(stream).text()
  }
  return null
}

const entities = (s: string) => s.replace(/&(#x?[0-9a-fA-F]+|amp|lt|gt|quot|apos);/g, (_, e: string) => {
  if (e === 'amp') return '&'; if (e === 'lt') return '<'; if (e === 'gt') return '>'; if (e === 'quot') return '"'; if (e === 'apos') return "'"
  const n = e[1] === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)
  return Number.isFinite(n) ? String.fromCodePoint(n) : ''
})

/** A Word document's text, one paragraph a line. Nested list items (choices under a question) get a "- " so they
 *  read as choices, and a paragraph whose words are all bold or highlighted (how many teachers mark the right
 *  answer) gets a " *". */
export async function docxText(buf: ArrayBuffer): Promise<string | null> {
  const xml = await unzipOne(buf, 'word/document.xml')
  if (!xml) return null
  const out: string[] = []
  for (const para of xml.split(/<\/w:p>/)) {
    const runs = para.match(/<w:r[ >][\s\S]*?<\/w:r>/g) ?? []
    let text = '', marked = 0, words = 0
    for (const r of runs) {
      const t = (r.match(/<w:t[^>]*>[^<]*<\/w:t>|<w:tab\/>|<w:br\/>/g) ?? []).map((x) => (x.startsWith('<w:t') && !x.startsWith('<w:tab') ? x.replace(/<[^>]+>/g, '') : ' ')).join('')
      if (!t.trim()) { text += t; continue }
      words += 1
      if (/<w:b\/>|<w:b w:val="(?:1|true|on)"\/>|<w:highlight /.test(r)) marked += 1
      text += t
    }
    let line = entities(text).replace(/\s+/g, ' ').trim()
    if (!line) continue
    const level = /<w:numPr>[\s\S]*?<w:ilvl w:val="(\d+)"/.exec(para)
    if (level && Number(level[1]) >= 1) line = `- ${line}`
    if (words && marked === words && line.length < 140 && !/\?$/.test(line)) line = `${line} *`
    out.push(line)
  }
  return out.join('\n')
}

/** The text of a picked file, or why it cannot be read here. */
export async function fileText(f: File): Promise<{ text: string } | { error: string }> {
  const name = f.name.toLowerCase()
  if (f.size > 4_000_000) return { error: 'That file is too big. Save just the questions in a smaller file, or paste them below.' }
  if (name.endsWith('.pdf')) return { error: 'PDFs cannot be read here yet. Open the PDF, copy the questions and paste them in the box below.' }
  if (name.endsWith('.doc') || name.endsWith('.pages') || name.endsWith('.odt')) return { error: 'Save it as a Word file (.docx) or plain text first, or copy the questions and paste them below.' }
  if (name.endsWith('.xlsx') || name.endsWith('.xls') || name.endsWith('.numbers')) return { error: 'Save the spreadsheet as CSV first (File, Save as or Download, CSV), then choose that file.' }
  if (name.endsWith('.docx')) {
    const t = await docxText(await f.arrayBuffer()).catch(() => null)
    return t ? { text: t } : { error: 'Could not open that Word file. Copy the questions and paste them below instead.' }
  }
  return { text: await f.text() }
}
