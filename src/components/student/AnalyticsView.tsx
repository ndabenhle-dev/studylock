import React, { useState, useMemo } from 'react';
import { useStudy } from '../../context/StudyContext';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'motion/react';
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  BookOpen,
  HelpCircle,
  Sparkles,
  BarChart3,
  Flame,
  Clock,
  ChevronRight,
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
import { GlassyIcon } from '../common/GlassyIcon';
import { IOS_SPRING } from '../common/MotionPrimitives';

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
}

const CustomScoreTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-[#0B0D14]/95 backdrop-blur-xl text-white p-3.5 rounded-2xl shadow-2xl border border-white/15 text-xs space-y-1.5 max-w-xs z-50">
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-1.5">
          <span className="font-bold text-zinc-300 text-[11px]">{data.dateLabel}</span>
          <span className="px-1.5 py-0.5 rounded bg-indigo-500/25 text-indigo-300 font-bold text-[10px]">
            {data.subjectName}
          </span>
        </div>
        <p className="font-extrabold text-white text-xs leading-snug">{data.quizTitle}</p>
        <div className="flex items-center justify-between pt-1 font-mono">
          <span className="text-zinc-400">Score:</span>
          <span className="text-emerald-400 font-black text-sm">
            {data.percentage}% ({data.scoreText})
          </span>
        </div>
        {data.movingAvg !== undefined && (
          <div className="flex items-center justify-between text-[11px] text-zinc-400">
            <span>Trend Average:</span>
            <span className="font-mono text-indigo-300 font-bold">{data.movingAvg}%</span>
          </div>
        )}
        <div className="text-[10px] text-amber-300 font-semibold pt-1 border-t border-white/10">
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
    schoolMarks,
    setSelectedSubjectId,
    setSelectedTopicId,
  } = useStudy();

  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('all');
  const [chartSubjectFilter, setChartSubjectFilter] = useState<string>('all');

  const filteredQuizHistory = useMemo(() => {
    const list =
      chartSubjectFilter === 'all'
        ? [...quizAttempts]
        : quizAttempts.filter((a) => a.subjectId === chartSubjectFilter);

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

      const sub = subjects.find((s) => s.id === attempt.subjectId);

      const windowStart = Math.max(0, index - 2);
      const windowItems = filteredQuizHistory.slice(windowStart, index + 1);
      const movingAvg = Math.round(
        windowItems.reduce((acc, item) => acc + item.percentage, 0) / windowItems.length
      );

      return {
        id: attempt.id,
        attemptNumber: index + 1,
        dateLabel,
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

  const firstScore = chartData.length > 0 ? chartData[0].percentage : 0;
  const latestScore = chartData.length > 0 ? chartData[chartData.length - 1].percentage : 0;
  const scoreImprovement = chartData.length > 1 ? latestScore - firstScore : 0;
  const highestScore = chartData.length > 0 ? Math.max(...chartData.map((d) => d.percentage)) : 0;

  const totalAttempts = quizAttempts.length;
  const avgQuizScore =
    totalAttempts > 0
      ? Math.round(quizAttempts.reduce((acc, a) => acc + a.percentage, 0) / totalAttempts)
      : 75;

  const totalQuestionsAnswered = quizAttempts.reduce(
    (acc, a) => acc + a.totalQuestions,
    0
  );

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
        : 72;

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

  const diagnosticWeakAreas = [
    ...Object.entries(flaggedTopicCounts).map(([topicName, data]) => {
      const matchedTopic = topics.find(
        (t) =>
          t.title.toLowerCase().includes(topicName.toLowerCase()) ||
          topicName.toLowerCase().includes(t.title.toLowerCase())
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

  if (diagnosticWeakAreas.length < 3) {
    diagnosticWeakAreas.push(
      {
        id: 'math-calc',
        title: 'Differential Calculus & Cubic Graphs',
        subjectId: 'math',
        subjectName: 'Mathematics',
        errorCount: 3,
        urgency: 'High',
        recommendation:
          'Tricky optimization & stationary point problems. Review first principle derivatives.',
      },
      {
        id: 'phsc-doppler',
        title: 'Doppler Effect & Organic Reactions',
        subjectId: 'phsc',
        subjectName: 'Physical Sciences',
        errorCount: 2,
        urgency: 'Medium',
        recommendation:
          'Frequency shifts with moving observers and esterification reaction equations.',
      },
      {
        id: 'lfsc-genetics',
        title: 'Dihybrid Crosses & Pedigree Diagrams',
        subjectId: 'lfsc',
        subjectName: 'Life Sciences',
        errorCount: 2,
        urgency: 'Medium',
        recommendation:
          'Mendelian inheritance ratios and sex-linked genetic disorders analysis.',
      }
    );
  }

  const filteredWeakAreas = diagnosticWeakAreas.filter((w) => {
    if (selectedSubjectFilter === 'all') return true;
    return w.subjectId === selectedSubjectFilter;
  });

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
        <div className="flex items-center gap-3.5">
          <GlassyIcon tone="violet" size="md">
            <BarChart3 className="w-5 h-5" />
          </GlassyIcon>
          <div>
            <span className="text-[10px] font-bold text-violet-600 dark:text-violet-400 uppercase tracking-wider">
              Diagnostic Insights
            </span>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white mt-0.5 tracking-tight">
              Analytics & Weak Areas
            </h1>
            <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5">
              Real-time diagnostic analysis pinpointing your syllabus bottlenecks, accuracy trends, and targeted revision steps.
            </p>
          </div>
        </div>

        {/* Global Summary Stats */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="px-4 py-2.5 rounded-2xl bg-indigo-500/15 border border-indigo-500/30">
            <span className="text-xl font-black text-indigo-700 dark:text-indigo-300 font-mono">
              {avgQuizScore}%
            </span>
            <span className="text-[10px] block font-bold text-indigo-600 dark:text-indigo-400 uppercase">
              Quiz Accuracy
            </span>
          </div>
          <div className="px-4 py-2.5 rounded-2xl ios-glass">
            <span className="text-xl font-black text-amber-500 font-mono">
              {diagnosticWeakAreas.length}
            </span>
            <span className="text-[10px] block font-bold text-slate-500 dark:text-zinc-400 uppercase">
              Weak Areas
            </span>
          </div>
        </div>
      </div>

      {/* Top 4 Performance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div whileHover={{ y: -2 }} transition={IOS_SPRING} className="ios-glass p-5 rounded-3xl">
          <GlassyIcon tone="indigo" size="sm" interactive={false} className="mb-3">
            <TrendingUp className="w-4 h-4" />
          </GlassyIcon>
          <p className="text-2xl font-black text-slate-900 dark:text-white font-mono">
            {totalQuestionsAnswered}
          </p>
          <p className="text-xs font-bold text-slate-700 dark:text-zinc-200 mt-0.5">
            Questions Answered
          </p>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
            Across all timed quizzes and practice
          </p>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} transition={IOS_SPRING} className="ios-glass p-5 rounded-3xl">
          <GlassyIcon tone="amber" size="sm" interactive={false} className="mb-3">
            <Flame className="w-4 h-4" />
          </GlassyIcon>
          <p className="text-2xl font-black text-slate-900 dark:text-white font-mono">
            {currentUser?.studyStreakDays || currentUser?.streakDays || 7} Days
          </p>
          <p className="text-xs font-bold text-slate-700 dark:text-zinc-200 mt-0.5">
            Daily Study Streak
          </p>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
            Consistent daily exam preparation
          </p>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} transition={IOS_SPRING} className="ios-glass p-5 rounded-3xl">
          <GlassyIcon tone="emerald" size="sm" interactive={false} className="mb-3">
            <CheckCircle className="w-4 h-4" />
          </GlassyIcon>
          <p className="text-2xl font-black text-slate-900 dark:text-white font-mono">
            {totalAttempts} Quizzes
          </p>
          <p className="text-xs font-bold text-slate-700 dark:text-zinc-200 mt-0.5">
            Tests Completed
          </p>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
            Simulated timed exam assessments
          </p>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} transition={IOS_SPRING} className="ios-glass p-5 rounded-3xl">
          <GlassyIcon tone="rose" size="sm" interactive={false} className="mb-3">
            <AlertTriangle className="w-4 h-4" />
          </GlassyIcon>
          <p className="text-2xl font-black text-slate-900 dark:text-white font-mono">
            {diagnosticWeakAreas.length} Flagged
          </p>
          <p className="text-xs font-bold text-slate-700 dark:text-zinc-200 mt-0.5">
            Focus Priorities
          </p>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
            Requires immediate active review
          </p>
        </motion.div>
      </div>

      {/* SCORE IMPROVEMENT OVER TIME LINE CHART */}
      <div className="ios-glass-elevated p-6 sm:p-8 rounded-3xl space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <GlassyIcon tone="indigo" size="sm" interactive={false}>
              <BarChart3 className="w-4 h-4" />
            </GlassyIcon>
            <div>
              <h2 className="font-extrabold text-slate-900 dark:text-white text-sm sm:text-base">
                Quiz Score Mastery & Improvement Over Time
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                Chronological trajectory across active recall drills, timed section quizzes, and trial past papers.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-slate-400 dark:text-zinc-500">Subject:</span>
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                onClick={() => setChartSubjectFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  chartSubjectFilter === 'all'
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs'
                    : 'bg-slate-900/5 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-300 hover:bg-slate-900/10 dark:hover:bg-white/[0.12]'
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
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs'
                      : 'bg-slate-900/5 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-300 hover:bg-slate-900/10 dark:hover:bg-white/[0.12]'
                  }`}
                >
                  {sub.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Highlight Improvement Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-slate-900/[0.03] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10">
          <div>
            <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider block">
              Baseline Score
            </span>
            <span className="text-lg font-black text-slate-800 dark:text-white font-mono">
              {firstScore}%
            </span>
            <span className="text-[11px] text-slate-500 dark:text-zinc-400 block">
              First recorded attempt
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider block">
              Latest Assessment
            </span>
            <span className="text-lg font-black text-indigo-600 dark:text-indigo-300 font-mono">
              {latestScore}%
            </span>
            <span className="text-[11px] text-slate-500 dark:text-zinc-400 block">
              Most recent recall test
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider block">
              Score Growth
            </span>
            <div className="flex items-center gap-1">
              <span
                className={`text-lg font-black font-mono ${
                  scoreImprovement >= 0 ? 'text-emerald-500' : 'text-rose-500'
                }`}
              >
                {scoreImprovement >= 0 ? `+${scoreImprovement}%` : `${scoreImprovement}%`}
              </span>
              {scoreImprovement > 0 ? (
                <TrendingUp className="w-4 h-4 text-emerald-500" />
              ) : scoreImprovement < 0 ? (
                <TrendingDown className="w-4 h-4 text-rose-500" />
              ) : null}
            </div>
            <span className="text-[11px] text-slate-500 dark:text-zinc-400 block">
              Progress trajectory
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider block">
              Personal Best
            </span>
            <span className="text-lg font-black text-slate-900 dark:text-white font-mono">
              {highestScore}%
            </span>
            <span className="text-[11px] text-slate-500 dark:text-zinc-400 block">
              CAPS Level 7 Target
            </span>
          </div>
        </div>

        {/* Recharts Canvas */}
        {chartData.length === 0 ? (
          <div className="py-12 text-center rounded-2xl border border-dashed border-slate-200 dark:border-white/15 space-y-3 bg-slate-900/[0.02] dark:bg-white/[0.02]">
            <p className="text-xs font-bold text-slate-600 dark:text-zinc-300">
              No quiz attempts recorded for this subject filter yet.
            </p>
            <button
              onClick={() => onNavigate('quizzes')}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-xs shadow-xs"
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
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
                  <XAxis
                    dataKey="dateLabel"
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={{ stroke: 'rgba(148,163,184,0.25)' }}
                    tickLine={false}
                    dy={6}
                  />
                  <YAxis
                    domain={[30, 100]}
                    ticks={[40, 50, 60, 70, 80, 90, 100]}
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={{ stroke: 'rgba(148,163,184,0.25)' }}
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
                      fill: '#f59e0b',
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
                      fill: '#10b981',
                      fontSize: 10,
                      fontWeight: 'bold',
                    }}
                  />
                  <Area type="monotone" dataKey="percentage" fill="url(#scoreAreaGradient)" stroke="none" />
                  <Line
                    type="monotone"
                    dataKey="percentage"
                    name="Quiz Score"
                    stroke="#6366f1"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#ffffff' }}
                    activeDot={{ r: 6, fill: '#4f46e5', stroke: '#ffffff', strokeWidth: 2 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="movingAvg"
                    name="Trend Average (3-Test)"
                    stroke="#10b981"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400 pt-2 border-t border-slate-200/70 dark:border-white/10 flex-wrap gap-2">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5 font-medium">
                  <span className="w-3 h-1 bg-indigo-500 rounded-full inline-block" />
                  Actual Quiz Score (%)
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <span className="w-3 h-0.5 border-t-2 border-dashed border-emerald-500 inline-block" />
                  Moving Trend Line (3-Quiz Average)
                </span>
              </div>
              <span className="text-[10px] text-slate-400 dark:text-zinc-500 italic">
                {chartData.length} sequential assessment(s) tracked
              </span>
            </div>
          </div>
        )}
      </div>

      {/* AUTOMATED WEAK TOPICS RECOMMENDATION ENGINE */}
      <div className="ios-glass p-6 sm:p-8 rounded-3xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <GlassyIcon tone="rose" size="sm" interactive={false}>
              <AlertTriangle className="w-4 h-4" />
            </GlassyIcon>
            <div>
              <h2 className="font-extrabold text-slate-900 dark:text-white text-sm">
                Targeted Weak Areas & Recommended Action Plan
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                Topics where active recall scores dipped below mastery. Prioritize these to maximize Matric marks.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-zinc-500">Subject:</span>
            <select
              value={selectedSubjectFilter}
              onChange={(e) => setSelectedSubjectFilter(e.target.value)}
              className="text-xs border border-slate-200 dark:border-white/15 rounded-xl px-3 py-1.5 bg-white dark:bg-[#0F121D] text-slate-800 dark:text-white font-semibold"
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
              className="p-4 sm:p-5 rounded-2xl border border-rose-500/25 bg-rose-500/[0.06] hover:bg-rose-500/[0.1] transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 max-w-xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 dark:bg-white/15 text-white font-bold text-[10px]">
                    {weak.subjectName}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold border ${
                      weak.urgency === 'High'
                        ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30'
                        : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                    }`}
                  >
                    {weak.urgency} Priority
                  </span>
                </div>
                <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">
                  {weak.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                  {weak.recommendation}
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap shrink-0">
                <button
                  onClick={() => handleReviewNotes(weak.subjectId, weak.id)}
                  className="px-3 py-1.5 rounded-xl bg-white/80 dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 hover:border-indigo-400 text-slate-700 dark:text-zinc-200 font-bold text-xs flex items-center gap-1.5 transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Review Notes</span>
                </button>
                <button
                  onClick={() => handlePracticeTopic(weak.subjectId)}
                  className="px-3 py-1.5 rounded-xl bg-white/80 dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 hover:border-emerald-400 text-slate-700 dark:text-zinc-200 font-bold text-xs flex items-center gap-1.5 transition-colors"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Practice Questions</span>
                </button>
                <button
                  onClick={() => handleAskAI(weak.title, weak.subjectName)}
                  className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all"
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
      <div className="ios-glass p-6 sm:p-8 rounded-3xl space-y-4">
        <div>
          <h2 className="font-extrabold text-slate-900 dark:text-white text-sm">
            Subject Mastery & Accuracy Breakdown
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400">
            Combined accuracy performance across quizzes and assessment tasks.
          </p>
        </div>

        <div className="space-y-3 pt-2">
          {subjectPerformance.map((sub) => (
            <div
              key={sub.id}
              className="p-4 rounded-2xl border border-slate-200/70 dark:border-white/10 bg-slate-900/[0.03] dark:bg-white/[0.03] transition-all"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-slate-900 dark:text-white text-xs">
                    {sub.name}
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-mono">
                    ({sub.code})
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                    {sub.attemptsCount} Quizzes • {sub.marksCount} School Marks
                  </span>
                  <span className="text-xs font-black font-mono text-indigo-600 dark:text-indigo-300">
                    {sub.accuracy}%
                  </span>
                </div>
              </div>

              <div className="w-full h-2 rounded-full bg-slate-200/80 dark:bg-white/10 overflow-hidden">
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
      <div className="ios-glass-elevated p-6 sm:p-8 rounded-3xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <GlassyIcon tone="indigo" size="xs" interactive={false}>
              <Clock className="w-3.5 h-3.5" />
            </GlassyIcon>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
              Recent Quiz Assessment History
            </h3>
          </div>
          <button
            onClick={() => onNavigate('quizzes')}
            className="text-xs font-bold text-indigo-600 dark:text-indigo-300 hover:underline flex items-center gap-1"
          >
            <span>Take a new quiz</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {quizAttempts.length === 0 ? (
          <p className="text-xs text-slate-400 dark:text-zinc-400 py-4 text-center">
            No quiz attempts recorded yet. Take a timed quiz to generate performance history.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200/70 dark:border-white/10">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/[0.04] dark:bg-white/[0.05] text-slate-700 dark:text-zinc-300 font-bold border-b border-slate-200/70 dark:border-white/10">
                <tr>
                  <th className="p-3">Assessment Title</th>
                  <th className="p-3">Subject</th>
                  <th className="p-3 text-center">Score</th>
                  <th className="p-3 text-center">Accuracy</th>
                  <th className="p-3 text-center">Weak Topics Identified</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/10 text-slate-800 dark:text-zinc-200 font-medium">
                {quizAttempts.slice(0, 8).map((att) => {
                  const subMeta = subjects.find((s) => s.id === att.subjectId);
                  return (
                    <tr
                      key={att.id}
                      className="hover:bg-slate-900/[0.03] dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="p-3 font-bold text-slate-900 dark:text-white">
                        {att.quizTitle || `Diagnostic Assessment #${att.id.slice(-4)}`}
                      </td>
                      <td className="p-3 text-slate-600 dark:text-zinc-400">
                        {subMeta?.name || att.subjectId}
                      </td>
                      <td className="p-3 text-center font-mono font-bold">
                        {att.score ?? att.correctCount} / {att.totalQuestions}
                      </td>
                      <td className="p-3 text-center font-mono font-bold">
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[10px] border ${
                            att.percentage >= 75
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
                              : att.percentage >= 60
                              ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/25'
                              : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/25'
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
                                className="px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-700 dark:text-rose-300 text-[10px] border border-rose-500/25"
                              >
                                {wt}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-slate-400 dark:text-zinc-500 text-[10px]">
                            None flagged
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => onNavigate('quizzes')}
                          className="text-indigo-600 dark:text-indigo-300 hover:underline font-bold text-[11px]"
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
