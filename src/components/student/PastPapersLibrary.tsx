import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { useStudy } from '../../context/StudyContext';
import {
  Scroll,
  Eye,
  Search,
  ShieldCheck,
  Calendar,
  CheckCircle2,
} from 'lucide-react';
import { GradeLevel, PastPaper, PaperSourceType } from '../../types';
import { TopicPracticeFilter } from './PracticeEngine';
import { PastPaperViewer } from './PastPaperViewer';
import { GlassyIcon } from '../common/GlassyIcon';
import { IOS_SPRING } from '../common/MotionPrimitives';

interface PastPapersLibraryProps {
  onNavigate: (view: string) => void;
  onLaunchExam?: (paperId: string) => void;
  onLaunchTopicPractice?: (filter: TopicPracticeFilter) => void;
  onAskAIAboutQuestion?: (qText: string, subject: string) => void;
}

const getSourceBadgeStyle = (paperType?: PaperSourceType) => {
  switch (paperType) {
    case 'Official Government / DBE':
      return 'bg-blue-50 dark:bg-blue-500/15 border-blue-300 dark:border-blue-400/30 text-blue-800 dark:text-blue-200';
    case 'Provincial Education Department / Common Paper':
      return 'bg-sky-50 dark:bg-sky-500/15 border-sky-300 dark:border-sky-400/30 text-sky-800 dark:text-sky-200';
    case 'School Examination Paper':
      return 'bg-purple-50 dark:bg-purple-500/15 border-purple-300 dark:border-purple-400/30 text-purple-800 dark:text-purple-200';
    case 'Teacher-Made Paper':
      return 'bg-amber-50 dark:bg-amber-500/15 border-amber-300 dark:border-amber-400/30 text-amber-800 dark:text-amber-200';
    case 'Educational Organisation / Publisher Practice Paper':
      return 'bg-teal-50 dark:bg-teal-500/15 border-teal-300 dark:border-teal-400/30 text-teal-800 dark:text-teal-200';
    case 'Exemplar / Revision Paper':
      return 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-300 dark:border-indigo-400/30 text-indigo-800 dark:text-indigo-200';
    case 'StudyForge Original':
    default:
      return 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-400/30 text-emerald-800 dark:text-emerald-200';
  }
};

const PaperCoverThumbnail: React.FC<{ paper: PastPaper }> = ({ paper }) => {
  const isDBE = paper.paperType === 'Official Government / DBE';
  const isProvincial = paper.paperType === 'Provincial Education Department / Common Paper';

  return (
    <div className="w-full aspect-[4/3] bg-stone-50 dark:bg-black/60 border border-stone-200 dark:border-white/10 rounded-2xl p-3 flex flex-col justify-between relative overflow-hidden select-none">
      <div className="absolute top-0 right-0 w-6 h-6 bg-gradient-to-bl from-stone-300 dark:from-white/20 via-stone-200 dark:via-white/5 to-transparent pointer-events-none" />

      <div className="text-center border-b border-stone-300 dark:border-white/15 pb-1.5 space-y-0.5">
        <div className="text-[8px] font-black uppercase tracking-widest text-stone-500 dark:text-zinc-400">
          {isDBE ? 'REPUBLIC OF SOUTH AFRICA' : isProvincial ? (paper.province || 'PROVINCIAL ASSESSMENT') : 'CAPS CURRICULUM'}
        </div>
        <div className="text-[9px] font-black uppercase tracking-wider text-stone-900 dark:text-white leading-tight">
          {isDBE ? 'DEPARTMENT OF BASIC EDUCATION' : isProvincial ? `${paper.province || 'PROVINCIAL'} COMMON PAPER` : (paper.sourceName || 'EXAMINATION')}
        </div>
      </div>

      <div className="text-center py-2 space-y-1">
        <div className="text-[11px] font-black uppercase tracking-tight text-stone-900 dark:text-white">
          {paper.subjectName || 'SUBJECT'}
        </div>
        <div className="text-[9px] font-bold text-indigo-700 dark:text-cyan-400 uppercase tracking-wider">
          PAPER {paper.paperNumber}
        </div>
        <div className="text-[8px] font-semibold text-stone-500 dark:text-zinc-400 uppercase">
          GRADE {paper.grade} • {paper.session || paper.examPeriod} {paper.year}
        </div>
      </div>

      <div className="border-t border-stone-200 dark:border-white/10 pt-1.5 flex items-end justify-between text-[7px] text-stone-500 dark:text-zinc-400 font-mono">
        <div>
          <div>MARKS: {paper.totalMarks}</div>
          <div>TIME: {paper.durationMinutes} min</div>
        </div>

        <div className="flex items-center gap-[1px] h-3 opacity-60">
          <span className="w-[1.5px] h-full bg-stone-700 dark:bg-zinc-400" />
          <span className="w-[0.8px] h-full bg-stone-700 dark:bg-zinc-400" />
          <span className="w-[2px] h-full bg-stone-700 dark:bg-zinc-400" />
          <span className="w-[1px] h-full bg-stone-700 dark:bg-zinc-400" />
          <span className="w-[1.5px] h-full bg-stone-700 dark:bg-zinc-400" />
          <span className="w-[0.5px] h-full bg-stone-700 dark:bg-zinc-400" />
          <span className="w-[2px] h-full bg-stone-700 dark:bg-zinc-400" />
        </div>
      </div>
    </div>
  );
};

