import { RevisionNote } from '../types';

export const SAMPLE_REVISION_NOTES: RevisionNote[] = [
  {
    id: 'note-math-10-functions',
    subjectId: 'math',
    topicId: 'math-10-func',
    grade: 10,
    term: 2,
    title: 'Functions: Parabola & Hyperbola Graph Mastery',
    summary: 'Comprehensive guide to plotting, interpreting, and determining equations of quadratic and hyperbolic functions under the CAPS Grade 10 curriculum.',
    sections: [
      {
        id: 's1',
        heading: '1. The Parabola (Quadratic Function): y = ax² + q',
        content: `In Grade 10 CAPS, the standard quadratic form is restricted to y = ax² + q (where the turning point always lies on the y-axis).

Key Parameters:
• If **a > 0**: The parabola opens upwards (concave up). The graph has a local minimum at (0, q).
• If **a < 0**: The parabola opens downwards (concave down). The graph has a local maximum at (0, q).
• **Magnitude of |a|**: A larger |a| stretches the graph vertically, making it narrower; a smaller |a| broadens it.
• Parameter **q**: Vertical shift up (q > 0) or down (q < 0).

Turning Point & Symmetry:
• The turning point (vertex) is strictly at (0, q).
• The axis of symmetry is the line x = 0 (the y-axis).`,
        formulas: [
          'Standard form: y = ax² + q',
          'Turning point coordinates: (0, q)',
          'Axis of symmetry: x = 0',
          'Domain: x ∈ ℝ  (-∞, ∞)',
          'Range (if a > 0): y ≥ q, y ∈ ℝ',
          'Range (if a < 0): y ≤ q, y ∈ ℝ',
        ],
        keyDefinitions: [
          { term: 'Domain', definition: 'The set of all possible input x-values for which the function is defined.' },
          { term: 'Range', definition: 'The set of all resulting output y-values of the function.' },
          { term: 'Asymptote', definition: 'A line that a curve approaches indefinitely without ever crossing or touching it.' },
        ],
        examTips: [
          'Always show your x-intercepts (set y = 0) and y-intercept (set x = 0) with clear coordinates on sketches.',
          'When asked for domain or range, state the set notation accurately: e.g. y ∈ ℝ, y ≥ -4.',
        ],
        commonMistakes: [
          'Confusing domain and range: domain relates to x-values; range relates to y-values.',
          'Forgetting that if q > 0 and a > 0, the parabola has NO real x-intercepts because the curve does not cross the x-axis.',
        ],
      },
      {
        id: 's2',
        heading: '2. The Hyperbola: y = a/x + q',
        content: `The hyperbola is an inverse proportion relationship with two distinct branches situated in opposite quadrants formed by its asymptotes.

Characteristics:
• **Vertical Asymptote**: x = 0 (the y-axis). Division by zero is undefined!
• **Horizontal Asymptote**: y = q. As x approaches ±∞, a/x approaches 0, so y approaches q.
• If **a > 0**: The branches lie in Quadrants 1 and 3 (relative to the asymptotes).
• If **a < 0**: The branches lie in Quadrants 2 and 4.
• Axes of Symmetry: y = x + q and y = -x + q. Both symmetry lines pass through the intersection of the asymptotes (0, q).`,
        formulas: [
          'Equation: y = a/x + q',
          'Vertical Asymptote: x = 0',
          'Horizontal Asymptote: y = q',
          'Domain: x ∈ ℝ, x ≠ 0',
          'Range: y ∈ ℝ, y ≠ q',
          'Lines of symmetry: y = x + q and y = -x + q',
        ],
        keyDefinitions: [
          { term: 'Asymptote', definition: 'A straight line that the graph approaches arbitrarily closely as coordinates become large.' },
          { term: 'Hyperbola', definition: 'A smooth curve in a plane with two branches that are mirror images of each other.' },
        ],
        examTips: [
          'Always draw asymptotes as dashed lines and label their equations clearly: x = 0 and y = q.',
          'To find the x-intercept, set y = 0: 0 = a/x + q  =>  -q = a/x  =>  x = -a/q.',
        ],
        commonMistakes: [
          'Drawing branches that touch or cross the asymptotes — markers penalize this severely.',
          'Omitting the dashed lines for asymptotes when asked to sketch the hyperbola.',
        ],
      },
    ],
  },
  {
    id: 'note-phsc-10-motion',
    subjectId: 'phsc',
    topicId: 'phsc-10-motion',
    grade: 10,
    term: 1,
    title: 'Motion in One Dimension: Kinematics & Vectors',
    summary: 'Core principles of displacement, instantaneous velocity, uniform acceleration, and the four kinematics equations of motion for CAPS Physical Sciences.',
    sections: [
      {
        id: 's1',
        heading: '1. Vectors vs Scalars and Key Definitions',
        content: `In physics, all physical quantities are classified as either vectors or scalars:

• **Scalar**: A physical quantity that has magnitude (size and numerical value with units) only. Examples: distance (m), speed (m·s⁻¹), mass (kg), time (s), temperature (°C), energy (J).
• **Vector**: A physical quantity that has both magnitude and direction. Examples: displacement (m [East]), velocity (m·s⁻¹ [forward]), acceleration (m·s⁻² [downward]), force (N [right]), weight.

Critical Kinematic Definitions (Exact CAPS Wording):
1. **Position**: The location of an object relative to a reference frame.
2. **Displacement**: A change in position (the straight-line distance from initial to final position with direction).
3. **Speed**: The rate of change of distance. (Scalar)
4. **Velocity**: The rate of change of position or displacement. (Vector: v = Δx / Δt)
5. **Acceleration**: The rate of change of velocity. (Vector: a = Δv / Δt)`,
        formulas: [
          'Average Speed = total distance / total time',
          'Average Velocity = Δx / Δt',
          'Acceleration = (v - u) / Δt',
        ],
        keyDefinitions: [
          { term: 'Displacement', definition: 'The vector difference between an object’s final position and initial position.' },
          { term: 'Instantaneous Velocity', definition: 'The displacement divided by a very small time interval (the gradient of the tangent to a position-time graph).' },
          { term: 'Uniform Acceleration', definition: 'Motion in which the velocity changes by equal amounts in equal time intervals.' },
        ],
        examTips: [
          'Always specify the direction for vector answers (e.g., 25 m·s⁻¹ east or -9.8 m·s⁻² downwards). Answers without direction lose the final mark!',
          'State your chosen positive direction at the very start of every kinematics calculation (e.g., "Take right as positive").',
        ],
        commonMistakes: [
          'Writing speed units as km/h instead of SI units m·s⁻¹.',
          'Forgetting that deceleration means acceleration is in the opposite direction to velocity, not necessarily that velocity is negative.',
        ],
      },
      {
        id: 's2',
        heading: '2. The Four Equations of Motion',
        content: `These equations ONLY apply when acceleration 'a' is constant (uniform acceleration):

1. **v = u + at**  (or vf = vi + a·Δt)
2. **Δx = ut + ½at²**  (or Δx = vi·Δt + ½a·Δt²)
3. **v² = u² + 2aΔx**  (or vf² = vi² + 2a·Δx)
4. **Δx = ((u + v) / 2) · t**  (or Δx = ((vi + vf) / 2) · Δt)

Problem Solving Protocol:
1. List knowns: vi, vf, a, Δx, Δt.
2. Identify the single unknown variable needed.
3. Choose the kinematic formula that contains the 3 knowns and the 1 target unknown.
4. Substitute values with signs strictly reflecting your chosen positive direction.`,
        formulas: [
          'vf = vi + a·Δt',
          'Δx = vi·Δt + ½a·Δt²',
          'vf² = vi² + 2a·Δx',
          'Δx = ((vi + vf) / 2) · Δt',
        ],
        examTips: [
          'If a body starts from rest: vi = 0 m·s⁻¹.',
          'If a vehicle comes to a stop/halt: vf = 0 m·s⁻¹.',
          'In vertical projectile motion near Earth: a = -9.8 m·s⁻² (if upwards is positive).',
        ],
        commonMistakes: [
          'Using distance = speed × time when acceleration is present — that formula is valid ONLY for zero acceleration.',
          'Squaring negative numbers incorrectly on calculators without parentheses.',
        ],
      },
    ],
  },
  {
    id: 'note-lfsc-10-mitosis',
    subjectId: 'lfsc',
    topicId: 'lfsc-10-cell',
    grade: 10,
    term: 1,
    title: 'Mitosis: The Nuclear Division Engine',
    summary: 'Detailed biological mechanism of mitosis, chromosome behavior, spindle apparatus, cytokinesis, and clinical implications of uncontrolled cell division (cancer).',
    sections: [
      {
        id: 's1',
        heading: '1. Purpose and Chromosome Basics',
        content: `Mitosis is the process of nuclear division in eukaryotic cells that produces two genetically identical daughter nuclei, each with the same chromosome number as the mother cell (2n -> 2n).

Biological Significance of Mitosis:
1. **Growth**: Increases cell numbers from a single zygote into a multicellular organism.
2. **Tissue Repair & Replacement**: Replaces worn-out, damaged, or dead cells (e.g., skin epithelial cells and lining of the gut).
3. **Asexual Reproduction**: Binary fission in unicellular eukaryotes (Amoeba) and vegetative propagation in plants (cuttings, runners).

Chromosome Terminology:
• **Chromatin network**: Uncondensed, thread-like genetic material present during interphase.
• **Chromatid**: One of two identical copies of a replicated chromosome.
• **Centromere**: The constricted region holding sister chromatids together where spindle fibers attach during division.`,
        keyDefinitions: [
          { term: 'Diploid (2n)', definition: 'A cell containing two complete sets of chromosomes, one inherited from each biological parent.' },
          { term: 'Haploid (n)', definition: 'A cell containing a single set of unpaired chromosomes (found in gametes: sperm and ova).' },
          { term: 'Cytokinesis', definition: 'The physical division of the cytoplasm into two individual daughter cells.' },
        ],
        examTips: [
          'Remember the acronym **PMAT**: Prophase, Metaphase, Anaphase, Telophase.',
          'In drawing questions, ensure you accurately show single or double-stranded chromosomes and label the centromere and spindle fibres.',
        ],
        commonMistakes: [
          'Confusing mitosis (2 identical diploid daughter cells) with meiosis (4 genetically diverse haploid gametes).',
          'Forgetting that interphase is NOT a phase of mitosis; it is the preparation phase where DNA replication occurs.',
        ],
      },
      {
        id: 's2',
        heading: '2. Stages of Mitosis (PMAT)',
        content: `• **Prophase**:
  - Chromatin network condenses, shortens, and thickens to become visible distinct chromosomes.
  - Nucleolus shrinks and disappears.
  - Nuclear membrane breaks down.
  - Centrosomes move to opposite poles and form protein spindle fibres.

• **Metaphase** ("M for Middle"):
  - Chromosomes align individually along the equator (metaphase plate) of the cell.
  - Spindle fibres attach to the centromere of each chromosome.

• **Anaphase** ("A for Apart"):
  - The centromere of each chromosome splits.
  - Spindle fibres contract and shorten, pulling sister chromatids apart toward opposite poles.
  - Each chromatid is now considered an individual single-stranded chromosome.

• **Telophase** ("T for Two"):
  - Daughter chromosomes reach the opposite poles and uncoil back into chromatin network.
  - A new nuclear membrane forms around each group of chromosomes.
  - Nucleoli reappear; spindle fibres disintegrate.
  - Cytokinesis begins (cleavage furrow in animal cells; cell plate in plant cells).`,
        examTips: [
          'At Metaphase in mitosis, chromosomes align in a **single file line** along the equator. This contrasts with Meiosis I where homologous pairs align in two parallel rows.',
          'State clearly how plant cytokinesis differs from animal: plant cells form a cellulose cell plate because rigid cell walls cannot pinch inward.',
        ],
        commonMistakes: [
          'Saying "chromosomes split" in anaphase — technically the **centromeres** split, separating sister chromatids.',
        ],
      },
    ],
  },
  {
    id: 'note-math-12-calculus',
    subjectId: 'math',
    topicId: 'math-12-calc',
    grade: 12,
    term: 1,
    title: 'Grade 12 Differential Calculus: First Principles & Optimization',
    summary: 'Master the derivative from first principles, differentiation rules, tangent gradients, cubic polynomial sketching, and practical optimization.',
    sections: [
      {
        id: 's1',
        heading: '1. Derivative from First Principles',
        content: `The derivative represents the instantaneous rate of change of a function, or the gradient of the tangent to the curve at any point x.

Formula:
f’(x) = lim(h -> 0) [f(x + h) - f(x)] / h

Step-by-Step Proof Strategy:
1. Write down the first principles definition formula.
2. Find f(x + h) by substituting (x + h) into every x of the function.
3. Expand and simplify [f(x + h) - f(x)]. Every term without an 'h' must cancel out!
4. Factor out common factor 'h' from the numerator.
5. Cancel 'h' with the denominator 'h'.
6. Evaluate the limit by letting h = 0.`,
        formulas: [
          'f’(x) = lim(h→0) [f(x + h) - f(x)] / h',
          'Power Rule: d/dx [a·xⁿ] = a·n·xⁿ⁻¹',
          'Equation of tangent: y - y₁ = m(x - x₁), where m = f’(x₁)',
        ],
        keyDefinitions: [
          { term: 'First Principles', definition: 'Calculating the derivative by taking the limit of the average gradient between two points as the interval h approaches zero.' },
          { term: 'Tangent Line', definition: 'A straight line that touches a curve at a single point without crossing it at that exact instant, sharing the same gradient.' },
        ],
        examTips: [
          'Never drop the "lim h->0" notation until you actually substitute h = 0 in the final step. Dropping it prematurely costs notation marks in the NSC exam!',
          'Always check your first principles answer using the shortcut power rule to be 100% confident.',
        ],
        commonMistakes: [
          'Writing f(x + h) as f(x) + h instead of replacing x with (x + h). For instance, if f(x) = 2x², then f(x + h) = 2(x + h)² = 2(x² + 2xh + h²), NOT 2x² + h.',
        ],
      },
    ],
  },
];
