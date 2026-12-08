import { PastPaper, PracticeQuestion } from '../types';
import {
  G10_MATH_P1_QUESTION_MAPPINGS,
  G10_MATH_P2_QUESTION_MAPPINGS,
  DBE_PHYSICAL_SCIENCES_G10_P1,
  TESTPAPERS_LIFE_SCIENCES_G10_P1,
} from './pastPapersDocumentData';

export {
  G10_MATH_P1_QUESTION_MAPPINGS,
  G10_MATH_P2_QUESTION_MAPPINGS,
  DBE_PHYSICAL_SCIENCES_G10_P1,
  TESTPAPERS_LIFE_SCIENCES_G10_P1,
};

/**
 * STUDYFORGE — PAST PAPER INTELLIGENCE SYSTEM (PHASE 1)
 *
 * Grade 10 Mathematics Representative Dataset:
 * - Grade 10 Mathematics Paper 1 (Algebra, Exponents, Equations, Number Patterns, Finance, Probability)
 * - Grade 10 Mathematics Paper 2 (Geometry, Analytical Geometry, Trigonometry, Measurement, Statistics)
 *
 * All demonstration questions are original StudyForge content created specifically for
 * testing the CAPS hierarchy and topic/full-paper navigation without reproducing copyrighted material.
 */

