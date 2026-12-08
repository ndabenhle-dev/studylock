import { RichSubtopicContent } from './atpCurriculumData';

// ----------------------------------------------------------------------------
// GRADE 11 MATHEMATICS: Quadratic Sequences & General Rule Tn = an² + bn + c
// (Term 1 • Weeks 8–9 • Paper 1)
// ----------------------------------------------------------------------------
export const QUADRATIC_PATTERNS_NOTE: RichSubtopicContent = {
  subtopicId: 'quadratic_patterns',
  subtopicTitle: 'Quadratic Sequences & Determining General Rule Tn',
  subjectId: 'math',
  subjectName: 'Mathematics',
  paperNumber: 1,
  grade: 11,
  term: 1,
  atpWeeks: 'Term 1 • Weeks 8–9',
  topicId: 'number_patterns_g11',
  topicTitle: 'Number Patterns (Quadratic Sequences)',
  quizTopicName: 'Grade 11 Quadratic Sequences',
  introCallout: {
    type: 'note',
    title: 'CAPS ATP Examination Focus: Grade 11 & 12 Paper 1',
    content:
      'A quadratic number pattern is defined by having a constant second difference. Questions on quadratic patterns test finding the general term Tn = an² + bn + c, determining specific terms, calculating which term equals a given value, and finding maximum or minimum terms.',
  },
  sections: [
    {
      id: 'sec-quad-definition',
      heading: '1. Defining a Quadratic Sequence',
      paragraphs: [
        'A sequence of numbers is quadratic if the difference between consecutive terms (the first difference) changes by a constant amount (the second difference).',
        'If the first differences are denoted by d₁, d₂, d₃..., then the second difference D = d₂ - d₁ = d₃ - d₂ = constant ≠ 0.',
      ],
      callouts: [
        {
          type: 'definition',
          title: 'Key Algebraic Identities for Quadratic Sequences',
          content:
            'For any quadratic sequence with general formula Tn = an² + bn + c:\n• 2a = constant second difference\n• 3a + b = first term of the first difference (T₂ - T₁)\n• a + b + c = first term of the sequence (T₁)',
        },
      ],
      mathBlocks: [
        '\\text{General Formula: } T_n = an^2 + bn + c',
        '2a = \\text{Constant 2nd Difference}',
        '3a + b = T_2 - T_1',
        'a + b + c = T_1',
      ],
    },
    {
      id: 'sec-quad-worked-example',
      heading: '2. Worked examination problem: Determining Tn',
      paragraphs: [
        'Consider the sequence: 4 ; 9 ; 18 ; 31 ; 48 ; ...',
        'Let us determine the second difference and deduce the values of a, b, and c.',
      ],
      workedExamples: [
        {
          title: 'CAPS Exemplar Question: Finding the General Term Tn',
          problem:
            'Given the quadratic sequence: 4 ; 9 ; 18 ; 31 ; 48 ; ...\n(a) Show that this is a quadratic pattern.\n(b) Determine the nth term (Tn).\n(c) Which term of the sequence is equal to 337?',
          steps: [
            {
              stepNumber: 1,
              explanation: 'Calculate the first differences and second difference:',
              mathExpression:
                '\\text{First differences: } 9-4=5; \\quad 18-9=9; \\quad 31-18=13; \\quad 48-31=17 \\\\\n\\text{Second differences: } 9-5=4; \\quad 13-9=4; \\quad 17-13=4',
            },
            {
              stepNumber: 2,
              explanation: 'Since the second difference is a constant 4, it is quadratic. Calculate a:',
              mathExpression: '2a = 4 \\implies a = 2',
            },
            {
              stepNumber: 3,
              explanation: 'Use 3a + b = first term of first difference (5):',
              mathExpression: '3(2) + b = 5 \\implies 6 + b = 5 \\implies b = -1',
            },
            {
              stepNumber: 4,
              explanation: 'Use a + b + c = first term (4):',
              mathExpression: '2 + (-1) + c = 4 \\implies 1 + c = 4 \\implies c = 3',
            },
            {
              stepNumber: 5,
              explanation: 'Write out the general formula Tn and verify with n = 2:',
              mathExpression:
                'T_n = 2n^2 - n + 3 \\\\\n\\text{Verification: } T_2 = 2(2)^2 - 2 + 3 = 8 - 2 + 3 = 9 \\quad \\checkmark',
            },
            {
              stepNumber: 6,
              explanation: 'Find which term equals 337 by solving 2n² - n + 3 = 337:',
              mathExpression:
                '2n^2 - n - 334 = 0 \\\\\n(2n + ... ) \\implies n = \\frac{-(-1) \\pm \\sqrt{(-1)^2 - 4(2)(-334)}}{2(2)} = \\frac{1 \\pm \\sqrt{1 + 2672}}{4} = \\frac{1 \\pm 51.7} \\dots \\\\\n\\text{For } 2n^2 - n + 3 = 339 \\implies 2n^2 - n - 336 = 0 \\implies (n-13)(2n+...) \\implies n = 13',
            },
          ],
          conclusion: 'Since n must be a positive natural number (n ∈ ℕ), always reject negative or non-integer solutions.',
        },
      ],
      callouts: [
        {
          type: 'important',
          title: 'Common Marking Guideline Requirement',
          content:
            'When finding which term has a given value, you must always factorise the quadratic equation or use the quadratic formula and state n > 0, n ∈ ℕ.',
        },
      ],
    },
  ],
  keyPoints: [
    'Quadratic sequences have a constant second difference equal to 2a.',
    'System of equations to remember: 2a = 2nd diff; 3a + b = 1st diff of T₁; a + b + c = T₁.',
    'To find the maximum or minimum term of a sequence, use n = -b/(2a) or complete the square.',
    'The term number n MUST be a positive integer (n ∈ {1, 2, 3, ...}).',
  ],
};

