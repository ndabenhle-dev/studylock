import { PaperQuestionMapping, PastPaperDocumentPage, PastPaper } from '../types';

/**
 * STUDYFORGE — OFFICIAL PAST PAPER DOCUMENT SPECIFICATION
 *
 * Implements the authentic National Senior Certificate (NSC) examination paper format:
 * - High-fidelity layout preservation (Cover, Instructions, Question Structure, Marks Column, Formulae)
 * - Exact mathematical notation & vector diagrams
 * - Traceable rights metadata (Source, Copyright, Licence, Permission Status)
 * - Per-question mapping to corresponding marking memorandum
 */

// ===========================================================================
// GRADE 10 MATHEMATICS - PAPER 1 (NOVEMBER EXAMINATION)
// ===========================================================================

export const G10_MATH_P1_QUESTION_MAPPINGS: PaperQuestionMapping[] = [
  {
    questionNumber: '1',
    displayTitle: 'QUESTION 1',
    pageNumber: 2,
    sectionName: 'Section A: Algebra & Equations',
    topic: 'Algebra',
    subtopic: 'Factorisation & Equations',
    marks: 23,
    difficulty: 'Medium',
    capsTag: 'CAPS Math 10.1 - Algebraic Expressions & Equations',
    questionExcerpt: '1.1 Factorise completely (trinomial, grouping, difference of cubes); 1.2 Solve for x (quadratic, fractions); 1.3 Solve linear inequality; 1.4 Simultaneous linear equations.',
    memoSummary: 'Marking memorandum for Question 1: Algebra, Factorisation, and Equations.',
    memoSteps: [
      {
        subQuestion: '1.1.1',
        stepDetails: '3x² - 12 = 3(x² - 4) = 3(x - 2)(x + 2)',
        ticks: ['✓ Common factor of 3 (1)', '✓ Difference of two squares (x - 2)(x + 2) (1)'],
        marks: 2,
      },
      {
        subQuestion: '1.1.2',
        stepDetails: '2x² + 5x - 3 = 2x² + 6x - x - 3 = 2x(x + 3) - 1(x + 3) = (2x - 1)(x + 3)',
        ticks: ['✓ Binomial factor (2x - 1) (1)', '✓ Binomial factor (x + 3) (1)'],
        marks: 2,
      },
      {
        subQuestion: '1.1.3',
        stepDetails: 'ax - ay + bx - by = a(x - y) + b(x - y) = (x - y)(a + b)',
        ticks: ['✓ Grouping terms into pairs (1)', '✓ Taking out common factors a and b (1)', '✓ Common binomial factor (x - y) (1)'],
        marks: 3,
      },
      {
        subQuestion: '1.1.4',
        stepDetails: 'x³ - 27 = (x - 3)(x² + 3x + 9)  [Difference of cubes formula: a³ - b³ = (a - b)(a² + ab + b²)]',
        ticks: ['✓ Binomial factor (x - 3) (1)', '✓ Trinomial factor (x² + 3x + 9) (2)'],
        marks: 3,
      },
      {
        subQuestion: '1.2.1',
        stepDetails: 'x(x - 4) = 0  =>  x = 0  or  x = 4',
        ticks: ['✓ x = 0 (1)', '✓ x = 4 (1)'],
        marks: 2,
      },
      {
        subQuestion: '1.2.2',
        stepDetails: '2x² + 5x - 3 = 0  =>  (2x - 1)(x + 3) = 0  =>  x = 1/2  or  x = -3',
        ticks: ['✓ Correct factorisation (1)', '✓ x = 1/2 (1)', '✓ x = -3 (1)'],
        marks: 3,
      },
      {
        subQuestion: '1.3',
        stepDetails: '3 - 2x ≤ 9  =>  -2x ≤ 6  =>  x ≥ -3  [Dividing by negative reverses the inequality sign]',
        ticks: ['✓ Subtracting 3 from both sides (1)', '✓ Reversing inequality sign on division by -2 (1)', '✓ Final answer x ≥ -3 (1)'],
        marks: 3,
      },
      {
        subQuestion: '1.4',
        stepDetails: 'Solve simultaneously:\n(1) y = 2x - 1\n(2) 3x + 2y = 12\nSubstitute (1) into (2): 3x + 2(2x - 1) = 12\n3x + 4x - 2 = 12 => 7x = 14 => x = 2\nFrom (1): y = 2(2) - 1 = 3\nSolution: (2; 3)',
        ticks: ['✓ Correct substitution of y (1)', '✓ Simplification to 7x = 14 (1)', '✓ x = 2 (1)', '✓ y = 3 (1)'],
        marks: 4,
      },
    ],
  },
  {
    questionNumber: '2',
    displayTitle: 'QUESTION 2',
    pageNumber: 3,
    sectionName: 'Section A: Exponents & Surds',
    topic: 'Exponents',
    subtopic: 'Exponent Laws & Surds',
    marks: 11,
    difficulty: 'Medium',
    capsTag: 'CAPS Math 10.1 - Exponents and Surds',
    questionExcerpt: '2.1 Simplify using exponent laws without a calculator; 2.2 Simplify surd expression; 2.3 Solve exponential equation 3^(x+1) - 3^x = 54.',
    memoSummary: 'Marking memorandum for Question 2: Exponent laws, surd reduction, and exponential equations.',
    memoSteps: [
      {
        subQuestion: '2.1',
        stepDetails: '(2^(n+2) · 4^(n-1)) / 8^n\n= (2^(n+2) · (2²)^(n-1)) / (2³)^n\n= (2^(n+2) · 2^(2n-2)) / 2^(3n)\n= 2^(n + 2 + 2n - 2) / 2^(3n)\n= 2^(3n) / 2^(3n)\n= 2^(3n - 3n) = 2⁰ = 1',
        ticks: ['✓ Converting bases to prime base 2 (1)', '✓ Applying power-of-a-power law 2^(2n-2) and 2^(3n) (1)', '✓ Adding exponents in numerator 2^(3n) (1)', '✓ Final simplified answer 1 (1)'],
        marks: 4,
      },
      {
        subQuestion: '2.2',
        stepDetails: '√50 - √18 + √8\n= √(25·2) - √(9·2) + √(4·2)\n= 5√2 - 3√2 + 2√2\n= (5 - 3 + 2)√2\n= 4√2',
        ticks: ['✓ Simplifying √50 to 5√2 (1)', '✓ Simplifying √18 to 3√2 and √8 to 2√2 (1)', '✓ Collecting like terms to 4√2 (1)'],
        marks: 3,
      },
      {
        subQuestion: '2.3',
        stepDetails: '3^(x+1) - 3^x = 54\n3^x · 3¹ - 3^x = 54\n3^x(3 - 1) = 54\n3^x(2) = 54\n3^x = 27\n3^x = 3³\n=> x = 3',
        ticks: ['✓ Splitting 3^(x+1) as 3^x · 3¹ (1)', '✓ Factorising out common factor 3^x (1)', '✓ Dividing by 2 to get 3^x = 27 (1)', '✓ Equating exponents to get x = 3 (1)'],
        marks: 4,
      },
    ],
  },
  {
    questionNumber: '3',
    displayTitle: 'QUESTION 3',
    pageNumber: 4,
    sectionName: 'Section B: Number Patterns',
    topic: 'Number Patterns',
    subtopic: 'Linear Sequences',
    marks: 10,
    difficulty: 'Easy',
    capsTag: 'CAPS Math 10.2 - Number Patterns with Constant Difference',
    questionExcerpt: '3.1 Given the linear sequence 5; 9; 13; 17; ... write down the next term; 3.2 Determine the general term Tn; 3.3 Calculate T50; 3.4 Which term equals 305?',
    memoSummary: 'Marking memorandum for Question 3: Linear number patterns and constant difference.',
    memoSteps: [
      {
        subQuestion: '3.1',
        stepDetails: 'Sequence: 5; 9; 13; 17; ...\nFirst difference: d = 9 - 5 = 4\nNext term T5 = 17 + 4 = 21',
        ticks: ['✓ Identifying constant difference d = 4 (1)', '✓ Correct next term 21 (1)'],
        marks: 2,
      },
      {
        subQuestion: '3.2',
        stepDetails: 'Tn = an + c  or  Tn = a + (n - 1)d\nWith d = 4, Tn = 4n + c\nFor n = 1: 4(1) + c = 5 => c = 1\nTherefore: Tn = 4n + 1',
        ticks: ['✓ Formula setup with d = 4 (1)', '✓ Calculating c = 1 or using Tn = 5 + 4(n - 1) (1)', '✓ Final expression Tn = 4n + 1 (1)'],
        marks: 3,
      },
      {
        subQuestion: '3.3',
        stepDetails: 'T50 = 4(50) + 1 = 200 + 1 = 201',
        ticks: ['✓ Substitution of n = 50 into formula (1)', '✓ Correct calculated value 201 (1)'],
        marks: 2,
      },
      {
        subQuestion: '3.4',
        stepDetails: 'Tn = 305\n4n + 1 = 305\n4n = 304\nn = 304 / 4 = 76\nAnswer: The 76th term is equal to 305.',
        ticks: ['✓ Equating Tn expression to 305 (1)', '✓ Solving linear equation for n (1)', '✓ Correct integer answer n = 76 (1)'],
        marks: 3,
      },
    ],
  },
  {
    questionNumber: '4',
    displayTitle: 'QUESTION 4',
    pageNumber: 5,
    sectionName: 'Section B: Finance & Growth',
    topic: 'Finance',
    subtopic: 'Simple and Compound Interest',
    marks: 12,
    difficulty: 'Medium',
    capsTag: 'CAPS Math 10.3 - Financial Mathematics',
    questionExcerpt: '4.1 R8 000 invested at 8.5% simple interest for 3 years; 4.2 Hire purchase on R12 500 TV (10% deposit, 24 months at 15% simple interest); 4.3 Inflation of 5.8% p.a. on R14 000 laptop over 4 years.',
    memoSummary: 'Marking memorandum for Question 4: Simple interest, hire purchase agreements, and compound inflation.',
    memoSteps: [
      {
        subQuestion: '4.1',
        stepDetails: 'A = P(1 + in)\nP = R8 000, i = 0.085, n = 3\nA = 8000(1 + 0.085 · 3)\nA = 8000(1 + 0.255) = 8000(1.255) = R10 040.00',
        ticks: ['✓ Correct simple interest formula A = P(1 + in) (1)', '✓ Substitution of P, i, and n (1)', '✓ Final amount R10 040.00 (1)'],
        marks: 3,
      },
      {
        subQuestion: '4.2.1',
        stepDetails: 'Deposit = 10% of R12 500 = 0.10 × 12500 = R1 250.00\nLoan balance P = R12 500 - R1 250 = R11 250.00',
        ticks: ['✓ Deposit R1 250.00 (1)', '✓ Principal loan balance R11 250.00 (1)'],
        marks: 2,
      },
      {
        subQuestion: '4.2.2',
        stepDetails: 'A = P(1 + in)\nP = 11250, i = 0.15, n = 24/12 = 2 years\nA = 11250(1 + 0.15 · 2) = 11250(1.30) = R14 625.00\nMonthly instalment = R14 625 / 24 = R609.38',
        ticks: ['✓ Total amount A = R14 625.00 (1)', '✓ Division by 24 months (1)', '✓ Monthly payment R609.38 (1)'],
        marks: 3,
      },
      {
        subQuestion: '4.3',
        stepDetails: 'A = P(1 + i)ⁿ\nP = R14 000, i = 0.058, n = 4 years\nA = 14000(1 + 0.058)⁴ = 14000(1.058)⁴\nA = 14000(1.252932) = R17 541.05',
        ticks: ['✓ Compound formula A = P(1 + i)ⁿ (1)', '✓ Substitution of P = 14000, i = 0.058, n = 4 (1)', '✓ Accurate calculation and 2 decimal places R17 541.05 (2)'],
        marks: 4,
      },
    ],
  },
  {
    questionNumber: '5',
    displayTitle: 'QUESTION 5',
    pageNumber: 6,
    sectionName: 'Section C: Functions & Probability',
    topic: 'Probability',
    subtopic: 'Venn Diagrams & Functions',
    marks: 10,
    difficulty: 'Medium',
    capsTag: 'CAPS Math 10.4 - Probability & Venn Diagrams',
    questionExcerpt: '5.1 In a class of 40 learners: 22 take Accounting (A), 18 take Business (B), 8 take both. Draw Venn diagram; 5.2 Calculate P(neither); 5.3 Are A and B mutually exclusive? 5.4 Hyperbola f(x) = 4/x - 2 asymptotes and intercepts.',
    memoSummary: 'Marking memorandum for Question 5: Probability, Venn diagrams, mutually exclusive events, and hyperbola.',
    memoSteps: [
      {
        subQuestion: '5.1',
        stepDetails: 'Total S = 40 learners.\nAccounting only: 22 - 8 = 14\nBoth A and B: 8\nBusiness only: 18 - 8 = 10\nNeither: 40 - (14 + 8 + 10) = 40 - 32 = 8',
        ticks: ['✓ Intersection n(A ∩ B) = 8 placed correctly (1)', '✓ Accounting only = 14 and Business only = 10 (1)', '✓ Outside region = 8 (1)'],
        marks: 3,
      },
      {
        subQuestion: '5.2',
        stepDetails: 'P(neither) = 8 / 40 = 1 / 5 = 0.20  (or 20%)',
        ticks: ['✓ Ratio 8/40 (1)', '✓ Simplified probability 1/5 or 0.2 (1)'],
        marks: 2,
      },
      {
        subQuestion: '5.3',
        stepDetails: 'Events A and B are mutually exclusive if P(A ∩ B) = 0.\nHere P(A ∩ B) = 8/40 = 0.20 ≠ 0.\nConclusion: Events A and B are NOT mutually exclusive.',
        ticks: ['✓ Stating criterion P(A ∩ B) ≠ 0 or n(A ∩ B) ≠ 0 (1)', '✓ Correct conclusion with reason (1)'],
        marks: 2,
      },
      {
        subQuestion: '5.4',
        stepDetails: 'f(x) = 4/x - 2\nVertical asymptote: x = 0 (y-axis)\nHorizontal asymptote: y = -2\nx-intercept (y = 0): 0 = 4/x - 2 => 4/x = 2 => x = 2 => (2; 0)',
        ticks: ['✓ Vertical asymptote x = 0 (1)', '✓ Horizontal asymptote y = -2 (1)', '✓ x-intercept at (2; 0) (1)'],
        marks: 3,
      },
    ],
  },
];