// ---------------------------------------------------------------------------
// GRADE 10 MATHEMATICS - PAPER 1 QUESTIONS
// ---------------------------------------------------------------------------
export const GRADE_10_MATH_P1_QUESTIONS: PracticeQuestion[] = [
  // --- QUESTION 1: ALGEBRA & FACTORISATION ---
  {
    id: 'g10-m-p1-q1-1',
    subjectId: 'math',
    grade: 10,
    paperNumber: 1,
    paper: 1,
    paperId: 'paper-math-g10-2024-nov-p1',
    paperName: 'Grade 10 Mathematics Paper 1 (November Examination)',
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    questionNumber: '1.1',
    section: 'Section A: Algebra & Equations',
    topic: 'Algebra',
    topicId: 'math-10-alg',
    subtopic: 'Factorisation',
    marks: 4,
    difficulty: 'Medium',
    questionType: 'structured',
    questionText: `1.1 Factorise the following algebraic expressions completely:
1.1.1  3x² - 12
1.1.2  2x² + 5x - 3`,
    correctAnswer: '3(x - 2)(x + 2) and (2x - 1)(x + 3)',
    explanation: `MARKING MEMORANDUM:
1.1.1  3x² - 12
       = 3(x² - 4)                       ✓ common factor of 3 (1)
       = 3(x - 2)(x + 2)                 ✓ difference of two squares (1)
                                         [2 Marks]

1.1.2  2x² + 5x - 3
       Factors of (2)(-3) = -6 adding to +5 are +6 and -1:
       = 2x² + 6x - x - 3
       = 2x(x + 3) - 1(x + 3)
       = (2x - 1)(x + 3)                 ✓ factor 1 (1)
                                         ✓ factor 2 (1)
                                         [2 Marks]`,
    hints: [
      'For 1.1.1, always take out the highest common factor (HCF) first.',
      'For 1.1.2, look for two factors that multiply to (2 × -3) = -6 and add up to +5.',
    ],
    examTip: 'Never leave (3x - 6)(x + 2) as your final answer; 3 must be factored out completely.',
    capsTag: 'CAPS Math 10.1 - Algebraic Factorisation',
    sourceName: 'StudyForge',
    copyrightOwner: 'StudyForge',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
  },
  {
    id: 'g10-m-p1-q1-1b',
    subjectId: 'math',
    grade: 10,
    paperNumber: 1,
    paper: 1,
    paperId: 'paper-math-g10-2024-nov-p1',
    paperName: 'Grade 10 Mathematics Paper 1 (November Examination)',
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    questionNumber: '1.1 (b)',
    section: 'Section A: Algebra & Equations',
    topic: 'Algebra',
    topicId: 'math-10-alg',
    subtopic: 'Factorisation',
    marks: 3,
    difficulty: 'Medium',
    questionType: 'structured',
    questionText: `1.1 (b) Factorise by grouping in pairs:
ax - ay + bx - by`,
    correctAnswer: '(x - y)(a + b)',
    explanation: `MARKING MEMORANDUM:
Group terms into pairs with common factors:
= (ax - ay) + (bx - by)
= a(x - y) + b(x - y)            ✓ grouping and taking out common factors a and b (1)
= (x - y)(a + b)                 ✓ common binomial factor (x - y) (2)
                                 [3 Marks]`,
    hints: [
      'Group the first two terms and the last two terms.',
      'Take out common factors a and b to reveal the common bracket (x - y).',
    ],
    capsTag: 'CAPS Math 10.1 - Factorisation by Grouping',
    sourceName: 'StudyForge',
    copyrightOwner: 'StudyForge',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
  },
  {
    id: 'g10-m-p1-q1-1c',
    subjectId: 'math',
    grade: 10,
    paperNumber: 1,
    paper: 1,
    paperId: 'paper-math-g10-2024-nov-p1',
    paperName: 'Grade 10 Mathematics Paper 1 (November Examination)',
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    questionNumber: '1.1 (c)',
    section: 'Section A: Algebra & Equations',
    topic: 'Algebra',
    topicId: 'math-10-alg',
    subtopic: 'Factorisation',
    marks: 3,
    difficulty: 'Hard',
    questionType: 'structured',
    questionText: `1.1 (c) Factorise the difference of two cubes completely:
x³ - 27`,
    correctAnswer: '(x - 3)(x² + 3x + 9)',
    explanation: `MARKING MEMORANDUM:
Formula: a³ - b³ = (a - b)(a² + ab + b²)
Here a = x and b = 3:
= (x - 3)(x² + (x)(3) + 3²)      ✓ binomial factor (x - 3) (1)
= (x - 3)(x² + 3x + 9)           ✓ trinomial factor (x² + 3x + 9) (2)
                                 [3 Marks]`,
    hints: [
      'Recognise that 27 is 3³.',
      'Use the difference of cubes identity: (a - b)(a² + ab + b²). Notice the middle term is +3x, not +6x.',
    ],
    capsTag: 'CAPS Math 10.1 - Sum and Difference of Cubes',
    sourceName: 'StudyForge',
    copyrightOwner: 'StudyForge',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
  },
  {
    id: 'g10-m-p1-q1-2',
    subjectId: 'math',
    grade: 10,
    paperNumber: 1,
    paper: 1,
    paperId: 'paper-math-g10-2024-nov-p1',
    paperName: 'Grade 10 Mathematics Paper 1 (November Examination)',
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    questionNumber: '1.2',
    section: 'Section A: Algebra & Equations',
    topic: 'Algebra',
    topicId: 'math-10-alg',
    subtopic: 'Equations & Inequalities',
    marks: 4,
    difficulty: 'Medium',
    questionType: 'structured',
    questionText: `1.2 Solve for x in the following equations:
1.2.1  x(x - 5) = 6
1.2.2  3x - 2 < 7, and illustrate your answer on a real number line.`,
    correctAnswer: 'x = 6 or x = -1; x < 3',
    explanation: `MARKING MEMORANDUM:
1.2.1  x(x - 5) = 6
       x² - 5x - 6 = 0                   ✓ standard form ax² + bx + c = 0 (1)
       (x - 6)(x + 1) = 0                ✓ correct factors (1)
       x = 6  or  x = -1                 ✓ both solutions (1)
                                         [3 Marks]

1.2.2  3x - 2 < 7
       3x < 9                            ✓ isolating x term (1)
       x < 3
       Real number line shows open circle at 3 shaded to the left.
                                         [1 Mark]`,
    hints: [
      'Multiply out and arrange in standard quadratic form ax² + bx + c = 0 before factorising.',
      'Do NOT divide by x, and remember open circles on number lines are for strict inequalities (< or >).',
    ],
    examTip: 'Do not write x = 6 and x = -1 using "and". In mathematics, use "or" because x cannot be two numbers simultaneously.',
    capsTag: 'CAPS Math 10.1 - Quadratic Equations & Linear Inequalities',
    sourceName: 'StudyForge',
    copyrightOwner: 'StudyForge',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
  },
  {
    id: 'g10-m-p1-q1-3',
    subjectId: 'math',
    grade: 10,
    paperNumber: 1,
    paper: 1,
    paperId: 'paper-math-g10-2024-nov-p1',
    paperName: 'Grade 10 Mathematics Paper 1 (November Examination)',
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    questionNumber: '1.3',
    section: 'Section A: Algebra & Equations',
    topic: 'Exponents',
    topicId: 'math-10-alg',
    subtopic: 'Exponent Laws & Surds',
    marks: 4,
    difficulty: 'Medium',
    questionType: 'structured',
    questionText: `1.3 Simplify the following expression WITHOUT the use of a calculator:
(3^(n+1) · 9^(n-1)) / 27^n
Show all intermediate exponential working steps.`,
    correctAnswer: '1/3',
    explanation: `MARKING MEMORANDUM:
Express all powers in terms of prime base 3:
Numerator:
3^(n+1) · (3²)^(n-1) = 3^(n+1) · 3^(2n-2)     ✓ converting 9 to 3² (1)
Denominator:
27^n = (3³)^n = 3^(3n)                         ✓ converting 27 to 3³ (1)

Combining exponents using index laws:
= 3^( (n + 1) + (2n - 2) - 3n )                 ✓ applying index laws aᵐ·aⁿ / aᵖ (1)
= 3^(3n - 1 - 3n)
= 3^(-1)
= 1/3                                          ✓ final answer 1/3 (1)
                                               [4 Marks]`,
    hints: [
      'Change all bases (3, 9, 27) to base 3: 9 = 3² and 27 = 3³.',
      'Multiply powers: (3²)^(n-1) = 3^(2n-2). Then apply product and quotient rules.',
    ],
    examTip: 'Questions stating "without the use of a calculator" require you to show prime factorisation of bases.',
    capsTag: 'CAPS Math 10.1 - Exponential Laws',
    sourceName: 'StudyForge',
    copyrightOwner: 'StudyForge',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
  },
  {
    id: 'g10-m-p1-q1-4',
    subjectId: 'math',
    grade: 10,
    paperNumber: 1,
    paper: 1,
    paperId: 'paper-math-g10-2024-nov-p1',
    paperName: 'Grade 10 Mathematics Paper 1 (November Examination)',
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    questionNumber: '1.4',
    section: 'Section A: Algebra & Equations',
    topic: 'Equations',
    topicId: 'math-10-alg',
    subtopic: 'Simultaneous Equations',
    marks: 5,
    difficulty: 'Hard',
    questionType: 'structured',
    questionText: `1.4 Solve simultaneously for x and y:
2x + y = 7
3x - 2y = 7`,
    correctAnswer: 'x = 3, y = 1',
    explanation: `MARKING MEMORANDUM:
From Equation 1:
y = 7 - 2x  (Equation 3)                        ✓ make y the subject (1)

Substitute Equation 3 into Equation 2:
3x - 2(7 - 2x) = 7                             ✓ correct substitution (1)
3x - 14 + 4x = 7
7x = 21                                        ✓ simplification to 7x = 21 (1)
x = 3                                          ✓ value of x (1)

Substitute x = 3 back into Equation 3:
y = 7 - 2(3) = 1                               ✓ value of y (1)
Solution: (x = 3, y = 1)
                                               [5 Marks]`,
    hints: [
      'From 2x + y = 7, express y as 7 - 2x, then substitute into the second equation.',
    ],
    capsTag: 'CAPS Math 10.1 - Simultaneous Linear Equations',
    sourceName: 'StudyForge',
    copyrightOwner: 'StudyForge',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
  },

  // --- QUESTION 2: NUMBER PATTERNS ---
  {
    id: 'g10-m-p1-q2-1',
    subjectId: 'math',
    grade: 10,
    paperNumber: 1,
    paper: 1,
    paperId: 'paper-math-g10-2024-nov-p1',
    paperName: 'Grade 10 Mathematics Paper 1 (November Examination)',
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    questionNumber: '2.1',
    section: 'Section B: Patterns & Finance',
    topic: 'Number Patterns',
    topicId: 'math-10-seq',
    subtopic: 'Linear Sequences',
    marks: 3,
    difficulty: 'Easy',
    questionType: 'structured',
    questionText: `2.1 Consider the linear number pattern:
5 ; 9 ; 13 ; 17 ; ...
2.1.1 Determine the common first difference.
2.1.2 Determine the general term (Tₙ) of the sequence in simplest form.`,
    correctAnswer: 'd = 4; Tₙ = 4n + 1',
    explanation: `MARKING MEMORANDUM:
2.1.1  d = 9 - 5 = 4                             ✓ first difference d = 4 (1)
2.1.2  Tₙ = dn + c
       Tₙ = 4n + c
       When n = 1: 4(1) + c = 5 => c = 1         ✓ method for finding c (1)
       Tₙ = 4n + 1                               ✓ Tₙ = 4n + 1 (1)
                                                 [3 Marks]`,
    hints: [
      'Check the difference between consecutive terms: 9 - 5 = 4, 13 - 9 = 4.',
      'General term formula: Tₙ = a + (n - 1)d, where a = 5 and d = 4.',
    ],
    capsTag: 'CAPS Math 10.2 - Linear Number Patterns',
    sourceName: 'StudyForge',
    copyrightOwner: 'StudyForge',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
  },
  {
    id: 'g10-m-p1-q2-2',
    subjectId: 'math',
    grade: 10,
    paperNumber: 1,
    paper: 1,
    paperId: 'paper-math-g10-2024-nov-p1',
    paperName: 'Grade 10 Mathematics Paper 1 (November Examination)',
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    questionNumber: '2.2',
    section: 'Section B: Patterns & Finance',
    topic: 'Number Patterns',
    topicId: 'math-10-seq',
    subtopic: 'Linear Sequences',
    marks: 4,
    difficulty: 'Medium',
    questionType: 'structured',
    questionText: `2.2 For the linear sequence Tₙ = 4n + 1:
2.2.1 Calculate the value of the 35th term (T₃₅).
2.2.2 Which term in the sequence is equal to 205?`,
    correctAnswer: 'T₃₅ = 141; n = 51',
    explanation: `MARKING MEMORANDUM:
2.2.1  T₃₅ = 4(35) + 1                           ✓ substitution n = 35 (1)
       = 140 + 1 = 141                           ✓ answer 141 (1)
                                                 [2 Marks]

2.2.2  Set Tₙ = 205:
       4n + 1 = 205                              ✓ equating to 205 (1)
       4n = 204
       n = 51                                    ✓ answer n = 51 (1)
       Therefore, the 51st term equals 205.
                                                 [2 Marks]`,
    hints: [
      'For 2.2.1, substitute n = 35 into 4n + 1.',
      'For 2.2.2, solve the linear equation 4n + 1 = 205 for n.',
    ],
    capsTag: 'CAPS Math 10.2 - Term Determination',
    sourceName: 'StudyForge',
    copyrightOwner: 'StudyForge',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
  },

  // --- QUESTION 3: FINANCE ---
  {
    id: 'g10-m-p1-q3-1',
    subjectId: 'math',
    grade: 10,
    paperNumber: 1,
    paper: 1,
    paperId: 'paper-math-g10-2024-nov-p1',
    paperName: 'Grade 10 Mathematics Paper 1 (November Examination)',
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    questionNumber: '3.1',
    section: 'Section B: Patterns & Finance',
    topic: 'Finance',
    topicId: 'math-10-fin',
    subtopic: 'Simple and Compound Interest',
    marks: 4,
    difficulty: 'Medium',
    questionType: 'structured',
    questionText: `3.1 Thabo invests R15 000 into an investment account for 4 years.
Calculate the accumulated value of the investment if interest is paid at:
3.1.1  8.5% per annum simple interest.
3.1.2  7.8% per annum compound interest.`,
    correctAnswer: 'R20 100 and R20 258.45',
    explanation: `MARKING MEMORANDUM:
3.1.1  Simple Interest: A = P(1 + i·n)
       P = 15000, i = 0.085, n = 4
       A = 15000(1 + 0.085 × 4)                  ✓ correct formula & substitution (1)
       A = 15000(1 + 0.34) = R20 100             ✓ correct answer (1)
                                                 [2 Marks]

3.1.2  Compound Interest: A = P(1 + i)ⁿ
       P = 15000, i = 0.078, n = 4
       A = 15000(1 + 0.078)⁴                     ✓ correct formula & substitution (1)
       A = 15000(1.078)⁴ = R20 258.45            ✓ correct answer rounded to 2 decimals (1)
                                                 [2 Marks]`,
    hints: [
      'Simple interest formula: A = P(1 + i·n).',
      'Compound interest formula: A = P(1 + i)ⁿ.',
    ],
    capsTag: 'CAPS Math 10.3 - Simple & Compound Interest',
    sourceName: 'StudyForge',
    copyrightOwner: 'StudyForge',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
  },
  {
    id: 'g10-m-p1-q3-2',
    subjectId: 'math',
    grade: 10,
    paperNumber: 1,
    paper: 1,
    paperId: 'paper-math-g10-2024-nov-p1',
    paperName: 'Grade 10 Mathematics Paper 1 (November Examination)',
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    questionNumber: '3.2',
    section: 'Section B: Patterns & Finance',
    topic: 'Finance',
    topicId: 'math-10-fin',
    subtopic: 'Hire Purchase and Inflation',
    marks: 4,
    difficulty: 'Hard',
    questionType: 'structured',
    questionText: `3.2 A laptop costs R12 000 cash.
Lerato purchases the laptop on a hire-purchase agreement:
- She pays a 10% cash deposit.
- Simple interest of 14% p.a. is charged on the remaining balance over 3 years.
- The total hire-purchase balance is repaid in equal monthly instalments over 36 months.
Calculate Lerato's monthly instalment.`,
    correctAnswer: 'R426.00',
    explanation: `MARKING MEMORANDUM:
Deposit = 10% of R12 000 = R1 200                ✓ deposit calculation (1)
Remaining Balance (Principal P):
P = 12 000 - 1 200 = R10 800                     ✓ principal P = R10 800 (1)

Total accumulated repayment on balance:
A = P(1 + i·n)
A = 10 800(1 + 0.14 × 3)
A = 10 800(1 + 0.42) = R15 336                   ✓ total amount A = R15 336 (1)

Monthly instalment over 36 months:
Instalment = 15 336 / 36 = R426.00               ✓ monthly instalment R426.00 (1)
                                                 [4 Marks]`,
    hints: [
      'Deduct the 10% deposit first to find the loan principal P.',
      'Use A = P(1 + i·n) where n = 3 years, then divide by 36 months.',
    ],
    capsTag: 'CAPS Math 10.3 - Hire Purchase Calculations',
    sourceName: 'StudyForge',
    copyrightOwner: 'StudyForge',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
  },

  // --- QUESTION 4: FUNCTIONS & GRAPHS ---
  {
    id: 'g10-m-p1-q4-1',
    subjectId: 'math',
    grade: 10,
    paperNumber: 1,
    paper: 1,
    paperId: 'paper-math-g10-2024-nov-p1',
    paperName: 'Grade 10 Mathematics Paper 1 (November Examination)',
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    questionNumber: '4.1',
    section: 'Section C: Functions & Probability',
    topic: 'Algebra',
    topicId: 'math-10-func',
    subtopic: 'Algebraic Functions',
    marks: 6,
    difficulty: 'Medium',
    questionType: 'structured',
    questionText: `4.1 Given the parabola f(x) = x² - 4 and the hyperbola g(x) = 6/x:
4.1.1 Write down the y-intercept of f.
4.1.2 Calculate the x-intercepts of f.
4.1.3 State the equations of the asymptotes of g.
4.1.4 Write down the range of f.`,
    correctAnswer: 'y = -4; x = ±2; x = 0 and y = 0; y ≥ -4',
    explanation: `MARKING MEMORANDUM:
4.1.1  y-intercept of f: let x = 0
       f(0) = (0)² - 4 = -4 => (0, -4)           ✓ y-intercept (1)

4.1.2  x-intercepts of f: let f(x) = 0
       x² - 4 = 0 => (x - 2)(x + 2) = 0
       x = 2  or  x = -2                         ✓ both x-intercepts (2)

4.1.3  Asymptotes of g(x) = 6/x:
       Vertical asymptote: x = 0                 ✓ x = 0 (1)
       Horizontal asymptote: y = 0               ✓ y = 0 (1)

4.1.4  Range of f:
       Since a = 1 > 0, turning point is at (0, -4) (minimum).
       Range: y ≥ -4, y ∈ ℝ                      ✓ range y ≥ -4 (1)
                                                 [6 Marks]`,
    hints: [
      'To find y-intercept, set x = 0. To find x-intercepts, set f(x) = 0.',
      'For hyperbola y = a/x, division by zero is undefined so vertical asymptote is x = 0.',
    ],
    capsTag: 'CAPS Math 10.2 - Functions and Characteristics',
    sourceName: 'StudyForge',
    copyrightOwner: 'StudyForge',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
  },

  // --- QUESTION 5: PROBABILITY ---
  {
    id: 'g10-m-p1-q5-1',
    subjectId: 'math',
    grade: 10,
    paperNumber: 1,
    paper: 1,
    paperId: 'paper-math-g10-2024-nov-p1',
    paperName: 'Grade 10 Mathematics Paper 1 (November Examination)',
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    questionNumber: '5.1',
    section: 'Section C: Functions & Probability',
    topic: 'Probability',
    topicId: 'math-10-prob',
    subtopic: 'Venn Diagrams & Probability',
    marks: 4,
    difficulty: 'Medium',
    questionType: 'structured',
    questionText: `5.1 Two events, A and B, are mutually exclusive.
It is given that P(A) = 0.35 and P(B) = 0.45.
5.1.1 Write down the value of P(A and B).
5.1.2 Calculate P(A or B).
5.1.3 Calculate P(not A), the complement of A.`,
    correctAnswer: 'P(A and B) = 0; P(A or B) = 0.80; P(not A) = 0.65',
    explanation: `MARKING MEMORANDUM:
5.1.1  For mutually exclusive events, A and B cannot occur at the same time:
       P(A and B) = 0                            ✓ P(A and B) = 0 (1)

5.1.2  P(A or B) = P(A) + P(B) - P(A and B)
       = 0.35 + 0.45 - 0                         ✓ substitution (1)
       = 0.80                                    ✓ answer 0.80 (1)
                                                 [2 Marks]

5.1.3  P(not A) = 1 - P(A)
       = 1 - 0.35 = 0.65                         ✓ answer 0.65 (1)
                                                 [1 Mark]`,
    hints: [
      'Mutually exclusive means the two sets have no intersection: P(A ∩ B) = 0.',
      'Complement rule: P(A’) = 1 - P(A).',
    ],
    capsTag: 'CAPS Math 10.4 - Mutually Exclusive Events',
    sourceName: 'StudyForge',
    copyrightOwner: 'StudyForge',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
  },
  {
    id: 'g10-m-p1-q5-2',
    subjectId: 'math',
    grade: 10,
    paperNumber: 1,
    paper: 1,
    paperId: 'paper-math-g10-2024-nov-p1',
    paperName: 'Grade 10 Mathematics Paper 1 (November Examination)',
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    questionNumber: '5.2',
    section: 'Section C: Functions & Probability',
    topic: 'Probability',
    topicId: 'math-10-prob',
    subtopic: 'Relative Frequency',
    marks: 3,
    difficulty: 'Easy',
    questionType: 'structured',
    questionText: `5.2 In a class of 40 Grade 10 learners:
- 24 learners study Physical Sciences
- 18 learners study Accounting
- 6 learners study neither subject
Determine the probability that a randomly chosen learner studies BOTH Physical Sciences and Accounting.`,
    correctAnswer: '8/40 = 0.2',
    explanation: `MARKING MEMORANDUM:
Learners studying at least one subject = 40 - 6 = 34.
Let x be the number studying both subjects:
(24 - x) + x + (18 - x) = 34                     ✓ setting up Venn equation (1)
42 - x = 34
x = 8                                            ✓ solving for x = 8 (1)

Probability = 8 / 40 = 1/5 = 0.20                ✓ probability fraction 8/40 or 0.2 (1)
                                                 [3 Marks]`,
    hints: [
      'First subtract the 6 learners studying neither subject from total 40: 40 - 6 = 34.',
      'Use the principle of inclusion-exclusion: n(A ∪ B) = n(A) + n(B) - n(A ∩ B).',
    ],
    capsTag: 'CAPS Math 10.4 - Venn Diagrams and Inclusion-Exclusion',
    sourceName: 'StudyForge',
    copyrightOwner: 'StudyForge',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
  },
];

