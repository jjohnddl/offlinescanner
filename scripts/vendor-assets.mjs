// Copies OCR engine assets (Tesseract worker/core/language data) from node_modules
// into public/vendor so the PWA runs 100% offline with no CDN dependencies.
// Runs automatically via the `predev` and `prebuild` npm scripts.
import { cp, mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

const COPIES = [
  // Tesseract.js worker script
  ['node_modules/tesseract.js/dist/worker.min.js', 'public/vendor/tesseract/worker.min.js'],
  // Tesseract LSTM core (JS glue + wasm binary it loads alongside it)
  ['node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js', 'public/vendor/tesseract/tesseract-core-lstm.wasm.js'],
  ['node_modules/tesseract.js-core/tesseract-core-lstm.wasm', 'public/vendor/tesseract/tesseract-core-lstm.wasm'],
  // English language data (gzip, LSTM "best_int" variant)
  ['node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz', 'public/vendor/tessdata/eng.traineddata.gz'],
]

let failed = false

for (const [src, dest] of COPIES) {
  const from = join(root, src)
  const to = join(root, dest)
  try {
    await mkdir(dirname(to), { recursive: true })
    await cp(from, to, { force: true })
    console.log(`[vendor] ${dest}`)
  } catch (err) {
    failed = true
    console.warn(`[vendor] MISSING ${src} (${err.message})`)
  }
}

if (failed) {
  console.warn('[vendor] Some OCR assets are missing — offline OCR may not work. Run `npm install` first.')
  // Non-fatal: dev/build should still work for everything except offline OCR.
}
