import { Subject, QuizQuestion, BlockedItem, SoundScape } from '../types';

export const DEFAULT_SUBJECTS: Subject[] = [
  { id: 'cs', name: 'Computer Science', color: 'indigo', targetMinutes: 90 },
  { id: 'math', name: 'Mathematics', color: 'sky', targetMinutes: 60 },
  { id: 'bio', name: 'Biology & Sciences', color: 'emerald', targetMinutes: 45 },
  { id: 'history', name: 'World History', color: 'amber', targetMinutes: 30 },
  { id: 'general', name: 'Deep Work & Reading', color: 'violet', targetMinutes: 60 },
];

export const DEFAULT_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    subjectId: 'cs',
    question: 'What is the time complexity of searching in a balanced Binary Search Tree (AVL / Red-Black)?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 1,
    explanation: 'A balanced binary search tree guarantees search, insertion, and deletion in O(log n) time.',
  },
  {
    id: 'q2',
    subjectId: 'cs',
    question: 'In HTTP/2 and HTTP/3, what key technique eliminates the Head-of-Line blocking seen in HTTP/1.1 pipelining?',
    options: ['Base64 payload encoding', 'Multiplexing over single connection', 'Gzip compression headers', 'Stateless cookies'],
    correctIndex: 1,
    explanation: 'Multiplexing interleaves multiple request/response streams simultaneously over one underlying connection.',
  },
  {
    id: 'q3',
    subjectId: 'math',
    question: 'What is the derivative of f(x) = ln(3x) with respect to x?',
    options: ['3 / x', '1 / x', '1 / (3x)', '3 ln(x)'],
    correctIndex: 1,
    explanation: 'Using the chain rule: d/dx[ln(3x)] = (1/3x) * 3 = 1/x.',
  },
  {
    id: 'q4',
    subjectId: 'bio',
    question: 'Which organelle is responsible for generating the majority of chemical energy (ATP) in eukaryotic cells?',
    options: ['Ribosome', 'Golgi apparatus', 'Mitochondria', 'Endoplasmic reticulum'],
    correctIndex: 2,
    explanation: 'Mitochondria synthesize cellular ATP through oxidative phosphorylation.',
  },
  {
    id: 'q5',
    subjectId: 'history',
    question: 'The invention of the movable-type printing press in Europe during the 1440s is credited to whom?',
    options: ['Leonardo da Vinci', 'Johannes Gutenberg', 'Desiderius Erasmus', 'Francis Bacon'],
    correctIndex: 1,
    explanation: 'Johannes Gutenberg invented the movable-type printing press in Mainz, Germany around 1440.',
  },
  {
    id: 'q6',
    subjectId: 'general',
    question: 'What cognitive psychology principle explains why distributing study sessions over time improves long-term retention?',
    options: ['The Spacing Effect', 'The Pygmalion Effect', 'Pareto Distribution', 'The Zeigarnik Effect'],
    correctIndex: 0,
    explanation: 'The Spacing Effect shows that information is much better recalled when study sessions are spaced out rather than crammed.',
  },
];

export const DEFAULT_BLOCKED_ITEMS: BlockedItem[] = [
  { id: 'b1', name: 'Instagram & Reels', icon: 'camera', category: 'Social', isBlocked: true },
  { id: 'b2', name: 'TikTok / Short Videos', icon: 'video', category: 'Entertainment', isBlocked: true },
  { id: 'b3', name: 'YouTube Distractions', icon: 'youtube', category: 'Entertainment', isBlocked: true },
  { id: 'b4', name: 'Reddit & Forums', icon: 'message-square', category: 'Social', isBlocked: true },
  { id: 'b5', name: 'Twitter / X', icon: 'twitter', category: 'Social', isBlocked: true },
  { id: 'b6', name: 'Discord Chat', icon: 'messages-square', category: 'Social', isBlocked: false },
  { id: 'b7', name: 'Online Shopping / Deals', icon: 'shopping-bag', category: 'Shopping', isBlocked: false },
];

export const SOUNDSCAPES: SoundScape[] = [
  { id: 'rain', name: 'Soft Rainfall', icon: 'cloud-rain', type: 'rain' },
  { id: 'waves', name: 'Ocean Tides', icon: 'waves', type: 'waves' },
  { id: 'binaural', name: 'Alpha Focus Waves', icon: 'headphones', type: 'binaural' },
  { id: 'whitenoise', name: 'Clean White Noise', icon: 'wind', type: 'whitenoise' },
];
