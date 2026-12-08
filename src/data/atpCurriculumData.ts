import { GradeLevel, TermNumber } from '../types/index';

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
  term?: TermNumber;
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
  term: TermNumber;
  atpWeeks: string;
  paperNumber: 1 | 2;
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
  grade: GradeLevel;
  units: {
    paper1: PaperUnit;
    paper2: PaperUnit;
  };
}

// ============================================================================
// GRADE 10 CAPS CURRICULUM (ATP ORDERED)
// ============================================================================
const GRADE_10_MATH: SubjectUnitsData = {
  subjectId: 'math',
  subjectName: 'Mathematics',
  code: 'MATH',
  icon: 'Calculator',
  grade: 10,
  units: {
    paper1: {
      paperNumber: 1,
      name: 'Paper 1 (Algebra, Patterns, Functions & Finance)',
      completionPercentage: 45,
      topics: [
        {
          id: 'alg_exp',
          title: 'Algebraic Expressions',
          completionPercentage: 60,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 1–3',
          paperNumber: 1,
          subtopics: [
            { id: 'real_rational_irrational', title: 'The Real Number System', completed: true },
            { id: 'rounding_off', title: 'Rounding Off & Significant Digits', completed: true },
            { id: 'estimating_surds', title: 'Estimating Surds between Integers', completed: true },
            { id: 'products', title: 'Products of Binomials & Trinomials', completed: true },
            { id: 'factorisation', title: 'Factorisation (Grouping & Trinomials)', completed: true },
            { id: 'simplification_fractions', title: 'Simplification of Algebraic Fractions', completed: false },
          ],
        },
        {
          id: 'exponents_g10',
          title: 'Exponents & Surds',
          completionPercentage: 35,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 4–5',
          paperNumber: 1,
          subtopics: [
            { id: 'exp_laws', title: 'Laws of Exponents with Integer Powers', completed: true },
            { id: 'rational_exp', title: 'Rational Exponents and Radical Form', completed: false },
            { id: 'exp_equations', title: 'Solving Exponential Equations', completed: false },
          ],
        },
        {
          id: 'number_patterns_g10',
          title: 'Number Patterns',
          completionPercentage: 20,
          term: 1,
          atpWeeks: 'Term 1 • Week 6',
          paperNumber: 1,
          subtopics: [
            { id: 'linear_seq', title: 'Linear Number Patterns (Constant Difference)', completed: true },
            { id: 'nth_term', title: 'Determining the General Rule Tn = dn + c', completed: false },
          ],
        },
        {
          id: 'equations_inequalities_g10',
          title: 'Equations & Inequalities',
          completionPercentage: 40,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 7–9',
          paperNumber: 1,
          subtopics: [
            { id: 'linear_eq', title: 'Linear Equations & Literal Equations', completed: true },
            { id: 'quadratic_fact', title: 'Quadratic Equations by Factorisation', completed: true },
            { id: 'simultaneous_lin', title: 'Simultaneous Linear Equations in Two Unknowns', completed: false },
            { id: 'inequalities_num_line', title: 'Linear Inequalities & Interval Notation', completed: false },
          ],
        },
        {
          id: 'functions_graphs_g10',
          title: 'Functions & Graphs',
          completionPercentage: 30,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 1–5',
          paperNumber: 1,
          subtopics: [
            { id: 'linear_func', title: 'Straight Line: y = mx + c', completed: true },
            { id: 'parabola_g10', title: 'Parabola: y = ax² + q', completed: true },
            { id: 'hyperbola_g10', title: 'Hyperbola: y = a/x + q', completed: false },
            { id: 'exponential_g10', title: 'Exponential Graph: y = abˣ + q', completed: false },
            { id: 'dual_graphs', title: 'Finding Intercepts, Domain & Range', completed: false },
          ],
        },
        {
          id: 'finance_growth_g10',
          title: 'Finance & Growth',
          completionPercentage: 15,
          term: 3,
          atpWeeks: 'Term 3 • Weeks 4–6',
          paperNumber: 1,
          subtopics: [
            { id: 'simple_interest', title: 'Simple Interest & Hire Purchase', completed: true },
            { id: 'compound_interest', title: 'Compound Interest Formula A = P(1 + i)ⁿ', completed: false },
            { id: 'inflation_exchange', title: 'Inflation & Foreign Exchange Rates', completed: false },
          ],
        },
        {
          id: 'probability_g10',
          title: 'Probability',
          completionPercentage: 20,
          term: 4,
          atpWeeks: 'Term 4 • Weeks 2–3',
          paperNumber: 1,
          subtopics: [
            { id: 'prob_scale', title: 'Theoretical vs Relative Frequency', completed: true },
            { id: 'venn_prob', title: 'Venn Diagrams & Mutually Exclusive Events', completed: false },
          ],
        },
      ],
    },
    paper2: {
      paperNumber: 2,
      name: 'Paper 2 (Geometry, Trigonometry & Statistics)',
      completionPercentage: 50,
      topics: [
        {
          id: 'trig_g10',
          title: 'Trigonometry',
          completionPercentage: 45,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 10–11',
          paperNumber: 2,
          subtopics: [
            { id: 'trig_ratios', title: 'Sine, Cosine & Tangent in Right-Angled Triangles', completed: true },
            { id: 'special_angles', title: 'Special Angles (0°, 30°, 45°, 60°, 90°)', completed: true },
            { id: 'solving_triangles', title: 'Solving 2D Right-Angled Triangles', completed: false },
            { id: 'elevation_depression', title: 'Angles of Elevation and Depression', completed: false },
          ],
        },
        {
          id: 'euclidean_geom_g10',
          title: 'Euclidean Geometry',
          completionPercentage: 70,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 6–9',
          paperNumber: 2,
          subtopics: [
            { id: 'quad_properties', title: 'Properties of Parallelograms & Special Quads', completed: true },
            { id: 'midpoint_theorem', title: 'The Midpoint Theorem & Converse Proofs', completed: true },
            { id: 'geom_formal_reasons', title: 'Writing Proofs with Formal CAPS Reasons', completed: true },
          ],
        },
        {
          id: 'analytical_geom_g10',
          title: 'Analytical Geometry',
          completionPercentage: 65,
          term: 3,
          atpWeeks: 'Term 3 • Weeks 1–3',
          paperNumber: 2,
          subtopics: [
            { id: 'dist_formula', title: 'Distance Formula between Two Points', completed: true },
            { id: 'grad_formula', title: 'Gradient and Parallel/Perpendicular Lines', completed: true },
            { id: 'midpt_formula', title: 'Midpoint Formula & Cartesian Applications', completed: true },
          ],
        },
        {
          id: 'statistics_g10',
          title: 'Statistics',
          completionPercentage: 80,
          term: 3,
          atpWeeks: 'Term 3 • Weeks 7–9',
          paperNumber: 2,
          subtopics: [
            { id: 'measures_center', title: 'Mean, Median, Mode & Quartiles', completed: true },
            { id: 'box_whisker', title: 'Five-Number Summary & Box-and-Whisker Plots', completed: true },
            { id: 'grouped_data', title: 'Grouped Frequency Tables & Histograms', completed: false },
          ],
        },
        {
          id: 'measurement_g10',
          title: 'Measurement',
          completionPercentage: 60,
          term: 4,
          atpWeeks: 'Term 4 • Week 1',
          paperNumber: 2,
          subtopics: [
            { id: 'surface_area', title: 'Surface Area of Right Prisms & Cylinders', completed: true },
            { id: 'volume', title: 'Volume Calculations & Unit Conversion', completed: true },
          ],
        },
      ],
    },
  },
};