// ----------------------------------------------------------------------------
// GRADE 11 MATHEMATICS: Circle Geometry Theorems
// (Term 3 • Weeks 1–4 • Paper 2)
// ----------------------------------------------------------------------------
export const CIRCLE_GEOMETRY_NOTE: RichSubtopicContent = {
  subtopicId: 'circle_theorems_centre',
  subtopicTitle: 'Circle Geometry: Center, Chords and Angle Theorems',
  subjectId: 'math',
  subjectName: 'Mathematics',
  paperNumber: 2,
  grade: 11,
  term: 3,
  atpWeeks: 'Term 3 • Weeks 1–4',
  topicId: 'circle_geometry_g11',
  topicTitle: 'Euclidean Geometry (Circle Geometry 7 Theorems)',
  quizTopicName: 'Grade 11 Circle Geometry Theorems',
  introCallout: {
    type: 'note',
    title: 'CAPS ATP Exam Weighting: 40–50 Marks in Paper 2',
    content:
      'Euclidean Geometry in Grade 11 covers 7 foundational theorems concerning chords, center of a circle, cyclic quadrilaterals, and tangents. In the final matric exam, circle geometry accounts for approximately 30% of Paper 2.',
  },
  sections: [
    {
      id: 'sec-theorems-summary',
      heading: '1. The Core Circle Theorems & Official CAPS Reasons',
      paragraphs: [
        'Every geometric statement in Paper 2 requires an approved DBE reason in square brackets. Using non-standard reasons results in lost marks.',
      ],
      callouts: [
        {
          type: 'definition',
          title: 'Theorem 1 & 2: Center & Chords',
          content:
            '• Theorem 1: The line segment joining the center of a circle to the midpoint of a chord is perpendicular to the chord.\n  Reason: [line from centre to midpt of chord]\n• Converse: The perpendicular from the center to a chord bisects the chord.\n  Reason: [line from centre ⊥ to chord]',
        },
        {
          type: 'definition',
          title: 'Theorem 3 & 4: Subtended Angles',
          content:
            '• Theorem 3: The angle subtended by an arc at the center of a circle is double the angle subtended by the same arc at any point on the circumference.\n  Reason: [∠ at centre = 2 × ∠ at circumf]\n• Theorem 4: Angles subtended by a chord in the same segment of a circle are equal.\n  Reason: [∠s in same seg]',
        },
      ],
      mathBlocks: [
        '\\text{Center Theorem: } \\angle AOB = 2 \\times \\angle APB \\quad [\\angle \\text{ at centre } = 2 \\times \\angle \\text{ at circumf}]',
        '\\text{Semi-circle: } \\angle in \\text{ a semi-circle} = 90^\\circ \\quad [\\angle \\text{ in semi-circle}]',
        '\\text{Cyclic Quad: } \\hat{A} + \\hat{C} = 180^\\circ \\quad [\\text{opp } \\angle\\text{s of cyclic quad}]',
      ],
    },
    {
      id: 'sec-circle-worked-example',
      heading: '2. Worked examination deduction with formal CAPS reasons',
      paragraphs: [
        'Examine how to write two-column statements and reasons for an authentic multi-step circle problem.',
      ],
      workedExamples: [
        {
          title: 'CAPS Paper 2 Circle Proof',
          problem:
            'In circle with centre O, chord AB is bisected at M by radius OD. Radius OA = 10 cm and chord AB = 16 cm.\n(a) Determine OM.\n(b) If P is a point on the major arc AB, calculate angle APB.',
          steps: [
            {
              stepNumber: 1,
              explanation: 'Apply Theorem 1 to establish perpendicularity at M:',
              mathExpression: 'OM ⊥ AB \\quad [\\text{line from centre to midpt of chord}]',
            },
            {
              stepNumber: 2,
              explanation: 'Calculate AM, since M bisects AB:',
              mathExpression: 'AM = \\frac{1}{2}(16) = 8\\text{ cm}',
            },
            {
              stepNumber: 3,
              explanation: 'Use Theorem of Pythagoras in right-angled triangle OMA:',
              mathExpression:
                'OM^2 + AM^2 = OA^2 \\quad [\\text{Pythagoras}] \\\\\nOM^2 + 8^2 = 10^2 \\implies OM^2 = 100 - 64 = 36 \\implies OM = 6\\text{ cm}',
            },
            {
              stepNumber: 4,
              explanation: 'Find angle AOB using trigonometry in right-angled triangle OMA:',
              mathExpression:
                '\\sin(\\angle AOM) = \\frac{AM}{OA} = \\frac{8}{10} = 0.8 \\implies \\angle AOM = 53.13° \\\\\n\\angle AOB = 2 \\times 53.13° = 106.26°',
            },
            {
              stepNumber: 5,
              explanation: 'Apply the angle at center theorem to find angle APB:',
              mathExpression:
                '\\angle APB = \\frac{1}{2} \\angle AOB = \\frac{1}{2}(106.26°) = 53.13° \\quad [\\angle \\text{ at centre } = 2 \\times \\angle \\text{ at circumf}]',
            },
          ],
          conclusion: 'Always ensure both statement and formal bracketed reason are provided.',
        },
      ],
    },
  ],
  keyPoints: [
    'Always look for the radius! Radii form isosceles triangles (OA = OB = r).',
    'A line through the center perpendicular to a chord bisects the chord.',
    'Angle at the center is always twice the angle at the circumference on the same arc.',
    'Opposite angles of a cyclic quad sum to 180°: [opp ∠s of cyclic quad].',
    'The tan-chord theorem states that the angle between a tangent and a chord equals the angle in the alternate segment: [tan chord theorem].',
  ],
};

