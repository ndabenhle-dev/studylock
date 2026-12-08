import { CheatSheet } from '../types';

export const SAMPLE_CHEAT_SHEETS: CheatSheet[] = [
  {
    id: 'cs-math-10',
    subjectId: 'math',
    grade: 10,
    title: 'Mathematics Grade 10: High-Yield Formula & Rule Sheet',
    keyDefinitions: [
      { term: 'Rational Number (ℚ)', definition: 'Any real number that can be written in the form a/b where a, b ∈ ℤ and b ≠ 0.' },
      { term: 'Irrational Number (ℚ’)', definition: 'Non-terminating, non-recurring decimals (e.g., √2, √5, π).' },
      { term: 'Gradient (m)', definition: 'The rate of vertical change with respect to horizontal change: m = (y₂ - y₁) / (x₂ - x₁).' },
      { term: 'Parallel Lines', definition: 'Two non-vertical lines with identical gradients: m₁ = m₂.' },
      { term: 'Perpendicular Lines', definition: 'Two lines intersecting at 90°: m₁ · m₂ = -1.' },
    ],
    essentialFormulas: [
      { name: 'Linear function', formula: 'y = mx + c', units: 'dimensionless' },
      { name: 'Quadratic function', formula: 'y = ax² + q', units: 'dimensionless' },
      { name: 'Hyperbolic function', formula: 'y = a/x + q', units: 'dimensionless' },
      { name: 'Exponential function', formula: 'y = a · b^x + q', units: 'dimensionless' },
      { name: 'Simple Interest', formula: 'A = P(1 + i·n)', units: 'Currency (R)' },
      { name: 'Compound Interest', formula: 'A = P(1 + i)ⁿ', units: 'Currency (R)' },
      { name: 'Trig Identity', formula: 'tan θ = sin θ / cos θ', units: 'dimensionless' },
      { name: 'Square Trig Identity', formula: 'sin² θ + cos² θ = 1', units: 'dimensionless' },
    ],
    goldenRules: [
      'In algebra, always factorise completely before attempting to cancel common terms in fractions.',
      'Never divide both sides of an equation by a variable (e.g., dividing by x) because you lose the root x = 0.',
      'When multiplying or dividing an inequality by a negative number, always reverse the inequality sign (< becomes >).',
      'In Euclidean geometry proofs, every statement must be paired with an accepted CAPS abbreviation (e.g., "opp sides of ||m equal", "tan-chord thm").',
    ],
    topExamMistakes: [
      'Writing (x + 3)² as x² + 9 instead of x² + 6x + 9 (forgetting the middle term).',
      'Omitting ± when taking square roots on both sides of x² = 16 => x = ±4.',
      'Failing to reject negative solutions in practical geometric or real-world time word problems.',
    ],
  },
  {
    id: 'cs-phsc-10',
    subjectId: 'phsc',
    grade: 10,
    title: 'Physical Sciences Grade 10: Physics & Chemistry Essentials',
    keyDefinitions: [
      { term: 'Ohm’s Law', definition: 'Current through a conductor between two points is directly proportional to the potential difference across the two points at constant temperature.' },
      { term: 'Electronegativity', definition: 'A measure of the tendency of an atom to attract a bonding pair of electrons in a molecule.' },
      { term: 'Isotopes', definition: 'Atoms of the same element having the same number of protons but different numbers of neutrons.' },
      { term: 'Molar Mass (M)', definition: 'The mass in grams of one mole of that substance (unit: g·mol⁻¹).' },
    ],
    essentialFormulas: [
      { name: 'Velocity', formula: 'v = Δx / Δt', units: 'm·s⁻¹' },
      { name: 'Acceleration', formula: 'a = (vf - vi) / Δt', units: 'm·s⁻²' },
      { name: 'Kinematic equation 1', formula: 'vf = vi + a·Δt', units: 'm·s⁻¹' },
      { name: 'Kinematic equation 2', formula: 'Δx = vi·Δt + ½a·Δt²', units: 'm' },
      { name: 'Kinematic equation 3', formula: 'vf² = vi² + 2a·Δx', units: '(m·s⁻¹)²' },
      { name: 'Electric current', formula: 'I = Q / Δt', units: 'A (Amperes)' },
      { name: 'Potential difference', formula: 'V = W / Q', units: 'V (Volts)' },
      { name: 'Resistance (Ohm)', formula: 'R = V / I', units: 'Ω (Ohms)' },
      { name: 'Resistors in Series', formula: 'Rs = R₁ + R₂ + ...', units: 'Ω' },
      { name: 'Resistors in Parallel', formula: '1/Rp = 1/R₁ + 1/R₂ + ...', units: 'Ω' },
    ],
    goldenRules: [
      'Always state direction for all vector calculations.',
      'Convert all units to standard SI units before calculating: km/h to m·s⁻¹ (divide by 3.6); minutes/hours to seconds.',
      'Ammeter must always be in series; voltmeter must always be in parallel.',
    ],
    topExamMistakes: [
      'Using seconds instead of hours in power kilowatt-hour (kWh) cost equations.',
      'Writing units with uppercase when lowercase is required (e.g., s for seconds, not S or sec).',
      'Confusing mass (kg, scalar) with weight (N, vector acting vertically downwards).',
    ],
  },
];