// ============================================================================
// GRADE 11 CAPS CURRICULUM (ATP ORDERED)
// ============================================================================
const GRADE_11_MATH: SubjectUnitsData = {
  subjectId: 'math',
  subjectName: 'Mathematics',
  code: 'MATH',
  icon: 'Calculator',
  grade: 11,
  units: {
    paper1: {
      paperNumber: 1,
      name: 'Paper 1 (Algebra, Patterns, Functions & Finance)',
      completionPercentage: 40,
      topics: [
        {
          id: 'exponents_surds_g11',
          title: 'Exponents & Surds',
          completionPercentage: 60,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 1–3',
          paperNumber: 1,
          subtopics: [
            { id: 'surd_simplification', title: 'Simplifying Surds & Rationalising Denominators', completed: true },
            { id: 'exp_equations_g11', title: 'Exponential Equations with Factorisation', completed: true },
            { id: 'surd_equations', title: 'Solving Equations with Surds & Checking Extraneous Roots', completed: false },
          ],
        },
        {
          id: 'equations_inequalities_g11',
          title: 'Equations & Inequalities',
          completionPercentage: 50,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 4–7',
          paperNumber: 1,
          subtopics: [
            { id: 'quadratic_formula', title: 'Quadratic Formula & Completing the Square', completed: true },
            { id: 'k_method', title: 'Equations in Quadratic Form (k-method Substitution)', completed: true },
            { id: 'quadratic_inequalities', title: 'Quadratic Inequalities on Number Lines & Parabola Method', completed: false },
            { id: 'simultaneous_nonlinear', title: 'Simultaneous Equations (One Linear, One Quadratic)', completed: false },
            { id: 'nature_of_roots', title: 'Nature of Roots: Discriminant Δ = b² - 4ac', completed: false },
          ],
        },
        {
          id: 'number_patterns_g11',
          title: 'Number Patterns (Quadratic Sequences)',
          completionPercentage: 75,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 8–9',
          paperNumber: 1,
          subtopics: [
            { id: 'quadratic_patterns', title: 'Quadratic Sequences & Constant Second Difference', completed: true },
            { id: 'general_rule_quadratic', title: 'Determining the General Rule Tn = an² + bn + c', completed: true },
            { id: 'max_min_patterns', title: 'Finding Maximum or Minimum Values in Quadratic Sequences', completed: false },
          ],
        },
        {
          id: 'functions_g11',
          title: 'Functions & Transformations',
          completionPercentage: 35,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 1–5',
          paperNumber: 1,
          subtopics: [
            { id: 'parabola_shifts', title: 'Parabola Shifts: y = a(x - p)² + q', completed: true },
            { id: 'hyperbola_shifts', title: 'Hyperbola Shifts: y = a/(x - p) + q & Asymptotes', completed: false },
            { id: 'exponential_shifts', title: 'Exponential Shifts: y = a·b^(x - p) + q', completed: false },
            { id: 'average_gradient', title: 'Average Gradient between Two Points', completed: true },
          ],
        },
        {
          id: 'finance_growth_decay_g11',
          title: 'Finance, Growth and Decay',
          completionPercentage: 20,
          term: 3,
          atpWeeks: 'Term 3 • Weeks 5–7',
          paperNumber: 1,
          subtopics: [
            { id: 'depreciation', title: 'Depreciation: Straight-line vs Reducing-balance', completed: true },
            { id: 'nominal_effective', title: 'Nominal vs Effective Interest Rates', completed: false },
            { id: 'timeline_investments', title: 'Timelines with Multiple Deposits & Withdrawals', completed: false },
          ],
        },
        {
          id: 'probability_g11',
          title: 'Probability (Venn & Tree Diagrams)',
          completionPercentage: 25,
          term: 3,
          atpWeeks: 'Term 3 • Weeks 8–10',
          paperNumber: 1,
          subtopics: [
            { id: 'independent_events', title: 'Dependent vs Independent Events P(A and B) = P(A)·P(B)', completed: true },
            { id: 'venn_3_sets', title: 'Venn Diagrams with 3 Mutually Inclusive Events', completed: false },
            { id: 'tree_contingency', title: 'Tree Diagrams & Two-way Contingency Tables', completed: false },
          ],
        },
      ],
    },
    paper2: {
      paperNumber: 2,
      name: 'Paper 2 (Geometry, Trigonometry & Statistics)',
      completionPercentage: 45,
      topics: [
        {
          id: 'analytical_geom_g11',
          title: 'Analytical Geometry (Inclination of a Line)',
          completionPercentage: 60,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 6–8',
          paperNumber: 2,
          subtopics: [
            { id: 'angle_of_inclination', title: 'Angle of Inclination: tan θ = m', completed: true },
            { id: 'equations_of_lines', title: 'Equations of Straight Lines & Intersections', completed: true },
            { id: 'parallel_perp_lines', title: 'Collinear Points, Parallel & Perpendicular Lines', completed: false },
          ],
        },
        {
          id: 'trigonometry_g11',
          title: 'Trigonometry (Identities, Reduction & Rules)',
          completionPercentage: 40,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 9–11',
          paperNumber: 2,
          subtopics: [
            { id: 'trig_identities', title: 'Fundamental Identities: tan θ and sin²θ + cos²θ = 1', completed: true },
            { id: 'reduction_formulae', title: 'Reduction Formulae & CAST Diagram in All Quadrants', completed: true },
            { id: 'general_solutions', title: 'General Solutions of Trig Equations', completed: false },
            { id: 'sine_cosine_area_rules', title: 'Sine Rule, Cosine Rule & Area Rule in 2D', completed: false },
          ],
        },
        {
          id: 'circle_geometry_g11',
          title: 'Euclidean Geometry (Circle Geometry 7 Theorems)',
          completionPercentage: 55,
          term: 3,
          atpWeeks: 'Term 3 • Weeks 1–4',
          paperNumber: 2,
          subtopics: [
            { id: 'circle_theorems_centre', title: 'Theorems 1 & 2: Center and Chords (Perpendicular Bisector)', completed: true },
            { id: 'circle_theorems_angles', title: 'Theorems 3 & 4: Angle at Center & Same Segment', completed: true },
            { id: 'circle_theorems_cyclic', title: 'Theorems 5 & 6: Cyclic Quadrilaterals (Opposite & Exterior Angles)', completed: false },
            { id: 'circle_theorems_tangents', title: 'Theorems 7 & 8: Tangent Perpendicular to Radius & Tan-Chord', completed: false },
          ],
        },
        {
          id: 'statistics_g11',
          title: 'Statistics (Ogives & Standard Deviation)',
          completionPercentage: 70,
          term: 4,
          atpWeeks: 'Term 4 • Weeks 1–3',
          paperNumber: 2,
          subtopics: [
            { id: 'ogives_cumulative', title: 'Cumulative Frequency Graphs (Ogives)', completed: true },
            { id: 'variance_std_dev', title: 'Variance and Standard Deviation Calculations', completed: true },
            { id: 'symmetric_skewed', title: 'Symmetric vs Skewed Distributions & Outliers', completed: false },
          ],
        },
      ],
    },
  },
};