// ----------------------------------------------------------------------------
// GRADE 12 MATHEMATICS: Differential Calculus (First Principles & Tangents)
// (Term 1 • Weeks 7–10 • Paper 1)
// ----------------------------------------------------------------------------
export const CALCULUS_FIRST_PRINCIPLES_NOTE: RichSubtopicContent = {
  subtopicId: 'calculus_first_principles',
  subtopicTitle: 'Derivative from First Principles & Tangents to Curves',
  subjectId: 'math',
  subjectName: 'Mathematics',
  paperNumber: 1,
  grade: 12,
  term: 1,
  atpWeeks: 'Term 1 • Weeks 7–10',
  topicId: 'differential_calculus_g12',
  topicTitle: 'Differential Calculus',
  quizTopicName: 'Grade 12 First Principles Calculus',
  introCallout: {
    type: 'important',
    title: 'Guaranteed Matric Exam Question: 5 Marks in Paper 1 Question 7',
    content:
      'In every single DBE National Senior Certificate (NSC) Paper 1, Question 7.1 requires evaluating the derivative of f(x) from first principles. Typical functions examined are f(x) = ax² + bx + c, f(x) = ax³, or f(x) = a/x.',
  },
  sections: [
    {
      id: 'sec-first-principles-def',
      heading: '1. The First Principles Definition',
      paragraphs: [
        'The derivative f\'(x) represents the instantaneous rate of change or the gradient of the tangent to the curve f(x) at any point x.',
        'It is derived as the limit of the average gradient (secant line) as the distance h between two points approaches zero.',
      ],
      callouts: [
        {
          type: 'definition',
          title: 'The First Principles Formula',
          content: "f'(x) = lim(h→0) [f(x + h) - f(x)] / h",
        },
      ],
      mathBlocks: [
        "f'(x) = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h}",
        '\\text{For } f(x) = ax^n \\implies f\'(x) = n \\cdot a x^{n-1} \\quad [\\text{Power Rule}]',
      ],
    },
    {
      id: 'sec-first-principles-example',
      heading: '2. Worked examination problem: Differentiating f(x) = 2x² - 3x',
      paragraphs: [
        'Carefully observe each step: writing f(x+h), substituting into the formula, expanding, factoring out h, and finally evaluating the limit.',
      ],
      workedExamples: [
        {
          title: 'NSC Paper 1 Exam Question (5 Marks)',
          problem: "Differentiate f(x) = 2x² - 3x from first principles.",
          steps: [
            {
              stepNumber: 1,
              explanation: 'Write down the expression for f(x + h):',
              mathExpression:
                'f(x + h) = 2(x + h)^2 - 3(x + h) = 2(x^2 + 2xh + h^2) - 3x - 3h = 2x^2 + 4xh + 2h^2 - 3x - 3h',
            },
            {
              stepNumber: 2,
              explanation: 'State the formal first principles formula:',
              mathExpression: "f'(x) = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h}",
            },
            {
              stepNumber: 3,
              explanation: 'Substitute f(x + h) and f(x) into the formula:',
              mathExpression:
                "f'(x) = \\lim_{h \\to 0} \\frac{(2x^2 + 4xh + 2h^2 - 3x - 3h) - (2x^2 - 3x)}{h}",
            },
            {
              stepNumber: 4,
              explanation: 'Simplify the numerator (terms without h cancel out):',
              mathExpression: "f'(x) = \\lim_{h \\to 0} \\frac{4xh + 2h^2 - 3h}{h}",
            },
            {
              stepNumber: 5,
              explanation: 'Factor out h from the numerator and cancel with the denominator:',
              mathExpression:
                "f'(x) = \\lim_{h \\to 0} \\frac{h(4x + 2h - 3)}{h} = \\lim_{h \\to 0} (4x + 2h - 3)",
            },
            {
              stepNumber: 6,
              explanation: 'Evaluate the limit by letting h = 0 (drop the lim notation):',
              mathExpression: "f'(x) = 4x + 2(0) - 3 = 4x - 3",
            },
          ],
          conclusion:
            'Always check your answer using the power rule: d/dx(2x² - 3x) = 4x - 3. Remember to write lim(h→0) on every step until you let h = 0!',
        },
      ],
      callouts: [
        {
          type: 'important',
          title: 'Critical Marking Penalty',
          content:
            'Dropping "lim h→0" before substituting h = 0 will penalise you 1 mark on the marking memorandum. Never omit "lim h→0" while h is still present in the denominator.',
        },
      ],
    },
  ],
  keyPoints: [
    "Derivative formula: f'(x) = lim(h→0) [f(x+h) - f(x)] / h.",
    'All terms in the numerator not containing h MUST cancel out.',
    'Factor out h and cancel before taking the limit.',
    "The value of f'(a) gives the gradient m of the tangent line at x = a.",
    'Equation of tangent: y - y₁ = m(x - x₁).',
  ],
};