// ===========================================================================
// GRADE 10 MATHEMATICS - PAPER 2 (NOVEMBER EXAMINATION)
// ===========================================================================

export const G10_MATH_P2_QUESTION_MAPPINGS: PaperQuestionMapping[] = [
  {
    questionNumber: '1',
    displayTitle: 'QUESTION 1',
    pageNumber: 2,
    sectionName: 'Section A: Analytical Geometry',
    topic: 'Analytical Geometry',
    subtopic: 'Distance, Midpoint, and Gradient',
    marks: 12,
    difficulty: 'Medium',
    capsTag: 'CAPS Math 10.2 - Analytical Geometry',
    questionExcerpt: 'In the Cartesian plane, points are A(-2; 3), B(4; 1), C(2; -3), D(-4; -1). 1.1 Calculate length of AB; 1.2 Calculate midpoint of AC; 1.3 Calculate gradient of BC and AD; 1.4 Prove ABCD is a parallelogram.',
    memoSummary: 'Marking memorandum for Question 1: Analytical Geometry in the Cartesian plane.',
    memoSteps: [
      {
        subQuestion: '1.1',
        stepDetails: 'd_AB = √[(x_B - x_A)² + (y_B - y_A)²]\n= √[(4 - (-2))² + (1 - 3)²]\n= √[6² + (-2)²] = √[36 + 4] = √40 = 2√10 ≈ 6.32 units',
        ticks: ['✓ Correct distance formula substitution (1)', '✓ Simplifying to √40 (1)', '✓ 2√10 or 6.32 (1)'],
        marks: 3,
      },
      {
        subQuestion: '1.2',
        stepDetails: 'M_AC = ((x_A + x_C)/2; (y_A + y_C)/2)\n= ((-2 + 2)/2; (3 + (-3))/2)\n= (0/2; 0/2) = (0; 0)  [The origin]',
        ticks: ['✓ Midpoint formula substitution (1)', '✓ Correct coordinates (0; 0) (2)'],
        marks: 3,
      },
      {
        subQuestion: '1.3',
        stepDetails: 'm_BC = (y_C - y_B) / (x_C - x_B) = (-3 - 1) / (2 - 4) = -4 / -2 = 2\nm_AD = (y_D - y_A) / (x_D - x_A) = (-1 - 3) / (-4 - (-2)) = -4 / -2 = 2\nSince m_BC = m_AD = 2, AD ∥ BC.',
        ticks: ['✓ Gradient m_BC = 2 (1)', '✓ Gradient m_AD = 2 (1)', '✓ Conclusion AD ∥ BC (1)'],
        marks: 3,
      },
      {
        subQuestion: '1.4',
        stepDetails: 'Midpoint of BD = ((4 + (-4))/2; (1 + (-1))/2) = (0; 0).\nMidpoint of AC = (0; 0) [from 1.2].\nSince the diagonals AC and BD bisect each other at (0; 0), quadrilateral ABCD is a parallelogram.',
        ticks: ['✓ Calculating midpoint of BD is (0; 0) (1)', '✓ Noting midpoints of diagonals are identical (1)', '✓ Conclusion ABCD is a parallelogram (diagonals bisect) (1)'],
        marks: 3,
      },
    ],
  },
  {
    questionNumber: '2',
    displayTitle: 'QUESTION 2',
    pageNumber: 3,
    sectionName: 'Section A: Euclidean Geometry',
    topic: 'Euclidean Geometry',
    subtopic: 'Quadrilaterals & Congruency',
    marks: 14,
    difficulty: 'Hard',
    capsTag: 'CAPS Math 10.3 - Euclidean Geometry Proofs',
    questionExcerpt: 'In the diagram, PQRS is a quadrilateral with diagonals PR and QS intersecting at M. Given PQ ∥ SR and PS ∥ QR. 2.1 Prove △PQM ≡ △RSM; 2.2 Deduce that PM = MR; 2.3 If angle PQR = 110°, calculate angle PSR.',
    memoSummary: 'Marking memorandum for Question 2: Euclidean geometry proofs with reasons.',
    memoSteps: [
      {
        subQuestion: '2.1',
        stepDetails: 'In △PQM and △RSM:\n1. ∠QPM = ∠SRM  (alt. ∠s, PQ ∥ SR)\n2. PQ = SR      (opp. sides of parallelogram equal)\n3. ∠PQM = ∠RSM  (alt. ∠s, PQ ∥ SR)\nTherefore △PQM ≡ △RSM (∠, Side, ∠)',
        ticks: ['✓ ∠QPM = ∠SRM with alt. ∠s reason (1)', '✓ PQ = SR with opp. sides of parm reason (1)', '✓ ∠PQM = ∠RSM with alt. ∠s reason (1)', '✓ Correct congruency conclusion with (A,S,A) case (1)'],
        marks: 4,
      },
      {
        subQuestion: '2.2',
        stepDetails: 'Since △PQM ≡ △RSM (proven in 2.1), corresponding sides are equal:\nPM = RM (or MR)  [corresp. sides of congruent △s].\nThis proves the diagonals of a parallelogram bisect each other.',
        ticks: ['✓ Stating PM = MR (1)', '✓ Reason: corresp. sides of congruent triangles (1)'],
        marks: 2,
      },
      {
        subQuestion: '2.3',
        stepDetails: 'In parallelogram PQRS:\nOpposite angles of a parallelogram are equal.\nTherefore: ∠PSR = ∠PQR = 110°  (opp. ∠s of parm equal).\nAlso co-interior angles:\n∠SPQ = 180° - 110° = 70°  (co-int. ∠s, PS ∥ QR).',
        ticks: ['✓ ∠PSR = 110° (1)', '✓ Reason: opp. ∠s of parm equal (1)', '✓ Co-interior angle calculation 70° (1)'],
        marks: 3,
      },
    ],
  },
  {
    questionNumber: '3',
    displayTitle: 'QUESTION 3',
    pageNumber: 4,
    sectionName: 'Section B: Trigonometry',
    topic: 'Trigonometry',
    subtopic: 'Right-Angled Triangles & Special Angles',
    marks: 13,
    difficulty: 'Medium',
    capsTag: 'CAPS Math 10.3 - Right Triangle Trigonometry',
    questionExcerpt: 'In right-angled triangle ABC with angle B = 90°, AB = 6 cm and BC = 8 cm. 3.1 Calculate length of AC; 3.2 Determine sin A, cos A, tan A; 3.3 Evaluate without calculator: sin 30° + cos 60° · tan 45°.',
    memoSummary: 'Marking memorandum for Question 3: Trigonometric definitions, Pythagoras, and special angles.',
    memoSteps: [
      {
        subQuestion: '3.1',
        stepDetails: 'In △ABC (∠B = 90°):\nAC² = AB² + BC²  (Pythagoras)\nAC² = 6² + 8² = 36 + 64 = 100\nAC = √100 = 10 cm',
        ticks: ['✓ Pythagoras theorem stated (1)', '✓ 6² + 8² = 100 (1)', '✓ AC = 10 cm (1)'],
        marks: 3,
      },
      {
        subQuestion: '3.2',
        stepDetails: 'For angle A:\nopposite = BC = 8, adjacent = AB = 6, hypotenuse = AC = 10.\nsin A = opp / hyp = 8 / 10 = 4 / 5 = 0.8\ncos A = adj / hyp = 6 / 10 = 3 / 5 = 0.6\ntan A = opp / adj = 8 / 6 = 4 / 3 ≈ 1.33',
        ticks: ['✓ sin A = 8/10 = 4/5 (1)', '✓ cos A = 6/10 = 3/5 (1)', '✓ tan A = 8/6 = 4/3 (1)'],
        marks: 3,
      },
      {
        subQuestion: '3.3',
        stepDetails: 'sin 30° = 1/2\ncos 60° = 1/2\ntan 45° = 1\nExpression = sin 30° + cos 60° · tan 45°\n= (1/2) + (1/2) · (1)\n= 1/2 + 1/2 = 1',
        ticks: ['✓ Special angle values sin 30° = 1/2 and cos 60° = 1/2 (2)', '✓ tan 45° = 1 (1)', '✓ Final evaluation = 1 (1)'],
        marks: 4,
      },
    ],
  },
  {
    questionNumber: '4',
    displayTitle: 'QUESTION 4',
    pageNumber: 5,
    sectionName: 'Section B: Measurement',
    topic: 'Measurement',
    subtopic: 'Surface Area and Volume of Cylinders',
    marks: 11,
    difficulty: 'Medium',
    capsTag: 'CAPS Math 10.4 - Volume and Surface Area',
    questionExcerpt: 'A solid metal cylinder has radius r = 7 cm and height h = 20 cm. (Use π = 22/7 or 3.14159). 4.1 Calculate total surface area; 4.2 Calculate volume; 4.3 If radius is doubled and height halved, calculate ratio of new volume to original.',
    memoSummary: 'Marking memorandum for Question 4: Cylinder surface area, volume, and proportionality.',
    memoSteps: [
      {
        subQuestion: '4.1',
        stepDetails: 'Total Surface Area = 2πr² + 2πrh\n= 2(22/7)(7)² + 2(22/7)(7)(20)\n= 2(22/7)(49) + 2(22)(20)\n= 2(154) + 880 = 308 + 880 = 1 188 cm²',
        ticks: ['✓ Formula A = 2πr² + 2πrh (1)', '✓ Substitution of r = 7 and h = 20 (1)', '✓ Final surface area 1 188 cm² (or 1 187.52) (2)'],
        marks: 4,
      },
      {
        subQuestion: '4.2',
        stepDetails: 'Volume V = πr²h\n= (22/7)(7)²(20)\n= (22/7)(49)(20) = 154 × 20 = 3 080 cm³',
        ticks: ['✓ Formula V = πr²h (1)', '✓ Substitution (1)', '✓ Final volume 3 080 cm³ (1)'],
        marks: 3,
      },
      {
        subQuestion: '4.3',
        stepDetails: 'Original volume V₁ = πr²h\nNew radius r₂ = 2r, new height h₂ = h/2\nV₂ = π(2r)²(h/2) = π(4r²)(h/2) = 2πr²h = 2V₁\nRatio V₂ : V₁ = 2 : 1\nThe volume doubles.',
        ticks: ['✓ Expressing r₂ = 2r and h₂ = h/2 (1)', '✓ Expansion (2r)² = 4r² (1)', '✓ Simplifying to 2πr²h (1)', '✓ Ratio 2:1 (1)'],
        marks: 4,
      },
    ],
  },
];

