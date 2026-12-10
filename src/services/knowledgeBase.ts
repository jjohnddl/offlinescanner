// Offline Knowledge Base containing core academic, scientific, geographical, and general knowledge

export interface KnowledgeEntry {
  keywords: string[]
  questionPatterns: RegExp[]
  directAnswer: string
  explanation: string
  category: 'Biology' | 'Physics' | 'Chemistry' | 'Geography' | 'History' | 'Computer Science' | 'Math' | 'General'
}

export const OFFLINE_KNOWLEDGE: KnowledgeEntry[] = [
  // BIOLOGY & LIFE SCIENCES
  {
    keywords: ['powerhouse', 'cell', 'mitochondria', 'organelle'],
    questionPatterns: [/powerhouse\s+of\s+(?:the\s+)?cell/i, /organelle.*(?:generates|produces).*energy/i],
    directAnswer: 'Mitochondria',
    explanation: 'Mitochondria are often referred to as the powerhouse of the cell because they generate most of the chemical energy needed by cellular biochemical reactions through the production of adenosine triphosphate (ATP).',
    category: 'Biology'
  },
  {
    keywords: ['photosynthesis', 'plants', 'chlorophyll', 'sunlight', 'sugar', 'glucose', 'green', 'light', 'energy', 'transform'],
    questionPatterns: [/process.*plants.*(?:make|produce).*food/i, /pigment.*gives\s+plants.*green/i],
    directAnswer: 'Chlorophyll / Photosynthesis',
    explanation: 'Photosynthesis is the process by which green plants and certain other organisms transform light energy into chemical energy, utilizing chlorophyll located inside chloroplasts.',
    category: 'Biology'
  },
  {
    keywords: ['dna', 'genetic', 'double', 'helix', 'structure', 'watson', 'crick'],
    questionPatterns: [/structure\s+of\s+dna/i, /what\s+does\s+dna\s+stand\s+for/i, /discovered.*dna.*structure/i],
    directAnswer: 'Deoxyribonucleic Acid (Double Helix)',
    explanation: 'DNA stands for Deoxyribonucleic Acid. Its double-helix molecular structure was famously modeled in 1953 by James Watson and Francis Crick with key contributions from Rosalind Franklin.',
    category: 'Biology'
  },
  {
    keywords: ['blood', 'red', 'white', 'hemoglobin', 'oxygen', 'platelets'],
    questionPatterns: [/protein.*transports\s+oxygen.*blood/i, /primary\s+function.*red\s+blood\s+cells/i],
    directAnswer: 'Hemoglobin',
    explanation: 'Hemoglobin is an iron-rich protein in red blood cells that binds oxygen in the lungs and carries it to tissues throughout the body.',
    category: 'Biology'
  },
  {
    keywords: ['largest', 'organ', 'human', 'body', 'skin'],
    questionPatterns: [/largest\s+organ\s+(?:in|of)\s+(?:the\s+)?human\s+body/i],
    directAnswer: 'Skin (Integumentary system)',
    explanation: 'The skin is the largest organ of the human body, accounting for about 15% of total adult body weight and serving as the first line of defense against pathogens.',
    category: 'Biology'
  },

  // CHEMISTRY
  {
    keywords: ['water', 'chemical', 'formula', 'h2o', 'hydrogen', 'oxygen'],
    questionPatterns: [/chemical\s+formula\s+(?:for|of)\s+water/i],
    directAnswer: 'H₂O',
    explanation: 'Water consists of two hydrogen atoms covalently bonded to a single oxygen atom (H₂O).',
    category: 'Chemistry'
  },
  {
    keywords: ['salt', 'table', 'sodium', 'chloride', 'nacl'],
    questionPatterns: [/chemical\s+formula\s+(?:for|of)\s+(?:table\s+)?salt/i, /chemical\s+name.*table\s+salt/i],
    directAnswer: 'NaCl (Sodium Chloride)',
    explanation: 'Table salt is an ionic compound with the chemical formula NaCl, representing a 1:1 ratio of sodium and chloride ions.',
    category: 'Chemistry'
  },
  {
    keywords: ['ph', 'scale', 'acid', 'base', 'neutral', 'alkaline', '7'],
    questionPatterns: [/neutral\s+ph\s+(?:value|level)/i, /range.*ph\s+scale/i, /ph\s+of\s+pure\s+water/i],
    directAnswer: 'pH 7 (Neutral)',
    explanation: 'The pH scale ranges from 0 to 14. A pH of 7 is neutral (e.g., pure water). Values below 7 indicate acidity, and values above 7 indicate alkalinity/basicity.',
    category: 'Chemistry'
  },
  {
    keywords: ['gold', 'symbol', 'element', 'au', 'atomic'],
    questionPatterns: [/chemical\s+symbol\s+(?:for|of)\s+gold/i],
    directAnswer: 'Au',
    explanation: 'The chemical symbol for gold is Au, derived from the Latin word "aurum", meaning shining dawn. Its atomic number is 79.',
    category: 'Chemistry'
  },
  {
    keywords: ['silver', 'symbol', 'element', 'ag'],
    questionPatterns: [/chemical\s+symbol\s+(?:for|of)\s+silver/i],
    directAnswer: 'Ag',
    explanation: 'The chemical symbol for silver is Ag, from the Latin "argentum". Its atomic number is 47.',
    category: 'Chemistry'
  },
  {
    keywords: ['iron', 'symbol', 'fe', 'ferrum'],
    questionPatterns: [/chemical\s+symbol\s+(?:for|of)\s+iron/i],
    directAnswer: 'Fe',
    explanation: 'The chemical symbol for iron is Fe, from the Latin "ferrum". Its atomic number is 26.',
    category: 'Chemistry'
  },

  // PHYSICS
  {
    keywords: ['speed', 'light', 'vacuum', 'mps', 'constant', 'c'],
    questionPatterns: [/speed\s+of\s+light/i, /value\s+of\s+c\s+in\s+vacuum/i],
    directAnswer: '299,792,458 m/s (~300,000 km/s or 186,282 miles/s)',
    explanation: 'The speed of light in a vacuum is universally denoted as "c" and is exactly 299,792,458 meters per second.',
    category: 'Physics'
  },
  {
    keywords: ['gravity', 'acceleration', 'earth', '9.8', 'newton'],
    questionPatterns: [/acceleration\s+due\s+to\s+gravity/i, /standard\s+gravity\s+on\s+earth/i],
    directAnswer: '9.8 m/s² (or 9.81 m/s²)',
    explanation: 'Standard acceleration due to Earth gravity at sea level is approximately 9.80665 m/s² (commonly rounded to 9.8 m/s²).',
    category: 'Physics'
  },
  {
    keywords: ['newton', 'first', 'second', 'third', 'law', 'motion', 'inertia', 'force'],
    questionPatterns: [/newton'?s\s+(?:first|1st)\s+law/i, /law\s+of\s+inertia/i],
    directAnswer: "Newton's First Law (Law of Inertia)",
    explanation: 'An object at rest stays at rest, and an object in motion stays in motion with the same speed and in the same direction unless acted upon by an external net force.',
    category: 'Physics'
  },
  {
    keywords: ['newton', 'second', '2nd', 'f=ma', 'mass', 'acceleration'],
    questionPatterns: [/newton'?s\s+(?:second|2nd)\s+law/i, /formula\s+for\s+force/i],
    directAnswer: 'F = m × a (Force = Mass × Acceleration)',
    explanation: "Newton's Second Law states that the force applied to an object is equal to the mass of that object multiplied by its acceleration.",
    category: 'Physics'
  },
  {
    keywords: ['newton', 'third', '3rd', 'action', 'reaction'],
    questionPatterns: [/newton'?s\s+(?:third|3rd)\s+law/i, /action\s+and\s+reaction/i],
    directAnswer: 'Every action has an equal and opposite reaction',
    explanation: "Newton's Third Law states that whenever one object exerts a force on a second object, the second object exerts an equal force in the opposite direction on the first.",
    category: 'Physics'
  },

  // GEOGRAPHY & WORLD CAPITALS
  {
    keywords: ['capital', 'france', 'paris'],
    questionPatterns: [/capital\s+(?:of|city\s+of)\s+france/i],
    directAnswer: 'Paris',
    explanation: 'Paris is the capital and most populous city of France.',
    category: 'Geography'
  },
  {
    keywords: ['capital', 'japan', 'tokyo'],
    questionPatterns: [/capital\s+(?:of|city\s+of)\s+japan/i],
    directAnswer: 'Tokyo',
    explanation: 'Tokyo is the capital of Japan and the world\'s most populous metropolitan area.',
    category: 'Geography'
  },
  {
    keywords: ['capital', 'united states', 'usa', 'america', 'washington'],
    questionPatterns: [/capital\s+(?:of|city\s+of)\s+(?:the\s+)?(?:united\s+states|usa|america)/i],
    directAnswer: 'Washington, D.C.',
    explanation: 'Washington, D.C. is the federal capital of the United States, established by the Constitution in 1790.',
    category: 'Geography'
  },
  {
    keywords: ['capital', 'united kingdom', 'uk', 'england', 'london', 'great britain'],
    questionPatterns: [/capital\s+(?:of|city\s+of)\s+(?:the\s+)?(?:united\s+kingdom|uk|england)/i],
    directAnswer: 'London',
    explanation: 'London is the capital and largest city of England and the United Kingdom.',
    category: 'Geography'
  },
  {
    keywords: ['capital', 'germany', 'berlin'],
    questionPatterns: [/capital\s+(?:of|city\s+of)\s+germany/i],
    directAnswer: 'Berlin',
    explanation: 'Berlin is the capital and largest city of Germany by both area and population.',
    category: 'Geography'
  },
  {
    keywords: ['capital', 'australia', 'canberra', 'sydney'],
    questionPatterns: [/capital\s+(?:of|city\s+of)\s+australia/i],
    directAnswer: 'Canberra',
    explanation: 'Canberra is the federal capital of Australia, chosen as a compromise between Sydney and Melbourne.',
    category: 'Geography'
  },
  {
    keywords: ['capital', 'canada', 'ottawa', 'toronto'],
    questionPatterns: [/capital\s+(?:of|city\s+of)\s+canada/i],
    directAnswer: 'Ottawa',
    explanation: 'Ottawa is the capital city of Canada, located in the province of Ontario.',
    category: 'Geography'
  },
  {
    keywords: ['largest', 'ocean', 'pacific', 'water', 'earth'],
    questionPatterns: [/largest\s+ocean\s+(?:on|in)\s+earth/i],
    directAnswer: 'Pacific Ocean',
    explanation: 'The Pacific Ocean is the largest and deepest of the world ocean basins, covering more than 30% of the Earth\'s surface.',
    category: 'Geography'
  },
  {
    keywords: ['longest', 'river', 'nile', 'amazon'],
    questionPatterns: [/longest\s+river\s+(?:in|on)\s+(?:the\s+)?world/i],
    directAnswer: 'Nile River (~6,650 km / 4,132 miles)',
    explanation: 'The Nile River in northeast Africa is traditionally recognized as the longest river in the world, with the Amazon River as the largest by water volume discharge.',
    category: 'Geography'
  },
  {
    keywords: ['tallest', 'highest', 'mountain', 'everest', 'peak'],
    questionPatterns: [/(?:tallest|highest)\s+mountain\s+(?:above\s+sea\s+level|in\s+the\s+world)/i],
    directAnswer: 'Mount Everest (8,848.86 m / 29,031.7 ft)',
    explanation: 'Mount Everest, located in the Himalayas on the border between Nepal and China, is Earth\'s highest mountain above sea level.',
    category: 'Geography'
  },

  // COMPUTER SCIENCE
  {
    keywords: ['cpu', 'processor', 'central', 'processing', 'unit'],
    questionPatterns: [/what\s+does\s+cpu\s+stand\s+for/i, /brain\s+of\s+(?:the\s+)?computer/i],
    directAnswer: 'Central Processing Unit',
    explanation: 'The CPU (Central Processing Unit) acts as the brain of the computer, executing instructions that make up programs.',
    category: 'Computer Science'
  },
  {
    keywords: ['ram', 'memory', 'random', 'access'],
    questionPatterns: [/what\s+does\s+ram\s+stand\s+for/i, /volatile\s+memory\s+in\s+a\s+computer/i],
    directAnswer: 'Random Access Memory',
    explanation: 'RAM stands for Random Access Memory, a high-speed volatile storage space that holds data currently in use by the OS and applications.',
    category: 'Computer Science'
  },
  {
    keywords: ['http', 'hypertext', 'transfer', 'protocol', 'web'],
    questionPatterns: [/what\s+does\s+http\s+stand\s+for/i],
    directAnswer: 'HyperText Transfer Protocol',
    explanation: 'HTTP stands for HyperText Transfer Protocol, the foundational application-layer communication protocol of the World Wide Web.',
    category: 'Computer Science'
  },
  {
    keywords: ['byte', 'bits', '8', 'binary'],
    questionPatterns: [/how\s+many\s+bits\s+(?:are\s+)?in\s+a\s+byte/i],
    directAnswer: '8 bits',
    explanation: 'There are 8 bits in one standard byte.',
    category: 'Computer Science'
  }
]

/**
 * Searches the offline knowledge base for an answer
 */
export function queryOfflineKnowledge(query: string): { found: boolean; entry?: KnowledgeEntry; confidence: number } {
  const cleanQuery = query.toLowerCase().trim()

  // 1. Regex Pattern Match (highest confidence)
  for (const item of OFFLINE_KNOWLEDGE) {
    for (const pattern of item.questionPatterns) {
      if (pattern.test(cleanQuery)) {
        return { found: true, entry: item, confidence: 0.95 }
      }
    }
  }

  // 2. Keyword Intersection Scoring
  const queryWords = cleanQuery.split(/[^a-z0-9]+/).filter(w => w.length > 2)
  let bestMatch: KnowledgeEntry | null = null
  let maxScore = 0

  for (const item of OFFLINE_KNOWLEDGE) {
    let score = 0
    for (const kw of item.keywords) {
      if (queryWords.includes(kw.toLowerCase())) {
        score += 2
      } else if (kw.length >= 2 && cleanQuery.includes(kw.toLowerCase())) {
        // Substring fallback: ignore 1-char keywords (e.g. "c") that would
        // false-positive on almost any query
        score += 1
      }
    }

    if (score > maxScore && score >= 3) {
      maxScore = score
      bestMatch = item
    }
  }

  if (bestMatch) {
    const confidence = Math.min(0.9, 0.5 + maxScore * 0.08)
    return { found: true, entry: bestMatch, confidence }
  }

  return { found: false, confidence: 0 }
}
