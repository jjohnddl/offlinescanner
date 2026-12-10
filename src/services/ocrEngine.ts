// OCR & File Processing Service (Tesseract.js + PDF.js + Canvas Image Filters)
import { createWorker } from 'tesseract.js'
import * as pdfjsLib from 'pdfjs-dist'

// Bundle the pdf.js worker locally (Vite emits it into dist/assets) so PDF
// parsing never depends on a CDN and works fully offline.
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).href

// Same-origin OCR engine assets, copied from node_modules by scripts/vendor-assets.mjs
const TESSERACT_LOCAL_PATHS = {
  workerPath: '/vendor/tesseract/worker.min.js',
  corePath: '/vendor/tesseract/tesseract-core-lstm.wasm.js',
  langPath: '/vendor/tessdata'
}

export interface ProcessingProgress {
  status: string
  progress: number // 0 to 1
}

/**
 * Enhances image contrast and binarizes for clean OCR scanning
 */
export function preprocessImageForOCR(imageElement: HTMLImageElement | HTMLCanvasElement): string {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  canvas.width = imageElement.width || 800
  canvas.height = imageElement.height || 600

  ctx.drawImage(imageElement, 0, 0, canvas.width, canvas.height)
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const data = imgData.data

  // Grayscale & Contrast boost
  for (let i = 0; i < data.length; i += 4) {
    const avg = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
    // High contrast threshold
    const v = avg > 140 ? 255 : 0
    data[i] = v
    data[i + 1] = v
    data[i + 2] = v
  }

  ctx.putImageData(imgData, 0, 0)
  return canvas.toDataURL('image/png')
}

/**
 * Performs Tesseract OCR scan on image
 */
export async function scanImageWithOCR(
  imageSrc: string,
  onProgress?: (p: ProcessingProgress) => void
): Promise<string> {
  try {
    if (onProgress) onProgress({ status: 'Initializing offline OCR engine...', progress: 0.1 })

    const worker = await createWorker('eng', 1, {
      ...TESSERACT_LOCAL_PATHS,
      logger: m => {
        if (onProgress && m.status) {
          const prog = m.progress ? Math.min(0.9, 0.2 + m.progress * 0.7) : 0.4
          onProgress({ status: `${m.status}...`, progress: prog })
        }
      }
    })

    if (onProgress) onProgress({ status: 'Recognizing text...', progress: 0.6 })
    const { data: { text } } = await worker.recognize(imageSrc)
    await worker.terminate()

    if (onProgress) onProgress({ status: 'Scan complete!', progress: 1.0 })
    return text.trim()
  } catch (err) {
    console.warn('Tesseract OCR fallback to canvas text filter:', err)
    throw err
  }
}

/**
 * Parses PDF file text client-side
 */
export async function parsePdfFile(
  file: File,
  onProgress?: (p: ProcessingProgress) => void
): Promise<string> {
  const arrayBuffer = await file.arrayBuffer()
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer })
  const pdf = await loadingTask.promise

  let fullText = ''
  const numPages = pdf.numPages

  for (let i = 1; i <= numPages; i++) {
    if (onProgress) {
      onProgress({ status: `Reading PDF Page ${i} of ${numPages}...`, progress: i / numPages })
    }
    const page = await pdf.getPage(i)
    const textContent = await page.getTextContent()
    const pageText = textContent.items.map((item: any) => item.str).join(' ')
    fullText += `--- Page ${i} ---\n${pageText}\n\n`
  }

  return fullText.trim()
}
