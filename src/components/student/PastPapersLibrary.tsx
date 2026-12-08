import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { useStudy } from '../../context/StudyContext';
import {
  Scroll,
  Eye,
  Search,
  Filter,
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  Calendar,
  Layers,
  Award,
  Clock,
  CheckCircle2,
  FileText,
  BookOpen,
} from 'lucide-react';
import { GradeLevel, PastPaper, PaperSourceType } from '../../types';
import { TopicPracticeFilter } from './PracticeEngine';
import { getPaperTopics } from '../../services/pastPaperService';
import { PastPaperViewer } from './PastPaperViewer';

interface PastPapersLibraryProps {
  onNavigate: (view: string) => void;
  onLaunchExam?: (paperId: string) => void;
  onLaunchTopicPractice?: (filter: TopicPracticeFilter) => void;
  onAskAIAboutQuestion?: (qText: string, subject: string) => void;
}

const getSourceBadgeStyle = (paperType?: PaperSourceType) => {
  switch (paperType) {
    case 'Official Government / DBE':
      return 'bg-blue-50 border-blue-300 text-blue-800';
    case 'Provincial Education Department / Common Paper':
      return 'bg-sky-50 border-sky-300 text-sky-800';
    case 'School Examination Paper':
      return 'bg-purple-50 border-purple-300 text-purple-800';
    case 'Teacher-Made Paper':
      return 'bg-amber-50 border-amber-300 text-amber-800';
    case 'Educational Organisation / Publisher Practice Paper':
      return 'bg-teal-50 border-teal-300 text-teal-800';
    case 'Exemplar / Revision Paper':
      return 'bg-indigo-50 border-indigo-300 text-indigo-800';
    case 'StudyForge Original':
    default:
      return 'bg-emerald-50 border-emerald-300 text-emerald-800';
  }
};

// -------------------------------------------------------------
// THUMBNAIL COVER PAGE PREVIEW COMPONENT
// Realistic authentic South African examination cover page preview
// -------------------------------------------------------------
const PaperCoverThumbnail: React.FC<{ paper: PastPaper }> = ({ paper }) => {
  const isDBE = paper.paperType === 'Official Government / DBE';
  const isProvincial = paper.paperType === 'Provincial Education Department / Common Paper';
  const isSchool = paper.paperType === 'School Examination Paper';

  return (
    <div className="w-full aspect-[4/3] bg-stone-50 border border-stone-200 rounded-xl p-3 flex flex-col justify-between shadow-2xs hover:shadow-xs transition-shadow relative overflow-hidden select-none">
      {/* Subtle corner document fold visual */}
      <div className="absolute top-0 right-0 w-6 h-6 bg-gradient-to-bl from-stone-300 via-stone-200 to-transparent pointer-events-none" />

      {/* Top Header */}
      <div className="text-center border-b border-stone-300 pb-1.5 space-y-0.5">
        <div className="text-[8px] font-black uppercase tracking-widest text-stone-500">
          {isDBE ? 'REPUBLIC OF SOUTH AFRICA' : isProvincial ? (paper.province || 'PROVINCIAL ASSESSMENT') : 'CAPS CURRICULUM'}
        </div>
        <div className="text-[9px] font-black uppercase tracking-wider text-stone-900 leading-tight">
          {isDBE ? 'DEPARTMENT OF BASIC EDUCATION' : isProvincial ? `${paper.province || 'PROVINCIAL'} COMMON PAPER` : (paper.sourceName || 'EXAMINATION')}
        </div>
      </div>

      {/* Center Details */}
      <div className="text-center py-2 space-y-1">
        <div className="text-[11px] font-black uppercase tracking-tight text-stone-900">
          {paper.subjectName || 'SUBJECT'}
        </div>
        <div className="text-[9px] font-bold text-indigo-700 uppercase tracking-wider">
          PAPER {paper.paperNumber}
        </div>
        <div className="text-[8px] font-semibold text-stone-500 uppercase">
          GRADE {paper.grade} • {paper.session || paper.examPeriod} {paper.year}
        </div>
      </div>

      {/* Bottom specs & Barcode preview */}
      <div className="border-t border-stone-200 pt-1.5 flex items-end justify-between text-[7px] text-stone-500 font-mono">
        <div>
          <div>MARKS: {paper.totalMarks}</div>
          <div>TIME: {paper.durationMinutes} min</div>
        </div>

        {/* Mini barcode lines */}
        <div className="flex items-center gap-[1px] h-3 opacity-60">
          <span className="w-[1.5px] h-full bg-stone-700" />
          <span className="w-[0.8px] h-full bg-stone-700" />
          <span className="w-[2px] h-full bg-stone-700" />
          <span className="w-[1px] h-full bg-stone-700" />
          <span className="w-[1.5px] h-full bg-stone-700" />
          <span className="w-[0.5px] h-full bg-stone-700" />
          <span className="w-[2px] h-full bg-stone-700" />
        </div>
      </div>
    </div>
  );
};

