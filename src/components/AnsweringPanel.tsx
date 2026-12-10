import React, { useState } from 'react'
import {
  Sparkles,
  HelpCircle,
  CheckCircle2,
  Brain,
  Volume2,
  Copy,
  ChevronDown,
  ChevronUp,
  Cpu,
  BookOpen,
  Calculator,
  Zap,
  Search,
  Check,
  AlertCircle
} from 'lucide-react'
import { AnswerResult, answerCustomUserQuery } from '../services/answeringEngine'
import { ParsedQuestion } from '../services/questionParser'

interface AnsweringPanelProps {
  questions: ParsedQuestion[]
  solutions: AnswerResult[]
  onSolveAll: () => void
  documentText: string
  isProcessing: boolean
}

export const AnsweringPanel: React.FC<AnsweringPanelProps> = ({
  questions,
  solutions,
  onSolveAll,
  documentText,
  isProcessing
}) => {
  const [customQuery, setCustomQuery] = useState('')
  const [customAnswer, setCustomAnswer] = useState<AnswerResult | null>(null)
  const [expandedSteps, setExpandedSteps] = useState<Record<string, boolean>>({})
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [speakingId, setSpeakingId] = useState<string | null>(null)

  // Handle custom user query
  const handleCustomSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!customQuery.trim() || !documentText.trim()) return

    const result = answerCustomUserQuery(customQuery, documentText)
    setCustomAnswer(result)
  }

  // Toggle step-by-step math reasoning expansion
  const toggleSteps = (id: string) => {
    setExpandedSteps(prev => ({ ...prev, [id]: !prev[id] }))
  }

  // Copy answer to clipboard
  const copyToClipboard = (id: string, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  // Speak answer out loud offline using browser SpeechSynthesis
  const speakText = (id: string, text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      if (speakingId === id) {
        setSpeakingId(null)
        return
      }
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 1.0
      utterance.onend = () => setSpeakingId(null)
      setSpeakingId(id)
      window.speechSynthesis.speak(utterance)
    }
  }

  const getBadgeColor = (sourceType: string) => {
    switch (sourceType) {
      case 'Math Engine':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20'
      case 'Offline Knowledge Base':
        return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
      case 'Document Extractive QA':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20'
    }
  }

  const getBadgeIcon = (sourceType: string) => {
    switch (sourceType) {
      case 'Math Engine':
        return <Calculator className="w-3 h-3 text-purple-400" />
      case 'Offline Knowledge Base':
        return <Brain className="w-3 h-3 text-cyan-400" />
      case 'Document Extractive QA':
        return <BookOpen className="w-3 h-3 text-emerald-400" />
      default:
        return <Zap className="w-3 h-3 text-slate-400" />
    }
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl flex flex-col h-full shadow-xl overflow-hidden">
      
      {/* Top Header & Interactive Ask Bar */}
      <div className="p-4 bg-slate-950/60 border-b border-slate-800 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <Brain className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100">Offline Answering Engine</h2>
              <p className="text-[11px] text-slate-400">
                {questions.length > 0 ? `${questions.length} questions detected` : 'Ready to solve'}
              </p>
            </div>
          </div>

          {documentText.trim() && (
            <button
              onClick={onSolveAll}
              disabled={isProcessing}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-semibold shadow-md shadow-cyan-500/20 transition-all disabled:opacity-50"
            >
              <Zap className="w-3.5 h-3.5 fill-white" />
              <span>Auto-Solve All</span>
            </button>
          )}
        </div>

        {/* Custom Interactive Question Bar */}
        <form onSubmit={handleCustomSearch} className="relative">
          <input
            type="text"
            value={customQuery}
            onChange={e => setCustomQuery(e.target.value)}
            placeholder="Ask any question about this document..."
            className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-9 pr-20 py-2 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-cyan-500/60"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <button
            type="submit"
            disabled={!customQuery.trim() || !documentText.trim()}
            className="absolute right-1.5 top-1.5 px-2.5 py-1 rounded-lg bg-slate-800 text-cyan-400 hover:bg-slate-700 text-[11px] font-medium transition-colors disabled:opacity-40"
          >
            Answer
          </button>
        </form>

        {/* Interactive Custom Answer Result Card */}
        {customAnswer && (
          <div className="bg-slate-950 border border-cyan-500/30 rounded-xl p-3 flex flex-col gap-2 animate-fadeIn">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold text-cyan-400 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Custom Query Answer
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full border ${getBadgeColor(customAnswer.sourceType)} flex items-center gap-1`}>
                {getBadgeIcon(customAnswer.sourceType)}
                {customAnswer.sourceType}
              </span>
            </div>
            <div className="text-xs font-semibold text-emerald-300 bg-emerald-500/10 p-2 rounded-lg border border-emerald-500/20">
              {customAnswer.answer}
            </div>
            {customAnswer.contextQuote && (
              <div className="text-[11px] text-slate-400 italic bg-slate-900/80 p-2 rounded border border-slate-800">
                "{customAnswer.contextQuote}"
              </div>
            )}
          </div>
        )}

      </div>

      {/* Solved Questions List */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {solutions.length === 0 && !documentText.trim() && (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
            <div className="w-12 h-12 rounded-2xl bg-slate-800/60 border border-slate-800 flex items-center justify-center text-slate-400 mb-3">
              <Brain className="w-6 h-6 text-cyan-400/80" />
            </div>
            <h3 className="text-sm font-semibold text-slate-300">No Document Loaded</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-xs">
              Upload an image/PDF or click "Load Sample Test" at top right to solve questions offline instantly.
            </p>
          </div>
        )}

        {solutions.length === 0 && documentText.trim() && (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-3">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <h3 className="text-sm font-semibold text-slate-200">Document Text Loaded</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-xs">
              Click <strong className="text-cyan-400 font-semibold">"Auto-Solve All"</strong> above or type a question in the search bar.
            </p>
          </div>
        )}

        {solutions.map((sol, index) => (
          <div
            key={sol.questionId || index}
            className="bg-slate-950/70 border border-slate-800/80 hover:border-slate-700/80 rounded-2xl p-4 flex flex-col gap-3 transition-all shadow-md group"
          >
            {/* Question Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-slate-800 text-cyan-400 font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                  {index + 1}
                </span>
                <h4 className="text-xs font-semibold text-slate-200 leading-snug">
                  {sol.questionText}
                </h4>
              </div>

              <span className={`text-[10px] px-2 py-0.5 rounded-full border ${getBadgeColor(sol.sourceType)} flex items-center gap-1 flex-shrink-0 font-medium`}>
                {getBadgeIcon(sol.sourceType)}
                {sol.sourceType}
              </span>
            </div>

            {/* Answer Display Box */}
            <div className="bg-slate-900 border border-cyan-500/30 rounded-xl p-3 flex flex-col gap-1.5 shadow-inner">
              <div className="text-[10px] uppercase tracking-wider font-semibold text-cyan-400 flex items-center justify-between">
                <span>Calculated Solution</span>
                <div className="flex items-center gap-1">
                  <div className="w-16 bg-slate-800 h-1 rounded-full overflow-hidden">
                    <div
                      className="bg-cyan-400 h-full"
                      style={{ width: `${Math.round(sol.confidence * 100)}%` }}
                    />
                  </div>
                  <span className="text-[9px] text-slate-400">{Math.round(sol.confidence * 100)}%</span>
                </div>
              </div>
              <div className="text-sm font-bold text-emerald-300 font-mono tracking-wide">
                {sol.answer}
              </div>
            </div>

            {/* MCQ Options List (If present) */}
            {sol.options && sol.options.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {sol.options.map(opt => {
                  const isSelected = sol.selectedOptionKey === opt.key
                  return (
                    <div
                      key={opt.key}
                      className={`text-xs p-2 rounded-lg border flex items-center gap-2 transition-all ${
                        isSelected
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200 font-semibold shadow-sm'
                          : 'bg-slate-900/60 border-slate-800 text-slate-400'
                      }`}
                    >
                      <span className={`w-5 h-5 rounded-md text-[10px] font-bold flex items-center justify-center ${
                        isSelected ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {opt.key}
                      </span>
                      <span className="truncate">{opt.text}</span>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Step-by-step Math Derivation Toggle */}
            {sol.steps && sol.steps.length > 0 && (
              <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-900/40">
                <button
                  onClick={() => toggleSteps(sol.questionId)}
                  className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white flex items-center justify-between bg-slate-900/80"
                >
                  <span className="flex items-center gap-1.5">
                    <Calculator className="w-3.5 h-3.5 text-purple-400" />
                    Step-by-Step Mathematical Derivation ({sol.steps.length} steps)
                  </span>
                  {expandedSteps[sol.questionId] ? (
                    <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </button>

                {expandedSteps[sol.questionId] && (
                  <div className="p-3 border-t border-slate-800 space-y-2 text-xs font-mono text-slate-300 bg-slate-950/80">
                    {sol.steps.map((step, sIdx) => (
                      <div key={sIdx} className="flex items-start gap-2">
                        <span className="text-cyan-400 font-bold">{sIdx + 1}.</span>
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Context Snippet / Source Quote */}
            {sol.contextQuote && (
              <div className="text-xs text-slate-400 bg-slate-900/50 p-2.5 rounded-xl border border-slate-800 flex flex-col gap-1">
                <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                  Source Snippet from Scanned Document:
                </span>
                <p className="italic text-slate-300">"{sol.contextQuote}"</p>
              </div>
            )}

            {/* Explanation & Action Footer */}
            <div className="flex items-center justify-between pt-1 border-t border-slate-800/60 text-[11px] text-slate-400">
              <span className="truncate max-w-[260px]">{sol.explanation}</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => speakText(sol.questionId, `The answer is ${sol.answer}`)}
                  className={`p-1.5 rounded-lg hover:bg-slate-800 transition-colors ${
                    speakingId === sol.questionId ? 'text-cyan-400 bg-cyan-500/10' : 'text-slate-400'
                  }`}
                  title="Speak Answer (Text-to-Speech)"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => copyToClipboard(sol.questionId, `Q: ${sol.questionText}\nA: ${sol.answer}`)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                  title="Copy Question & Solution"
                >
                  {copiedId === sol.questionId ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

          </div>
        ))}
      </div>

    </div>
  )
}
