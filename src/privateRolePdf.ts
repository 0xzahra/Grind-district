// Text extraction only. Never open the PDF in a viewer, run PDF actions, draw a
// page, fetch document URLs or evaluate OCR. File bytes enter an explicit local worker.
import type { PDFDocumentLoadingTask, PDFWorker } from 'pdfjs-dist'
import { EXCERPT_LIMIT } from './privateRoleFacts.ts'

export const PDF_BYTE_LIMIT = 5 * 1024 * 1024
export const PDF_PAGE_LIMIT = 12
const LIMIT_MS = 15_000
type LocalPdf = Pick<File, 'name'|'size'|'type'|'arrayBuffer'>
class CvPdfError extends Error {}

export async function readPdfCv(file: LocalPdf, signal?: AbortSignal): Promise<{ text: string; limited: boolean }> {
  const mime = file.type.toLowerCase().split(';')[0]
  if (!/\.pdf$/i.test(file.name) || (mime && mime !== 'application/pdf' && mime !== 'application/octet-stream')) {
    throw new CvPdfError('Choose a PDF with selectable text or paste a few skill lines instead.')
  }
  if (!file.size || file.size > PDF_BYTE_LIMIT) throw new CvPdfError('Choose a non-empty PDF no larger than 5 MB, or paste the skills section.')
  const controller = new AbortController()
  const cancel = () => controller.abort()
  signal?.addEventListener('abort', cancel, { once:true })
  if (signal?.aborted) cancel()
  let worker: Worker | undefined, pdfWorker: PDFWorker | undefined, task: PDFDocumentLoadingTask | undefined
  const timed = setTimeout(() => controller.abort(new CvPdfError('Reading this PDF took too long. Paste a few skill lines instead.')), LIMIT_MS)
  let interrupt!: () => void
  const aborted = new Promise<never>((_, reject) => {
    interrupt = () => reject(controller.signal.reason)
    controller.signal.addEventListener('abort', interrupt, { once:true })
  })

  async function extract() {
    controller.signal.throwIfAborted()
    const data = new Uint8Array(await file.arrayBuffer())
    controller.signal.throwIfAborted()
    if (data.byteLength > PDF_BYTE_LIMIT) throw new CvPdfError('Choose a PDF no larger than 5 MB, or paste the skills section.')
    if (!/^%PDF-[12]\.\d$/.test(new TextDecoder().decode(data.subarray(0,8)))) {
      throw new CvPdfError('This file doesn’t look like a PDF. Try a new copy or paste the skills section.')
    }
    const [{ getDocument, PDFWorker }, { default: workerPath }] = await Promise.all([
      import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    ])
    controller.signal.throwIfAborted()
    const url = new URL(workerPath, location.href)
    if (url.origin !== location.origin) throw new CvPdfError('Private PDF reading is unavailable here. Paste the skills section instead.')
    // Supply a real, per-file worker. Don’t permit PDF.js to fall back to parsing on the UI thread.
    worker = new Worker(url, { type:'module' })
    pdfWorker = PDFWorker.create({ port:worker })
    task = getDocument({ data, worker:pdfWorker, verbosity:0, disableFontFace:true,
      useSystemFonts:false, useWorkerFetch:false, useWasm:false, enableXfa:false,
      isOffscreenCanvasSupported:false, isImageDecoderSupported:false, stopAtErrors:true })
    const pdf = await task.promise
    if (pdf.numPages > PDF_PAGE_LIMIT) throw new CvPdfError('Choose a PDF of 12 pages or fewer, or paste the skills section.')
    let text = '', limited = false
    for (let n = 1; n <= pdf.numPages && !limited; n++) {
      const page = await pdf.getPage(n)
      const reader = page.streamTextContent().getReader()
      try {
        while (!limited) {
          const part = await reader.read()
          if (part.done) break
          for (const item of part.value.items) {
            if (!('str' in item) || typeof item.str !== 'string') continue
            const room = EXCERPT_LIMIT - text.length
            const value = item.str.slice(0, room + 1).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '') + (item.hasEOL ? '\n' : ' ')
            text += value.slice(0,room)
            if (value.length > room || item.str.length > room) { limited = true; break }
          }
        }
      } finally {
        if (limited) void reader.cancel().catch(() => undefined)
        else reader.releaseLock()
      }
      if (!limited && text.length < EXCERPT_LIMIT) text += '\n'
      page.cleanup()
    }
    text = text.replace(/[\ud800-\udbff]$/, '').trim()
    if (!text) throw new CvPdfError('No selectable text was found. For a scanned or image-only PDF, paste a few skill lines instead.')
    return { text, limited }
  }

  try {
    return await Promise.race([extract(), aborted])
  } catch (err) {
    if (err instanceof CvPdfError || signal?.aborted) throw err
    if (err instanceof Error && err.name === 'PasswordException') {
      throw new CvPdfError('This PDF is password-protected. Use an unlocked copy or paste the skills section.')
    }
    throw new CvPdfError('Couldn’t read this PDF on your device. Try a text-based PDF or paste a few skill lines.')
  } finally {
    clearTimeout(timed)
    signal?.removeEventListener('abort', cancel)
    controller.signal.removeEventListener('abort', interrupt)
    // Do not await a worker handshake after a malformed file or timeout.
    void task?.destroy().catch(() => undefined)
    pdfWorker?.destroy()
    worker?.terminate()
  }
}
