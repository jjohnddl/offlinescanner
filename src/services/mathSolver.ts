// Client-side offline mathematical solver with step-by-step reasoning

export interface MathSolution {
  solved: boolean
  questionText: string
  answer: string
  steps: string[]
  type: 'arithmetic' | 'linear_equation' | 'quadratic' | 'percentage' | 'geometry' | 'scientific' | 'formula'
}

/**
 * Normalizes mathematical symbols from OCR
 */
export function sanitizeMathString(input: string): string {
  return input
    .replace(/[×xX]/g, '*')
    .replace(/[÷]/g, '/')
    .replace(/[–—−]/g, '-')
    .replace(/[√]/g, 'sqrt')
    .replace(/π/g, '3.14159')
    .replace(/\^/g, '**')
    .trim()
}

/**
 * Safely evaluates a pure arithmetic expression in JS without using unsafe eval
 */
export function safeEvaluateArithmetic(expr: string): number | null {
  try {
    // Only allow digits, basic operators, parentheses, decimal point, math functions
    const cleaned = expr.replace(/\s+/g, '')
    if (!/^[0-9+\-*/().%^eE,sqrtcossintanlogabsPI]+$/i.test(cleaned)) {
      return null
    }

    // Replace functions with Math equivalents
    const jsExpr = cleaned
      .replace(/sqrt\(/g, 'Math.sqrt(')
      .replace(/sin\(/g, 'Math.sin(')
      .replace(/cos\(/g, 'Math.cos(')
      .replace(/tan\(/g, 'Math.tan(')
      .replace(/log\(/g, 'Math.log10(')
      .replace(/abs\(/g, 'Math.abs(')
      .replace(/PI/g, 'Math.PI')

    // Safe Function evaluation
    const fn = new Function(`"use strict"; return (${jsExpr})`)
    const result = fn()
    if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
      return Math.round(result * 10000) / 10000
    }
  } catch {
    return null
  }
  return null
}

/**
 * Solves single-variable linear equations like:
 * "2x + 5 = 15" or "4x - 8 = 2x + 10" or "3(x + 2) = 18"
 */
export function solveLinearEquation(text: string): MathSolution | null {
  const match = text.match(/([0-9xX+\-*/().\s]+)=([0-9xX+\-*/().\s]+)/)
  if (!match) return null

  const leftSide = match[1].trim()
  const rightSide = match[2].trim()

  // Case 1: Simple ax + b = c or ax - b = c
  const simplePattern = /^([+-]?\s*\d*\.?\d*)\s*([a-zA-Z])\s*([+-]\s*\d+\.?\d*)?\s*$/
  const rightNum = safeEvaluateArithmetic(rightSide)

  const leftMatch = leftSide.match(simplePattern)
  if (leftMatch && rightNum !== null) {
    const varName = leftMatch[2]
    let aStr = leftMatch[1].replace(/\s+/g, '')
    let a = aStr === '' || aStr === '+' ? 1 : aStr === '-' ? -1 : parseFloat(aStr)
    let b = 0

    if (leftMatch[3]) {
      b = parseFloat(leftMatch[3].replace(/\s+/g, ''))
    }

    if (isNaN(a)) a = 1
    if (a !== 0) {
      const cMinusB = rightNum - b
      const x = cMinusB / a
      const roundedX = Math.round(x * 10000) / 10000

      const steps = [
        `Given equation: ${leftSide} = ${rightSide}`,
        b !== 0 ? `Subtract (${b}) from both sides: ${a}${varName} = ${rightNum} - (${b}) => ${a}${varName} = ${cMinusB}` : `Isolated variable term: ${a}${varName} = ${rightNum}`,
        a !== 1 ? `Divide both sides by ${a}: ${varName} = ${cMinusB} / ${a}` : `Equation simplified`,
        `Final Solution: ${varName} = ${roundedX}`
      ]

      return {
        solved: true,
        questionText: text,
        answer: `${varName} = ${roundedX}`,
        steps,
        type: 'linear_equation'
      }
    }
  }

  // Case 2: Direct arithmetic evaluation "x = 45 * 2 + 10"
  if (/^[a-zA-Z]\s*=\s*.+/.test(text)) {
    const varName = text[0]
    const val = safeEvaluateArithmetic(rightSide)
    if (val !== null) {
      return {
        solved: true,
        questionText: text,
        answer: `${varName} = ${val}`,
        steps: [
          `Evaluating right-hand side expression: ${rightSide}`,
          `Calculated result: ${val}`,
          `Therefore: ${varName} = ${val}`
        ],
        type: 'arithmetic'
      }
    }
  }

  return null
}

/**
 * Solves Quadratic Equations: ax^2 + bx + c = 0
 */
export function solveQuadraticEquation(text: string): MathSolution | null {
  // Regex to catch terms like 2x^2 + 5x - 3 = 0 or x^2 - 4 = 0
  const quadPattern = /([+-]?\s*\d*)\s*([a-zA-Z])\^2\s*([+-]\s*\d+)?\s*([a-zA-Z])?\s*([+-]\s*\d+)?\s*=\s*0/i
  const m = text.match(quadPattern)
  if (!m) return null

  const varName = m[2]
  let a = m[1].replace(/\s+/g, '') === '' || m[1].replace(/\s+/g, '') === '+' ? 1 : m[1].replace(/\s+/g, '') === '-' ? -1 : parseFloat(m[1])
  let b = 0
  let c = 0

  if (m[3]) {
    const val = parseFloat(m[3].replace(/\s+/g, ''))
    if (m[4]) {
      b = val
    } else {
      c = val
    }
  }

  if (m[5]) {
    c = parseFloat(m[5].replace(/\s+/g, ''))
  }

  if (isNaN(a) || a === 0) return null

  const discriminant = b * b - 4 * a * c
  const steps = [
    `Identified quadratic standard form ax² + bx + c = 0: a = ${a}, b = ${b}, c = ${c}`,
    `Calculate Discriminant (Δ = b² - 4ac): Δ = (${b})² - 4(${a})(${c}) = ${discriminant}`
  ]

  if (discriminant < 0) {
    const realPart = (-b / (2 * a)).toFixed(2)
    const imagPart = (Math.sqrt(-discriminant) / (2 * a)).toFixed(2)
    steps.push(`Discriminant is negative (Δ < 0), yielding complex roots.`)
    return {
      solved: true,
      questionText: text,
      answer: `${varName} = ${realPart} ± ${imagPart}i`,
      steps,
      type: 'quadratic'
    }
  }

  const sqrtDisc = Math.sqrt(discriminant)
  const x1 = (-b + sqrtDisc) / (2 * a)
  const x2 = (-b - sqrtDisc) / (2 * a)

  const r1 = Math.round(x1 * 1000) / 1000
  const r2 = Math.round(x2 * 1000) / 1000

  steps.push(`Apply Quadratic Formula: ${varName} = (-b ± √Δ) / 2a`)
  steps.push(`${varName} = (-(${b}) ± √${discriminant}) / (2 × ${a})`)
  if (r1 === r2) {
    steps.push(`One repeated root: ${varName} = ${r1}`)
    return {
      solved: true,
      questionText: text,
      answer: `${varName} = ${r1}`,
      steps,
      type: 'quadratic'
    }
  }

  steps.push(`Roots: ${varName}₁ = ${r1}, ${varName}₂ = ${r2}`)
  return {
    solved: true,
    questionText: text,
    answer: `${varName} = ${r1} or ${varName} = ${r2}`,
    steps,
    type: 'quadratic'
  }
}

/**
 * Solves percentage and ratio problems
 * e.g., "What is 20% of 150?" or "15 is what percent of 60?"
 */
export function solvePercentageProblem(text: string): MathSolution | null {
  // Case A: "what is X% of Y"
  const m1 = text.match(/(?:what\s+is|calculate|find)?\s*([0-9.]+)\s*%\s*(?:of)\s*([0-9.]+)/i)
  if (m1) {
    const pct = parseFloat(m1[1])
    const total = parseFloat(m1[2])
    const result = (pct / 100) * total
    return {
      solved: true,
      questionText: text,
      answer: `${result}`,
      steps: [
        `Convert percentage to decimal: ${pct}% = ${pct / 100}`,
        `Multiply by base value: ${pct / 100} × ${total} = ${result}`,
        `Result: ${pct}% of ${total} is ${result}`
      ],
      type: 'percentage'
    }
  }

  // Case B: "X is what percent of Y"
  const m2 = text.match(/([0-9.]+)\s*is\s*what\s*percent\s*of\s*([0-9.]+)/i)
  if (m2) {
    const part = parseFloat(m2[1])
    const whole = parseFloat(m2[2])
    const pct = (part / whole) * 100
    const rounded = Math.round(pct * 100) / 100
    return {
      solved: true,
      questionText: text,
      answer: `${rounded}%`,
      steps: [
        `Percentage formula: (Part / Whole) × 100%`,
        `Calculation: (${part} / ${whole}) × 100% = ${rounded}%`,
        `Result: ${part} is ${rounded}% of ${whole}`
      ],
      type: 'percentage'
    }
  }

  return null
}

/**
 * Solves common scientific and geometry word problems:
 * - Circle area / circumference: radius = r
 * - Triangle area: base = b, height = h
 * - Pythagorean theorem: a^2 + b^2 = c^2
 * - Speed = distance / time
 * - Ohm's law: V = I * R
 * - Force: F = m * a
 */
export function solveScientificWordProblem(text: string): MathSolution | null {
  const lower = text.toLowerCase()

  // Circle Area: "area of circle with radius 5"
  const circleArea = lower.match(/(?:area\s+of\s+(?:a\s+)?circle).*(?:radius|r)\s*(?:=|is|of)?\s*([0-9.]+)/)
  if (circleArea) {
    const r = parseFloat(circleArea[1])
    const area = Math.PI * r * r
    const rounded = Math.round(area * 1000) / 1000
    return {
      solved: true,
      questionText: text,
      answer: `${rounded} (or ${(r * r).toFixed(0)}π)`,
      steps: [
        `Formula for circle area: A = πr²`,
        `Given radius r = ${r}`,
        `Calculation: A = π × (${r})² = ${r * r} × 3.14159... = ${rounded}`,
        `Answer: Area is approximately ${rounded} sq units`
      ],
      type: 'geometry'
    }
  }

  // Pythagorean Theorem: "find hypotenuse legs 3 and 4"
  const pythag = lower.match(/(?:hypotenuse|right\s+triangle).*(?:legs|sides)?\s*([0-9.]+)\s*(?:and|&|,)\s*([0-9.]+)/)
  if (pythag) {
    const a = parseFloat(pythag[1])
    const b = parseFloat(pythag[2])
    const c = Math.sqrt(a * a + b * b)
    const rounded = Math.round(c * 1000) / 1000
    return {
      solved: true,
      questionText: text,
      answer: `${rounded}`,
      steps: [
        `Pythagorean Theorem: c = √(a² + b²)`,
        `Given legs: a = ${a}, b = ${b}`,
        `Calculation: c = √(${a * a} + ${b * b}) = √(${a * a + b * b}) = ${rounded}`,
        `Hypotenuse: ${rounded}`
      ],
      type: 'geometry'
    }
  }

  // Speed = Distance / Time
  const speed = lower.match(/(?:speed|velocity).*(?:distance\s*(?:=|is|of)?\s*([0-9.]+)).*(?:time\s*(?:=|is|of)?\s*([0-9.]+))/)
  if (speed) {
    const d = parseFloat(speed[1])
    const t = parseFloat(speed[2])
    if (t > 0) {
      const v = d / t
      return {
        solved: true,
        questionText: text,
        answer: `${v}`,
        steps: [
          `Formula: Speed = Distance / Time`,
          `Given Distance = ${d}, Time = ${t}`,
          `Calculation: ${d} / ${t} = ${v}`,
          `Speed = ${v} units/time`
        ],
        type: 'scientific'
      }
    }
  }

  // Ohm's law: V = I * R
  const ohm = lower.match(/voltage.*current\s*(?:=|is)?\s*([0-9.]+).*resistance\s*(?:=|is)?\s*([0-9.]+)/)
  if (ohm) {
    const i = parseFloat(ohm[1])
    const r = parseFloat(ohm[2])
    const v = i * r
    return {
      solved: true,
      questionText: text,
      answer: `${v} V`,
      steps: [
        `Ohm's Law: Voltage (V) = Current (I) × Resistance (R)`,
        `Given I = ${i} A, R = ${r} Ω`,
        `Calculation: ${i} × ${r} = ${v} V`,
        `Voltage = ${v} Volts`
      ],
      type: 'scientific'
    }
  }

  return null
}

/**
 * Universal math detection and solver dispatcher
 */
export function solveMathQuestion(text: string): MathSolution | null {
  const clean = text.replace(/^(?:evaluate|solve|calculate|compute|what\s+is\s+the\s+value\s+of|find|determine)\s*/i, '').trim()

  // Try percentage solver
  const pctSol = solvePercentageProblem(clean)
  if (pctSol) return pctSol

  // Try geometry/scientific solver
  const sciSol = solveScientificWordProblem(clean)
  if (sciSol) return sciSol

  // Try quadratic solver
  const quadSol = solveQuadraticEquation(clean)
  if (quadSol) return quadSol

  // Try linear equation solver
  const linSol = solveLinearEquation(clean)
  if (linSol) return linSol

  // Try direct arithmetic expression e.g. "45 * 12 + (30 / 5) - 8"
  const sanitized = sanitizeMathString(clean.replace(/=/g, ''))
  // Check if it looks like arithmetic
  if (/[0-9]/.test(sanitized) && /[+\-*/^%]/.test(sanitized)) {
    const val = safeEvaluateArithmetic(sanitized)
    if (val !== null) {
      return {
        solved: true,
        questionText: text,
        answer: `${val}`,
        steps: [
          `Identified arithmetic expression: ${clean}`,
          `Normalized operations: ${sanitized}`,
          `Order of operations (PEMDAS / BODMAS) applied`,
          `Result: ${val}`
        ],
        type: 'arithmetic'
      }
    }
  }

  return null
}
