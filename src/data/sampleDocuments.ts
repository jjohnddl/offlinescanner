// Built-in sample documents for instant offline testing and demoing

export interface SampleDoc {
  id: string
  title: string
  category: string
  description: string
  icon: string
  text: string
}

export const SAMPLE_DOCUMENTS: SampleDoc[] = [
  {
    id: 'sample_math',
    title: '📐 Algebra & Math Exam',
    category: 'Mathematics',
    description: 'Linear equations, percentages, geometry, and arithmetic word problems.',
    icon: 'Calculator',
    text: `ALGEBRA & MATHEMATICS PRACTICE TEST
Date: October 2026

Question 1:
Solve the linear equation for x: 4x + 12 = 36

Question 2:
What is 25% of 480?
A) 100
B) 120
C) 140
D) 160

Question 3:
Calculate the area of a circle with radius 7 meters.

Question 4:
Find the hypotenuse of a right triangle with legs 6 and 8.

Question 5:
Solve for x in equation x^2 - 9 = 0
`
  },
  {
    id: 'sample_science',
    title: '🧬 Biology & Science Quiz',
    category: 'Science',
    description: 'Cell biology, human anatomy, physics, and chemistry concepts.',
    icon: 'FlaskConical',
    text: `GENERAL SCIENCE EXAMINATION SHEET

Question 1:
Which cellular organelle is known as the powerhouse of the cell?
A) Nucleus
B) Mitochondria
C) Ribosome
D) Endoplasmic Reticulum

Question 2:
What is the chemical formula for table salt?
A) H2O
B) NaCl
C) CO2
D) CaCO3

Question 3:
What is the acceleration due to gravity on Earth?

Question 4:
What is the speed of light in a vacuum?

Question 5:
What process do green plants use to transform light energy into chemical energy?
`
  },
  {
    id: 'sample_history',
    title: '🌍 World History & Geography',
    category: 'Humanities',
    description: 'Capitals, geographical records, and historical facts.',
    icon: 'Globe',
    text: `WORLD GEOGRAPHY & HISTORY COMPREHENSIVE

Question 1:
What is the capital city of France?
A) Berlin
B) Madrid
C) Paris
D) Rome

Question 2:
What is the capital city of Japan?

Question 3:
What is the largest ocean on Earth?
A) Atlantic Ocean
B) Indian Ocean
C) Pacific Ocean
D) Arctic Ocean

Question 4:
What is the tallest mountain above sea level?

Question 5:
What is the capital city of Australia?
A) Sydney
B) Melbourne
C) Canberra
D) Brisbane
`
  },
  {
    id: 'sample_reading',
    title: '📖 Reading Comprehension Passage',
    category: 'Reading',
    description: 'Passage about renewable energy with context-based questions.',
    icon: 'BookOpen',
    text: `READING COMPREHENSION: THE RISE OF SOLAR ENERGY

Solar energy is radiant light and heat from the Sun that is harnessed using a range of technologies such as solar power to generate electricity. In 2023, global solar photovoltaic (PV) capacity surpassed 1,200 gigawatts, making it one of the fastest-growing renewable power sources in the world.

The primary component of solar panels is silicon, a semiconductor material that converts sunlight directly into electricity via the photovoltaic effect. Solar panels produce clean, zero-emission electricity during operation and have an average operational lifespan of 25 to 30 years.

Key Benefits of Solar Energy:
1. Environmental Impact: Reduces greenhouse gas emissions and reliance on fossil fuels.
2. Abundance: The Earth receives enough solar energy in one hour to power the entire world for a year.
3. Scalability: Systems can range from rooftop residential installations to massive multi-gigawatt utility power plants.

Comprehension Questions:
Question 1:
What is the primary semiconductor material used in solar panels?

Question 2:
What was the global solar photovoltaic capacity in 2023?

Question 3:
What is the average operational lifespan of solar panels?
`
  }
]
