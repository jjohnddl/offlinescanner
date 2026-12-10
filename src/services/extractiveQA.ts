// Extractive Question Answering Engine (BM25 + TF-IDF Token Ranker)
// Extracts answers and relevant context from scanned document text 100% offline

export interface QAResult {
  answer: string
  context: string
  confidence: number
  matchedSentence: string
  sentenceIndex: number
}

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'shall', 'should',
  'may', 'might', 'must', 'can', 'could', 'of', 'in', 'to', 'for', 'with',
  'on', 'at', 'from', 'by', 'about', 'against', 'between', 'into', 'through',
  'during', 'before', 'after', 'above', 'below', 'to', 'from', 'up', 'upon',
  'down', 'in', 'out', 'on', 'off', 'over', 'under', 'again', 'further', 'then',
  'once', 'here', 'there', 'when', 'where', 'why', 'how', 'all', 'any', 'both',
  'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not',
  'only', 'own', 'same', 'so', 'than', 'too', 'very', 's', 't', 'just', 'don',
  'shouldve', 'now', 'what', 'which', 'who', 'whom', 'this', 'that', 'these', 'those'
])

/**
 * Tokenizes text into lowercase normalized terms, omitting stop words
 */
export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(token => token.length > 1 && !STOP_WORDS.has(token))
}

/**
 * Splits document text into clean sentences
 */
export function splitIntoSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map(s => s.trim())
    .filter(s => s.length > 5)
}

/**
 * Extracts answers and context from a document given a question
 */
export function answerQuestionFromDocument(question: string, documentText: string): QAResult | null {
  if (!question || !documentText || documentText.trim().length === 0) {
    return null
  }

  const sentences = splitIntoSentences(documentText)
  if (sentences.length === 0) return null

  const qTokens = tokenize(question)
  if (qTokens.length === 0) return null

  // Calculate Document-wide Term Frequencies
  const docTokens = tokenize(documentText)
  const docLen = docTokens.length || 1

  const tfMap = new Map<string, number>()
  for (const token of docTokens) {
    tfMap.set(token, (tfMap.get(token) || 0) + 1)
  }

  // Score sentences using BM25-inspired weighting
  let bestSentence = ''
  let bestIndex = -1
  let maxScore = -1

  for (let i = 0; i < sentences.length; i++) {
    const s = sentences[i]
    // Never answer with a question — scanned docs often embed the questions
    // themselves, which would otherwise win the similarity ranking
    if (/\?\s*$/.test(s)) continue
    const sTokens = tokenize(s)
    if (sTokens.length === 0) continue

    let sentenceScore = 0
    let matchedTokensCount = 0

    for (const qToken of qTokens) {
      if (sTokens.includes(qToken)) {
        matchedTokensCount++
        // IDF weighting: rarer tokens in doc get higher weight
        const docFreq = tfMap.get(qToken) || 1
        const idf = Math.log(1 + (docLen / docFreq))
        sentenceScore += idf * 2.5
      }
    }

    // Boost score if question word patterns (who, when, where, how many) align with sentence entities
    const lowerQ = question.toLowerCase()

    if (lowerQ.includes('when') || lowerQ.includes('year') || lowerQ.includes('date')) {
      if (/\b(18|19|20)\d{2}\b|\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/i.test(s)) {
        sentenceScore += 3.0
      }
    }

    if (lowerQ.includes('how many') || lowerQ.includes('amount') || lowerQ.includes('number')) {
      if (/\b\d+(\.\d+)?\b|\b(one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|million)\b/i.test(s)) {
        sentenceScore += 3.0
      }
    }

    if (lowerQ.includes('where') || lowerQ.includes('location') || lowerQ.includes('city') || lowerQ.includes('country')) {
      if (/[A-Z][a-z]+/.test(s)) {
        sentenceScore += 2.0
      }
    }

    // Ratio of query tokens covered
    const coverage = matchedTokensCount / qTokens.length
    sentenceScore = sentenceScore * (0.5 + 0.5 * coverage)

    if (sentenceScore > maxScore) {
      maxScore = sentenceScore
      bestSentence = s
      bestIndex = i
    }
  }

  if (maxScore <= 0 || bestIndex === -1) {
    return null
  }

  // Construct context snippet around the best sentence (sentence before, target sentence, sentence after)
  const prevSentence = bestIndex > 0 ? sentences[bestIndex - 1] + ' ' : ''
  const nextSentence = bestIndex < sentences.length - 1 ? ' ' + sentences[bestIndex + 1] : ''
  const fullContext = `${prevSentence}${bestSentence}${nextSentence}`.trim()

  // Extract direct core answer phrase from the target sentence
  let directAnswer = extractDirectPhrase(question, bestSentence)

  const confidence = Math.min(0.95, Math.max(0.4, maxScore / 10))

  return {
    answer: directAnswer,
    context: fullContext,
    confidence,
    matchedSentence: bestSentence,
    sentenceIndex: bestIndex
  }
}

/**
 * Extracts a concise direct answer phrase from a sentence based on the question type
 */
function extractDirectPhrase(question: string, sentence: string): string {
  const qLower = question.toLowerCase()

  // If question is looking for a number/quantity
  if (qLower.includes('how many') || qLower.includes('how much') || qLower.includes('number of')) {
    const numMatch = sentence.match(/(?:\b\d+(?:\.\d+)?\b|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|million|billion)\b)\s*(?:[a-z]+)?/i)
    if (numMatch) return numMatch[0]
  }

  // If question is looking for a date/year
  if (qLower.includes('when') || qLower.includes('year') || qLower.includes('date')) {
    const dateMatch = sentence.match(/(?:\b(?:in|on|at|during|since|by)\s+)?(?:\b(16|17|18|19|20)\d{2}\b|\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(?:,\s*\d{4})?\b)/i)
    if (dateMatch) return dateMatch[0].trim()
  }

  // Fallback: return the clean sentence itself
  return sentence
}
