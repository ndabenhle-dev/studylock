// SimpleStudy-aligned Notes and Units Architecture for CAPS Curriculum
import { GradeLevel } from '../types/index';
import {
  GRADE_CURRICULUM_DATA,
  getSubjectUnitsForGrade,
  getTopicsInAtpOrder,
  SubjectUnitsData as ATPSubjectUnitsData,
  TopicUnit as ATPTopicUnit,
  PaperUnit as ATPPaperUnit,
  SubtopicMeta as ATPSubtopicMeta,
  RichSubtopicContent as ATPRichSubtopicContent,
  NoteCallout as ATPNoteCallout,
  WorkedExample as ATPWorkedExample,
  WorkedExampleStep as ATPWorkedExampleStep,
} from './atpCurriculumData';
import {
  QUADRATIC_PATTERNS_NOTE,
  CIRCLE_GEOMETRY_NOTE,
  CALCULUS_FIRST_PRINCIPLES_NOTE,
  MOMENTUM_IMPULSE_NOTE,
  DNA_CODE_OF_LIFE_NOTE,
} from './richStudyNotesCollection';

export {
  GRADE_CURRICULUM_DATA,
  getSubjectUnitsForGrade,
  getTopicsInAtpOrder,
  QUADRATIC_PATTERNS_NOTE,
  CIRCLE_GEOMETRY_NOTE,
  CALCULUS_FIRST_PRINCIPLES_NOTE,
  MOMENTUM_IMPULSE_NOTE,
  DNA_CODE_OF_LIFE_NOTE,
};

export interface NoteCallout {
  type: 'note' | 'important' | 'definition';
  title?: string;
  content: string;
}

export interface WorkedExampleStep {
  stepNumber: number;
  explanation: string;
  mathExpression?: string;
}

export interface WorkedExample {
  title: string;
  problem: string;
  steps: WorkedExampleStep[];
  conclusion?: string;
}

export interface RichSubtopicContent {
  subtopicId: string;
  subtopicTitle: string;
  subjectId: string;
  subjectName: string;
  paperNumber: 1 | 2;
  grade?: GradeLevel;
  term?: 1 | 2 | 3 | 4;
  atpWeeks?: string;
  topicId: string;
  topicTitle: string;
  quizTopicName: string;
  introCallout?: NoteCallout;
  sections: {
    id: string;
    heading: string;
    paragraphs: string[];
    callouts?: NoteCallout[];
    diagramType?:
      | 'euler_real_numbers'
      | 'surd_number_line'
      | 'factorisation_tree'
      | 'midpoint_theorem_triangle'
      | 'quadratic_pattern_diff'
      | 'circle_geometry_theorems'
      | 'calculus_secant_tangent'
      | 'momentum_collision';
    mathBlocks?: string[];
    workedExamples?: WorkedExample[];
  }[];
  keyPoints: string[];
}

export interface SubtopicMeta {
  id: string;
  title: string;
  completed: boolean;
  content?: RichSubtopicContent;
}

export interface TopicUnit {
  id: string;
  title: string;
  completionPercentage: number;
  term?: 1 | 2 | 3 | 4;
  atpWeeks?: string;
  paperNumber?: 1 | 2;
  subtopics: SubtopicMeta[];
}

export interface PaperUnit {
  paperNumber: 1 | 2;
  name: string;
  completionPercentage: number;
  topics: TopicUnit[];
}

export interface SubjectUnitsData {
  subjectId: string;
  subjectName: string;
  code: string;
  icon: string;
  grade?: GradeLevel;
  units: {
    paper1: PaperUnit;
    paper2: PaperUnit;
  };
}