// ============================================================================
// GRADE 12 CAPS CURRICULUM (ATP ORDERED - MATRIC NSC)
// ============================================================================
const GRADE_12_MATH: SubjectUnitsData = {
  subjectId: 'math',
  subjectName: 'Mathematics',
  code: 'MATH',
  icon: 'Calculator',
  grade: 12,
  units: {
    paper1: {
      paperNumber: 1,
      name: 'Paper 1 (Algebra, Sequences, Calculus & Financial Maths)',
      completionPercentage: 55,
      topics: [
        {
          id: 'sequences_series_g12',
          title: 'Sequences & Series',
          completionPercentage: 80,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 1–3',
          paperNumber: 1,
          subtopics: [
            { id: 'arithmetic_seq_series', title: 'Arithmetic Sequences & Sum of Series: Sn = n/2[2a + (n-1)d]', completed: true },
            { id: 'geometric_seq_series', title: 'Geometric Sequences & Sum of Series: Sn = a(rⁿ - 1)/(r - 1)', completed: true },
            { id: 'sum_to_infinity', title: 'Convergent Geometric Series & Sum to Infinity: S∞ = a/(1 - r)', completed: true },
            { id: 'sigma_notation', title: 'Sigma Notation (∑) & Problem Solving', completed: false },
          ],
        },
        {
          id: 'functions_inverses_g12',
          title: 'Functions & Inverses',
          completionPercentage: 65,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 4–6',
          paperNumber: 1,
          subtopics: [
            { id: 'one_to_one_inverses', title: 'One-to-one vs Many-to-one Relations & Inverses f⁻¹(x)', completed: true },
            { id: 'parabola_restricted_domain', title: 'Restricting the Domain of Parabolas for Inverses', completed: true },
            { id: 'logarithmic_functions', title: 'Exponential & Logarithmic Functions: y = bˣ and y = log_b(x)', completed: false },
          ],
        },
        {
          id: 'differential_calculus_g12',
          title: 'Differential Calculus',
          completionPercentage: 70,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 7–10',
          paperNumber: 1,
          subtopics: [
            { id: 'calculus_first_principles', title: 'Derivative from First Principles: f\'(x) = lim(h→0)[f(x+h)-f(x)]/h', completed: true },
            { id: 'calculus_rules_tangents', title: 'Rules of Differentiation & Equations of Tangents', completed: true },
            { id: 'cubic_functions', title: 'Sketching Cubic Functions: f(x) = ax³ + bx² + cx + d', completed: true },
            { id: 'turning_points_inflection', title: 'Stationary Points, Local Extrema & Points of Inflection', completed: false },
            { id: 'calculus_optimization', title: 'Practical Optimization & Rates of Change Word Problems', completed: false },
          ],
        },
        {
          id: 'financial_maths_g12',
          title: 'Financial Mathematics (Annuities)',
          completionPercentage: 40,
          term: 3,
          atpWeeks: 'Term 3 • Weeks 3–5',
          paperNumber: 1,
          subtopics: [
            { id: 'future_value_annuities', title: 'Future Value Annuities: F = x[((1+i)ⁿ - 1)/i] & Sinking Funds', completed: true },
            { id: 'present_value_annuities', title: 'Present Value Annuities: P = x[(1 - (1+i)⁻ⁿ)/i] & Home Loans', completed: true },
            { id: 'deferred_annuities', title: 'Deferred Annuities & Outstanding Balance of Loans', completed: false },
          ],
        },
        {
          id: 'counting_principles_g12',
          title: 'Counting Principles & Probability',
          completionPercentage: 30,
          term: 3,
          atpWeeks: 'Term 3 • Weeks 6–7',
          paperNumber: 1,
          subtopics: [
            { id: 'fundamental_counting', title: 'Fundamental Counting Principle & Factorial Notation n!', completed: true },
            { id: 'permutations_probability', title: 'Permutations & Probability of Repeated Elements', completed: false },
          ],
        },
      ],
    },
    paper2: {
      paperNumber: 2,
      name: 'Paper 2 (Geometry, Advanced Trig & Statistics)',
      completionPercentage: 50,
      topics: [
        {
          id: 'advanced_trig_g12',
          title: 'Advanced Trigonometry (Compound & Double Angles)',
          completionPercentage: 60,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 1–4',
          paperNumber: 2,
          subtopics: [
            { id: 'compound_angle_proofs', title: 'Compound Angle Formulas: cos(α ± β) and sin(α ± β)', completed: true },
            { id: 'double_angle_formulas', title: 'Double Angle Formulas: sin 2α and cos 2α', completed: true },
            { id: 'trig_identities_advanced', title: 'Proving Complex Trigonometric Identities', completed: false },
            { id: 'trig_3d_problems', title: 'Solving 2D & 3D Problems Using Sine & Cosine Rules', completed: false },
          ],
        },
        {
          id: 'euclidean_geom_g12',
          title: 'Euclidean Geometry (Proportionality & Similarity)',
          completionPercentage: 55,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 5–8',
          paperNumber: 2,
          subtopics: [
            { id: 'proportionality_theorem', title: 'Proportionality Theorem (Line Parallel to One Side of Triangle)', completed: true },
            { id: 'similarity_theorem', title: 'Similar Triangles Theorem (Equiangular Triangles)', completed: true },
            { id: 'similarity_area_theorems', title: 'Area Relationships of Similar Figures & Formal Proofs', completed: false },
          ],
        },
        {
          id: 'analytical_geom_g12',
          title: 'Analytical Geometry (Circles & Tangents)',
          completionPercentage: 50,
          term: 3,
          atpWeeks: 'Term 3 • Weeks 1–3',
          paperNumber: 2,
          subtopics: [
            { id: 'circle_equation', title: 'Equation of a Circle: (x - a)² + (y - b)² = r²', completed: true },
            { id: 'tangent_to_circle', title: 'Equation of Tangent to a Circle at Point (x₁, y₁)', completed: true },
            { id: 'intersection_line_circle', title: 'Intersection of Lines and Circles & Secants', completed: false },
          ],
        },
        {
          id: 'statistics_g12',
          title: 'Statistics (Bivariate Data & Regression)',
          completionPercentage: 85,
          term: 3,
          atpWeeks: 'Term 3 • Weeks 8–9',
          paperNumber: 2,
          subtopics: [
            { id: 'scatter_plots_regression', title: 'Scatter Plots & Least Squares Regression Line ŷ = a + bx', completed: true },
            { id: 'correlation_coefficient', title: 'Pearson\'s Correlation Coefficient (r) & Outlier Analysis', completed: true },
          ],
        },
      ],
    },
  },
};