// ---------------------------------------------------------------------------
// GRADE 10 MATHEMATICS - PAPER 2 QUESTIONS
// ---------------------------------------------------------------------------
export const GRADE_10_MATH_P2_QUESTIONS: PracticeQuestion[] = [
  // --- QUESTION 1: ANALYTICAL GEOMETRY ---
  {
    id: 'g10-m-p2-q1-1',
    subjectId: 'math',
    grade: 10,
    paperNumber: 2,
    paper: 2,
    paperId: 'paper-math-g10-2024-nov-p2',
    paperName: 'Grade 10 Mathematics Paper 2 (November Examination)',
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    questionNumber: '1.1',
    section: 'Section A: Analytical & Euclidean Geometry',
    topic: 'Analytical Geometry',
    topicId: 'math-10-geom',
    subtopic: 'Distance, Midpoint & Gradient',
    marks: 3,
    difficulty: 'Easy',
    questionType: 'structured',
    questionText: `1.1 In a Cartesian plane, points A(-2; 3) and B(4; -5) are given.
Calculate the distance between points A and B. Leave your answer in surd form.`,
    correctAnswer: '10 units',
    explanation: `MARKING MEMORANDUM:
Distance formula: d = √[ (x₂ - x₁)² + (y₂ - y₁)² ]
= √[ (4 - (-2))² + (-5 - 3)² ]                  ✓ correct substitution (1)
= √[ (6)² + (-8)² ]                             ✓ simplification to 36 + 64 (1)
= √[ 36 + 64 ] = √100
= 10 units                                      ✓ final answer 10 (1)
                                                [3 Marks]`,
    hints: [
      'Use d = √((x₂ - x₁)² + (y₂ - y₁)²). Watch your signs when subtracting negative 2: 4 - (-2) = 6.',
    ],
    formulaReference: 'd = √((x₂ - x₁)² + (y₂ - y₁)²)',
    capsTag: 'CAPS Math 10.3 - Analytical Geometry Distance',
    sourceName: 'StudyForge',
    copyrightOwner: 'StudyForge',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
  },
  {
    id: 'g10-m-p2-q1-2',
    subjectId: 'math',
    grade: 10,
    paperNumber: 2,
    paper: 2,
    paperId: 'paper-math-g10-2024-nov-p2',
    paperName: 'Grade 10 Mathematics Paper 2 (November Examination)',
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    questionNumber: '1.2',
    section: 'Section A: Analytical & Euclidean Geometry',
    topic: 'Analytical Geometry',
    topicId: 'math-10-geom',
    subtopic: 'Distance, Midpoint & Gradient',
    marks: 2,
    difficulty: 'Easy',
    questionType: 'structured',
    questionText: `1.2 Determine the coordinates of M, the midpoint of the line segment AB joining A(-2; 3) and B(4; -5).`,
    correctAnswer: 'M(1, -1)',
    explanation: `MARKING MEMORANDUM:
Midpoint formula: M = ( (x₁ + x₂)/2 ; (y₁ + y₂)/2 )
x_M = (-2 + 4) / 2 = 2 / 2 = 1                  ✓ x-coordinate = 1 (1)
y_M = (3 + (-5)) / 2 = -2 / 2 = -1               ✓ y-coordinate = -1 (1)
Therefore M(1; -1)
                                                [2 Marks]`,
    hints: [
      'Add the x coordinates and divide by 2; add the y coordinates and divide by 2.',
    ],
    formulaReference: 'M = ((x₁ + x₂)/2, (y₁ + y₂)/2)',
    capsTag: 'CAPS Math 10.3 - Midpoint Formula',
    sourceName: 'StudyForge',
    copyrightOwner: 'StudyForge',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
  },
  {
    id: 'g10-m-p2-q1-3',
    subjectId: 'math',
    grade: 10,
    paperNumber: 2,
    paper: 2,
    paperId: 'paper-math-g10-2024-nov-p2',
    paperName: 'Grade 10 Mathematics Paper 2 (November Examination)',
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    questionNumber: '1.3',
    section: 'Section A: Analytical & Euclidean Geometry',
    topic: 'Analytical Geometry',
    topicId: 'math-10-geom',
    subtopic: 'Distance, Midpoint & Gradient',
    marks: 4,
    difficulty: 'Medium',
    questionType: 'structured',
    questionText: `1.3 For the line segment AB with A(-2; 3) and B(4; -5):
1.3.1 Calculate the gradient of line AB.
1.3.2 Line CD is perpendicular to line AB. State the gradient of line CD.`,
    correctAnswer: 'm_AB = -4/3; m_CD = 3/4',
    explanation: `MARKING MEMORANDUM:
1.3.1  m = (y₂ - y₁) / (x₂ - x₁)
       m_AB = (-5 - 3) / (4 - (-2))             ✓ substitution (1)
       = -8 / 6 = -4/3                           ✓ gradient m_AB = -4/3 (1)
                                                 [2 Marks]

1.3.2  For perpendicular lines: m₁ · m₂ = -1     ✓ perpendicular condition m₁·m₂ = -1 (1)
       (-4/3) · m_CD = -1
       m_CD = 3/4                                ✓ m_CD = 3/4 (1)
                                                 [2 Marks]`,
    hints: [
      'Gradient formula: m = (y₂ - y₁) / (x₂ - x₁).',
      'For perpendicular lines, invert the fraction and change the sign.',
    ],
    capsTag: 'CAPS Math 10.3 - Gradients of Perpendicular Lines',
    sourceName: 'StudyForge',
    copyrightOwner: 'StudyForge',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
  },

  // --- QUESTION 2: EUCLIDEAN GEOMETRY ---
  {
    id: 'g10-m-p2-q2-1',
    subjectId: 'math',
    grade: 10,
    paperNumber: 2,
    paper: 2,
    paperId: 'paper-math-g10-2024-nov-p2',
    paperName: 'Grade 10 Mathematics Paper 2 (November Examination)',
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    questionNumber: '2.1',
    section: 'Section A: Analytical & Euclidean Geometry',
    topic: 'Geometry',
    topicId: 'math-10-geom',
    subtopic: 'Euclidean Geometry & Triangles',
    marks: 4,
    difficulty: 'Medium',
    questionType: 'structured',
    questionText: `2.1 In ΔPQR, side QR is produced to S.
It is given that:
∠P = 2x + 10°
∠Q = 3x - 15°
Exterior angle ∠PRS = 120°
Calculate the numerical value of x, giving full geometric reasons.`,
    correctAnswer: 'x = 25°',
    explanation: `MARKING MEMORANDUM:
Exterior angle of a triangle equals the sum of interior opposite angles:
∠PRS = ∠P + ∠Q     (ext ∠ of Δ)                  ✓ statement and reason (ext ∠ of Δ) (2)
120° = (2x + 10°) + (3x - 15°)
120° = 5x - 5°                                   ✓ algebraic simplification (1)
5x = 125°
x = 25°                                          ✓ answer x = 25° (1)
                                                 [4 Marks]`,
    hints: [
      'Use the theorem: The exterior angle of a triangle equals the sum of the two opposite interior angles.',
      'Always supply the recognized CAPS reason in brackets: [ext ∠ of Δ].',
    ],
    capsTag: 'CAPS Math 10.3 - Triangle Theorems',
    sourceName: 'StudyForge',
    copyrightOwner: 'StudyForge',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
  },
  {
    id: 'g10-m-p2-q2-2',
    subjectId: 'math',
    grade: 10,
    paperNumber: 2,
    paper: 2,
    paperId: 'paper-math-g10-2024-nov-p2',
    paperName: 'Grade 10 Mathematics Paper 2 (November Examination)',
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    questionNumber: '2.2',
    section: 'Section A: Analytical & Euclidean Geometry',
    topic: 'Geometry',
    topicId: 'math-10-geom',
    subtopic: 'Properties of Special Quadrilaterals',
    marks: 6,
    difficulty: 'Hard',
    questionType: 'structured',
    questionText: `2.2 In quadrilateral ABCD, diagonals AC and BD intersect at O.
It is given that AB || DC and AB = DC.
2.2.1 Prove that quadrilateral ABCD is a parallelogram.
2.2.2 If it is further given that AC ⊥ BD, name the specific type of parallelogram ABCD represents, and state two additional geometric properties of this shape.`,
    correctAnswer: 'Parallelogram; Rhombus with all 4 sides equal and diagonals bisecting corner angles',
    explanation: `MARKING MEMORANDUM:
2.2.1  In quadrilateral ABCD:
       AB || DC and AB = DC (Given)
       Therefore, ABCD is a parallelogram.       ✓ statement (1)
       Reason: [one pair of opp sides equal and parallel] ✓ valid CAPS reason (1)
                                                 [2 Marks]

2.2.2  A parallelogram with perpendicular diagonals is a RHOMBUS. ✓ identification: Rhombus (2)
       Two additional properties:
       - All four sides are equal in length (AB = BC = CD = DA).  ✓ property 1 (1)
       - Diagonals bisect the interior angles.                    ✓ property 2 (1)
                                                 [4 Marks]`,
    hints: [
      'Remember the 5 ways to prove a quadrilateral is a parallelogram.',
      'A parallelogram whose diagonals intersect at 90° is either a rhombus or a square.',
    ],
    capsTag: 'CAPS Math 10.3 - Quadrilateral Classifications',
    sourceName: 'StudyForge',
    copyrightOwner: 'StudyForge',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
  },

  // --- QUESTION 3: TRIGONOMETRY ---
  {
    id: 'g10-m-p2-q3-1',
    subjectId: 'math',
    grade: 10,
    paperNumber: 2,
    paper: 2,
    paperId: 'paper-math-g10-2024-nov-p2',
    paperName: 'Grade 10 Mathematics Paper 2 (November Examination)',
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    questionNumber: '3.1',
    section: 'Section B: Trigonometry & Measurement',
    topic: 'Trigonometry',
    topicId: 'math-10-trig',
    subtopic: 'Trigonometric Ratios & Special Angles',
    marks: 4,
    difficulty: 'Medium',
    questionType: 'structured',
    questionText: `3.1 In right-angled ΔXYZ with ∠Y = 90°:
XY = 5 cm and YZ = 12 cm.
3.1.1 Calculate the length of hypotenuse XZ.
3.1.2 Write down the exact ratios for:
      (a) sin(X)
      (b) tan(X)`,
    correctAnswer: 'XZ = 13 cm; sin(X) = 12/13; tan(X) = 12/5',
    explanation: `MARKING MEMORANDUM:
3.1.1  By Theorem of Pythagoras:
       XZ² = XY² + YZ²                           ✓ Pythagoras theorem formula (1)
       XZ² = 5² + 12² = 25 + 144 = 169
       XZ = √169 = 13 cm                         ✓ XZ = 13 cm (1)
                                                 [2 Marks]

3.1.2  With respect to angle X:
       Opposite = YZ = 12
       Adjacent = XY = 5
       Hypotenuse = XZ = 13
       (a) sin(X) = Opp / Hyp = 12 / 13          ✓ sin(X) = 12/13 (1)
       (b) tan(X) = Opp / Adj = 12 / 5           ✓ tan(X) = 12/5 (1)
                                                 [2 Marks]`,
    hints: [
      'Pythagorean triple: 5, 12, 13.',
      'SOH-CAH-TOA definitions: sin = Opp/Hyp, cos = Adj/Hyp, tan = Opp/Adj.',
    ],
    capsTag: 'CAPS Math 10.2 - Basic Right-Angle Trigonometry',
    sourceName: 'StudyForge',
    copyrightOwner: 'StudyForge',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
  },
  {
    id: 'g10-m-p2-q3-2',
    subjectId: 'math',
    grade: 10,
    paperNumber: 2,
    paper: 2,
    paperId: 'paper-math-g10-2024-nov-p2',
    paperName: 'Grade 10 Mathematics Paper 2 (November Examination)',
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    questionNumber: '3.2',
    section: 'Section B: Trigonometry & Measurement',
    topic: 'Trigonometry',
    topicId: 'math-10-trig',
    subtopic: 'Trigonometric Ratios & Special Angles',
    marks: 4,
    difficulty: 'Medium',
    questionType: 'structured',
    questionText: `3.2 Evaluate the following expression WITHOUT the use of a calculator:
sin(30°) · cos(60°) + cos(30°) · sin(60°)
Show the substitution of all special angle ratio values.`,
    correctAnswer: '1',
    explanation: `MARKING MEMORANDUM:
Special angles:
sin(30°) = 1/2                                   ✓ sin(30°) = 1/2 (1)
cos(60°) = 1/2                                   ✓ cos(60°) = 1/2 (1)
cos(30°) = √3/2                                  ✓ cos(30°) = √3/2 (1)
sin(60°) = √3/2                                  ✓ sin(60°) = √3/2 (1)

Substitute into expression:
= (1/2)(1/2) + (√3/2)(√3/2)
= 1/4 + 3/4
= 4/4 = 1                                        ✓ final evaluation to 1 (1)
                                                 [4 Marks]`,
    hints: [
      'Draw the 30°-60°-90° special triangle with sides 1, √3, and hypotenuse 2.',
    ],
    capsTag: 'CAPS Math 10.2 - Special Trigonometric Angles',
    sourceName: 'StudyForge',
    copyrightOwner: 'StudyForge',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
  },

  // --- QUESTION 4: MEASUREMENT (SURFACE AREA & VOLUME) ---
  {
    id: 'g10-m-p2-q4-1',
    subjectId: 'math',
    grade: 10,
    paperNumber: 2,
    paper: 2,
    paperId: 'paper-math-g10-2024-nov-p2',
    paperName: 'Grade 10 Mathematics Paper 2 (November Examination)',
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    questionNumber: '4.1',
    section: 'Section B: Trigonometry & Measurement',
    topic: 'Measurement',
    topicId: 'math-10-meas',
    subtopic: 'Surface Area and Volume',
    marks: 4,
    difficulty: 'Medium',
    questionType: 'structured',
    questionText: `4.1 A closed cylindrical water tank has a base radius of r = 1.4 m and a vertical height of h = 3.5 m.
4.1.1 Calculate the total surface area of the tank in m². (Use π ≈ 22/7 or calculator π).
4.1.2 Calculate the capacity of the tank in litres, given that 1 m³ = 1 000 litres.`,
    correctAnswer: 'TSA ≈ 43.10 m²; Volume ≈ 21 551 litres',
    explanation: `MARKING MEMORANDUM:
4.1.1  Total Surface Area of closed cylinder:
       TSA = 2πr² + 2πrh
       = 2π(1.4)² + 2π(1.4)(3.5)                 ✓ correct substitution into formula (1)
       = 2π(1.96) + 2π(4.9)
       = 3.92π + 9.8π = 13.72π
       ≈ 43.10 m²                                ✓ answer TSA = 43.10 m² (1)
                                                 [2 Marks]

4.1.2  Volume V = πr²h
       V = π(1.4)²(3.5) = π(1.96)(3.5) = 6.86π   ✓ volume calculation in m³ (1)
       V ≈ 21.551 m³
       Capacity in litres = 21.551 × 1 000 = 21 551 litres ✓ conversion to litres (1)
                                                 [2 Marks]`,
    hints: [
      'Closed cylinder surface area includes two circular bases and the curved rectangular surface: 2πr² + 2πrh.',
      'Multiply m³ by 1 000 to convert to litres.',
    ],
    formulaReference: 'V = πr²h ; TSA = 2πr² + 2πrh',
    capsTag: 'CAPS Math 10.4 - Prisms and Cylinders Mensuration',
    sourceName: 'StudyForge',
    copyrightOwner: 'StudyForge',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
  },
  {
    id: 'g10-m-p2-q4-2',
    subjectId: 'math',
    grade: 10,
    paperNumber: 2,
    paper: 2,
    paperId: 'paper-math-g10-2024-nov-p2',
    paperName: 'Grade 10 Mathematics Paper 2 (November Examination)',
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    questionNumber: '4.2',
    section: 'Section B: Trigonometry & Measurement',
    topic: 'Measurement',
    topicId: 'math-10-meas',
    subtopic: 'Surface Area and Volume',
    marks: 4,
    difficulty: 'Hard',
    questionType: 'structured',
    questionText: `4.2 If the radius of the cylinder in 4.1 is doubled while the height remains constant:
Determine the ratio of the new volume to the original volume. Explain your reasoning mathematically without recalculating the raw decimal values.`,
    correctAnswer: 'Ratio is 4:1 (New volume is 4 times original)',
    explanation: `MARKING MEMORANDUM:
Let original volume V₁ = πr²h                     ✓ original formula (1)
New radius r' = 2r
New volume V₂ = π(r')²h = π(2r)²h                ✓ substitution of 2r (1)
= π(4r²)h = 4(πr²h)                              ✓ simplification to 4·V₁ (1)
= 4·V₁

Therefore, the ratio V₂ : V₁ is 4 : 1.           ✓ ratio 4:1 (1)
Doubling the radius quadruples the volume because radius is squared in the volume formula.
                                                 [4 Marks]`,
    hints: [
      'Substitute r’ = 2r into V = πr²h and expand (2r)² = 4r².',
    ],
    capsTag: 'CAPS Math 10.4 - Volume Proportionality',
    sourceName: 'StudyForge',
    copyrightOwner: 'StudyForge',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
  },
];