export const PastPapersLibrary: React.FC<PastPapersLibraryProps> = ({
  onNavigate,
  onLaunchExam,
  onLaunchTopicPractice,
  onAskAIAboutQuestion,
}) => {
  const { pastPapers, subjects, selectedSubjectId, setSelectedSubjectId } = useStudy();

  const [selectedGrade, setSelectedGrade] = useState<GradeLevel | 'all'>(10);
  const [selectedPaperNumber, setSelectedPaperNumber] = useState<1 | 2 | 'all'>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedSourceType, setSelectedSourceType] = useState<PaperSourceType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Active paper currently being viewed in the full-screen modal
  const [activeViewerPaper, setActiveViewerPaper] = useState<PastPaper | null>(null);

  // Reset previous search queries, topic selections, and grade/year filter overrides when switching subjects
  useEffect(() => {
    setSearchQuery('');
    setSelectedGrade('all');
    setSelectedPaperNumber('all');
    setSelectedYear('all');
    setSelectedSourceType('all');

    // Reset right-hand scroll position back to the top (scrollTop = 0)
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const mainEl = document.querySelector('main');
    if (mainEl) {
      mainEl.scrollTop = 0;
    }
  }, [selectedSubjectId]);

  // Filter papers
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

  // Group papers chronologically by Year (descending)
  const papersByYear = useMemo(() => {
    const groups: Record<number, PastPaper[]> = {};
    filteredPapers.forEach((paper) => {
      const year = paper.year;
      if (!groups[year]) groups[year] = [];
      groups[year].push(paper);
    });

    // Sort years descending: 2025, 2024, 2023, 2022, 2021...
    return Object.keys(groups)
      .map(Number)
      .sort((a, b) => b - a)
      .map((year) => ({
        year,
        papers: groups[year],
      }));
  }, [filteredPapers]);

  const activeSubjectObj = subjects.find((s) => s.id === selectedSubjectId) || subjects[0];

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      {/* ------------------------------------------------------------- */}
      {/* TOP HEADER & SUBJECT SWITCHER                                 */}
      {/* ------------------------------------------------------------- */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
            <Scroll className="w-4 h-4" />
            <span>National Senior Certificate (NSC) & Provincial Archive</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
            Past Papers Library
          </h1>
          <p className="text-stone-600 text-sm mt-1">
            Access genuine CAPS examination papers, provincial common assessments, and complete marking memorandums.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search papers, years, provinces..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-white border border-stone-200 rounded-xl text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
          />
        </div>
      </div>

      {/* Subject Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-b border-stone-200">
        {subjects.map((sub) => {
          const isSelected = selectedSubjectId === sub.id;
          return (
            <button
              key={sub.id}
              onClick={() => setSelectedSubjectId(sub.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all ${
                isSelected
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-stone-600 border border-stone-200 hover:border-stone-300 hover:bg-stone-50'
              }`}
            >
              {sub.name}
            </button>
          );
        })}
      </div>

      {/* Filters Row */}
      <div className="bg-white p-3 rounded-2xl border border-stone-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-stone-700">Grade:</span>
            {['all', 10, 11, 12].map((g) => (
              <button
                key={g}
                onClick={() => setSelectedGrade(g as any)}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                  selectedGrade === g
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {g === 'all' ? 'All' : `Gr ${g}`}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-bold text-stone-700">Paper:</span>
            {['all', 1, 2].map((pNum) => (
              <button
                key={pNum}
                onClick={() => setSelectedPaperNumber(pNum as any)}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                  selectedPaperNumber === pNum
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {pNum === 'all' ? 'All' : `Paper ${pNum}`}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-bold text-stone-700">Year:</span>
            {['all', '2025', '2024', '2023', '2021'].map((y) => (
              <button
                key={y}
                onClick={() => setSelectedYear(y)}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                  selectedYear === y
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {y === 'all' ? 'All Years' : y}
              </button>
            ))}
          </div>
        </div>

        <span className="text-stone-400 font-semibold">{filteredPapers.length} Papers Available</span>
      </div>

      {/* Paper Source Origin Classification Filter Bar */}
      <div className="bg-stone-50 border border-stone-200 rounded-2xl p-3 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-stone-700 mr-1 shrink-0">
          <ShieldCheck className="w-4 h-4 text-stone-500" />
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
          { key: 'StudyForge Original', label: 'StudyForge Original' },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setSelectedSourceType(item.key as PaperSourceType | 'all')}
            className={`text-xs px-2.5 py-1 rounded-lg font-bold transition-all border ${
              selectedSourceType === item.key
                ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-100 hover:text-stone-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* ------------------------------------------------------------- */}
      {/* CHRONOLOGICAL YEAR GROUPING FEED                              */}
      {/* ------------------------------------------------------------- */}
      {papersByYear.length > 0 ? (
        <motion.div
          key={`papers-feed-${selectedSubjectId}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="space-y-10"
        >
          {papersByYear.map(({ year, papers }) => (
            <section key={year} className="space-y-4">
              {/* Year Section Header */}
              <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-700 font-extrabold text-xs">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <h2 className="text-xl font-extrabold text-stone-900 tracking-tight">
                    {year} Past Papers
                  </h2>
                </div>
                <span className="text-xs font-bold text-stone-500 bg-stone-100 px-2.5 py-1 rounded-full">
                  {papers.length} {papers.length === 1 ? 'Paper' : 'Papers'}
                </span>
              </div>

              {/* Grid Cards for each paper */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {papers.map((paper) => {
                  const questionsList = paper.questions || paper.sampleQuestions || [];

                  return (
                    <div
                      key={paper.id}
                      className="bg-white rounded-3xl border border-stone-200 hover:border-indigo-300 shadow-xs hover:shadow-md transition-all flex flex-col justify-between p-5 space-y-4"
                    >
                      {/* Thumbnail Preview of Exam Cover Page */}
                      <PaperCoverThumbnail paper={paper} />

                      {/* Paper Content Meta */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                              Grade {paper.grade}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-700">
                              {paper.session || paper.examPeriod || 'November'}
                            </span>
                            {paper.province && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-600">
                                {paper.province}
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-mono font-bold text-indigo-600">
                            P{paper.paperNumber}
                          </span>
                        </div>

                        <h3 className="font-extrabold text-base text-stone-900 line-clamp-2 leading-snug">
                          {paper.title}
                        </h3>

                        {/* Source Origin Classification Badge */}
                        <div className="pt-0.5">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border inline-block ${getSourceBadgeStyle(
                              paper.paperType
                            )}`}
                          >
                            Source: {paper.paperType}
                          </span>
                        </div>

                        {/* Authoring Origin info */}
                        <div className="text-[11px] text-stone-500 pt-1 flex items-center justify-between">
                          <span>
                            {paper.totalMarks} Marks • {paper.durationMinutes / 60}h
                          </span>
                          <span className="text-emerald-700 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            Memo Included
                          </span>
                        </div>
                      </div>

                      {/* Action Button: "View Past Paper" */}
                      <div className="pt-3 border-t border-stone-100">
                        <button
                          onClick={() => setActiveViewerPaper(paper)}
                          className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider shadow-sm flex items-center justify-center gap-2 transition-transform active:scale-95"
                        >
                          <Eye className="w-4 h-4" />
                          <span>View Past Paper</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </motion.div>
      ) : (
        <motion.div
          key={`papers-empty-${selectedSubjectId}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="bg-white p-12 rounded-3xl border border-stone-200 text-center text-xs text-stone-500"
        >
          <Scroll className="w-10 h-10 mx-auto text-stone-300 mb-2" />
          <p className="font-bold text-stone-700">No past papers found matching your filter</p>
          <p className="mt-1">Try clearing your filters or selecting another subject above.</p>
        </motion.div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* FULL-SCREEN DOCUMENT VIEWER MODAL                             */}
      {/* ------------------------------------------------------------- */}
      {activeViewerPaper && (
        <div className="fixed inset-0 z-50 bg-stone-950 flex flex-col animate-in fade-in duration-150">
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
