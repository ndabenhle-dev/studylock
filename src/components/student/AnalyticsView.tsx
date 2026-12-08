import React, { useState, useMemo } from 'react';
import { useStudy } from '../../context/StudyContext';
import { useAuth } from '../../context/AuthContext';
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  BookOpen,
  HelpCircle,
  Sparkles,
  ArrowRight,
  Filter,
  BarChart3,
  Flame,
  Award,
  Clock,
  ChevronRight,
  Calendar,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { CAPS_SUBJECTS } from '../../data/capsCurriculum';

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
}

const CustomScoreTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-stone-900 text-white p-3.5 rounded-2xl shadow-xl border border-stone-700 text-xs space-y-1.5 max-w-xs z-50">
        <div className="flex items-center justify-between gap-2 border-b border-stone-800 pb-1.5">
          <span className="font-bold text-stone-300 text-[11px]">{data.dateLabel}</span>
          <span className="px-1.5 py-0.5 rounded bg-indigo-500/30 text-indigo-300 font-bold text-[10px]">
            {data.subjectName}
          </span>
        </div>
        <p className="font-extrabold text-white text-xs leading-snug">{data.quizTitle}</p>
        <div className="flex items-center justify-between pt-1 font-mono">
          <span className="text-stone-400">Score:</span>
          <span className="text-emerald-400 font-black text-sm">
            {data.percentage}% ({data.scoreText})
          </span>
        </div>
        {data.movingAvg !== undefined && (
          <div className="flex items-center justify-between text-[11px] text-stone-400">
            <span>Trend Average:</span>
            <span className="font-mono text-indigo-300 font-bold">{data.movingAvg}%</span>
          </div>
        )}
        <div className="text-[10px] text-amber-300 font-semibold pt-1 border-t border-stone-800">
          CAPS: {data.capsRating}
        </div>
      </div>
    );
  }
  return null;
};

