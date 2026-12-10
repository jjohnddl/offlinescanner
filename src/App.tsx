import { useState, useEffect } from 'react'
import { Header } from './components/Header'
import { ScannerPanel } from './components/ScannerPanel'
import { AnsweringPanel } from './components/AnsweringPanel'
import { parseQuestionsFromText, type ParsedQuestion } from './services/questionParser'
import { solveQuestion, type AnswerResult } from './services/answeringEngine'
import { SAMPLE_DOCUMENTS, type SampleDoc } from './data/sampleDocuments'

export function App() {
  const [documentText, setDocumentText] = useState<string>('')
  const [questions, setQuestions] = useState<ParsedQuestion[]>([])
  const [solutions, setSolutions] = useState<AnswerResult[]>([])
  const [isProcessing, setIsProcessing] = useState<boolean>(false)

  // Load initial sample document on first start
  useEffect(() => {
    const savedText = localStorage.getItem('omniscan_last_text')
    if (savedText) {
      setDocumentText(savedText)
      const parsed = parseQuestionsFromText(savedText)
      setQuestions(parsed)
      const solved = parsed.map(q => solveQuestion(q, savedText))
      setSolutions(solved)
    } else {
      // Load math sample by default
      loadSample(SAMPLE_DOCUMENTS[0])
    }
  }, [])

  // Auto-parse text when document text changes
  const handleTextExtracted = (text: string) => {
    setDocumentText(text)
    localStorage.setItem('omniscan_last_text', text)
    setIsProcessing(false)

    const parsed = parseQuestionsFromText(text)
    setQuestions(parsed)

    // Auto solve questions if any detected
    if (parsed.length > 0) {
      const solved = parsed.map(q => solveQuestion(q, text))
      setSolutions(solved)
    } else {
      setSolutions([])
    }
  }

  // Load preset sample document
  const loadSample = (sample: SampleDoc) => {
    handleTextExtracted(sample.text)
  }

  // Auto-solve all questions trigger
  const handleSolveAll = () => {
    if (!documentText.trim()) return
    setIsProcessing(true)

    setTimeout(() => {
      const parsed = parseQuestionsFromText(documentText)
      setQuestions(parsed)
      const solved = parsed.map(q => solveQuestion(q, documentText))
      setSolutions(solved)
      setIsProcessing(false)
    }, 200)
  }

  // Export results as Markdown or JSON
  const handleExport = (format: 'markdown' | 'json') => {
    if (solutions.length === 0) return

    if (format === 'markdown') {
      let md = `# OmniScan Offline - Exam & Solution Report\n\n`
      md += `*Generated 100% Offline on ${new Date().toLocaleDateString()}*\n\n`
      md += `## Scanned Document Text\n\`\`\`text\n${documentText}\n\`\`\`\n\n`
      md += `## Solved Questions (${solutions.length})\n\n`

      solutions.forEach((sol, i) => {
        md += `### Q${i + 1}: ${sol.questionText}\n`
        md += `- **Answer:** \`${sol.answer}\`\n`
        md += `- **Engine:** ${sol.sourceType}\n`
        md += `- **Confidence:** ${Math.round(sol.confidence * 100)}%\n`
        if (sol.explanation) md += `- **Explanation:** ${sol.explanation}\n`
        if (sol.steps && sol.steps.length > 0) {
          md += `- **Step-by-Step Derivation:**\n`
          sol.steps.forEach((s, idx) => {
            md += `  ${idx + 1}. ${s}\n`
          })
        }
        md += `\n`
      })

      const blob = new Blob([md], { type: 'text/markdown' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `omniscan_solutions_${Date.now()}.md`
      a.click()
    } else if (format === 'json') {
      const jsonStr = JSON.stringify({ documentText, questions, solutions }, null, 2)
      const blob = new Blob([jsonStr], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `omniscan_session_${Date.now()}.json`
      a.click()
    }
  }

  // Reset session
  const handleReset = () => {
    setDocumentText('')
    setQuestions([])
    setSolutions([])
    localStorage.removeItem('omniscan_last_text')
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Header
        onSelectSample={loadSample}
        onExport={handleExport}
        onReset={handleReset}
        questionCount={solutions.length}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left Side: Document & Scanner Panel */}
        <div className="h-[calc(100vh-130px)] min-h-[500px]">
          <ScannerPanel
            documentText={documentText}
            onTextExtracted={handleTextExtracted}
            onScanStart={() => setIsProcessing(true)}
            isProcessing={isProcessing}
          />
        </div>

        {/* Right Side: Answering Engine Panel */}
        <div className="h-[calc(100vh-130px)] min-h-[500px]">
          <AnsweringPanel
            questions={questions}
            solutions={solutions}
            onSolveAll={handleSolveAll}
            documentText={documentText}
            isProcessing={isProcessing}
          />
        </div>
      </main>
    </div>
  )
}

export default App