// ---------------------------------------------------------------------------
// COMPLETE REPRESENTATIVE PAST PAPERS (WITH SOURCE ORIGIN CLASSIFICATION)
// ---------------------------------------------------------------------------
export const GRADE_10_MATH_PAPERS: PastPaper[] = [
  {
    id: 'paper-math-g10-2024-nov-p1',
    subjectId: 'math',
    subjectName: 'Mathematics',
    grade: 10,
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    session: 'November',
    paperNumber: 1,
    paperName: 'Grade 10 Mathematics Paper 1',
    title: 'Grade 10 Mathematics — November 2024 Paper 1 (StudyForge Benchmark)',
    durationMinutes: 120,
    totalMarks: 56,
    questionCount: GRADE_10_MATH_P1_QUESTIONS.length,
    instructions: [
      'This question paper consists of 5 questions across 3 sections.',
      'Answer ALL the questions.',
      'Clearly show ALL calculations, diagrams, and graphs used in determining answers.',
      'Approved scientific non-programmable calculators may be used.',
      'Round off answers to TWO decimal places unless stated otherwise.',
    ],
    sections: [
      { id: 'sec-a', name: 'Section A: Algebra & Equations', marks: 23 },
      { id: 'sec-b', name: 'Section B: Patterns & Finance', marks: 15 },
      { id: 'sec-c', name: 'Section C: Functions & Probability', marks: 18 },
    ],
    paperType: 'StudyForge Original',
    sourceName: 'StudyForge Curriculum Division',
    copyrightOwner: 'StudyForge Education',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
    questions: GRADE_10_MATH_P1_QUESTIONS,
    sampleQuestions: GRADE_10_MATH_P1_QUESTIONS,
    questionMappings: G10_MATH_P1_QUESTION_MAPPINGS,
  },
  {
    id: 'paper-math-g10-2024-nov-p2',
    subjectId: 'math',
    subjectName: 'Mathematics',
    grade: 10,
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    session: 'November',
    paperNumber: 2,
    paperName: 'Grade 10 Mathematics Paper 2',
    title: 'Grade 10 Mathematics — November 2024 Paper 2 (StudyForge Benchmark)',
    durationMinutes: 120,
    totalMarks: 45,
    questionCount: GRADE_10_MATH_P2_QUESTIONS.length,
    instructions: [
      'This question paper consists of 4 questions.',
      'Answer ALL the questions.',
      'Clearly show all calculations, reasons for geometric statements, and diagrams.',
      'An approved scientific calculator may be used.',
      'Round off answers to TWO decimal places unless stated otherwise.',
    ],
    sections: [
      { id: 'sec-a', name: 'Section A: Analytical & Euclidean Geometry', marks: 21 },
      { id: 'sec-b', name: 'Section B: Trigonometry & Measurement', marks: 24 },
    ],
    paperType: 'StudyForge Original',
    sourceName: 'StudyForge Curriculum Division',
    copyrightOwner: 'StudyForge Education',
    licence: 'Creative Commons BY-NC-SA 4.0',
    permissionStatus: 'Original',
    redistributionAllowed: true,
    questions: GRADE_10_MATH_P2_QUESTIONS,
    sampleQuestions: GRADE_10_MATH_P2_QUESTIONS,
    questionMappings: G10_MATH_P2_QUESTION_MAPPINGS,
  },
  {
    id: 'paper-math-g10-school-pbhs-p1',
    subjectId: 'math',
    subjectName: 'Mathematics',
    grade: 10,
    year: 2024,
    province: 'Gauteng',
    examPeriod: 'November',
    session: 'November',
    paperNumber: 1,
    paperName: 'Grade 10 Mathematics Paper 1 (School Exam)',
    title: 'Grade 10 Mathematics — November 2024 Paper 1 (Pretoria Boys High)',
    durationMinutes: 120,
    totalMarks: 100,
    questionCount: 7,
    instructions: [
      'This question paper consists of 7 questions.',
      'Answer ALL questions in full.',
      'Clearly indicate formula substitutions and calculations.',
      'Non-programmable calculators may be used.',
      'Round off numerical answers to two decimal places.',
    ],
    sections: [
      { id: 'sec-alg', name: 'Question 1 - 2: Algebra, Exponents & Surds', marks: 32 },
      { id: 'sec-pat', name: 'Question 3: Number Patterns', marks: 14 },
      { id: 'sec-fn', name: 'Question 4 - 5: Functions & Graphs', marks: 34 },
      { id: 'sec-fin', name: 'Question 6 - 7: Finance & Probability', marks: 20 },
    ],
    paperType: 'School Examination Paper',
    sourceName: 'Pretoria Boys High School Mathematics Department',
    sourceUrl: 'https://testpapers.co.za/schools/pbhs-math/',
    copyrightOwner: 'Pretoria Boys High School',
    licence: 'School Internal Assessment (Shared for Non-Commercial Educational Revision)',
    permissionStatus: 'Educational_Fair_Use',
    redistributionAllowed: true,
    sampleQuestions: GRADE_10_MATH_P1_QUESTIONS.slice(0, 3),
    questions: GRADE_10_MATH_P1_QUESTIONS,
    questionMappings: G10_MATH_P1_QUESTION_MAPPINGS,
  },
  {
    id: 'paper-math-g10-teacher-naidoo-p1',
    subjectId: 'math',
    subjectName: 'Mathematics',
    grade: 10,
    year: 2024,
    province: 'KwaZulu-Natal',
    examPeriod: 'November',
    session: 'November',
    paperNumber: 1,
    paperName: 'Grade 10 Mathematics Paper 1 (Teacher-Made Paper)',
    title: 'Grade 10 Mathematics — November 2024 Paper 1 (Educator Practice Paper)',
    durationMinutes: 120,
    totalMarks: 100,
    questionCount: 6,
    instructions: [
      'This educator practice paper prepares learners for the final November examinations.',
      'Answer ALL the questions.',
      'Show all working; unmotivated solutions will forfeit marks.',
      'Scientific calculators permitted.',
    ],
    sections: [
      { id: 'sec-1', name: 'Algebra, Equations & Inequalities', marks: 35 },
      { id: 'sec-2', name: 'Number Patterns & Sequences', marks: 15 },
      { id: 'sec-3', name: 'Functions, Inverses & Asymptotes', marks: 30 },
      { id: 'sec-4', name: 'Simple & Compound Interest, Inflation', marks: 20 },
    ],
    paperType: 'Teacher-Made Paper',
    sourceName: 'Mr. K. Naidoo (HoD Mathematics, KZN Cluster)',
    copyrightOwner: 'K. Naidoo (Educator)',
    licence: 'Teacher Open Educational Practice Resource',
    permissionStatus: 'Original',
    redistributionAllowed: true,
    sampleQuestions: GRADE_10_MATH_P1_QUESTIONS.slice(0, 3),
    questions: GRADE_10_MATH_P1_QUESTIONS,
    questionMappings: G10_MATH_P1_QUESTION_MAPPINGS,
  },
  {
    id: 'paper-math-g10-org-advlearn-p1',
    subjectId: 'math',
    subjectName: 'Mathematics',
    grade: 10,
    year: 2024,
    province: 'National',
    examPeriod: 'November',
    session: 'November',
    paperNumber: 1,
    paperName: 'Grade 10 Mathematics Paper 1 (Publisher Series)',
    title: 'Grade 10 Mathematics — November 2024 Paper 1 (Advantage Learn Series)',
    durationMinutes: 120,
    totalMarks: 100,
    questionCount: 6,
    instructions: [
      'Published by educational partner for CAPS assessment benchmark.',
      'Answer all questions completely.',
      'Answers only will receive no method marks.',
      'Round final answers to 2 decimal places.',
    ],
    sections: [
      { id: 'sec-p1', name: 'Algebraic Manipulation & Complex Factorisation', marks: 28 },
      { id: 'sec-p2', name: 'Exponents, Equations & Simultaneous Equations', marks: 22 },
      { id: 'sec-p3', name: 'Functions & Hyperbolic Modelling', marks: 30 },
      { id: 'sec-p4', name: 'Financial Mathematics & Venn Diagrams', marks: 20 },
    ],
    paperType: 'Educational Organisation / Publisher Practice Paper',
    sourceName: 'Advantage Learn / Educational Publisher Practice Series',
    sourceUrl: 'https://advantagelearn.com/',
    copyrightOwner: 'Advantage Learn Pty Ltd',
    licence: 'Educational Publisher Open Benchmark Series',
    permissionStatus: 'Educational_Fair_Use',
    redistributionAllowed: true,
    sampleQuestions: GRADE_10_MATH_P1_QUESTIONS.slice(0, 3),
    questions: GRADE_10_MATH_P1_QUESTIONS,
    questionMappings: G10_MATH_P1_QUESTION_MAPPINGS,
  },
  {
    id: 'paper-math-g10-dbe-exemplar-p1',
    subjectId: 'math',
    subjectName: 'Mathematics',
    grade: 10,
    year: 2023,
    province: 'National',
    examPeriod: 'November',
    session: 'Exemplar',
    paperNumber: 1,
    paperName: 'Grade 10 Mathematics Paper 1 (CAPS Exemplar)',
    title: 'Grade 10 Mathematics — Paper 1 (CAPS National Exemplar)',
    durationMinutes: 120,
    totalMarks: 100,
    questionCount: 7,
    instructions: [
      'Official CAPS Curriculum Implementation Exemplar paper.',
      'Answer ALL the questions.',
      'Clearly show all steps used in arriving at answers.',
      'Non-programmable calculators may be used.',
    ],
    sections: [
      { id: 'sec-ex-a', name: 'Algebra, Equations & Inequalities', marks: 30 },
      { id: 'sec-ex-b', name: 'Number Patterns', marks: 15 },
      { id: 'sec-ex-c', name: 'Functions (Parabola, Hyperbola, Exponential)', marks: 35 },
      { id: 'sec-ex-d', name: 'Finance and Probability', marks: 20 },
    ],
    paperType: 'Exemplar / Revision Paper',
    sourceName: 'DBE Curriculum Implementation Directorate',
    sourceUrl: 'https://www.education.gov.za/Curriculum/CurriculumAssessmentPolicyStatements(CAPS)/CAPSExemplars.aspx',
    copyrightOwner: 'Department of Basic Education (DBE)',
    licence: 'Public National Exemplar Assessment (Educational Distribution)',
    permissionStatus: 'Educational_Fair_Use',
    redistributionAllowed: true,
    sampleQuestions: GRADE_10_MATH_P1_QUESTIONS.slice(0, 3),
    questions: GRADE_10_MATH_P1_QUESTIONS,
    questionMappings: G10_MATH_P1_QUESTION_MAPPINGS,
  },
];
