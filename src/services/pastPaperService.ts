import { PastPaper, PracticeQuestion, QuestionFilterCriteria, GradeLevel } from '../types';

/**
 * Past Paper Intelligence Service
 * Reusable filtering, topic classification, and past-paper hierarchy logic.
 * Designed for immediate client-side execution and clean future cloud database integration.
 */

export interface TopicSummary {
  topic: string;
  topicId?: string;
  subtopics: string[];
  questionCount: number;
  totalMarks: number;
  paperNumber?: 1 | 2 | 3;
}

/**
 * Filter questions based on multi-dimensional criteria (Grade, Subject, Paper, Topic, Subtopic, Difficulty, etc.)
 */
export function filterQuestions(
  questions: PracticeQuestion[],
  criteria: QuestionFilterCriteria
): PracticeQuestion[] {
  return questions.filter((q) => {
    // Grade match
    if (criteria.grade !== undefined && q.grade !== criteria.grade) {
      return false;
    }

    // Subject match
    if (criteria.subjectId && q.subjectId !== criteria.subjectId) {
      return false;
    }

    // Paper Number match (1, 2, or 3)
    if (
      criteria.paperNumber !== undefined &&
      q.paperNumber !== criteria.paperNumber &&
      q.paper !== criteria.paperNumber
    ) {
      return false;
    }

    // Year match
    if (criteria.year !== undefined && q.year !== criteria.year) {
      return false;
    }

    // Exam period match
    if (criteria.examPeriod && q.examPeriod !== criteria.examPeriod) {
      return false;
    }

    // Province match
    if (criteria.province && q.province && q.province !== criteria.province) {
      return false;
    }

    // Topic match (either canonical topic name or topicId)
    if (criteria.topic) {
      const canonicalMatch = q.topic?.toLowerCase() === criteria.topic.toLowerCase();
      const idMatch = q.topicId?.toLowerCase() === criteria.topic.toLowerCase();
      if (!canonicalMatch && !idMatch) return false;
    }

    if (criteria.topicId && q.topicId !== criteria.topicId) {
      return false;
    }

    // Subtopic match
    if (criteria.subtopic) {
      if (!q.subtopic || q.subtopic.toLowerCase() !== criteria.subtopic.toLowerCase()) {
        return false;
      }
    }

    // Difficulty match
    if (criteria.difficulty && q.difficulty !== criteria.difficulty) {
      return false;
    }

    // Question type match
    if (criteria.questionType && q.questionType !== criteria.questionType) {
      return false;
    }

    // Marks range match
    if (criteria.minMarks !== undefined && q.marks < criteria.minMarks) {
      return false;
    }
    if (criteria.maxMarks !== undefined && q.marks > criteria.maxMarks) {
      return false;
    }

    // Source & redistribution permission match
    if (criteria.sourceName && q.sourceName !== criteria.sourceName) {
      return false;
    }

    if (criteria.permissionStatus && q.permissionStatus !== criteria.permissionStatus) {
      return false;
    }

    if (
      criteria.redistributionAllowed !== undefined &&
      q.redistributionAllowed !== criteria.redistributionAllowed
    ) {
      return false;
    }

    return true;
  });
}

/**
 * Filter past papers by hierarchy attributes (Grade -> Subject -> Paper -> Year -> Session)
 */
export function filterPapers(
  papers: PastPaper[],
  criteria: {
    grade?: GradeLevel | 'all';
    subjectId?: string | 'all';
    paperNumber?: 1 | 2 | 3 | 'all';
    year?: number | string | 'all';
    session?: string | 'all';
    province?: string | 'all';
  }
): PastPaper[] {
  return papers.filter((p) => {
    if (criteria.grade && criteria.grade !== 'all' && p.grade !== criteria.grade) {
      return false;
    }
    if (criteria.subjectId && criteria.subjectId !== 'all' && p.subjectId !== criteria.subjectId) {
      return false;
    }
    if (
      criteria.paperNumber &&
      criteria.paperNumber !== 'all' &&
      p.paperNumber !== criteria.paperNumber
    ) {
      return false;
    }
    if (criteria.year && criteria.year !== 'all' && String(p.year) !== String(criteria.year)) {
      return false;
    }
    if (
      criteria.session &&
      criteria.session !== 'all' &&
      p.session !== criteria.session &&
      p.examPeriod !== criteria.session
    ) {
      return false;
    }
    if (
      criteria.province &&
      criteria.province !== 'all' &&
      p.province &&
      p.province !== criteria.province
    ) {
      return false;
    }
    return true;
  });
}

/**
 * Extract topic breakdown from a single PastPaper
 */
export function getPaperTopics(paper: PastPaper): TopicSummary[] {
  const qList = paper.questions || paper.sampleQuestions || [];
  const topicMap = new Map<string, { topicId?: string; subtopics: Set<string>; count: number; marks: number }>();

  for (const q of qList) {
    const topicName = q.topic || 'General Practice';
    if (!topicMap.has(topicName)) {
      topicMap.set(topicName, {
        topicId: q.topicId,
        subtopics: new Set<string>(),
        count: 0,
        marks: 0,
      });
    }

    const item = topicMap.get(topicName)!;
    item.count += 1;
    item.marks += q.marks || 0;
    if (q.subtopic) {
      item.subtopics.add(q.subtopic);
    }
  }

  return Array.from(topicMap.entries()).map(([topic, data]) => ({
    topic,
    topicId: data.topicId,
    subtopics: Array.from(data.subtopics),
    questionCount: data.count,
    totalMarks: data.marks,
    paperNumber: paper.paperNumber,
  }));
}

/**
 * Get all available topics and subtopics for a given subject and grade across papers
 */
export function getAllTopicsForSubject(
  papers: PastPaper[],
  subjectId: string,
  grade: GradeLevel,
  paperNumber?: 1 | 2 | 3
): TopicSummary[] {
  const relevantPapers = papers.filter(
    (p) =>
      p.subjectId === subjectId &&
      p.grade === grade &&
      (paperNumber === undefined || p.paperNumber === paperNumber)
  );

  const topicMap = new Map<string, { topicId?: string; subtopics: Set<string>; count: number; marks: number; paperNumber?: 1 | 2 | 3 }>();

  for (const paper of relevantPapers) {
    const qList = paper.questions || paper.sampleQuestions || [];
    for (const q of qList) {
      const topicName = q.topic || 'General Practice';
      const key = `${paper.paperNumber}-${topicName}`;
      if (!topicMap.has(key)) {
        topicMap.set(key, {
          topicId: q.topicId,
          subtopics: new Set<string>(),
          count: 0,
          marks: 0,
          paperNumber: paper.paperNumber,
        });
      }

      const item = topicMap.get(key)!;
      item.count += 1;
      item.marks += q.marks || 0;
      if (q.subtopic) {
        item.subtopics.add(q.subtopic);
      }
    }
  }

  return Array.from(topicMap.entries()).map(([key, data]) => {
    const [, topicName] = key.split(/-(.+)/);
    return {
      topic: topicName || key,
      topicId: data.topicId,
      subtopics: Array.from(data.subtopics),
      questionCount: data.count,
      totalMarks: data.marks,
      paperNumber: data.paperNumber,
    };
  });
}