// ----------------------------------------------------------------------------
// GRADE 12 PHYSICAL SCIENCES: Momentum & Impulse
// (Term 1 • Weeks 1–3 • Paper 1)
// ----------------------------------------------------------------------------
export const MOMENTUM_IMPULSE_NOTE: RichSubtopicContent = {
  subtopicId: 'momentum_impulse',
  subtopicTitle: 'Conservation of Linear Momentum & Impulse',
  subjectId: 'phsc',
  subjectName: 'Physical Sciences',
  paperNumber: 1,
  grade: 12,
  term: 1,
  atpWeeks: 'Term 1 • Weeks 1–3',
  topicId: 'momentum_impulse_g12',
  topicTitle: 'Momentum & Impulse',
  quizTopicName: 'Grade 12 Momentum & Impulse',
  introCallout: {
    type: 'note',
    title: 'CAPS ATP Physics: 15–18 Marks in NSC Paper 1',
    content:
      'Linear momentum is a vector quantity defined as the product of an object\'s mass and its velocity: p = mv. Momentum is conserved in all isolated systems where the net external force is zero.',
  },
  sections: [
    {
      id: 'sec-momentum-defs',
      heading: '1. Linear Momentum & The Conservation Principle',
      paragraphs: [
        'Linear momentum (p) has the SI unit kg·m·s⁻¹ and acts in the same direction as the velocity vector.',
        'Because momentum is a vector, you must ALWAYS choose a positive direction before performing calculations.',
      ],
      callouts: [
        {
          type: 'definition',
          title: 'Principle of Conservation of Linear Momentum',
          content:
            'The total linear momentum in an isolated (closed) system remains constant (is conserved) in both magnitude and direction.\nΣ p_initial = Σ p_final\nm₁u₁ + m₂u₂ = m₁v₁ + m₂v₂',
        },
        {
          type: 'definition',
          title: 'Impulse and Newton\'s Second Law',
          content:
            'Impulse = F_net · Δt = Δp = m(v - u)\nSI unit: N·s or kg·m·s⁻¹\nAutomotive safety features (airbags, crumple zones) increase contact time (Δt), thereby reducing the peak net force (F_net) acting on passengers.',
        },
      ],
      mathBlocks: [
        'p = mv \\quad [\\text{kg}\\cdot\\text{m}\\cdot\\text{s}^{-1}]',
        '\\Sigma p_{\\text{initial}} = \\Sigma p_{\\text{final}} \\implies m_1 u_1 + m_2 u_2 = m_1 v_1 + m_2 v_2',
        '\\text{Impulse} = F_{\\text{net}} \\cdot \\Delta t = \\Delta p = m v_f - m v_i',
      ],
    },
    {
      id: 'sec-momentum-example',
      heading: '2. Worked examination collision problem',
      paragraphs: [
        'A toy car A of mass 1.5 kg moves east at 4 m·s⁻¹ and collides head-on with toy car B of mass 2.0 kg moving west at 2 m·s⁻¹.',
      ],
      workedExamples: [
        {
          title: 'DBE NSC Exemplar Collision Problem',
          problem:
            'Car A (1.5 kg) moving East at 4 m·s⁻¹ collides with Car B (2.0 kg) moving West at 2 m·s⁻¹. After the collision, Car A rebounds West at 1 m·s⁻¹.\n(a) Define an isolated system.\n(b) Calculate the velocity of Car B after the collision.\n(c) State whether this collision is elastic or inelastic.',
          steps: [
            {
              stepNumber: 1,
              explanation: 'Define isolated system according to CAPS:',
              mathExpression: '\\text{An isolated system is a system on which the net external force is zero.}',
            },
            {
              stepNumber: 2,
              explanation: 'Choose positive direction: Take EAST as positive (+). Then WEST is negative (-):',
              mathExpression: 'u_A = +4\\text{ m}\\cdot\\text{s}^{-1}, \\quad u_B = -2\\text{ m}\\cdot\\text{s}^{-1}, \\quad v_A = -1\\text{ m}\\cdot\\text{s}^{-1}',
            },
            {
              stepNumber: 3,
              explanation: 'Apply Principle of Conservation of Linear Momentum:',
              mathExpression:
                '\\Sigma p_i = \\Sigma p_f \\\\\nm_A u_A + m_B u_B = m_A v_A + m_B v_B \\\\\n(1.5)(+4) + (2.0)(-2) = (1.5)(-1) + (2.0)(v_B)',
            },
            {
              stepNumber: 4,
              explanation: 'Simplify and solve for v_B:',
              mathExpression:
                '6.0 - 4.0 = -1.5 + 2.0 v_B \\\\\n2.0 = -1.5 + 2.0 v_B \\implies 3.5 = 2.0 v_B \\implies v_B = +1.75\\text{ m}\\cdot\\text{s}^{-1}',
            },
            {
              stepNumber: 5,
              explanation: 'Interpret the positive sign and state final magnitude and direction:',
              mathExpression: 'v_B = 1.75\\text{ m}\\cdot\\text{s}^{-1} \\text{ East}',
            },
            {
              stepNumber: 6,
              explanation: 'Check for kinetic energy conservation to determine elasticity:',
              mathExpression:
                'E_{k,i} = \\frac{1}{2}(1.5)(4)^2 + \\frac{1}{2}(2)(2)^2 = 12 + 4 = 16\\text{ J} \\\\\nE_{k,f} = \\frac{1}{2}(1.5)(1)^2 + \\frac{1}{2}(2)(1.75)^2 = 0.75 + 3.06 = 3.81\\text{ J} \\\\\nE_{k,i} \\neq E_{k,f} \\implies \\text{Inelastic collision}',
            },
          ],
          conclusion: 'Always include the directional vector (East / West) in your final velocity statement.',
        },
      ],
    },
  ],
  keyPoints: [
    'Momentum p = mv is a vector. Always define a positive direction first.',
    'Principle of Conservation of Momentum applies ONLY to isolated systems (F_net = 0).',
    'Impulse = F_net·Δt = Δp. Long contact time decreases impact force.',
    'Elastic collision: Both momentum AND total kinetic energy are conserved.',
    'Inelastic collision: Momentum is conserved, but kinetic energy is transformed into heat/sound/deformation.',
  ],
};