// -------------------------------------------------------------
// RICH SUBTOPIC: Real, Rational, and Irrational Numbers
// Exact match with SimpleStudy structure & content
// -------------------------------------------------------------
export const REAL_RATIONAL_IRRATIONAL_NOTE: RichSubtopicContent = {
  subtopicId: 'real_rational_irrational',
  subtopicTitle: 'Real, Rational, and Irrational Numbers',
  subjectId: 'math',
  subjectName: 'Mathematics',
  paperNumber: 1,
  topicId: 'alg_exp',
  topicTitle: 'Algebraic Expressions',
  quizTopicName: 'Real, Rational & Irrational Numbers',
  introCallout: {
    type: 'note',
    title: 'Note',
    content:
      'Understanding the different types of numbers and how they relate to each other is fundamental to mathematics. The real number system organises all numbers we commonly work with into different categories based on their properties.',
  },
  sections: [
    {
      id: 'sec-system',
      heading: 'The real number system',
      paragraphs: [
        'The real number system creates a logical hierarchy where each type of number builds upon the previous types. This systematic organisation helps us understand the relationships between different categories of numbers.',
      ],
      diagramType: 'euler_real_numbers',
      callouts: [
        {
          type: 'note',
          title: 'Understanding the Hierarchy',
          content:
            'The diagram above shows how different number sets fit together. Each inner set is completely contained within the outer sets, creating a hierarchy of number types. This nested structure means that every natural number is also a whole number, every whole number is also an integer, and so on.',
        },
      ],
    },
    {
      id: 'sec-definitions',
      heading: 'Number set definitions',
      paragraphs: [
        'Natural numbers (ℕ): Natural numbers include all counting numbers we use in everyday life: 1, 2, 3, 4, 5, ... These are the numbers you would use to count objects or people.',
        'Whole numbers (ℕ₀ / 𝕎): Whole numbers include all natural numbers plus zero: 0, 1, 2, 3, 4, 5, ... The zero makes this set "whole" by including the concept of nothing or an empty quantity.',
        'Integers (ℤ): Integers include all whole numbers and their negative counterparts: ..., -3, -2, -1, 0, 1, 2, 3, ... This set extends in both positive and negative directions from zero on the number line.',
        'Real numbers (ℝ): Real numbers include all rational and irrational numbers that can be represented on a continuous number line. This encompasses every number you encounter in standard school mathematics.',
      ],
    },
    {
      id: 'sec-non-real',
      heading: 'Non-real numbers',
      paragraphs: [
        'In the CAPS curriculum, distinguishing between real and non-real numbers is an essential exam skill.',
      ],
      callouts: [
        {
          type: 'important',
          title: 'Non-Real Numbers Warning',
          content:
            'Not all numbers are real numbers. The square root of a negative number is called a non-real or imaginary number. For example: √(-1), √(-25), and √(-9) are all non-real numbers and cannot be placed on the standard real number line. In addition, division by zero (e.g. 5/0 or a/0) is undefined.',
        },
      ],
    },
    {
      id: 'sec-rational',
      heading: 'Rational numbers',
      paragraphs: [
        'A rational number is any number that can be expressed as a ratio of two integers.',
        'Decimal representations of rational numbers:',
        'When written in decimal form, every rational number exhibits one of two distinct patterns:',
        '1. Terminating decimals: These terminate after a finite number of decimal places. For example: 1/2 = 0.5, 1/4 = 0.25, 3/8 = 0.375, 2/5 = 0.4.',
        '2. Recurring decimals: These repeat an endless cycle of one or more digits. For example: 1/3 = 0.333... (or 0.̇3), 2/11 = 0.181818... (or 0.̇1̇8). You use dot notation or a horizontal bar over repeated digits to denote recurrence.',
      ],
      callouts: [
        {
          type: 'definition',
          title: 'Definition: Rational Number (ℚ)',
          content:
            'A rational number (ℚ) is any number that can be expressed as a fraction: a/b, where a and b are integers and b ≠ 0. The word "rational" originates from "ratio", helping you remember that these numbers represent a ratio of two integers.',
        },
      ],
      mathBlocks: [
        'ℚ = { a/b | a ∈ ℤ, b ∈ ℤ, b ≠ 0 }',
        'Examples of rational numbers: 1/2, -3/4, 5 = 5/1, 0 = 0/1, 0.75 = 3/4, 0.333... = 1/3',
        'All integers are rational numbers because any integer n can be written as n/1.',
      ],
    },
    {
      id: 'sec-conversion',
      heading: 'Converting decimals to fractions',
      paragraphs: [
        'Converting terminating decimals is direct: each decimal place represents a power of 10 in the denominator.',
        'For example: 10.589 = 10 + 5/10 + 8/100 + 9/1000 = 10589/1000.',
        'Converting recurring decimals requires a systematic algebraic method:',
      ],
      workedExamples: [
        {
          title: 'Worked Example 1: Converting 0.̇3 to a fraction',
          problem: 'Express the recurring decimal 0.3333... as a common fraction in simplest form a/b.',
          steps: [
            {
              stepNumber: 1,
              explanation: 'Assign a variable x to the recurring decimal:',
              mathExpression: 'Let x = 0.33333...',
            },
            {
              stepNumber: 2,
              explanation: 'Since exactly one digit repeats, multiply both sides by 10:',
              mathExpression: '10x = 3.33333...',
            },
            {
              stepNumber: 3,
              explanation: 'Subtract the first equation from the second equation to cancel the repeating infinite tail:',
              mathExpression: '10x - x = 3.33333... - 0.33333...  ⟹  9x = 3',
            },
            {
              stepNumber: 4,
              explanation: 'Solve for x and simplify the fraction to lowest terms:',
              mathExpression: 'x = 3/9 = 1/3',
            },
          ],
          conclusion: 'Therefore, 0.̇3 = 1/3.',
        },
        {
          title: 'Worked Example 2: Converting 1.4̇2̇7 to a fraction',
          problem: 'Convert the decimal 1.4272727... into a common fraction a/b where a, b ∈ ℤ.',
          steps: [
            {
              stepNumber: 1,
              explanation: 'Let x equal the number:',
              mathExpression: 'x = 1.4272727...',
            },
            {
              stepNumber: 2,
              explanation: 'Multiply by 10 so that only the recurring digits follow the decimal point:',
              mathExpression: '10x = 14.272727...',
            },
            {
              stepNumber: 3,
              explanation: 'Since two digits (27) repeat, multiply equation (1) by 1000:',
              mathExpression: '1000x = 1427.272727...',
            },
            {
              stepNumber: 4,
              explanation: 'Subtract the two equations:',
              mathExpression: '1000x - 10x = 1427.2727... - 14.2727...  ⟹  990x = 1413',
            },
            {
              stepNumber: 5,
              explanation: 'Divide and reduce:',
              mathExpression: 'x = 1413 / 990 = 157 / 110',
            },
          ],
          conclusion: 'Therefore, 1.4̇2̇7 = 157/110.',
        },
      ],
    },
    {
      id: 'sec-irrational',
      heading: 'Irrational numbers',
      paragraphs: [
        'An irrational number (ℚ\') cannot be expressed as a ratio of two integers. When written in decimal notation, irrational numbers continue indefinitely without repeating any fixed pattern (non-terminating, non-recurring decimals).',
        'Famous examples include π ≈ 3.14159265..., Euler\'s constant e ≈ 2.71828..., and roots of non-perfect squares such as √2 ≈ 1.4142..., √3 ≈ 1.7320..., and √5.',
      ],
      workedExamples: [
        {
          title: 'Worked Example 3: Classifying numbers into sets',
          problem: 'Classify each of the following: (a) π, (b) 1.4, (c) √(-16), (d) √25.',
          steps: [
            {
              stepNumber: 1,
              explanation: 'Item (a) π: Non-terminating, non-recurring decimal.',
              mathExpression: 'π ∈ ℝ, π ∈ ℚ\' (Irrational number)',
            },
            {
              stepNumber: 2,
              explanation: 'Item (b) 1.4: Terminating decimal = 14/10 = 7/5.',
              mathExpression: '1.4 ∈ ℚ, 1.4 ∈ ℝ (Rational number)',
            },
            {
              stepNumber: 3,
              explanation: 'Item (c) √(-16): Square root of a negative quantity.',
              mathExpression: '√(-16) ∉ ℝ (Non-real / Imaginary)',
            },
            {
              stepNumber: 4,
              explanation: 'Item (d) √25 = 5: Positive integer.',
              mathExpression: '√25 = 5 ∈ ℕ, ℕ₀, ℤ, ℚ, ℝ (Natural, Whole, Integer, Rational, Real)',
            },
          ],
        },
      ],
    },
  ],
  keyPoints: [
    'The real number system is organised as a hierarchy: ℕ ⊂ ℕ₀ ⊂ ℤ ⊂ ℚ ⊂ ℝ, with irrational numbers (ℚ\') completing ℝ.',
    'Rational numbers (ℚ) can be written as a fraction a/b (b ≠ 0). As decimals, they either terminate or recur endlessly.',
    'Irrational numbers (ℚ\') cannot be written as fractions; their decimals are non-terminating and non-recurring (e.g. π, √2, √7).',
    'Non-real numbers include square roots of negative numbers (√-k, k > 0) and division by zero.',
    'To convert recurring decimals to fractions: let x = decimal, multiply by powers of 10 to align repeating digits, subtract to cancel recurrence, and simplify.',
  ],
};

