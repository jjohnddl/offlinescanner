// Master Offline Answering Engine
// Solves math, multiple choice questions, facts, and document QA 100% offline

import { solveMathQuestion, MathSolution } from './mathSolver'
import { queryOfflineKnowledge, KnowledgeEntry } from './knowledgeBase'
import { answerQuestionFromDocument, QAResult } from './extractiveQA'
import { ParsedQuestion, ParsedOption } from './questionParser'

export interface AnswerResult {
  questionId: string
  questionText: string
  answer: string
  selectedOptionKey?: string
  confidence: number // 0 to 1
  sourceType: 'Math Engine' | 'Offline Knowledge Base' | 'Document Extractive QA' | 'Heuristic Resolver'
  steps?: string[]
  explanation: string
  contextQuote?: string
  options?: ParsedOption[]
}

/**
 * Solves a structured question offline
 */
export function solveQuestion(
  q: ParsedQuestion,
  fullDocumentText: string
): AnswerResult {
  const qText = q.questionText

  // STEP 1: Check Math Engine first
  if (q.isMath || /[0-9+\-*/^%=]/.test(qText)) {
    const mathRes = solveMathQuestion(qText)
    if (mathRes && mathRes.solved) {
      // If question has MCQ options, match math result with option
      let selectedKey: string | undefined
      if (q.hasOptions) {
        selectedKey = matchOptionWithAnswer(mathRes.answer, q.options)
      }

      return {
        questionId: q.id,
        questionText: qText,
        answer: selectedKey ? `${selectedKey}) ${getOptionText(q.options, selectedKey)}` : mathRes.answer,
        selectedOptionKey: selectedKey,
        confidence: 0.98,
        sourceType: 'Math Engine',
        steps: mathRes.steps,
        explanation: `Calculated mathematical solution: ${mathRes.answer}`,
        options: q.options
      }
    }
  }

  // STEP 2: Query Offline Knowledge Base
  const kbRes = queryOfflineKnowledge(qText)
  if (kbRes.found && kbRes.entry) {
    let answerText = kbRes.entry.directAnswer
    let selectedKey: string | undefined

    if (q.hasOptions) {
      selectedKey = matchOptionWithAnswer(kbRes.entry.directAnswer, q.options)
      if (selectedKey) {
        answerText = `${selectedKey}) ${getOptionText(q.options, selectedKey)}`
      }
    }

    return {
      questionId: q.id,
      questionText: qText,
      answer: answerText,
      selectedOptionKey: selectedKey,
      confidence: kbRes.confidence,
      sourceType: 'Offline Knowledge Base',
      explanation: kbRes.entry.explanation,
      options: q.options
    }
  }

  // STEP 3: Query Extractive QA from Document Text
  const qaRes = answerQuestionFromDocument(qText, fullDocumentText)
  if (qaRes && qaRes.confidence >= 0.5) {
    let selectedKey: string | undefined
    let finalAns = qaRes.answer

    if (q.hasOptions) {
      selectedKey = matchOptionWithAnswer(qaRes.matchedSentence, q.options) || matchOptionWithAnswer(qaRes.answer, q.options)
      if (selectedKey) {
        finalAns = `${selectedKey}) ${getOptionText(q.options, selectedKey)}`
      }
    }

    return {
      questionId: q.id,
      questionText: qText,
      answer: finalAns,
      selectedOptionKey: selectedKey,
      confidence: qaRes.confidence,
      sourceType: 'Document Extractive QA',
      explanation: `Extracted directly from scanned text passage.`,
      contextQuote: qaRes.matchedSentence,
      options: q.options
    }
  }

  // STEP 4: Fallback Heuristic MCQ Solver
  if (q.hasOptions) {
    const bestOpt = scoreOptionsAgainstContext(q.options, qText, fullDocumentText)
    if (bestOpt) {
      return {
        questionId: q.id,
        questionText: qText,
        answer: `${bestOpt.key}) ${bestOpt.text}`,
        selectedOptionKey: bestOpt.key,
        confidence: 0.65,
        sourceType: 'Heuristic Resolver',
        explanation: `Option '${bestOpt.key}' shows highest contextual relevance score to the scanned document.`,
        options: q.options
      }
    }
  }

  // Fallback default answer
  return {
    questionId: q.id,
    questionText: qText,
    answer: 'Answer requires additional reference text or offline knowledge model.',
    confidence: 0.3,
    sourceType: 'Heuristic Resolver',
    explanation: 'Scanned question analyzed. No exact match found in current local index.',
    options: q.options
  }
}

/**
 * Solves a direct user question against the scanned file or offline knowledge
 */
export function answerCustomUserQuery(query: string, documentText: string): AnswerResult {
  const dummyQ: ParsedQuestion = {
    id: 'custom_q',
    questionText: query,
    rawText: query,
    options: [],
    hasOptions: false,
    isMath: false
  }

  return solveQuestion(dummyQ, documentText)
}

/**
 * Matches calculated answer string with available MCQ options
 */
function matchOptionWithAnswer(targetAnswer: string, options: ParsedOption[]): string | undefined {
  const cleanTarget = targetAnswer.toLowerCase().replace(/[^a-z0-9]/g, '')

  for (const opt of options) {
    const cleanOpt = opt.text.toLowerCase().replace(/[^a-z0-9]/g, '')
    if (cleanOpt === cleanTarget || cleanTarget.includes(cleanOpt) || cleanOpt.includes(cleanTarget)) {
      return opt.key
    }
  }

  // Check if option text contains key numerical value
  const numInTarget = targetAnswer.match(/-?\d+(?:\.\d+)?/)
  if (numInTarget) {
    const numVal = numInTarget[0]
    for (const opt of options) {
      if (opt.text.includes(numVal)) {
        return opt.key
      }
    }
  }

  return undefined
}

function getOptionText(options: ParsedOption[], key: string): string {
  const opt = options.find(o => o.key.toUpperCase() === key.toUpperCase())
  return opt ? opt.text : ''
}

/**
 * Scores MCQ options based on document context co-occurrence
 */
function scoreOptionsAgainstContext(options: ParsedOption[], question: string, docText: string): ParsedOption | null {
  const lowerDoc = docText.toLowerCase()
  let bestOpt: ParsedOption | null = null
  let maxScore = -1

  for (const opt of options) {
    const optText = opt.text.toLowerCase().trim()
    if (optText.length === 0) continue

    let score = 0
    if (lowerDoc.includes(optText)) {
      score += 3
    }

    const words = optText.split(/\s+/).filter(w => w.length > 2)
    for (const w of words) {
      if (lowerDoc.includes(w)) {
        score += 1
      }
    }

    if (score > maxScore) {
      maxScore = score
      bestOpt = opt
    }
  }

  return bestOpt
}