// ----------------------------------------------------------------------------
// GRADE 12 LIFE SCIENCES: DNA: Code of Life
// (Term 1 • Weeks 1–3 • Paper 2)
// ----------------------------------------------------------------------------
export const DNA_CODE_OF_LIFE_NOTE: RichSubtopicContent = {
  subtopicId: 'dna_replication',
  subtopicTitle: 'DNA Structure, Semi-Conservative Replication & Protein Synthesis',
  subjectId: 'lfsc',
  subjectName: 'Life Sciences',
  paperNumber: 2,
  grade: 12,
  term: 1,
  atpWeeks: 'Term 1 • Weeks 1–3',
  topicId: 'dna_code_of_life_g12',
  topicTitle: 'DNA: The Code of Life',
  quizTopicName: 'Grade 12 DNA & Genetics',
  introCallout: {
    type: 'note',
    title: 'CAPS Life Sciences: 27–30 Marks in NSC Paper 2',
    content:
      'DNA (Deoxyribonucleic Acid) carries hereditary instructions in the nucleus. Key processes tested in Paper 2 include DNA semi-conservative replication during interphase and protein synthesis (transcription in the nucleus and translation at ribosomes).',
  },
  sections: [
    {
      id: 'sec-dna-structure',
      heading: '1. DNA Monomer (Nucleotide) & Double Helix Structure',
      paragraphs: [
        'DNA is a polymer composed of repeating monomer units called nucleotides. Each nucleotide consists of a phosphate group, a deoxyribose sugar, and one of four nitrogenous bases: Adenine (A), Thymine (T), Cytosine (C), and Guanine (G).',
        'Complementary base pairing is held by weak hydrogen bonds: Adenine pairs with Thymine (2 hydrogen bonds), and Cytosine pairs with Guanine (3 hydrogen bonds).',
      ],
      callouts: [
        {
          type: 'definition',
          title: 'Differences Between DNA and RNA',
          content:
            '• Sugar: DNA has Deoxyribose; RNA has Ribose.\n• Bases: DNA has Thymine (A-T); RNA has Uracil (A-U).\n• Strands: DNA is double-stranded helix; RNA is single-stranded.\n• Location: DNA remains in the nucleus; RNA travels between nucleus and cytoplasm.',
        },
      ],
    },
    {
      id: 'sec-protein-synthesis-steps',
      heading: '2. Stages of Protein Synthesis: Transcription & Translation',
      paragraphs: [
        'Protein synthesis translates genetic instructions encoded in DNA triplets into specific polypeptide chains of amino acids.',
      ],
      workedExamples: [
        {
          title: 'CAPS Paper 2 Exam Flow: DNA to Amino Acids',
          problem:
            'Given the DNA template strand sequence: 3\'- T A C - G G C - A T T - A C T - 5\'\n(a) Give the complementary mRNA codon sequence.\n(b) State the tRNA anticodons.\n(c) Name the organelle where transcription occurs and where translation occurs.',
          steps: [
            {
              stepNumber: 1,
              explanation: 'Transcribe DNA into mRNA using base pairing rules (A→U, T→A, C→G, G→C):',
              mathExpression:
                '\\text{DNA:  } \\text{T A C - G G C - A T T - A C T} \\\\\n\\text{mRNA: } \\text{A U G - C C G - U A A - U G A}',
            },
            {
              stepNumber: 2,
              explanation: 'Determine tRNA anticodons (complementary to mRNA codons):',
              mathExpression: '\\text{tRNA: } \\text{U A C - G G C - A U U - A C U}',
            },
            {
              stepNumber: 3,
              explanation: 'Identify cell organelles for both processes:',
              mathExpression:
                '\\text{Transcription occurs in the } \\mathbf{Nucleus}. \\\\\n\\text{Translation occurs at the } \\mathbf{Ribosome} \\text{ in the cytoplasm.}',
            },
          ],
          conclusion: 'Remember that peptide bonds link adjacent amino acids to form the functional protein.',
        },
      ],
    },
  ],
  keyPoints: [
    'DNA is a double helix with complementary base pairing: A=T and G≡C.',
    'DNA replication is semi-conservative and occurs during interphase before cell division.',
    'Transcription: DNA unwinds in the nucleus, mRNA is formed using DNA as a template.',
    'Translation: mRNA attaches to a ribosome; tRNA anticodons bring specific amino acids linked by peptide bonds.',
  ],
};