// -------------------------------------------------------------
// RICH SUBTOPIC: The Mid-Point Theorem (Euclidean Geometry)
// Exact match with SimpleStudy structure, typography & diagram
// -------------------------------------------------------------
export const MIDPOINT_THEOREM_NOTE: RichSubtopicContent = {
  subtopicId: 'midpoint_theorem',
  subtopicTitle: 'The Mid-Point Theorem',
  subjectId: 'math',
  subjectName: 'Mathematics',
  paperNumber: 2,
  topicId: 'euclidean_geom',
  topicTitle: 'Euclidean Geometry',
  quizTopicName: 'The Mid-Point Theorem',
  introCallout: {
    type: 'important',
    title: 'Important',
    content:
      'Definition: The mid-point theorem states that the line joining the mid-points of two sides of a triangle is parallel to the third side and equal to half the length of the third side.',
  },
  sections: [
    {
      id: 'sec-definition-and-diagram',
      heading: 'What is the mid-point theorem?',
      paragraphs: [
        'The mid-point theorem is one of the most important theorems in Euclidean geometry. It describes a special relationship that exists when you connect the mid-points of two sides of any triangle.',
      ],
      callouts: [
        {
          type: 'important',
          title: 'Important',
          content:
            'Definition: The mid-point theorem states that the line joining the mid-points of two sides of a triangle is parallel to the third side and equal to half the length of the third side.',
        },
      ],
      diagramType: 'midpoint_theorem_triangle',
    },
    {
      id: 'sec-formal-statement',
      heading: 'Geometric statement & notation',
      paragraphs: [
        'Consider triangle ABC where D is the midpoint of side AB and E is the midpoint of side AC.',
        'Whenever this condition is met, two direct and powerful conclusions immediately hold true simultaneously:',
      ],
      mathBlocks: [
        'DE ∥ BC \\quad [\\text{Reason: Midpt. Theorem}]',
        'DE = \\frac{1}{2} BC \\quad \\text{or} \\quad BC = 2 \\cdot DE \\quad [\\text{Reason: Midpt. Theorem}]',
      ],
      callouts: [
        {
          type: 'note',
          title: 'Exam Reason in CAPS Marking Guidelines',
          content:
            'In South African DBE Grade 10-12 examinations, the only officially accepted reason written in brackets is "[Midpt. Theorem]" or "[Midpoint Theorem]". Do not write "midpoint of triangle" or informal abbreviations.',
        },
      ],
    },
    {
      id: 'sec-converse',
      heading: 'The Converse of the Mid-Point Theorem',
      paragraphs: [
        'The converse is equally important in geometric deductions and circle geometry proofs:',
        'A straight line drawn through the midpoint of one side of a triangle, parallel to a second side, bisects the third side.',
        'In triangle ABC, if D is the midpoint of AB (AD = DB) and line DE is parallel to BC (DE ∥ BC), then E must be the midpoint of AC (AE = EC), and DE = ½ BC.',
      ],
      callouts: [
        {
          type: 'note',
          title: 'Converse Exam Reason',
          content:
            'When using this result to prove that a point is a midpoint, the required exam reason is "[Converse Midpt. Theorem]" or "[line through midpt. ∥ to 2nd side]".',
        },
      ],
    },
    {
      id: 'sec-worked-example',
      heading: 'Worked examination example (CAPS Paper 2)',
      paragraphs: [
        'Examine how to write a full-mark geometric deduction using statements and reasons:',
      ],
      workedExamples: [
        {
          title: 'CAPS Euclidean Geometry Application',
          problem:
            'In triangle ABC, D is the midpoint of AB and E is the midpoint of AC. The length of BC is 24 cm, and angle ABC = 62°. Determine: (a) The length of DE, (b) The magnitude of angle ADE with geometric reasons.',
          steps: [
            {
              stepNumber: 1,
              explanation: 'Calculate the length of segment DE:',
              mathExpression: 'DE = \\frac{1}{2} BC = \\frac{1}{2}(24\\text{ cm}) = 12\\text{ cm} \\quad [\\text{Midpt. Theorem}]',
            },
            {
              stepNumber: 2,
              explanation: 'Deduce parallel relationship between DE and BC:',
              mathExpression: 'DE ∥ BC \\quad [\\text{Midpt. Theorem}]',
            },
            {
              stepNumber: 3,
              explanation: 'Determine angle ADE using corresponding angles on parallel lines:',
              mathExpression: '∠ADE = ∠ABC = 62° \\quad [\\text{corr. } ∠\\text{s}, DE ∥ BC]',
            },
          ],
          conclusion:
            'Always state both the geometric conclusion and the precise CAPS reason in square brackets.',
        },
      ],
      callouts: [
        {
          type: 'important',
          title: 'Common Exam Trap',
          content:
            'Learners often state that DE ∥ BC without first establishing or stating that D and E are both midpoints. Ensure the midpoint condition is explicitly given or proven before citing the Midpoint Theorem.',
        },
      ],
    },
  ],
  keyPoints: [
    'The mid-point theorem joins the midpoints of two sides of any triangle.',
    'The line segment is parallel to the third side: DE ∥ BC.',
    'The segment length is half the third side: DE = ½ BC (or BC = 2·DE).',
    'Converse: A line through the midpoint of one side parallel to the base bisects the other side.',
    'Required CAPS exam reasons: [Midpt. Theorem] and [Converse Midpt. Theorem].',
  ],
};

