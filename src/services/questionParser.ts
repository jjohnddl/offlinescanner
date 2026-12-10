// Question Parser Service: Automatically parses raw document text into structured questions and options

export interface ParsedOption {
  key: string // e.g. "A", "B", "C", "D"
  text: string // e.g. "Mitochondria"
}

export interface ParsedQuestion {
  id: string
  number?: number
  rawText: string
  questionText: string
  options: ParsedOption[]
  hasOptions: boolean
  isMath: boolean
  category?: string
}

/**
 * Parses scanned text into structured questions
 */
export function parseQuestionsFromText(text: string): ParsedQuestion[] {
  if (!text || text.trim().length === 0) return []

  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0)
  const questions: ParsedQuestion[] = []

  let currentQ: Partial<ParsedQuestion> | null = null
  let optionBuffer: ParsedOption[] = []
  let questionCounter = 1

  const qRegex = /^(?:[Qq]uestion\s*)?(?:[Qq]\.?)?\s*(\d+)[.):\-]\s*(.+)/i
  const optionRegex = /^[([{]?([A-Da-d1-4])[)\]:.-]\s*(.+)/

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]

    // Check for Question start: "1.", "Q2:", "3)", "Problem 4:"
    const qMatch = line.match(qRegex)
    if (qMatch) {
      // Save previous question if exists
      if (currentQ && currentQ.questionText) {
        questions.push(finalizeQuestion(currentQ, optionBuffer, questionCounter++))
      }

      const qNum = parseInt(qMatch[1], 10)
      currentQ = {
        number: qNum,
        questionText: qMatch[2],
        rawText: line
      }
      optionBuffer = []
      continue
    }

    // Check for Option line: "A) Mitochondria", "(B) Chloroplast", "C. Nucleus"
    const optMatch = line.match(optionRegex)
    if (optMatch && currentQ) {
      const key = optMatch[1].toUpperCase()
      const optionText = optMatch[2]
      optionBuffer.push({ key, text: optionText })
      currentQ.rawText += '\n' + line
      continue
    }

    // Continuation of question text or unnumbered question line ending with '?'
    if (!currentQ && (line.includes('?') || isMathExpression(line))) {
      currentQ = {
        questionText: line,
        rawText: line
      }
      optionBuffer = []
    } else if (currentQ && optionBuffer.length === 0) {
      currentQ.questionText += ' ' + line
      currentQ.rawText += '\n' + line
    }
  }

  // Push last question
  if (currentQ && currentQ.questionText) {
    questions.push(finalizeQuestion(currentQ, optionBuffer, questionCounter++))
  }

  // If no structured questions detected, split by lines ending in '?' or equations
  if (questions.length === 0) {
    const rawSentences = text.split(/(?<=[.?])\s+|\n+/)
    for (const sentence of rawSentences) {
      const trimmed = sentence.trim()
      if (trimmed.length > 5 && (trimmed.includes('?') || isMathExpression(trimmed))) {
        questions.push({
          id: `q_${questionCounter}`,
          number: questionCounter,
          rawText: trimmed,
          questionText: trimmed,
          options: [],
          hasOptions: false,
          isMath: isMathExpression(trimmed)
        })
        questionCounter++
      }
    }
  }

  return questions
}

function isMathExpression(text: string): boolean {
  return /[0-9]+\s*[+\-*/^%]=|[a-z0-9]+\s*=\s*[0-9]+|[0-9.]+\s*%\s*of\s*[0-9.]+|solve|calculate|area\s+of|radius|hypotenuse/i.test(text)
}

function finalizeQuestion(
  q: Partial<ParsedQuestion>,
  options: ParsedOption[],
  index: number
): ParsedQuestion {
  const isMath = isMathExpression(q.questionText || '')
  return {
    id: `q_${index}`,
    number: q.number || index,
    rawText: q.rawText || q.questionText || '',
    questionText: q.questionText ? q.questionText.trim() : '',
    options: options,
    hasOptions: options.length > 0,
    isMath
  }
}