// ===========================================================================
// OFFICIAL NSC EXTERNAL REFERENCE PAPERS (RIGHTS-AWARE ARCHITECTURE)
// ===========================================================================

export const DBE_PHYSICAL_SCIENCES_G10_P1: PastPaper = {
  id: 'paper-phsc-g10-2024-nov-p1',
  subjectId: 'phsc',
  subjectName: 'Physical Sciences',
  grade: 10,
  year: 2024,
  province: 'National',
  examPeriod: 'November',
  session: 'November',
  paperNumber: 1,
  paperName: 'Grade 10 Physical Sciences Paper 1 (Physics)',
  title: 'Physical Sciences Grade 10 - Paper 1 (Physics: Mechanics, Waves, Electricity)',
  durationMinutes: 120,
  totalMarks: 100,
  questionCount: 8,
  instructions: [
    'This question paper consists of 8 questions across Mechanics, Waves, Sound & Light, and Electricity.',
    'Answer ALL the questions in the ANSWER BOOK.',
    'Start EACH question on a NEW page in the ANSWER BOOK.',
    'Number the answers correctly according to the numbering system used in this question paper.',
    'Leave ONE line between two subquestions, e.g. between QUESTION 2.1 and QUESTION 2.2.',
    'You may use a non-programmable calculator.',
    'Show ALL formulae and substitutions in ALL calculations.',
    'Round off your final numerical answers to a minimum of TWO decimal places.',
    'Give brief motivations, discussions, et cetera where required.',
    'You are advised to use the attached DATA SHEETS.',
  ],
  sections: [
    { id: 'sec-mcq', name: 'Section A: Multiple-Choice Questions (Mechanics, Waves, Electricity)', marks: 20 },
    { id: 'sec-mech', name: 'Section B: Mechanics (Vectors, Motion in One Dimension, Energy)', marks: 35 },
    { id: 'sec-waves', name: 'Section C: Waves, Sound & Light (Pulse, Transverse/Longitudinal Waves, EM Radiation)', marks: 25 },
    { id: 'sec-elec', name: 'Section D: Electricity & Magnetism (Electrostatics, Electric Circuits)', marks: 20 },
  ],
  paperType: 'Official Government / DBE',
  sourceName: 'Department of Basic Education (DBE)',
  sourceUrl: 'https://www.education.gov.za/Curriculum/NationalSeniorCertificate(NSC)Examinations.aspx',
  copyrightOwner: 'Department of Basic Education (DBE), Republic of South Africa',
  licence: 'National Assessment Examination (DBE Crown Copyright - Reference Only)',
  permissionStatus: 'External_Reference',
  redistributionAllowed: false,
  sampleQuestions: [],
};