// -------------------------------------------------------------
// ALL ENROLLED SUBJECTS UNITS DATA
// -------------------------------------------------------------
export const ENROLLED_SUBJECTS_UNITS: Record<string, SubjectUnitsData> = {
  math: {
    subjectId: 'math',
    subjectName: 'Mathematics',
    code: 'MATH',
    icon: 'Calculator',
    units: {
      paper1: {
        paperNumber: 1,
        name: 'Paper 1',
        completionPercentage: 35,
        topics: [
          {
            id: 'alg_exp',
            title: 'Algebraic Expressions',
            completionPercentage: 57,
            subtopics: [
              {
                id: 'real_rational_irrational',
                title: 'Real, Rational, and Irrational Numbers',
                completed: true,
                content: REAL_RATIONAL_IRRATIONAL_NOTE,
              },
              {
                id: 'rounding_off',
                title: 'Rounding Off',
                completed: true,
              },
              {
                id: 'estimating_surds',
                title: 'Estimating Surds',
                completed: true,
              },
              {
                id: 'products',
                title: 'Products',
                completed: true,
              },
              {
                id: 'factorisation',
                title: 'Factorisation',
                completed: true,
              },
              {
                id: 'simplification_fractions',
                title: 'Simplification of Fractions',
                completed: true,
              },
              {
                id: 'summary',
                title: 'Summary',
                completed: false,
              },
            ],
          },
          {
            id: 'exponents',
            title: 'Exponents',
            completionPercentage: 25,
            subtopics: [
              { id: 'exp_laws', title: 'Exponent Laws', completed: true },
              { id: 'rational_exp', title: 'Rational Exponents & Surds', completed: false },
              { id: 'exp_equations', title: 'Exponential Equations', completed: false },
              { id: 'exp_summary', title: 'Summary', completed: false },
            ],
          },
          {
            id: 'number_patterns',
            title: 'Number Patterns',
            completionPercentage: 0,
            subtopics: [
              { id: 'linear_seq', title: 'Linear Sequences & Common Difference', completed: false },
              { id: 'nth_term', title: 'Determining the General Rule Tn', completed: false },
              { id: 'patterns_summary', title: 'Summary', completed: false },
            ],
          },
          {
            id: 'equations_inequalities',
            title: 'Equations and Inequalities',
            completionPercentage: 0,
            subtopics: [
              { id: 'linear_eq', title: 'Linear Equations', completed: false },
              { id: 'quadratic_eq', title: 'Quadratic Equations by Factorisation', completed: false },
              { id: 'simultaneous_eq', title: 'Simultaneous Linear Equations', completed: false },
              { id: 'literal_eq', title: 'Literal Equations (Changing the Subject)', completed: false },
              { id: 'inequalities', title: 'Linear Inequalities and Interval Notation', completed: false },
            ],
          },
          {
            id: 'functions',
            title: 'Functions',
            completionPercentage: 0,
            subtopics: [
              { id: 'linear_func', title: 'Straight Line: y = mx + c', completed: false },
              { id: 'parabola', title: 'Parabola: y = ax² + q', completed: false },
              { id: 'hyperbola', title: 'Hyperbola: y = a/x + q', completed: false },
              { id: 'exp_func', title: 'Exponential Graph: y = abˣ + q', completed: false },
            ],
          },
          {
            id: 'finance_growth',
            title: 'Finance and Growth',
            completionPercentage: 0,
            subtopics: [
              { id: 'simple_interest', title: 'Simple Interest & Hire Purchase', completed: false },
              { id: 'compound_interest', title: 'Compound Interest Formula', completed: false },
              { id: 'inflation_fx', title: 'Inflation and Foreign Exchange', completed: false },
            ],
          },
        ],
      },
      paper2: {
        paperNumber: 2,
        name: 'Paper 2',
        completionPercentage: 75,
        topics: [
          {
            id: 'trigonometry',
            title: 'Trigonometry',
            completionPercentage: 80,
            subtopics: [
              { id: 'trig_ratios', title: 'Trigonometric Ratios (sin, cos, tan)', completed: true },
              { id: 'special_angles', title: 'Special Angles (0°, 30°, 45°, 60°, 90°)', completed: true },
              { id: 'solving_triangles', title: 'Solving 2D Right-Angled Triangles', completed: true },
              { id: 'trig_graphs', title: 'Basic Trigonometric Graphs', completed: false },
            ],
          },
          {
            id: 'euclidean_geom',
            title: 'Euclidean Geometry',
            completionPercentage: 0,
            subtopics: [
              { id: 'overview_euclidean', title: 'Overview of Euclidean Geometry', completed: false },
              { id: 'triangles', title: 'Triangles', completed: false },
              { id: 'quadrilaterals', title: 'Quadrilaterals', completed: false },
              {
                id: 'midpoint_theorem',
                title: 'The Midpoint Theorem',
                completed: false,
                content: MIDPOINT_THEOREM_NOTE,
              },
              { id: 'summary', title: 'Summary', completed: false },
              { id: 'proofs_conjectures', title: 'Proofs and Conjectures', completed: false },
            ],
          },
          {
            id: 'analytical_geom',
            title: 'Analytical Geometry',
            completionPercentage: 70,
            subtopics: [
              { id: 'dist_formula', title: 'Distance Formula', completed: true },
              { id: 'grad_formula', title: 'Gradient and Parallel/Perpendicular Lines', completed: true },
              { id: 'midpt_formula', title: 'Midpoint Formula', completed: true },
            ],
          },
          {
            id: 'measurement',
            title: 'Measurements',
            completionPercentage: 85,
            subtopics: [
              { id: 'surface_area', title: 'Surface Area of Right Prisms & Cylinders', completed: true },
              { id: 'volume', title: 'Volume Calculations & Unit Conversion', completed: true },
            ],
          },
          {
            id: 'statistics',
            title: 'Statistics',
            completionPercentage: 90,
            subtopics: [
              { id: 'measures_center', title: 'Mean, Median, Mode & Quartiles', completed: true },
              { id: 'box_whisker', title: 'Five-Number Summary & Box Plots', completed: true },
            ],
          },
          {
            id: 'probability',
            title: 'Probability',
            completionPercentage: 65,
            subtopics: [
              { id: 'prob_scale', title: 'Theoretical vs Relative Frequency', completed: true },
              { id: 'venn_prob', title: 'Venn Diagrams & Mutually Exclusive Events', completed: false },
            ],
          },
        ],
      },
    },
  },
  lfsc: {
    subjectId: 'lfsc',
    subjectName: 'Life Sciences',
    code: 'LFSC',
    icon: 'Dna',
    units: {
      paper1: {
        paperNumber: 1,
        name: 'Paper 1',
        completionPercentage: 20,
        topics: [
          {
            id: 'intro_life_sciences',
            title: 'Introduction to Life Sciences',
            completionPercentage: 20,
            subtopics: [
              { id: 'overview_lfsc', title: 'Overview of Life Sciences', completed: true },
              { id: 'how_science_works', title: 'How Science Works (Scientific Method)', completed: false },
              { id: 'biological_drawings', title: 'Biological Drawings, Diagrams, and Tables', completed: false },
              { id: 'how_to_draw_graphs', title: 'How to Draw Graphs in Science', completed: false },
              { id: 'math_skills_safety', title: 'Mathematical Skills and Lab Safety Procedures', completed: false },
            ],
          },
          {
            id: 'life_molecular_cellular',
            title: 'Life at Molecular, Cellular, and Tissue Level',
            completionPercentage: 0,
            subtopics: [
              { id: 'molecules_for_life', title: 'Molecules for Life (Inorganic & Organic)', completed: false },
              { id: 'cell_structure', title: 'Cell Structure and Organelles', completed: false },
              { id: 'mitosis', title: 'Cell Division: Mitosis', completed: false },
              { id: 'plant_animal_tissues', title: 'Plant and Animal Tissues', completed: false },
            ],
          },
          {
            id: 'life_processes',
            title: 'Life Processes in Plants and Animals',
            completionPercentage: 25,
            subtopics: [
              { id: 'support_plants', title: 'Support and Transport Systems in Plants', completed: true },
              { id: 'human_skeleton', title: 'Human Support System: The Skeleton', completed: false },
            ],
          },
        ],
      },
      paper2: {
        paperNumber: 2,
        name: 'Paper 2',
        completionPercentage: 64,
        topics: [
          {
            id: 'environmental_studies',
            title: 'Environmental Studies & Biomes',
            completionPercentage: 50,
            subtopics: [
              { id: 'biosphere_biomes', title: 'Biosphere to Ecosystems: South African Biomes', completed: true },
              { id: 'energy_flow', title: 'Energy Flow in Ecosystems & Nutrient Cycles', completed: false },
            ],
          },
          {
            id: 'biodiversity_classification',
            title: 'Biodiversity and Classification',
            completionPercentage: 75,
            subtopics: [
              { id: 'principles_classification', title: 'Five Kingdom Classification System', completed: true },
              { id: 'history_life_earth', title: 'History of Life on Earth & Fossil Formations', completed: true },
            ],
          },
        ],
      },
    },
  },
  phsc: {
    subjectId: 'phsc',
    subjectName: 'Physical Sciences',
    code: 'PHSC',
    icon: 'Atom',
    units: {
      paper1: {
        paperNumber: 1,
        name: 'Paper 1 (Physics)',
        completionPercentage: 45,
        topics: [
          {
            id: 'vectors_motion',
            title: 'Vectors & Motion in 1D',
            completionPercentage: 60,
            subtopics: [
              { id: 'vectors_scalars', title: 'Vectors vs Scalars & Resultants', completed: true },
              { id: 'kinematics_eq', title: 'Uniform Acceleration & Equations of Motion', completed: true },
              { id: 'motion_graphs', title: 'Position-Time and Velocity-Time Graphs', completed: false },
            ],
          },
          {
            id: 'energy_mechanics',
            title: 'Energy & Mechanical Systems',
            completionPercentage: 40,
            subtopics: [
              { id: 'potential_kinetic', title: 'Gravitational Potential & Kinetic Energy', completed: true },
              { id: 'conservation_mech', title: 'Conservation of Mechanical Energy', completed: false },
            ],
          },
          {
            id: 'electric_circuits',
            title: 'Electric Circuits',
            completionPercentage: 30,
            subtopics: [
              { id: 'current_voltage', title: 'Potential Difference, Current & Charge', completed: true },
              { id: 'ohms_law', title: 'Resistance and Ohm\'s Law in Series/Parallel', completed: false },
            ],
          },
        ],
      },
      paper2: {
        paperNumber: 2,
        name: 'Paper 2 (Chemistry)',
        completionPercentage: 55,
        topics: [
          {
            id: 'matter_materials',
            title: 'Matter and Materials',
            completionPercentage: 70,
            subtopics: [
              { id: 'states_matter', title: 'States of Matter & Kinetic Molecular Theory', completed: true },
              { id: 'atomic_model', title: 'Atomic Structure, Isotopes & Electron Config', completed: true },
              { id: 'periodic_table', title: 'Periodic Table & Periodicity Trends', completed: false },
            ],
          },
          {
            id: 'chemical_bonding',
            title: 'Chemical Bonding & Structure',
            completionPercentage: 50,
            subtopics: [
              { id: 'covalent_ionic', title: 'Covalent, Ionic, and Metallic Bonding', completed: true },
              { id: 'mole_concept', title: 'Representing Chemical Change & The Mole', completed: false },
            ],
          },
        ],
      },
    },
  },
  eng: {
    subjectId: 'eng',
    subjectName: 'English FAL',
    code: 'ENGL',
    icon: 'BookOpen',
    units: {
      paper1: {
        paperNumber: 1,
        name: 'Paper 1 (Language)',
        completionPercentage: 50,
        topics: [
          {
            id: 'comprehension',
            title: 'Comprehension & Text Analysis',
            completionPercentage: 60,
            subtopics: [
              { id: 'reading_skills', title: 'Skimming, Scanning & Inferential Meaning', completed: true },
              { id: 'visual_literacy', title: 'Cartoons, Advertising & Visual Texts', completed: true },
            ],
          },
          {
            id: 'summary_writing',
            title: 'Summary Writing',
            completionPercentage: 75,
            subtopics: [
              { id: 'extracting_facts', title: 'Extracting 7 Key Facts from Source Text', completed: true },
              { id: 'drafting_summary', title: 'Point-Form 70-Word Final Draft', completed: true },
            ],
          },
          {
            id: 'language_structures',
            title: 'Language Structures & Conventions',
            completionPercentage: 40,
            subtopics: [
              { id: 'parts_of_speech', title: 'Parts of Speech & Subject-Verb Concord', completed: true },
              { id: 'active_passive', title: 'Active and Passive Voice', completed: false },
              { id: 'direct_indirect', title: 'Direct and Reported Speech', completed: false },
            ],
          },
        ],
      },
      paper2: {
        paperNumber: 2,
        name: 'Paper 2 (Literature)',
        completionPercentage: 30,
        topics: [
          {
            id: 'prescribed_poetry',
            title: 'Prescribed Poetry Analysis',
            completionPercentage: 40,
            subtopics: [
              { id: 'poetic_devices', title: 'Figures of Speech & Imagery in CAPS Poems', completed: true },
              { id: 'tone_theme', title: 'Tone, Mood, Stanza Structure & Diction', completed: false },
            ],
          },
          {
            id: 'novel_drama',
            title: 'Novel & Drama Studies',
            completionPercentage: 20,
            subtopics: [
              { id: 'character_plot', title: 'Character Analysis & Narrative Arc', completed: true },
              { id: 'contextual_answers', title: 'Structuring Contextual Exam Answers', completed: false },
            ],
          },
        ],
      },
    },
  },
  lo: {
    subjectId: 'lo',
    subjectName: 'Life Orientation',
    code: 'LIFE',
    icon: 'HeartHandshake',
    units: {
      paper1: {
        paperNumber: 1,
        name: 'Common Assessment Task (CAT)',
        completionPercentage: 40,
        topics: [
          {
            id: 'dev_self',
            title: 'Development of the Self in Society',
            completionPercentage: 50,
            subtopics: [
              { id: 'self_awareness', title: 'Self-Awareness, Self-Esteem & Personal Growth', completed: true },
              { id: 'conflict_resolution', title: 'Conflict Resolution & Emotional Well-Being', completed: false },
            ],
          },
          {
            id: 'citizenship',
            title: 'Democracy and Human Rights',
            completionPercentage: 40,
            subtopics: [
              { id: 'constitution_sa', title: 'The South African Constitution & Bill of Rights', completed: true },
              { id: 'discrimination', title: 'Addressing Discrimination and Human Rights Violations', completed: false },
            ],
          },
          {
            id: 'careers',
            title: 'Careers and Career Choices',
            completionPercentage: 30,
            subtopics: [
              { id: 'nsc_requirements', title: 'NSC Admission Requirements & APS Score Calculations', completed: true },
              { id: 'career_fields', title: 'Career Fields, Tertiary Options & Funding (NSFAS)', completed: false },
            ],
          },
        ],
      },
      paper2: {
        paperNumber: 2,
        name: 'Physical Education & Practical',
        completionPercentage: 60,
        topics: [
          {
            id: 'pet_fitness',
            title: 'Physical Education Task (PET)',
            completionPercentage: 60,
            subtopics: [
              { id: 'fitness_plan', title: 'Designing a Personal Fitness and Lifestyle Plan', completed: true },
              { id: 'safety_recreation', title: 'Safety in Outdoor and Recreational Activities', completed: true },
            ],
          },
        ],
      },
    },
  },
  cat: {
    subjectId: 'cat',
    subjectName: 'Computer Applications Technology',
    code: 'CATP',
    icon: 'Laptop',
    units: {
      paper1: {
        paperNumber: 1,
        name: 'Paper 1 (Practical)',
        completionPercentage: 65,
        topics: [
          {
            id: 'word_processing',
            title: 'Word Processing Mastery',
            completionPercentage: 80,
            subtopics: [
              { id: 'formatting_styles', title: 'Styles, Multi-level Lists & Section Breaks', completed: true },
              { id: 'referencing_toc', title: 'Table of Contents, Captions and Citations', completed: true },
            ],
          },
          {
            id: 'spreadsheets_excel',
            title: 'Spreadsheets (Excel)',
            completionPercentage: 70,
            subtopics: [
              { id: 'formulas_basic', title: 'SUM, AVERAGE, MIN, MAX, COUNT, COUNTA', completed: true },
              { id: 'logical_func', title: 'Decision Making: Simple and Nested IF Functions', completed: true },
              { id: 'charts_graphs', title: 'Creating and Customising Charts in Excel', completed: false },
            ],
          },
          {
            id: 'databases_access',
            title: 'Databases (Access)',
            completionPercentage: 45,
            subtopics: [
              { id: 'table_design', title: 'Table Design, Data Types & Primary Keys', completed: true },
              { id: 'simple_queries', title: 'Query Criteria and Calculations', completed: false },
            ],
          },
        ],
      },
      paper2: {
        paperNumber: 2,
        name: 'Paper 2 (Theory)',
        completionPercentage: 50,
        topics: [
          {
            id: 'system_tech',
            title: 'System Technologies & Hardware',
            completionPercentage: 60,
            subtopics: [
              { id: 'hardware_cycle', title: 'Input, Processing, Output and Storage Devices', completed: true },
              { id: 'software_os', title: 'System Software vs Application Software', completed: true },
            ],
          },
          {
            id: 'network_tech',
            title: 'Network Technologies',
            completionPercentage: 40,
            subtopics: [
              { id: 'networks_lan_wan', title: 'PAN, LAN, WLAN and WAN Topologies', completed: true },
              { id: 'internet_security', title: 'Malware, Phishing & Safe Computing Practices', completed: false },
            ],
          },
        ],
      },
    },
  },
};

