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

// Explicit question headers: "Question 1:", "Question 2: What is ...?", "Q3) ...",
// "Problem 4: ...", "Part 2 of 5: ..." — the number may be at the end of the line.
const headerRegex = /^(?:question|problem|part|q)\s*(\d+)(?:\s+of\s+\d+)?\s*(.*)$/i

// Bare numbered lines: "1. Solve for x", "3) What is the capital?"
const numberedRegex = /^(\d{1,3})\s*[.):-]\s*(.+)$/

// Option lines: "A) Nucleus", "(B) Chloroplast", "C. Nucleus", "1) Paris"
const optionRegex = /^[([{]?([A-Da-d1-4])[)\]:.-]\s*(.+)/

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

  // Finalizes the current question (if any) and returns the state for a new
  // one. The caller assigns `currentQ` / resets `optionBuffer` itself so
  // TypeScript's control-flow analysis can see the assignments.
  const beginQuestion = (
    number: number | undefined,
    rawLine: string,
    questionText: string
  ): Partial<ParsedQuestion> => {
    if (currentQ && currentQ.questionText && currentQ.questionText.trim()) {
      questions.push(finalizeQuestion(currentQ, optionBuffer, questionCounter++))
    }
    return { number, questionText, rawText: rawLine }
  }

  // Whether an existing question already has complete-looking text
  const isComplete = (q: Partial<ParsedQuestion>) => {
    const t = (q.questionText || '').trim()
    return /\?\s*$/.test(t) || isMathExpression(t)
  }

  const addOption = (key: string, optionText: string, rawLine: string) => {
    optionBuffer.push({ key, text: optionText })
    if (currentQ) currentQ.rawText = (currentQ.rawText || '') + '\n' + rawLine
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const nextLine = lines[i + 1] || ''

    // 1) Explicit header: "Question 1:", "Q2) What ...?"
    const hMatch = line.match(headerRegex)
    if (hMatch) {
      const num = parseInt(hMatch[1], 10)
      const rest = hMatch[2].replace(/^[.):-]\s*/, '').trim()
      currentQ = beginQuestion(num, line, rest)

      optionBuffer = []
      continue
    }

    // 2) Lines that continue an option block ("B) Ribosome", "3) Tokyo")
    if (currentQ && optionBuffer.length > 0 && optionRegex.test(line)) {
      const oMatch = line.match(optionRegex)!
      addOption(oMatch[1].toUpperCase(), oMatch[2], line)
      continue
    }

    // 3) Bare numbered lines: a new question when it reads like one,
    //    otherwise an option of a completed question ("1) Paris") or plain content
    const nMatch = line.match(numberedRegex)
    if (nMatch) {
      const num = parseInt(nMatch[1], 10)
      const rest = nMatch[2].trim()
      const endsWithQuestion = /\?\s*$/.test(rest)
      const mathLike = isMathExpression(rest)
      const nextIsLetterOption = /^[([{]?[A-Da-d][)\]:.-]/.test(nextLine)

      if (endsWithQuestion || mathLike || (!currentQ && nextIsLetterOption)) {
        currentQ = beginQuestion(num, line, rest)

        optionBuffer = []
        continue
      }

      // Numeric option style ("What is the capital?\n1) Paris\n2) London")
      if (currentQ && optionBuffer.length === 0 && isComplete(currentQ) && optionRegex.test(line)) {
        const oMatch = line.match(optionRegex)!
        addOption(oMatch[1].toUpperCase(), oMatch[2], line)
        continue
      }

      // A numbered list item / statement: plain content (or ignored before any question)
      if (currentQ && optionBuffer.length === 0) {
        currentQ.questionText = `${currentQ.questionText || ''} ${rest}`.trim()
        currentQ.rawText = `${currentQ.rawText || ''}\n${line}`
      }
      continue
    }

    // 4) Letter option lines: "A) Nucleus"
    const oMatch = line.match(optionRegex)
    if (oMatch && currentQ) {
      addOption(oMatch[1].toUpperCase(), oMatch[2], line)
      continue
    }

    // 5) Unnumbered question line ending with '?', or a math expression / stem
    //    directly followed by options
    if (!currentQ) {
      if (line.includes('?') || isMathExpression(line)) {
        currentQ = beginQuestion(undefined, line, line)

        optionBuffer = []
      } else if (/^[([{]?[A-Da-d][)\]:.-]/.test(nextLine)) {
        currentQ = beginQuestion(undefined, line, line)

        optionBuffer = []
      }
      continue
    }

    // 6) Continuation of the current question (before options were collected)
    if (optionBuffer.length === 0) {
      // A new complete question starting right after another one
      if (line.includes('?') && isComplete(currentQ) && currentQ.questionText !== line) {
        currentQ = beginQuestion(undefined, line, line)

        optionBuffer = []
      } else {
        currentQ.questionText = `${currentQ.questionText || ''} ${line}`.trim()
        currentQ.rawText = `${currentQ.rawText || ''}\n${line}`
      }
    } else {
      // Stray line after options: a new '?' question starts fresh,
      // otherwise keep it as context only
      if (/\?\s*$/.test(line)) {
        currentQ = beginQuestion(undefined, line, line)

        optionBuffer = []
      } else {
        currentQ.rawText = `${currentQ.rawText || ''}\n${line}`
      }
    }
  }

  // Push last question
  if (currentQ && currentQ.questionText && currentQ.questionText.trim()) {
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
