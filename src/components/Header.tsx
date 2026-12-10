import React from 'react'
import {
  Scan,
  WifiOff,
  Sparkles,
  Download,
  FileText,
  RotateCcw
} from 'lucide-react'
import { SAMPLE_DOCUMENTS, type SampleDoc } from '../data/sampleDocuments'

interface HeaderProps {
  onSelectSample: (sample: SampleDoc) => void
  onExport: (format: 'markdown' | 'json') => void
  onReset: () => void
  questionCount: number
}

export const Header: React.FC<HeaderProps> = ({
  onSelectSample,
  onExport,
  onReset,
  questionCount
}) => {
  return (
    <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 lg:px-8 py-3.5 shadow-lg">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Brand & Offline Status */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/20">
              <Scan className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-300 bg-clip-text text-transparent">
                  OmniScan Offline
                </h1>
                <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                  <WifiOff className="w-3 h-3" /> 100% Offline
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Scan document files & images, get instant answers without internet
              </p>
            </div>
          </div>

          <button
            onClick={onReset}
            className="md:hidden p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
            title="Reset All"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Action Controls & Sample Quick Presets */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
          {/* Sample Select Dropdown */}
          <div className="relative group">
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 text-xs font-medium text-slate-200 transition-all">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Load Sample Test</span>
            </button>
            <div className="absolute right-0 mt-1 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-2 hidden group-hover:block z-50">
              <div className="text-[11px] font-semibold text-slate-400 px-2 py-1 uppercase tracking-wider">
                Select Sample File
              </div>
              {SAMPLE_DOCUMENTS.map(sample => (
                <button
                  key={sample.id}
                  onClick={() => onSelectSample(sample)}
                  className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-800 transition-colors flex items-start gap-2.5 group/item"
                >
                  <div className="text-base mt-0.5">{sample.title.split(' ')[0]}</div>
                  <div>
                    <div className="text-xs font-medium text-slate-200 group-hover/item:text-cyan-400">
                      {sample.title.substring(sample.title.indexOf(' ') + 1)}
                    </div>
                    <div className="text-[10px] text-slate-400 line-clamp-1">
                      {sample.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Export Options */}
          {questionCount > 0 && (
            <div className="flex items-center gap-1 bg-slate-800/80 p-0.5 rounded-lg border border-slate-700/80">
              <button
                onClick={() => onExport('markdown')}
                className="flex items-center gap-1 px-2.5 py-1 text-xs text-slate-300 hover:text-cyan-400 hover:bg-slate-700/60 rounded-md transition-colors"
                title="Export as Markdown"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Export MD</span>
              </button>
              <button
                onClick={() => onExport('json')}
                className="flex items-center gap-1 px-2.5 py-1 text-xs text-slate-300 hover:text-cyan-400 hover:bg-slate-700/60 rounded-md transition-colors"
                title="Export as JSON"
              >
                <Download className="w-3.5 h-3.5" />
                <span>JSON</span>
              </button>
            </div>
          )}

          {/* Reset Button */}
          <button
            onClick={onReset}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-rose-500/10 hover:border-rose-500/30 border border-slate-700/80 text-xs font-medium text-slate-300 hover:text-rose-400 transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>

      </div>
    </header>
  )
}