// ============================================================================
// PHYSICAL SCIENCES (GRADES 10, 11, 12 - ATP ORDERED)
// ============================================================================
const GRADE_10_PHSC: SubjectUnitsData = {
  subjectId: 'phsc',
  subjectName: 'Physical Sciences',
  code: 'PHSC',
  icon: 'Atom',
  grade: 10,
  units: {
    paper1: {
      paperNumber: 1,
      name: 'Paper 1 (Physics)',
      completionPercentage: 45,
      topics: [
        {
          id: 'motion_1d_g10',
          title: 'Motion in One Dimension & Vectors',
          completionPercentage: 60,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 6–10',
          paperNumber: 1,
          subtopics: [
            { id: 'vectors_scalars', title: 'Vectors vs Scalars & Graphical Resultants', completed: true },
            { id: 'kinematics_eq', title: 'Uniform Acceleration & Equations of Motion', completed: true },
            { id: 'motion_graphs', title: 'Position-Time and Velocity-Time Graphs', completed: false },
          ],
        },
        {
          id: 'waves_sound_light_g10',
          title: 'Waves, Sound & Light',
          completionPercentage: 40,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 1–4',
          paperNumber: 1,
          subtopics: [
            { id: 'transverse_pulses', title: 'Transverse Pulses & Superposition Principle', completed: true },
            { id: 'sound_waves', title: 'Sound Waves, Pitch, Loudness & Ultrasound', completed: false },
            { id: 'electromagnetic_rad', title: 'Electromagnetic Spectrum & Photon Energy E = hf', completed: false },
          ],
        },
        {
          id: 'electricity_circuits_g10',
          title: 'Electricity & Magnetism',
          completionPercentage: 30,
          term: 3,
          atpWeeks: 'Term 3 • Weeks 1–5',
          paperNumber: 1,
          subtopics: [
            { id: 'current_voltage', title: 'Current, Potential Difference & Electric Charge', completed: true },
            { id: 'ohms_law_intro', title: 'Resistance and Resistors in Series & Parallel', completed: false },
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
          id: 'matter_materials_g10',
          title: 'Matter & Materials',
          completionPercentage: 70,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 1–5',
          paperNumber: 2,
          subtopics: [
            { id: 'states_matter', title: 'States of Matter & Kinetic Molecular Theory', completed: true },
            { id: 'atomic_model', title: 'Atomic Structure, Isotopes & sp Electron Config', completed: true },
            { id: 'periodic_table', title: 'Periodic Table Trends & Periodicity', completed: false },
          ],
        },
        {
          id: 'chemical_bonding_g10',
          title: 'Chemical Bonding & Physical Change',
          completionPercentage: 50,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 5–9',
          paperNumber: 2,
          subtopics: [
            { id: 'covalent_ionic', title: 'Covalent, Ionic, and Metallic Bonding', completed: true },
            { id: 'physical_chemical_change', title: 'Physical vs Chemical Change & Conservation of Atoms', completed: false },
          ],
        },
      ],
    },
  },
};

const GRADE_11_PHSC: SubjectUnitsData = {
  subjectId: 'phsc',
  subjectName: 'Physical Sciences',
  code: 'PHSC',
  icon: 'Atom',
  grade: 11,
  units: {
    paper1: {
      paperNumber: 1,
      name: 'Paper 1 (Physics)',
      completionPercentage: 50,
      topics: [
        {
          id: 'vectors_2d_g11',
          title: 'Vectors in Two Dimensions',
          completionPercentage: 65,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 1–3',
          paperNumber: 1,
          subtopics: [
            { id: 'vectors_components', title: 'Resolving Vectors into Perpendicular Components', completed: true },
            { id: 'resultant_2d', title: 'Calculating Resultant Vector Using Trigonometry', completed: true },
          ],
        },
        {
          id: 'newtons_laws_g11',
          title: 'Newton\'s Laws of Motion & Gravitation',
          completionPercentage: 60,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 4–8',
          paperNumber: 1,
          subtopics: [
            { id: 'newtons_second_law', title: 'Newton\'s Second Law: Fnet = ma & Friction on Slopes', completed: true },
            { id: 'newtons_third_law', title: 'Newton\'s Third Law & Universal Gravitation F = Gm₁m₂/r²', completed: true },
            { id: 'connected_masses', title: 'Free Body Diagrams & Systems of Connected Masses', completed: false },
          ],
        },
        {
          id: 'geometrical_optics_g11',
          title: 'Geometrical Optics & Refraction',
          completionPercentage: 40,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 1–4',
          paperNumber: 1,
          subtopics: [
            { id: 'snells_law', title: 'Refraction, Snell\'s Law: n₁ sin θ₁ = n₂ sin θ₂', completed: true },
            { id: 'critical_angle_tir', title: 'Critical Angle and Total Internal Reflection', completed: false },
          ],
        },
        {
          id: 'electrostatics_g11',
          title: 'Electrostatics & Electric Fields',
          completionPercentage: 35,
          term: 3,
          atpWeeks: 'Term 3 • Weeks 1–4',
          paperNumber: 1,
          subtopics: [
            { id: 'coulombs_law', title: 'Coulomb\'s Law of Electrostatic Force: F = kq₁q₂/r²', completed: true },
            { id: 'electric_fields', title: 'Electric Field Strength: E = F/q and E = kQ/r²', completed: false },
          ],
        },
      ],
    },
    paper2: {
      paperNumber: 2,
      name: 'Paper 2 (Chemistry)',
      completionPercentage: 45,
      topics: [
        {
          id: 'atomic_combinations_g11',
          title: 'Atomic Combinations & Molecular Structure',
          completionPercentage: 55,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 9–11',
          paperNumber: 2,
          subtopics: [
            { id: 'vsepr_shapes', title: 'VSEPR Theory & Molecular Shapes', completed: true },
            { id: 'intermolecular_forces', title: 'Intermolecular Forces vs Chemical Bonds', completed: true },
          ],
        },
        {
          id: 'ideal_gases_g11',
          title: 'Ideal Gases & Gas Laws',
          completionPercentage: 40,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 5–8',
          paperNumber: 2,
          subtopics: [
            { id: 'boyle_charles', title: 'Boyle\'s Law, Charles\'s Law & Gay-Lussac\'s Law', completed: true },
            { id: 'ideal_gas_equation', title: 'Ideal Gas Equation: pV = nRT', completed: false },
          ],
        },
        {
          id: 'stoichiometry_g11',
          title: 'Quantitative Aspects of Chemical Change',
          completionPercentage: 50,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 9–11',
          paperNumber: 2,
          subtopics: [
            { id: 'molar_volume_gas', title: 'Molar Mass, Molar Volume of Gases & Concentration', completed: true },
            { id: 'limiting_reactants', title: 'Limiting Reactants and Percentage Yield', completed: false },
          ],
        },
      ],
    },
  },
};

const GRADE_12_PHSC: SubjectUnitsData = {
  subjectId: 'phsc',
  subjectName: 'Physical Sciences',
  code: 'PHSC',
  icon: 'Atom',
  grade: 12,
  units: {
    paper1: {
      paperNumber: 1,
      name: 'Paper 1 (Physics)',
      completionPercentage: 65,
      topics: [
        {
          id: 'momentum_impulse_g12',
          title: 'Momentum & Impulse',
          completionPercentage: 80,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 1–3',
          paperNumber: 1,
          subtopics: [
            { id: 'momentum_impulse', title: 'Conservation of Linear Momentum & Elastic Collisions', completed: true },
            { id: 'impulse_safety', title: 'Impulse (Fnet·Δt = Δp) & Automotive Safety Features', completed: true },
          ],
        },
        {
          id: 'vertical_projectile_g12',
          title: 'Vertical Projectile Motion in 1D',
          completionPercentage: 70,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 4–6',
          paperNumber: 1,
          subtopics: [
            { id: 'projectile_kinematics', title: 'Equations of Motion for Vertical Projectiles (g = 9.8 m·s⁻²)', completed: true },
            { id: 'projectile_graphs', title: 'Position vs Time, Velocity vs Time Graphs of Bouncing Balls', completed: false },
          ],
        },
        {
          id: 'work_energy_power_g12',
          title: 'Work, Energy & Power',
          completionPercentage: 60,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 1–3',
          paperNumber: 1,
          subtopics: [
            { id: 'work_energy_theorem', title: 'Work-Energy Theorem: Wnet = ΔK', completed: true },
            { id: 'power_efficiency', title: 'Average Power: P = W/Δt and P_ave = F·v_ave', completed: false },
          ],
        },
        {
          id: 'doppler_effect_g12',
          title: 'The Doppler Effect',
          completionPercentage: 75,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 4–5',
          paperNumber: 1,
          subtopics: [
            { id: 'doppler_sound', title: 'Doppler Effect Equation for Sound Waves: fL = ((v ± vL)/(v ± vS))·fS', completed: true },
            { id: 'doppler_astronomy', title: 'Applications: Red Shift, Blue Shift & Expanding Universe', completed: true },
          ],
        },
        {
          id: 'electrodynamics_g12',
          title: 'Electrodynamics (Generators & Motors)',
          completionPercentage: 45,
          term: 3,
          atpWeeks: 'Term 3 • Weeks 3–5',
          paperNumber: 1,
          subtopics: [
            { id: 'generators_motors', title: 'AC & DC Generators, Electric Motors & Faraday\'s Law', completed: true },
            { id: 'rms_current_voltage', title: 'Root-Mean-Square (rms) Values: Vrms = Vmax/√2 and Irms = Imax/√2', completed: false },
          ],
        },
      ],
    },
    paper2: {
      paperNumber: 2,
      name: 'Paper 2 (Chemistry)',
      completionPercentage: 60,
      topics: [
        {
          id: 'organic_chemistry_g12',
          title: 'Organic Chemistry (Nomenclature & Reactions)',
          completionPercentage: 75,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 7–11',
          paperNumber: 2,
          subtopics: [
            { id: 'organic_nomenclature', title: 'IUPAC Naming of 9 Homologous Series & Functional Groups', completed: true },
            { id: 'isomerism', title: 'Chain, Positional & Functional Isomers', completed: true },
            { id: 'physical_properties_organic', title: 'Intermolecular Forces, Boiling Points & Vapour Pressure', completed: true },
            { id: 'organic_reactions', title: 'Addition, Elimination, Substitution & Esterification Reactions', completed: false },
          ],
        },
        {
          id: 'reaction_rates_equilibrium_g12',
          title: 'Rates of Reaction & Chemical Equilibrium',
          completionPercentage: 55,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 6–9',
          paperNumber: 2,
          subtopics: [
            { id: 'collision_theory', title: 'Collision Theory, Factors Affecting Reaction Rate & Maxwell-Boltzmann', completed: true },
            { id: 'equilibrium_constant_kc', title: 'Le Chatelier\'s Principle & Equilibrium Constant Kc Calculations', completed: false },
          ],
        },
        {
          id: 'acids_bases_g12',
          title: 'Acids & Bases (Titrations & pH)',
          completionPercentage: 50,
          term: 3,
          atpWeeks: 'Term 3 • Weeks 1–3',
          paperNumber: 2,
          subtopics: [
            { id: 'bronsted_lowry', title: 'Brønsted-Lowry Theory, Conjugate Pairs & Strong vs Weak', completed: true },
            { id: 'titration_calculations', title: 'Volumetric Analysis (Titrations), Indicators & pH Calculations', completed: false },
          ],
        },
      ],
    },
  },
};

// ============================================================================
// LIFE SCIENCES (GRADES 10, 11, 12 - ATP ORDERED)
// ============================================================================
const GRADE_10_LFSC: SubjectUnitsData = {
  subjectId: 'lfsc',
  subjectName: 'Life Sciences',
  code: 'LFSC',
  icon: 'Dna',
  grade: 10,
  units: {
    paper1: {
      paperNumber: 1,
      name: 'Paper 1 (Cells, Tissues & Organs)',
      completionPercentage: 40,
      topics: [
        {
          id: 'chemistry_of_life_g10',
          title: 'Chemistry of Life & Cell Structure',
          completionPercentage: 60,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 1–6',
          paperNumber: 1,
          subtopics: [
            { id: 'organic_inorganic_molecules', title: 'Inorganic & Organic Compounds (Carbohydrates, Lipids, Proteins)', completed: true },
            { id: 'cell_structure', title: 'Plant & Animal Cell Organelles (Microscopy)', completed: true },
            { id: 'cell_mitosis', title: 'Mitosis Phases & Biological Significance', completed: false },
          ],
        },
        {
          id: 'tissues_support_plants_g10',
          title: 'Plant and Animal Tissues',
          completionPercentage: 35,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 1–5',
          paperNumber: 1,
          subtopics: [
            { id: 'plant_tissues_xylem_phloem', title: 'Xylem, Phloem, Parenchyma, Sclerenchyma & Collenchyma', completed: true },
            { id: 'animal_tissues_epithelial', title: 'Epithelial, Connective, Muscle and Nerve Tissues', completed: false },
          ],
        },
      ],
    },
    paper2: {
      paperNumber: 2,
      name: 'Paper 2 (Environmental Studies & Diversity)',
      completionPercentage: 50,
      topics: [
        {
          id: 'biodiversity_classification_g10',
          title: 'Biodiversity & Classification',
          completionPercentage: 65,
          term: 4,
          atpWeeks: 'Term 4 • Weeks 1–4',
          paperNumber: 2,
          subtopics: [
            { id: 'five_kingdoms', title: 'Five Kingdom Classification System', completed: true },
            { id: 'history_life_fossils', title: 'Geological Time Scale & Fossil Formations', completed: false },
          ],
        },
      ],
    },
  },
};

const GRADE_11_LFSC: SubjectUnitsData = {
  subjectId: 'lfsc',
  subjectName: 'Life Sciences',
  code: 'LFSC',
  icon: 'Dna',
  grade: 11,
  units: {
    paper1: {
      paperNumber: 1,
      name: 'Paper 1 (Life Processes in Plants & Animals)',
      completionPercentage: 55,
      topics: [
        {
          id: 'photosynthesis_g11',
          title: 'Photosynthesis & Food Production',
          completionPercentage: 70,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 1–4',
          paperNumber: 1,
          subtopics: [
            { id: 'photosynthesis_phases', title: 'Light Phase (Grana) and Dark Phase (Calvin Cycle)', completed: true },
            { id: 'photosynthesis_factors', title: 'Limiting Factors (Light, CO₂ & Temperature)', completed: true },
          ],
        },
        {
          id: 'animal_nutrition_g11',
          title: 'Animal Nutrition (Human Digestive System)',
          completionPercentage: 60,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 5–8',
          paperNumber: 1,
          subtopics: [
            { id: 'digestive_organs', title: 'Ingestion, Digestion, Absorption & Assimilation', completed: true },
            { id: 'homeostasis_glucose', title: 'Hormonal Control of Blood Glucose (Insulin & Glucagon)', completed: false },
          ],
        },
        {
          id: 'cellular_respiration_g11',
          title: 'Cellular Respiration',
          completionPercentage: 45,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 9–11',
          paperNumber: 1,
          subtopics: [
            { id: 'aerobic_respiration', title: 'Glycolysis, Krebs Cycle & Oxidative Phosphorylation', completed: true },
            { id: 'anaerobic_fermentation', title: 'Lactic Acid & Alcoholic Fermentation', completed: false },
          ],
        },
      ],
    },
    paper2: {
      paperNumber: 2,
      name: 'Paper 2 (Diversity & Ecology)',
      completionPercentage: 50,
      topics: [
        {
          id: 'microorganisms_g11',
          title: 'Biodiversity of Microorganisms',
          completionPercentage: 65,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 1–5',
          paperNumber: 2,
          subtopics: [
            { id: 'viruses_bacteria_fungi', title: 'Viruses, Bacteria, Protists and Fungi Structures', completed: true },
            { id: 'immunity_vaccines', title: 'Immune Response, Vaccines & Antibiotics', completed: false },
          ],
        },
        {
          id: 'population_ecology_g11',
          title: 'Population Ecology',
          completionPercentage: 50,
          term: 4,
          atpWeeks: 'Term 4 • Weeks 1–4',
          paperNumber: 2,
          subtopics: [
            { id: 'population_parameters', title: 'Natality, Mortality, Immigration & Carrying Capacity', completed: true },
            { id: 'predator_prey', title: 'Predation, Competition & Ecological Niches', completed: false },
          ],
        },
      ],
    },
  },
};

const GRADE_12_LFSC: SubjectUnitsData = {
  subjectId: 'lfsc',
  subjectName: 'Life Sciences',
  code: 'LFSC',
  icon: 'Dna',
  grade: 12,
  units: {
    paper1: {
      paperNumber: 1,
      name: 'Paper 1 (Reproduction & Responding to Environment)',
      completionPercentage: 60,
      topics: [
        {
          id: 'human_reproduction_g12',
          title: 'Human Reproduction & Embryology',
          completionPercentage: 70,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 6–10',
          paperNumber: 1,
          subtopics: [
            { id: 'male_female_anatomy', title: 'Male & Female Reproductive Anatomy & Gametogenesis', completed: true },
            { id: 'menstrual_cycle_hormones', title: 'Menstrual Cycle: FSH, LH, Oestrogen & Progesterone', completed: true },
            { id: 'fertilization_gestation', title: 'Fertilization, Implantation & Placenta Function', completed: false },
          ],
        },
        {
          id: 'nervous_system_g12',
          title: 'Responding to the Environment: Humans (Nervous System)',
          completionPercentage: 55,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 1–5',
          paperNumber: 1,
          subtopics: [
            { id: 'reflex_arc', title: 'Central & Peripheral Nervous System: Reflex Arc & Neurons', completed: true },
            { id: 'human_eye_vision', title: 'Human Eye: Accommodation & Pupillary Mechanism', completed: true },
            { id: 'human_ear_hearing', title: 'Human Ear: Hearing Process & Balance Mechanism', completed: false },
          ],
        },
        {
          id: 'endocrine_homeostasis_g12',
          title: 'Endocrine System & Homeostasis',
          completionPercentage: 65,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 6–9',
          paperNumber: 1,
          subtopics: [
            { id: 'negative_feedback_mechanisms', title: 'Negative Feedback: TSH/Thyroxin & Blood Glucose', completed: true },
            { id: 'thermoregulation_skin', title: 'Thermoregulation & Sweating vs Vasoconstriction', completed: false },
          ],
        },
      ],
    },
    paper2: {
      paperNumber: 2,
      name: 'Paper 2 (DNA, Genetics & Evolution)',
      completionPercentage: 70,
      topics: [
        {
          id: 'dna_code_of_life_g12',
          title: 'DNA: The Code of Life',
          completionPercentage: 85,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 1–3',
          paperNumber: 2,
          subtopics: [
            { id: 'dna_replication', title: 'DNA Structure & Semi-Conservative Replication', completed: true },
            { id: 'protein_synthesis', title: 'Protein Synthesis: Transcription (mRNA) & Translation (tRNA)', completed: true },
            { id: 'dna_profiling', title: 'DNA Profiling & Forensic Applications', completed: false },
          ],
        },
        {
          id: 'meiosis_g12',
          title: 'Meiosis',
          completionPercentage: 75,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 4–5',
          paperNumber: 2,
          subtopics: [
            { id: 'meiosis_phases', title: 'Meiosis I & II Phases, Crossing Over & Random Assortment', completed: true },
            { id: 'non_disjunction_karyotypes', title: 'Non-disjunction & Down Syndrome Karyotypes', completed: false },
          ],
        },
        {
          id: 'genetics_inheritance_g12',
          title: 'Genetics & Inheritance',
          completionPercentage: 60,
          term: 3,
          atpWeeks: 'Term 3 • Weeks 1–4',
          paperNumber: 2,
          subtopics: [
            { id: 'monohybrid_crosses', title: 'Mendel\'s Laws, Monohybrid Crosses & Punnett Squares', completed: true },
            { id: 'sex_linked_pedigrees', title: 'Sex-Linked Conditions (Haemophilia) & Pedigree Diagrams', completed: true },
            { id: 'mutations_genetic_engineering', title: 'Gene Mutations, Biotechnology & Stem Cell Research', completed: false },
          ],
        },
        {
          id: 'evolution_natural_selection_g12',
          title: 'Evolution by Natural Selection',
          completionPercentage: 55,
          term: 3,
          atpWeeks: 'Term 3 • Weeks 5–8',
          paperNumber: 2,
          subtopics: [
            { id: 'darwin_vs_lamarck', title: 'Darwin\'s Theory of Natural Selection vs Lamarckism', completed: true },
            { id: 'speciation_mechanisms', title: 'Geographical Speciation & Reproductive Isolation', completed: true },
            { id: 'human_evolution', title: 'Human Evolution: Fossil Evidence & "Out of Africa" Hypothesis', completed: false },
          ],
        },
      ],
    },
  },
};

// ============================================================================
// ENGLISH FAL (GRADES 10, 11, 12 - ATP ORDERED)
// ============================================================================
const GRADE_10_ENG: SubjectUnitsData = {
  subjectId: 'eng',
  subjectName: 'English FAL',
  code: 'ENGL',
  icon: 'BookOpen',
  grade: 10,
  units: {
    paper1: {
      paperNumber: 1,
      name: 'Paper 1 (Language in Context)',
      completionPercentage: 50,
      topics: [
        {
          id: 'comprehension_g10',
          title: 'Comprehension & Critical Reading',
          completionPercentage: 60,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 1–4',
          paperNumber: 1,
          subtopics: [
            { id: 'reading_skills', title: 'Skimming, Scanning & Inferential Meaning', completed: true },
            { id: 'visual_literacy', title: 'Cartoons, Advertising & Visual Texts', completed: true },
          ],
        },
        {
          id: 'summary_writing_g10',
          title: 'Summary Writing (7-Point CAPS Format)',
          completionPercentage: 75,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 5–6',
          paperNumber: 1,
          subtopics: [
            { id: 'extracting_facts', title: 'Extracting 7 Key Facts from Source Text', completed: true },
            { id: 'drafting_summary', title: 'Point-Form 70-Word Final Draft', completed: true },
          ],
        },
      ],
    },
    paper2: {
      paperNumber: 2,
      name: 'Paper 2 (Literature)',
      completionPercentage: 40,
      topics: [
        {
          id: 'poetry_g10',
          title: 'Prescribed Poetry Analysis',
          completionPercentage: 50,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 1–6',
          paperNumber: 2,
          subtopics: [
            { id: 'poetic_devices', title: 'Figures of Speech & Imagery in CAPS Poems', completed: true },
            { id: 'tone_theme', title: 'Tone, Mood, Stanza Structure & Diction', completed: false },
          ],
        },
      ],
    },
  },
};

const GRADE_11_ENG: SubjectUnitsData = {
  subjectId: 'eng',
  subjectName: 'English FAL',
  code: 'ENGL',
  icon: 'BookOpen',
  grade: 11,
  units: {
    paper1: {
      paperNumber: 1,
      name: 'Paper 1 (Language in Context)',
      completionPercentage: 55,
      topics: [
        {
          id: 'comprehension_g11',
          title: 'Comprehension, Style & Register',
          completionPercentage: 65,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 1–5',
          paperNumber: 1,
          subtopics: [
            { id: 'evaluating_bias_propaganda', title: 'Identifying Bias, Emotive Language & Tone', completed: true },
            { id: 'advanced_visual_literacy', title: 'Analyzing Cartoons, Caricatures & Body Language', completed: true },
          ],
        },
        {
          id: 'summary_editing_g11',
          title: 'Summary & Language Editing',
          completionPercentage: 60,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 6–8',
          paperNumber: 1,
          subtopics: [
            { id: 'concord_voice_speech', title: 'Subject-Verb Concord, Passive Voice & Reported Speech', completed: true },
            { id: 'summary_mastery_g11', title: '70-Word Concise Summary Techniques', completed: true },
          ],
        },
      ],
    },
    paper2: {
      paperNumber: 2,
      name: 'Paper 2 (Literature Study)',
      completionPercentage: 45,
      topics: [
        {
          id: 'novel_drama_g11',
          title: 'Prescribed Drama & Novel Studies',
          completionPercentage: 50,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 1–7',
          paperNumber: 2,
          subtopics: [
            { id: 'character_motivation', title: 'Character Arc, Motivations & Thematic Conflicts', completed: true },
            { id: 'contextual_literary_questions', title: 'Structuring High-Mark Contextual Exam Responses', completed: false },
          ],
        },
      ],
    },
  },
};

const GRADE_12_ENG: SubjectUnitsData = {
  subjectId: 'eng',
  subjectName: 'English FAL',
  code: 'ENGL',
  icon: 'BookOpen',
  grade: 12,
  units: {
    paper1: {
      paperNumber: 1,
      name: 'Paper 1 (Language in Context - NSC Matric)',
      completionPercentage: 70,
      topics: [
        {
          id: 'nsc_comprehension_g12',
          title: 'NSC Comprehension & Critical Language Awareness',
          completionPercentage: 75,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 1–4',
          paperNumber: 1,
          subtopics: [
            { id: 'evaluating_intent_tone', title: 'Dissecting Authorial Intent, Irony & Satire', completed: true },
            { id: 'advertising_aida_model', title: 'Advertising Analysis (AIDA Model) & Persuasive Techniques', completed: true },
          ],
        },
        {
          id: 'nsc_summary_editing_g12',
          title: 'Matric Summary & Language Conventions',
          completionPercentage: 80,
          term: 1,
          atpWeeks: 'Term 1 • Weeks 5–7',
          paperNumber: 1,
          subtopics: [
            { id: 'exam_summary_g12', title: 'Point-Form 7-Fact Summary Adhering to CAPS Memo Rules', completed: true },
            { id: 'critical_grammar_editing', title: 'Malapropisms, Tautology, Ambiguity & Prepositions', completed: true },
          ],
        },
      ],
    },
    paper2: {
      paperNumber: 2,
      name: 'Paper 2 (Literature - Prescribed NSC Texts)',
      completionPercentage: 65,
      topics: [
        {
          id: 'matric_poetry_g12',
          title: 'Prescribed Matric Poetry (12 CAPS Poems)',
          completionPercentage: 70,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 1–6',
          paperNumber: 2,
          subtopics: [
            { id: 'matric_poem_deconstruction', title: 'In-Depth Stanza Breakdown, Enjambment & Extended Metaphors', completed: true },
            { id: 'unseen_poetry_skills', title: 'Approaching Unseen Poem Contextual Questions', completed: false },
          ],
        },
        {
          id: 'matric_novel_drama_g12',
          title: 'Prescribed Novel & Drama Contextual Analysis',
          completionPercentage: 60,
          term: 2,
          atpWeeks: 'Term 2 • Weeks 7–10',
          paperNumber: 2,
          subtopics: [
            { id: 'thematic_essays_literature', title: 'Literary Essays (Structure, Evidence & Cohesion)', completed: true },
            { id: 'contextual_extract_answers', title: 'Answering Contextual Questions with Text Citations', completed: false },
          ],
        },
      ],
    },
  },
};

// ============================================================================
// GRADE 10, 11, 12 COMPREHENSIVE CURRICULUM REGISTRY
// ============================================================================
export const GRADE_CURRICULUM_DATA: Record<GradeLevel, Record<string, SubjectUnitsData>> = {
  10: {
    math: GRADE_10_MATH,
    phsc: GRADE_10_PHSC,
    lfsc: GRADE_10_LFSC,
    eng: GRADE_10_ENG,
  },
  11: {
    math: GRADE_11_MATH,
    phsc: GRADE_11_PHSC,
    lfsc: GRADE_11_LFSC,
    eng: GRADE_11_ENG,
  },
  12: {
    math: GRADE_12_MATH,
    phsc: GRADE_12_PHSC,
    lfsc: GRADE_12_LFSC,
    eng: GRADE_12_ENG,
  },
};

/**
 * Retrieve Subject Units data for a specific subject and grade.
 * Gracefully falls back if the grade or subject is missing.
 */
export function getSubjectUnitsForGrade(
  subjectId: string,
  grade: GradeLevel = 10
): SubjectUnitsData {
  const gradeData = GRADE_CURRICULUM_DATA[grade] || GRADE_CURRICULUM_DATA[10];
  const subjectUnits = gradeData[subjectId] || gradeData['math'] || GRADE_10_MATH;
  return subjectUnits;
}

/**
 * Helper to get all topics for a given subject and grade sorted cleanly
 * by the Department of Basic Education Annual Teaching Plan (ATP) order:
 * Term 1 -> Term 2 -> Term 3 -> Term 4
 */
export function getTopicsInAtpOrder(
  subjectUnitsOrId: SubjectUnitsData | string,
  grade: GradeLevel = 10
): TopicUnit[] {
  const subjectUnits =
    typeof subjectUnitsOrId === 'string'
      ? getSubjectUnitsForGrade(subjectUnitsOrId, grade)
      : subjectUnitsOrId;

  const allTopics: TopicUnit[] = [
    ...subjectUnits.units.paper1.topics,
    ...subjectUnits.units.paper2.topics,
  ];

  // Sort primarily by Term (1..4) and secondarily by Paper Number
  return allTopics.sort((a, b) => {
    if (a.term !== b.term) {
      return a.term - b.term;
    }
    return a.paperNumber - b.paperNumber;
  });
}