export const PastPapersLibrary: React.FC<PastPapersLibraryProps> = ({
  onLaunchTopicPractice,
  onAskAIAboutQuestion,
}) => {
  const { pastPapers, subjects, selectedSubjectId, setSelectedSubjectId } = useStudy();

  const [selectedGrade, setSelectedGrade] = useState<GradeLevel | 'all'>(10);
  const [selectedPaperNumber, setSelectedPaperNumber] = useState<1 | 2 | 'all'>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedSourceType, setSelectedSourceType] = useState<PaperSourceType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [activeViewerPaper, setActiveViewerPaper] = useState<PastPaper | null>(null);

  useEffect(() => {
    setSearchQuery('');
    setSelectedGrade('all');
    setSelectedPaperNumber('all');
    setSelectedYear('all');
    setSelectedSourceType('all');

    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const mainEl = document.querySelector('main');
    if (mainEl) {
      mainEl.scrollTop = 0;
    }
  }, [selectedSubjectId]);

  const filteredPapers = useMemo(() => {
    return pastPapers.filter((p) => {
      const matchesSubject = selectedSubjectId ? p.subjectId === selectedSubjectId : true;
      const matchesGrade = selectedGrade === 'all' || p.grade === selectedGrade;
      const matchesPaperNumber =
        selectedPaperNumber === 'all' || p.paperNumber === selectedPaperNumber;
      const matchesYear = selectedYear === 'all' || String(p.year) === selectedYear;
      const matchesSource =
        selectedSourceType === 'all' || p.paperType === selectedSourceType;
      const matchesSearch = searchQuery
        ? p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.year.toString().includes(searchQuery) ||
          p.session?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.province?.toLowerCase().includes(searchQuery.toLowerCase())
        : true;

      return (
        matchesSubject &&
        matchesGrade &&
        matchesPaperNumber &&
        matchesYear &&
        matchesSource &&
        matchesSearch
      );
    });
  }, [
    pastPapers,
    selectedSubjectId,
    selectedGrade,
    selectedPaperNumber,
    selectedYear,
    selectedSourceType,
    searchQuery,
  ]);

  const papersByYear = useMemo(() => {
    const groups: Record<number, PastPaper[]> = {};
    filteredPapers.forEach((paper) => {
      const year = paper.year;
      if (!groups[year]) groups[year] = [];
      groups[year].push(paper);
    });

    return Object.keys(groups)
      .map(Number)
      .sort((a, b) => b - a)
      .map((year) => ({
        year,
        papers: groups[year],
      }));
  }, [filteredPapers]);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-cyan-400 mb-1">
            <Scroll className="w-4 h-4" />
            <span>National Senior Certificate (NSC) & Provincial Archive</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-stone-900 dark:text-white tracking-tight">
            Past Papers Library
          </h1>
          <p className="text-stone-600 dark:text-zinc-400 text-sm mt-1">
            Access genuine CAPS examination papers, provincial common assessments, and complete marking memorandums.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-stone-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search papers, years, provinces..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-white/[0.06] border border-stone-200 dark:border-white/15 rounded-xl text-xs text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Subject Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-stone-200 dark:border-white/10">
        {subjects.map((sub) => {
          const isSelected = selectedSubjectId === sub.id;
          return (
            <button
              key={sub.id}
              onClick={() => setSelectedSubjectId(sub.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all ${
                isSelected
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs'
                  : 'bg-white dark:bg-white/[0.05] text-stone-600 dark:text-zinc-300 border border-stone-200 dark:border-white/10 hover:bg-stone-50 dark:hover:bg-white/[0.1]'
              }`}
            >
              {sub.name}
            </button>
          );
        })}
      </div>

      {/* Filters Row */}
      <div className="ios-glass p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-stone-700 dark:text-zinc-300">Grade:</span>
            {['all', 10, 11, 12].map((g) => (
              <button
                key={g}
                onClick={() => setSelectedGrade(g as any)}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                  selectedGrade === g
                    ? 'bg-stone-900 dark:bg-indigo-600 text-white'
                    : 'bg-stone-100 dark:bg-white/[0.06] text-stone-600 dark:text-zinc-300 hover:bg-stone-200 dark:hover:bg-white/[0.12]'
                }`}
              >
                {g === 'all' ? 'All' : `Gr ${g}`}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-bold text-stone-700 dark:text-zinc-300">Paper:</span>
            {['all', 1, 2].map((pNum) => (
              <button
                key={pNum}
                onClick={() => setSelectedPaperNumber(pNum as any)}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                  selectedPaperNumber === pNum
                    ? 'bg-stone-900 dark:bg-indigo-600 text-white'
                    : 'bg-stone-100 dark:bg-white/[0.06] text-stone-600 dark:text-zinc-300 hover:bg-stone-200 dark:hover:bg-white/[0.12]'
                }`}
              >
                {pNum === 'all' ? 'All' : `Paper ${pNum}`}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-bold text-stone-700 dark:text-zinc-300">Year:</span>
            {['all', '2025', '2024', '2023', '2021'].map((y) => (
              <button
                key={y}
                onClick={() => setSelectedYear(y)}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                  selectedYear === y
                    ? 'bg-stone-900 dark:bg-indigo-600 text-white'
                    : 'bg-stone-100 dark:bg-white/[0.06] text-stone-600 dark:text-zinc-300 hover:bg-stone-200 dark:hover:bg-white/[0.12]'
                }`}
              >
                {y === 'all' ? 'All Years' : y}
              </button>
            ))}
          </div>
        </div>

        <span className="text-stone-400 dark:text-zinc-400 font-semibold tabular-nums">
          {filteredPapers.length} Papers Available
        </span>
      </div>

      {/* Paper Source Origin Classification Filter Bar */}
      <div className="ios-glass rounded-2xl p-3.5 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-stone-700 dark:text-zinc-300 mr-1 shrink-0">
          <ShieldCheck className="w-4 h-4 text-stone-500 dark:text-cyan-400" />
          <span>Paper Source Origin:</span>
        </div>
        {[
          { key: 'all', label: 'All Sources' },
          { key: 'Official Government / DBE', label: 'Official DBE' },
          { key: 'Provincial Education Department / Common Paper', label: 'Provincial Common' },
          { key: 'School Examination Paper', label: 'School Exams' },
          { key: 'Teacher-Made Paper', label: 'Teacher-Made' },
          { key: 'Educational Organisation / Publisher Practice Paper', label: 'Publisher Practice' },
          { key: 'Exemplar / Revision Paper', label: 'CAPS Exemplar' },
          { key: 'StudyForge Original', label: 'StudyLock Original' },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setSelectedSourceType(item.key as PaperSourceType | 'all')}
            className={`text-xs px-2.5 py-1 rounded-lg font-bold transition-all border ${
              selectedSourceType === item.key
                ? 'bg-stone-900 dark:bg-indigo-600 text-white border-stone-900 dark:border-indigo-500 shadow-xs'
                : 'bg-white dark:bg-white/[0.05] text-stone-600 dark:text-zinc-300 border-stone-200 dark:border-white/10 hover:bg-stone-100 dark:hover:bg-white/[0.1]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Chronological Year Feed */}
      {papersByYear.length > 0 ? (
        <motion.div
          key={`papers-feed-${selectedSubjectId}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={IOS_SPRING}
          className="space-y-10"
        >
          {papersByYear.map(({ year, papers }) => (
            <section key={year} className="space-y-4">
              <div className="flex items-center justify-between border-b border-stone-200 dark:border-white/10 pb-2">
                <div className="flex items-center gap-3">
                  <GlassyIcon icon={Calendar} tone="indigo" size="sm" />
                  <h2 className="font-display text-xl font-extrabold text-stone-900 dark:text-white tracking-tight">
                    {year} Past Papers
                  </h2>
                </div>
                <span className="text-xs font-bold text-stone-500 dark:text-zinc-300 bg-stone-100 dark:bg-white/[0.08] px-2.5 py-1 rounded-lg">
                  {papers.length} {papers.length === 1 ? 'Paper' : 'Papers'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {papers.map((paper) => (
                  <div
                    key={paper.id}
                    className="ios-glass rounded-3xl hover:border-indigo-400/50 transition-all flex flex-col justify-between p-5 space-y-4"
                  >
                    <PaperCoverThumbnail paper={paper} />

                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                            Grade {paper.grade}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-100 dark:bg-white/[0.08] text-stone-700 dark:text-zinc-300">
                            {paper.session || paper.examPeriod || 'November'}
                          </span>
                          {paper.province && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-100 dark:bg-white/[0.08] text-stone-600 dark:text-zinc-400">
                              {paper.province}
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-mono font-bold text-indigo-600 dark:text-cyan-400">
                          P{paper.paperNumber}
                        </span>
                      </div>

                      <h3 className="font-display font-extrabold text-base text-stone-900 dark:text-white line-clamp-2 leading-snug">
                        {paper.title}
                      </h3>

                      <div className="pt-0.5">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-lg border inline-block ${getSourceBadgeStyle(
                            paper.paperType
                          )}`}
                        >
                          Source: {paper.paperType === 'StudyForge Original' ? 'StudyLock Original' : paper.paperType}
                        </span>
                      </div>

                      <div className="text-[11px] text-stone-500 dark:text-zinc-400 pt-1 flex items-center justify-between">
                        <span>
                          {paper.totalMarks} Marks • {paper.durationMinutes / 60}h
                        </span>
                        <span className="text-emerald-700 dark:text-emerald-300 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          Memo Included
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-stone-200/80 dark:border-white/10">
                      <button
                        onClick={() => setActiveViewerPaper(paper)}
                        className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs uppercase tracking-wider shadow-sm flex items-center justify-center gap-2 transition-transform active:scale-95"
                      >
                        <Eye className="w-4 h-4" />
                        <span>View Past Paper</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </motion.div>
      ) : (
        <div className="ios-glass p-12 rounded-3xl text-center text-xs text-stone-500 dark:text-zinc-400 space-y-2">
          <GlassyIcon icon={Scroll} tone="indigo" size="lg" className="mx-auto" />
          <p className="font-bold text-stone-700 dark:text-white">No past papers found matching your filter</p>
          <p>Try clearing your filters or selecting another subject above.</p>
        </div>
      )}

      {activeViewerPaper && (
        <div className="fixed inset-0 z-50 bg-[#050509] flex flex-col">
          <PastPaperViewer
            paper={activeViewerPaper}
            onBack={() => setActiveViewerPaper(null)}
            onLaunchTopicPractice={(topic) => {
              if (onLaunchTopicPractice) {
                onLaunchTopicPractice({
                  grade: activeViewerPaper.grade,
                  subjectId: activeViewerPaper.subjectId,
                  paperNumber: activeViewerPaper.paperNumber,
                  topic,
                });
              }
            }}
            onAskAIAboutQuestion={onAskAIAboutQuestion}
          />
        </div>
      )}
    </div>
  );
};