export const TESTPAPERS_LIFE_SCIENCES_G10_P1: PastPaper = {
  id: 'paper-lfsc-g10-2024-nov-p1',
  subjectId: 'lfsc',
  subjectName: 'Life Sciences',
  grade: 10,
  year: 2024,
  province: 'Gauteng',
  examPeriod: 'November',
  session: 'November',
  paperNumber: 1,
  paperName: 'Grade 10 Life Sciences Paper 1',
  title: 'Life Sciences Grade 10 - Paper 1 (Provincial Common Paper)',
  durationMinutes: 150,
  totalMarks: 150,
  questionCount: 4,
  instructions: [
    'Answer ALL the questions.',
    'Write ALL the answers in the ANSWER BOOK.',
    'Start the answers to EACH question at the top of a NEW page.',
    'Number the answers correctly according to the numbering system used in this question paper.',
    'Present your answers according to the instructions of each question.',
    'Do ALL drawings in pencil and label them in blue or black ink.',
    'Draw diagrams, flow charts, or tables only when requested to do so.',
    'The diagrams in this question paper are NOT necessarily drawn to scale.',
    'Do NOT use graph paper.',
    'You must use a non-programmable calculator, protractor, and compass where necessary.',
  ],
  sections: [
    { id: 'sec-a', name: 'Section A: Short Questions (Terminology, Matching, Multiple Choice)', marks: 50 },
    { id: 'sec-b', name: 'Section B: Structured Questions (Tissues, Organ Systems, Support & Transport)', marks: 100 },
  ],
  paperType: 'Provincial Education Department / Common Paper',
  sourceName: 'Gauteng Department of Education (GDE)',
  sourceUrl: 'https://testpapers.co.za/gr-10-subjects/life-sciences/',
  copyrightOwner: 'Gauteng Department of Education',
  licence: 'Provincial Common Assessment (Discovered via Testpapers.co.za archive)',
  permissionStatus: 'External_Reference',
  redistributionAllowed: false,
  sampleQuestions: [],
};