/**
 * Helper to retrieve rich subtopic notes.
 * If exact match exists, returns the dedicated rich note.
 * Otherwise creates a structured CAPS revision note adhering strictly to the SimpleStudy design specifications.
 */
export function getSubtopicContent(
  subjectId: string,
  topicId: string,
  subtopicId: string,
  grade: GradeLevel = 10
): RichSubtopicContent {
  // Check predefined high-yield rich notes first
  if (subtopicId === 'real_rational_irrational') {
    return REAL_RATIONAL_IRRATIONAL_NOTE;
  }
  if (subtopicId === 'midpoint_theorem') {
    return MIDPOINT_THEOREM_NOTE;
  }
  if (subtopicId === 'quadratic_patterns' || subtopicId === 'general_rule_quadratic') {
    return QUADRATIC_PATTERNS_NOTE;
  }
  if (subtopicId === 'circle_theorems_centre' || subtopicId === 'circle_theorems_angles') {
    return CIRCLE_GEOMETRY_NOTE;
  }
  if (subtopicId === 'calculus_first_principles') {
    return CALCULUS_FIRST_PRINCIPLES_NOTE;
  }
  if (subtopicId === 'momentum_impulse') {
    return MOMENTUM_IMPULSE_NOTE;
  }
  if (subtopicId === 'dna_replication' || subtopicId === 'protein_synthesis') {
    return DNA_CODE_OF_LIFE_NOTE;
  }

  // Look up topic and subtopic metadata for the active grade
  const subjectData = getSubjectUnitsForGrade(subjectId, grade);
  
  let targetTopic: TopicUnit | undefined;
  let targetSubtopic: SubtopicMeta | undefined;
  let targetPaper: 1 | 2 = 1;

  for (const paperKey of ['paper1', 'paper2'] as const) {
    const paper = subjectData.units[paperKey];
    for (const t of paper.topics) {
      if (t.id === topicId) {
        targetTopic = t;
        targetPaper = paper.paperNumber;
        targetSubtopic = t.subtopics.find((s) => s.id === subtopicId);
        break;
      }
      const foundSub = t.subtopics.find((s) => s.id === subtopicId);
      if (foundSub) {
        targetTopic = t;
        targetPaper = paper.paperNumber;
        targetSubtopic = foundSub;
        break;
      }
    }
    if (targetTopic && targetSubtopic) break;
  }

  const topicTitle = targetTopic?.title || 'Core Curriculum Topic';
  const subtopicTitle = targetSubtopic?.title || 'Subtopic Study Notes';
  const term = targetTopic?.term || 1;
  const atpWeeks = targetTopic?.atpWeeks || `Term ${term}`;

  return {
    subtopicId,
    subtopicTitle,
    subjectId: subjectData.subjectId,
    subjectName: subjectData.subjectName,
    paperNumber: targetPaper,
    grade,
    term,
    atpWeeks,
    topicId: targetTopic?.id || topicId,
    topicTitle,
    quizTopicName: subtopicTitle,
    introCallout: {
      type: 'note',
      title: `CAPS Grade ${grade} ATP Overview (${atpWeeks})`,
      content: `In this section of Grade ${grade} ${subjectData.subjectName} (${topicTitle}), we explore ${subtopicTitle}. Mastery of this module is required for ${targetPaper === 1 ? 'Paper 1' : 'Paper 2'} examinations under the South African Department of Basic Education Curriculum and Assessment Policy Statement (CAPS).`,
    },
    sections: [
      {
        id: 'sec-core-concepts',
        heading: `1. Fundamental concepts: ${subtopicTitle}`,
        paragraphs: [
          `Understanding ${subtopicTitle} forms an essential component of the Grade ${grade} CAPS curriculum scheduled for ${atpWeeks}. Learners are expected to demonstrate conceptual clarity, accurate algebraic or scientific notation, and procedural fluency when answering exam questions.`,
          `Key definitions and formulas must be mastered. Pay close attention to standard exam rubrics, units, and marking criteria commonly used in DBE NSC examinations.`,
        ],
        callouts: [
          {
            type: 'note',
            title: 'Exam Technique Tip',
            content:
              'Always show your working step-by-step. In South African matric and provincial marking guidelines, method marks (M) are awarded for valid intermediate steps, formula substitution, and final statements with correct units.',
          },
        ],
      },
      {
        id: 'sec-worked-example',
        heading: '2. Worked examination problem',
        paragraphs: [
          'Examine the following authentic CAPS-aligned problem and the step-by-step solution methodology below:',
        ],
        workedExamples: [
          {
            title: `Grade ${grade} Exam Example: ${subtopicTitle}`,
            problem: `Apply the principles of ${subtopicTitle} to determine the solution and state any key deductions or restrictions.`,
            steps: [
              {
                stepNumber: 1,
                explanation: 'Identify given parameters and write down the relevant CAPS formula or governing law:',
                mathExpression: 'State known variables and write out standard governing relation.',
              },
              {
                stepNumber: 2,
                explanation: 'Substitute known values and execute mathematical or scientific deduction:',
                mathExpression: 'Intermediate step showing mathematical or scientific deduction.',
              },
              {
                stepNumber: 3,
                explanation: 'Simplify completely and state the final result with appropriate units or notation:',
                mathExpression: 'Final verified answer matching DBE memo criteria.',
              },
            ],
            conclusion: 'Always verify units, signs, and rounding off according to the exam instructions.',
          },
        ],
        callouts: [
          {
            type: 'important',
            title: 'Common Learner Mistake',
            content:
              'Careless sign errors, premature decimal rounding, or missing units are the most common source of lost marks on this topic. Round only in your final step unless otherwise specified.',
          },
        ],
      },
    ],
    keyPoints: [
      `Master definitions and formulas related to ${subtopicTitle}.`,
      'Work through past exam papers to familiarize yourself with how examiners frame these questions.',
      'Check answers against official Department of Basic Education marking memorandums.',
      `Ensure full alignment with the Grade ${grade} Annual Teaching Plan (${atpWeeks}).`,
    ],
  };
}

