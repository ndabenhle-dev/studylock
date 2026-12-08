import { PracticalExperiment } from '../types';

export const SAMPLE_EXPERIMENTS: PracticalExperiment[] = [
  {
    id: 'exp-ohm',
    subjectId: 'phsc',
    grade: 10,
    title: 'Verification of Ohm’s Law',
    aim: 'To investigate the relationship between current (I) through a metallic conductor and the potential difference (V) across its ends at constant temperature.',
    hypothesis: 'The electric current passing through the resistor is directly proportional to the potential difference across the resistor, provided the temperature remains constant.',
    variables: {
      independent: 'Potential difference (V) across the resistor (varied using rheostat / variable cells)',
      dependent: 'Electric current (I) measured through the resistor by the ammeter',
      controlled: [
        'Temperature of the conductor (open switch between readings to prevent heating)',
        'Resistance of the test resistor (same material, length, cross-sectional area)',
      ],
    },
    apparatus: [
      'DC power supply / 4 x 1.5 V dry cells',
      'Voltmeter (high internal resistance, connected in parallel)',
      'Ammeter (low internal resistance, connected in series)',
      'Standard ohmic resistor (e.g., 10 Ω constantan wire)',
      'Rheostat (variable resistor)',
      'Switch and connecting wires',
    ],
    method: [
      'Connect the circuit in series containing the cells, switch, ammeter, test resistor, and rheostat.',
      'Connect the voltmeter in parallel across the test resistor only.',
      'Close the switch briefly and adjust the rheostat to obtain an initial low current.',
      'Record the ammeter reading (I in A) and the voltmeter reading (V in V).',
      'Open the switch immediately after taking the reading to avoid heating the conductor.',
      'Repeat the procedure for at least 4 different rheostat positions.',
      'Plot a graph of V (y-axis) versus I (x-axis).',
    ],
    safetyNotes: [
      'Do not keep the switch closed for prolonged periods; excessive current causes heating which increases resistance and alters Ohm’s relationship.',
      'Ensure ammeter polarity is correctly aligned (+ to +, - to -) to prevent damage to analog meters.',
    ],
    expectedObservations: 'A straight line graph passing directly through the origin (0, 0) is obtained on the V vs I plot, confirming direct proportionality.',
    conclusion: 'Current through the metallic conductor is directly proportional to the potential difference across it at constant temperature. The gradient of the V vs I graph equals the resistance R (R = ΔV / ΔI).',
    typicalExamQuestions: [
      {
        question: 'Why must the switch be opened between taking consecutive electrical measurements?',
        answer: 'To allow the resistor to cool down so that the temperature of the conductor remains constant, ensuring resistance does not change.',
        marks: 2,
      },
      {
        question: 'State how the gradient of a current (y-axis) versus potential difference (x-axis) graph relates to resistance.',
        answer: 'Gradient = ΔI / ΔV = 1 / R (the inverse of resistance).',
        marks: 2,
      },
    ],
  },
  {
    id: 'exp-momentum',
    subjectId: 'phsc',
    grade: 12,
    title: 'Conservation of Linear Momentum in 1D Collisions',
    aim: 'To verify the Principle of Conservation of Linear Momentum in an isolated collision between two trolleys on a friction-compensated track.',
    hypothesis: 'The total linear momentum of an isolated system before a collision equals the total linear momentum after the collision (Σ p_before = Σ p_after).',
    variables: {
      independent: 'Velocities and masses of trolleys prior to impact',
      dependent: 'Velocities of trolleys immediately following impact',
      controlled: ['Frictional compensation of track (inclination)', 'Total system isolation from external net forces'],
    },
    apparatus: [
      'Dynamics track with adjustable levelling screws',
      'Two dynamics trolleys with velcro/spring plunger ends',
      'Light gates and digital timer / ticker-timer with tape',
      'Electronic balance for measuring trolley masses (m1, m2)',
    ],
    method: [
      'Tilt track slightly so a pushed trolley travels with constant velocity (friction compensated).',
      'Measure masses of trolley 1 and trolley 2.',
      'Launch trolley 1 towards stationary trolley 2 through light gate 1.',
      'Trolleys collide and stick together via velcro, passing through light gate 2.',
      'Calculate initial momentum p_initial = m1·v1 and final momentum p_final = (m1+m2)·vf.',
    ],
    safetyNotes: ['Ensure trolleys are caught before rolling off the end of the laboratory track.'],
    expectedObservations: 'Within reasonable experimental uncertainty (≤5%), m1·v1 = (m1 + m2)·vf.',
    conclusion: 'Linear momentum is conserved in an isolated system during an inelastic collision.',
    typicalExamQuestions: [
      {
        question: 'Define an isolated system in the context of Newton’s mechanics.',
        answer: 'An isolated system is one in which the net external force acting on the system is zero.',
        marks: 2,
      },
    ],
  },
];
