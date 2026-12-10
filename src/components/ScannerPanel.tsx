import React, { useState, useRef } from 'react'
import {
  Upload,
  Camera,
  Clipboard,
  FileCode,
  Sliders,
  ScanText,
  Loader2,
  AlertCircle,
  FileCheck,
  RefreshCw
} from 'lucide-react'
// Lazy-loaded so the heavy Tesseract/PDF.js engines are only fetched when a
// file is actually scanned (keeps the initial bundle small).
const loadOcrEngine = () => import('../services/ocrEngine')

interface ScannerPanelProps {
  documentText: string
  onTextExtracted: (text: string) => void
  onScanStart: () => void
  isProcessing: boolean
}

type InputTab = 'upload' | 'camera' | 'paste' | 'editor'

export const ScannerPanel: React.FC<ScannerPanelProps> = ({
  documentText,
  onTextExtracted,
  onScanStart,
  isProcessing
}) => {
  const [activeTab, setActiveTab] = useState<InputTab>('upload')
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [enhanceContrast, setEnhanceContrast] = useState(true)
  const [statusMessage, setStatusMessage] = useState<string>('')
  const [progressVal, setProgressVal] = useState<number>(0)
  const [isCameraActive, setIsCameraActive] = useState(false)

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  // Start Camera
  const startCamera = async () => {
    if (isCameraActive) return
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } }
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setIsCameraActive(true)
      }
    } catch (err) {
      console.error('Camera access failed:', err)
      setStatusMessage('Camera access denied or unavailable.')
    }
  }

  // Stop Camera
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream
      stream.getTracks().forEach(t => t.stop())
      videoRef.current.srcObject = null
    }
    setIsCameraActive(false)
  }

  // Switch input tabs, releasing the camera stream whenever we leave it
  const switchTab = (tab: InputTab) => {
    if (tab !== 'camera' && isCameraActive) {
      stopCamera()
    }
    setActiveTab(tab)
  }

  // Capture Snapshot from Camera
  const captureCameraSnapshot = () => {
    if (!videoRef.current) return
    const video = videoRef.current
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth || 1280
    canvas.height = video.videoHeight || 720
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      const dataUrl = canvas.toDataURL('image/png')
      setImagePreview(dataUrl)
      switchTab('upload')
      runOCR(dataUrl)
    }
  }

  // Handle File Selection (Images, PDF, TXT)
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    processFile(file)
  }

  const processFile = async (file: File) => {
    onScanStart()
    setStatusMessage('Reading file...')
    setProgressVal(0.1)

    if (file.type === 'application/pdf') {
      try {
        const { parsePdfFile } = await loadOcrEngine()
        const text = await parsePdfFile(file, p => {
          setStatusMessage(p.status)
          setProgressVal(p.progress)
        })
        onTextExtracted(text)
        switchTab('editor')
        setImagePreview(null)
      } catch (err) {
        console.error(err)
        setStatusMessage('Error parsing PDF file.')
      }
      return
    }

    if (file.type.startsWith('text/') || file.name.endsWith('.txt') || file.name.endsWith('.md')) {
      const reader = new FileReader()
      reader.onload = e => {
        const text = e.target?.result as string
        onTextExtracted(text || '')
        switchTab('editor')
        setImagePreview(null)
      }
      reader.readAsText(file)
      return
    }

    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = e => {
        const dataUrl = e.target?.result as string
        setImagePreview(dataUrl)
        runOCR(dataUrl)
      }
      reader.readAsDataURL(file)
    }
  }

  // Run OCR on Image
  const runOCR = async (imageSrc: string) => {
    onScanStart()
    try {
      const { preprocessImageForOCR, scanImageWithOCR } = await loadOcrEngine()
      let finalSrc = imageSrc
      if (enhanceContrast) {
        setStatusMessage('Enhancing image contrast for OCR...')
        const img = new Image()
        img.src = imageSrc
        await new Promise(r => (img.onload = r))
        finalSrc = preprocessImageForOCR(img)
      }

      const extractedText = await scanImageWithOCR(finalSrc, p => {
        setStatusMessage(p.status)
        setProgressVal(p.progress)
      })

      if (extractedText) {
        onTextExtracted(extractedText)
        switchTab('editor')
      } else {
        setStatusMessage('No text recognized. Try adjusting photo lighting or text contrast.')
      }
    } catch (err) {
      console.error('OCR Error:', err)
      setStatusMessage('OCR offline scan encountered an issue. You can paste or type text directly.')
    }
  }

  // Clipboard Paste listener
  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items
    for (const item of items) {
      if (item.type.indexOf('image') !== -1) {
        const blob = item.getAsFile()
        if (blob) processFile(blob)
        return
      }
    }
    // If text was pasted
    const pastedText = e.clipboardData.getData('text')
    if (pastedText) {
      onTextExtracted(pastedText)
      switchTab('editor')
    }
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl flex flex-col h-full shadow-xl overflow-hidden">
      
      {/* Tab Navigation Header */}
      <div className="flex items-center justify-between bg-slate-950/60 border-b border-slate-800 p-2">
        <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => switchTab('upload')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'upload'
                ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload File</span>
          </button>
          <button
            onClick={() => {
              switchTab('camera')
              startCamera()
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'camera'
                ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Camera</span>
          </button>
          <button
            onClick={() => switchTab('editor')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'editor'
                ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>Text ({documentText ? 'Loaded' : 'Empty'})</span>
          </button>
        </div>

        {/* Image Contrast Enhancement Switch */}
        <label className="hidden sm:flex items-center gap-2 cursor-pointer text-xs text-slate-400 hover:text-slate-200 mr-2 select-none">
          <input
            type="checkbox"
            checked={enhanceContrast}
            onChange={e => setEnhanceContrast(e.target.checked)}
            className="rounded bg-slate-800 border-slate-700 text-cyan-500 focus:ring-0"
          />
          <Sliders className="w-3.5 h-3.5 text-cyan-400" />
          <span>OCR Contrast Filter</span>
        </label>
      </div>

      {/* Main Scanner Viewport */}
      <div className="flex-1 p-4 overflow-y-auto flex flex-col justify-between relative" onPaste={handlePaste}>
        
        {/* TAB 1: FILE UPLOAD */}
        {activeTab === 'upload' && (
          <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-700/80 hover:border-cyan-500/50 rounded-2xl p-6 transition-all bg-slate-950/30 group">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*,.pdf,.txt,.md"
              className="hidden"
            />
            
            {imagePreview ? (
              <div className="w-full flex flex-col items-center gap-4">
                <div className="relative rounded-xl overflow-hidden border border-slate-700 max-h-72 shadow-lg">
                  <img src={imagePreview} alt="Scanned document preview" className="object-contain max-h-72 w-full" />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-medium text-slate-300 hover:text-white"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Choose Different Image</span>
                  </button>
                  {imagePreview && !isProcessing && (
                    <button
                      onClick={() => runOCR(imagePreview)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 text-xs font-semibold text-white hover:bg-cyan-400 shadow-md shadow-cyan-500/20"
                    >
                      <ScanText className="w-3.5 h-3.5" />
                      <span>Rescan Image</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="cursor-pointer flex flex-col items-center text-center gap-3"
              >
                <div className="w-16 h-16 rounded-2xl bg-slate-800/80 group-hover:bg-cyan-500/10 flex items-center justify-center text-slate-400 group-hover:text-cyan-400 transition-all border border-slate-700 group-hover:border-cyan-500/30">
                  <Upload className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-200 group-hover:text-cyan-300">
                    Click to Upload or Drag & Drop Document
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-xs">
                    Supports PNG, JPG, WEBP, PDF documents, or TXT test files
                  </p>
                </div>
                <div className="inline-flex items-center gap-2 text-[11px] font-medium text-slate-400 bg-slate-800/50 px-3 py-1.5 rounded-lg border border-slate-700/50">
                  <Clipboard className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Or press <kbd className="px-1.5 py-0.5 rounded bg-slate-700 text-slate-200">Ctrl+V</kbd> to paste clipboard screenshot</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CAMERA SCAN */}
        {activeTab === 'camera' && (
          <div className="flex-1 flex flex-col items-center justify-center bg-black/40 rounded-2xl overflow-hidden relative border border-slate-800">
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover max-h-80" />
            
            {/* Viewport alignment guide */}
            <div className="absolute inset-8 border-2 border-dashed border-cyan-400/60 rounded-xl pointer-events-none flex items-center justify-center">
              <span className="text-xs font-semibold text-cyan-300 bg-black/60 px-3 py-1 rounded-full backdrop-blur-md">
                Align document within box
              </span>
            </div>

            <div className="absolute bottom-4 flex items-center gap-3">
              <button
                onClick={captureCameraSnapshot}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-cyan-500 text-white font-semibold text-xs shadow-lg shadow-cyan-500/30 hover:bg-cyan-400 transition-all"
              >
                <Camera className="w-4 h-4" />
                <span>Capture & Scan</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: TEXT EDITOR */}
        {activeTab === 'editor' && (
          <div className="flex-1 flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-medium flex items-center gap-1">
                <FileCheck className="w-3.5 h-3.5 text-emerald-400" /> Extracted Scanned Text:
              </span>
              <span>{documentText.length} characters</span>
            </div>
            <textarea
              value={documentText}
              onChange={e => onTextExtracted(e.target.value)}
              placeholder="Paste or type document text, math test questions, or scanned passage here..."
              className="w-full flex-1 min-h-[220px] bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500/50 resize-none leading-relaxed"
            />
          </div>
        )}

        {/* Processing Indicator & Progress */}
        {isProcessing && (
          <div className="mt-3 bg-slate-800/90 border border-cyan-500/30 rounded-xl p-3 flex items-center gap-3 animate-pulse">
            <Loader2 className="w-5 h-5 text-cyan-400 animate-spin flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-cyan-300 truncate">
                {statusMessage || 'Processing scan...'}
              </div>
              <div className="w-full bg-slate-700 h-1.5 rounded-full mt-1.5 overflow-hidden">
                <div
                  className="bg-cyan-400 h-full transition-all duration-300"
                  style={{ width: `${Math.round(progressVal * 100)}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {!isProcessing && statusMessage && (
          <div className="mt-3 text-xs text-slate-400 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-cyan-400 flex-shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

      </div>
    </div>
  )
}