interface AnalyticsViewProps {
  onNavigate: (view: string) => void;
  onAskAIAboutTopic?: (topic: string, subject?: string) => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  onNavigate,
  onAskAIAboutTopic,
}) => {
  const { currentUser } = useAuth();
  const {
    subjects,
    topics,
    quizAttempts,
    notes,
    schoolMarks,
    setSelectedSubjectId,
    setSelectedTopicId,
  } = useStudy();

  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('all');
  const [chartSubjectFilter, setChartSubjectFilter] = useState<string>('all');

  // Prepare chronological quiz history for score improvement line chart
  const filteredQuizHistory = useMemo(() => {
    const list =
      chartSubjectFilter === 'all'
        ? [...quizAttempts]
        : quizAttempts.filter((a) => a.subjectId === chartSubjectFilter);

    // Chronological order (earliest to latest)
    return list.sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
  }, [quizAttempts, chartSubjectFilter]);

  const chartData = useMemo(() => {
    return filteredQuizHistory.map((attempt, index) => {
      const d = new Date(attempt.timestamp);
      const dateLabel = isNaN(d.getTime())
        ? `Quiz #${index + 1}`
        : d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' });

      const fullDate = isNaN(d.getTime())
        ? ''
        : d.toLocaleDateString('en-ZA', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          });

      const sub = subjects.find((s) => s.id === attempt.subjectId);

      // 3-point running moving average for smooth trend visualization
      const windowStart = Math.max(0, index - 2);
      const windowItems = filteredQuizHistory.slice(windowStart, index + 1);
      const movingAvg = Math.round(
        windowItems.reduce((acc, item) => acc + item.percentage, 0) / windowItems.length
      );

      return {
        id: attempt.id,
        attemptNumber: index + 1,
        dateLabel,
        fullDate,
        quizTitle: attempt.quizTitle || `Assessment #${attempt.id.slice(-4)}`,
        subjectId: attempt.subjectId,
        subjectName: sub?.name || attempt.subjectId,
        percentage: attempt.percentage,
        movingAvg,
        scoreText: `${attempt.score ?? attempt.correctCount}/${attempt.totalQuestions}`,
        capsRating:
          attempt.percentage >= 80
            ? 'Level 7 (Outstanding)'
            : attempt.percentage >= 70
            ? 'Level 6 (Meritorious)'
            : attempt.percentage >= 60
            ? 'Level 5 (Substantial)'
            : attempt.percentage >= 50
            ? 'Level 4 (Adequate)'
            : 'Level 3 & Below',
      };
    });
  }, [filteredQuizHistory, subjects]);

  // Key Improvement Metrics
  const firstScore = chartData.length > 0 ? chartData[0].percentage : 0;
  const latestScore = chartData.length > 0 ? chartData[chartData.length - 1].percentage : 0;
  const scoreImprovement = chartData.length > 1 ? latestScore - firstScore : 0;
  const highestScore = chartData.length > 0 ? Math.max(...chartData.map((d) => d.percentage)) : 0;

  // Compute Overall Stats
  const totalAttempts = quizAttempts.length;
  const avgQuizScore =
    totalAttempts > 0
      ? Math.round(
          quizAttempts.reduce((acc, a) => acc + a.percentage, 0) / totalAttempts
        )
      : 75;

  const totalQuestionsAnswered = quizAttempts.reduce(
    (acc, a) => acc + a.totalQuestions,
    0
  );

  // Analyze accuracy per subject
  const subjectPerformance = subjects.map((sub) => {
    const attempts = quizAttempts.filter((a) => a.subjectId === sub.id);
    const marks = schoolMarks.filter((m) => m.subjectId === sub.id);

    let quizScoreAvg = 0;
    if (attempts.length > 0) {
      quizScoreAvg = Math.round(
        attempts.reduce((acc, a) => acc + a.percentage, 0) / attempts.length
      );
    }

    let schoolAvg = 0;
    if (marks.length > 0) {
      schoolAvg = Math.round(
        marks.reduce((acc, m) => acc + (m.markObtained / m.totalMarks) * 100, 0) /
          marks.length
      );
    }

    const combinedAvg =
      attempts.length > 0 && marks.length > 0
        ? Math.round((quizScoreAvg + schoolAvg) / 2)
        : attempts.length > 0
        ? quizScoreAvg
        : marks.length > 0
        ? schoolAvg
        : 72; // default baseline

    return {
      id: sub.id,
      name: sub.name,
      code: sub.code,
      attemptsCount: attempts.length,
      marksCount: marks.length,
      accuracy: combinedAvg,
      status: combinedAvg >= 75 ? 'Strong' : combinedAvg >= 60 ? 'Moderate' : 'Needs Focus',
    };
  });

  // Automated Weak Topic Detection
  // 1. Gather all weak topic strings logged in quiz attempts
  const flaggedTopicCounts: Record<string, { count: number; subjectId: string }> = {};

  quizAttempts.forEach((attempt) => {
    if (attempt.weakTopics) {
      attempt.weakTopics.forEach((tName: string) => {
        if (!flaggedTopicCounts[tName]) {
          flaggedTopicCounts[tName] = { count: 1, subjectId: attempt.subjectId };
        } else {
          flaggedTopicCounts[tName].count += 1;
        }
      });
    }
  });

  // Default key weak areas if student has limited attempts
  const diagnosticWeakAreas = [
    ...Object.entries(flaggedTopicCounts).map(([topicName, data]) => {
      const matchedTopic = topics.find(
        (t) => t.title.toLowerCase().includes(topicName.toLowerCase()) || topicName.toLowerCase().includes(t.title.toLowerCase())
      );
      const subMeta = subjects.find((s) => s.id === data.subjectId);
      return {
        id: matchedTopic?.id || topicName,
        title: matchedTopic?.title || topicName,
        subjectId: data.subjectId,
        subjectName: subMeta?.name || 'CAPS Core',
        errorCount: data.count,
        urgency: data.count >= 2 ? 'High' : 'Medium',
        recommendation: `Flagged ${data.count} time(s) in active recall quizzes. Review core definitions and practice step-by-step questions.`,
      };
    }),
  ];

  // If no or few weak areas, seed with typical matric challenging topics
  if (diagnosticWeakAreas.length < 3) {
    diagnosticWeakAreas.push(
      {
        id: 'math-calc',
        title: 'Differential Calculus & Cubic Graphs',
        subjectId: 'math',
        subjectName: 'Mathematics',
        errorCount: 3,
        urgency: 'High',
        recommendation: 'Tricky optimization & stationary point problems. Review first principle derivatives.',
      },
      {
        id: 'phsc-doppler',
        title: 'Doppler Effect & Organic Reactions',
        subjectId: 'phsc',
        subjectName: 'Physical Sciences',
        errorCount: 2,
        urgency: 'Medium',
        recommendation: 'Frequency shifts with moving observers and esterification reaction equations.',
      },
      {
        id: 'lfsc-genetics',
        title: 'Dihybrid Crosses & Pedigree Diagrams',
        subjectId: 'lfsc',
        subjectName: 'Life Sciences',
        errorCount: 2,
        urgency: 'Medium',
        recommendation: 'Mendelian inheritance ratios and sex-linked genetic disorders analysis.',
      }
    );
  }

  // Filter weak areas by subject
  const filteredWeakAreas = diagnosticWeakAreas.filter((w) => {
    if (selectedSubjectFilter === 'all') return true;
    return w.subjectId === selectedSubjectFilter;
  });

  // Handle Action buttons
  const handleReviewNotes = (subjectId: string, topicId?: string) => {
    setSelectedSubjectId(subjectId);
    if (topicId) setSelectedTopicId(topicId);
    onNavigate('notes');
  };

  const handlePracticeTopic = (subjectId: string) => {
    setSelectedSubjectId(subjectId);
    onNavigate('practice');
  };

  const handleAskAI = (topicTitle: string, subjectName: string) => {
    if (onAskAIAboutTopic) {
      onAskAIAboutTopic(topicTitle, subjectName);
    } else {
      onNavigate('tutor');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
            Diagnostic Insights
          </span>
          <h1 className="text-2xl font-black text-stone-900 mt-1">
            Analytics & Weak Areas
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Real-time diagnostic analysis pinpointing your syllabus bottlenecks, accuracy trends, and targeted revision steps.
          </p>
        </div>

        {/* Global Summary Stats */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="px-4 py-2.5 rounded-2xl bg-indigo-900 text-white shadow-xs">
            <span className="text-xl font-black">{avgQuizScore}%</span>
            <span className="text-[10px] block font-bold text-indigo-300 uppercase">
              Quiz Accuracy
            </span>
          </div>
          <div className="px-4 py-2.5 rounded-2xl bg-stone-900 text-white shadow-xs">
            <span className="text-xl font-black text-amber-400">
              {diagnosticWeakAreas.length}
            </span>
            <span className="text-[10px] block font-bold text-stone-400 uppercase">
              Weak Areas
            </span>
          </div>
        </div>
      </div>

      {/* Top 4 Performance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold mb-3">
            <TrendingUp className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-stone-900">{totalQuestionsAnswered}</p>
          <p className="text-xs font-bold text-stone-700 mt-0.5">Questions Answered</p>
          <p className="text-[11px] text-stone-500 mt-1">Across all timed quizzes and practice</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold mb-3">
            <Flame className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-stone-900">{currentUser?.studyStreakDays || currentUser?.streakDays || 7} Days</p>
          <p className="text-xs font-bold text-stone-700 mt-0.5">Daily Study Streak</p>
          <p className="text-[11px] text-stone-500 mt-1">Consistent daily exam preparation</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold mb-3">
            <CheckCircle className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-stone-900">{totalAttempts} Quizzes</p>
          <p className="text-xs font-bold text-stone-700 mt-0.5">Tests Completed</p>
          <p className="text-[11px] text-stone-500 mt-1">Simulated timed exam assessments</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold mb-3">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-stone-900">{diagnosticWeakAreas.length} Flagged</p>
          <p className="text-xs font-bold text-stone-700 mt-0.5">Focus Priorities</p>
          <p className="text-[11px] text-stone-500 mt-1">Requires immediate active review</p>
        </div>
      </div>

      {/* SCORE IMPROVEMENT OVER TIME LINE CHART (RECHARTS) */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xs space-y-6">
        {/* Header & Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-extrabold text-stone-900 text-sm sm:text-base">
                  Quiz Score Mastery & Improvement Over Time
                </h2>
                <p className="text-[11px] text-stone-500">
                  Chronological trajectory across active recall drills, timed section quizzes, and trial past papers.
                </p>
              </div>
            </div>
          </div>

          {/* Subject Filter Pills */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-stone-400">Subject:</span>
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                onClick={() => setChartSubjectFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  chartSubjectFilter === 'all'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                }`}
              >
                All Subjects
              </button>
              {subjects.map((sub) => (
                <button
                  key={sub.id}
                  onClick={() => setChartSubjectFilter(sub.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    chartSubjectFilter === sub.id
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                  }`}
                >
                  {sub.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Highlight Improvement Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-stone-50/80 border border-stone-200/80">
          <div>
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Baseline Score</span>
            <span className="text-lg font-black text-stone-800 font-mono">{firstScore}%</span>
            <span className="text-[11px] text-stone-500 block">First recorded attempt</span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Latest Assessment</span>
            <span className="text-lg font-black text-indigo-700 font-mono">{latestScore}%</span>
            <span className="text-[11px] text-stone-500 block">Most recent recall test</span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Score Growth</span>
            <div className="flex items-center gap-1">
              <span
                className={`text-lg font-black font-mono ${
                  scoreImprovement >= 0 ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {scoreImprovement >= 0 ? `+${scoreImprovement}%` : `${scoreImprovement}%`}
              </span>
              {scoreImprovement > 0 ? (
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              ) : scoreImprovement < 0 ? (
                <TrendingDown className="w-4 h-4 text-rose-600" />
              ) : null}
            </div>
            <span className="text-[11px] text-stone-500 block">Progress trajectory</span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Personal Best</span>
            <span className="text-lg font-black text-stone-900 font-mono">{highestScore}%</span>
            <span className="text-[11px] text-stone-500 block">CAPS Level 7 Target</span>
          </div>
        </div>

        {/* Recharts Canvas */}
        {chartData.length === 0 ? (
          <div className="py-12 text-center rounded-2xl border border-dashed border-stone-200 space-y-3 bg-stone-50/40">
            <p className="text-xs font-bold text-stone-600">No quiz attempts recorded for this subject filter yet.</p>
            <button
              onClick={() => onNavigate('quizzes')}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs"
            >
              Take a Timed Quiz Now
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="w-full h-72 sm:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 15, right: 25, left: -15, bottom: 10 }}>
                  <defs>
                    <linearGradient id="scoreAreaGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.16} />
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis
                    dataKey="dateLabel"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={{ stroke: '#e2e8f0' }}
                    tickLine={false}
                    dy={6}
                  />
                  <YAxis
                    domain={[30, 100]}
                    ticks={[40, 50, 60, 70, 80, 90, 100]}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={{ stroke: '#e2e8f0' }}
                    tickLine={false}
                    unit="%"
                  />
                  <Tooltip content={<CustomScoreTooltip />} />
                  <ReferenceLine
                    y={50}
                    stroke="#f59e0b"
                    strokeDasharray="4 4"
                    label={{
                      value: 'CAPS Pass (50%)',
                      position: 'insideBottomRight',
                      fill: '#d97706',
                      fontSize: 10,
                      fontWeight: 'bold',
                    }}
                  />
                  <ReferenceLine
                    y={80}
                    stroke="#10b981"
                    strokeDasharray="4 4"
                    label={{
                      value: 'Level 7 Distinction (80%)',
                      position: 'insideTopRight',
                      fill: '#059669',
                      fontSize: 10,
                      fontWeight: 'bold',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="percentage"
                    fill="url(#scoreAreaGradient)"
                    stroke="none"
                  />
                  <Line
                    type="monotone"
                    dataKey="percentage"
                    name="Quiz Score"
                    stroke="#4f46e5"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#4f46e5', strokeWidth: 2, stroke: '#ffffff' }}
                    activeDot={{ r: 6, fill: '#312e81', stroke: '#ffffff', strokeWidth: 2 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="movingAvg"
                    name="Trend Average (3-Test)"
                    stroke="#059669"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-between text-[11px] text-stone-500 pt-2 border-t border-stone-100 flex-wrap gap-2">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5 font-medium">
                  <span className="w-3 h-1 bg-indigo-600 rounded-full inline-block" />
                  Actual Quiz Score (%)
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <span className="w-3 h-0.5 border-t-2 border-dashed border-emerald-600 inline-block" />
                  Moving Trend Line (3-Quiz Average)
                </span>
              </div>
              <span className="text-[10px] text-stone-400 italic">
                {chartData.length} sequential assessment(s) tracked
              </span>
            </div>
          </div>
        )}
      </div>

      {/* AUTOMATED WEAK TOPICS RECOMMENDATION ENGINE */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-extrabold text-stone-900 text-sm">
                Targeted Weak Areas & Recommended Action Plan
              </h2>
              <p className="text-[11px] text-stone-500">
                Topics where active recall scores dipped below mastery. Prioritize these to maximize Matric marks.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-stone-400">Subject:</span>
            <select
              value={selectedSubjectFilter}
              onChange={(e) => setSelectedSubjectFilter(e.target.value)}
              className="text-xs border border-stone-200 rounded-lg px-2.5 py-1 bg-white text-stone-700 font-semibold"
            >
              <option value="all">All Subjects</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 pt-2">
          {filteredWeakAreas.map((weak, idx) => (
            <div
              key={idx}
              className="p-4 sm:p-5 rounded-2xl border border-rose-100 bg-rose-50/30 hover:bg-rose-50/60 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 max-w-xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-md bg-stone-900 text-white font-bold text-[10px]">
                    {weak.subjectName}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                      weak.urgency === 'High'
                        ? 'bg-rose-100 text-rose-700 border border-rose-200'
                        : 'bg-amber-100 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {weak.urgency} Priority
                  </span>
                </div>
                <h3 className="font-extrabold text-stone-900 text-sm">{weak.title}</h3>
                <p className="text-xs text-stone-600 leading-relaxed">{weak.recommendation}</p>
              </div>

              {/* Action shortcuts */}
              <div className="flex items-center gap-2 flex-wrap shrink-0">
                <button
                  onClick={() => handleReviewNotes(weak.subjectId, weak.id)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 hover:border-indigo-400 hover:text-indigo-600 text-stone-700 font-bold text-xs flex items-center gap-1 transition-colors shadow-xs"
                >
                  <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Review Notes</span>
                </button>
                <button
                  onClick={() => handlePracticeTopic(weak.subjectId)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 hover:border-indigo-400 hover:text-indigo-600 text-stone-700 font-bold text-xs flex items-center gap-1 transition-colors shadow-xs"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Practice Questions</span>
                </button>
                <button
                  onClick={() => handleAskAI(weak.title, weak.subjectName)}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1 shadow-xs transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Ask AI Tutor</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SUBJECT MASTERY BREAKDOWN */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xs space-y-4">
        <div>
          <h2 className="font-extrabold text-stone-900 text-sm">Subject Mastery & Accuracy Breakdown</h2>
          <p className="text-[11px] text-stone-500">
            Combined accuracy performance across quizzes and assessment tasks.
          </p>
        </div>

        <div className="space-y-3 pt-2">
          {subjectPerformance.map((sub) => (
            <div
              key={sub.id}
              className="p-4 rounded-2xl border border-stone-100 hover:border-stone-200 bg-stone-50/50 transition-all"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-stone-900 text-xs">{sub.name}</span>
                  <span className="text-[10px] text-stone-400 font-mono">({sub.code})</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-stone-500">
                    {sub.attemptsCount} Quizzes • {sub.marksCount} School Marks
                  </span>
                  <span className="text-xs font-black font-mono text-indigo-700">
                    {sub.accuracy}%
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2 rounded-full bg-stone-200 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    sub.accuracy >= 75
                      ? 'bg-emerald-500'
                      : sub.accuracy >= 60
                      ? 'bg-indigo-500'
                      : 'bg-rose-500'
                  }`}
                  style={{ width: `${sub.accuracy}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RECENT QUIZ ATTEMPT TIMELINE */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-600" />
            <h3 className="font-extrabold text-sm text-stone-900">Recent Quiz Assessment History</h3>
          </div>
          <button
            onClick={() => onNavigate('quizzes')}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
          >
            <span>Take a new quiz</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {quizAttempts.length === 0 ? (
          <p className="text-xs text-stone-400 py-4 text-center">
            No quiz attempts recorded yet. Take a timed quiz to generate performance history.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-stone-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 text-stone-700 font-bold border-b border-stone-200">
                <tr>
                  <th className="p-3">Assessment Title</th>
                  <th className="p-3">Subject</th>
                  <th className="p-3 text-center">Score</th>
                  <th className="p-3 text-center">Accuracy</th>
                  <th className="p-3 text-center">Weak Topics Identified</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-800 font-medium">
                {quizAttempts.slice(0, 8).map((att) => {
                  const subMeta = subjects.find((s) => s.id === att.subjectId);
                  return (
                    <tr key={att.id} className="hover:bg-stone-50/80 transition-colors">
                      <td className="p-3 font-bold text-stone-900">{att.quizTitle || `Diagnostic Assessment #${att.id.slice(-4)}`}</td>
                      <td className="p-3 text-stone-600">{subMeta?.name || att.subjectId}</td>
                      <td className="p-3 text-center font-mono font-bold">
                        {att.score ?? att.correctCount} / {att.totalQuestions}
                      </td>
                      <td className="p-3 text-center font-mono font-bold">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] ${
                            att.percentage >= 75
                              ? 'bg-emerald-100 text-emerald-800'
                              : att.percentage >= 60
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {att.percentage}%
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        {att.weakTopics && att.weakTopics.length > 0 ? (
                          <div className="flex items-center justify-center gap-1 flex-wrap">
                            {att.weakTopics.map((wt: string, i: number) => (
                              <span
                                key={i}
                                className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 text-[10px] border border-rose-100"
                              >
                                {wt}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-stone-400 text-[10px]">None flagged</span>
                        )}
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => onNavigate('quizzes')}
                          className="text-indigo-600 hover:text-indigo-700 font-bold text-[11px]"
                        >
                          Retake Quiz
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
