import React, { useState, useRef } from 'react';
import {
  ArrowLeft,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  BookOpen,
  FileText,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  ChevronRight,
  Maximize2,
  Minimize2,
  HelpCircle,
  Clock,
  Award,
  Layers,
  Sparkles,
  Info,
  ChevronLeft,
} from 'lucide-react';
import { PastPaper, PaperQuestionMapping, PaperSourceType } from '../../types';

interface PastPaperViewerProps {
  paper: PastPaper;
  onBack: () => void;
  onLaunchTopicPractice?: (topic: string) => void;
  onAskAIAboutQuestion?: (qText: string, subject: string) => void;
}

type ViewMode = 'paper' | 'memo' | 'split';
type ScrollMode = 'continuous' | 'single';

const getSourceBadgeClass = (sourceType?: PaperSourceType) => {
  switch (sourceType) {
    case 'Official Government / DBE':
      return 'bg-blue-950/70 border-blue-700 text-blue-300 hover:bg-blue-900/70';
    case 'Provincial Education Department / Common Paper':
      return 'bg-sky-950/70 border-sky-700 text-sky-300 hover:bg-sky-900/70';
    case 'School Examination Paper':
      return 'bg-purple-950/70 border-purple-700 text-purple-300 hover:bg-purple-900/70';
    case 'Teacher-Made Paper':
      return 'bg-amber-950/70 border-amber-700 text-amber-300 hover:bg-amber-900/70';
    case 'Educational Organisation / Publisher Practice Paper':
      return 'bg-teal-950/70 border-teal-700 text-teal-300 hover:bg-teal-900/70';
    case 'Exemplar / Revision Paper':
      return 'bg-indigo-950/70 border-indigo-700 text-indigo-300 hover:bg-indigo-900/70';
    case 'StudyForge Original':
    default:
      return 'bg-emerald-950/70 border-emerald-700 text-emerald-300 hover:bg-emerald-900/70';
  }
};

export const PastPaperViewer: React.FC<PastPaperViewerProps> = ({
  paper,
  onBack,
  onLaunchTopicPractice,
  onAskAIAboutQuestion,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [scrollMode, setScrollMode] = useState<ScrollMode>('continuous');
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [activeQuestionNumber, setActiveQuestionNumber] = useState<string>('1');
  const [showQuestionMemo, setShowQuestionMemo] = useState<boolean>(false);
  const [learnerScratchpad, setLearnerScratchpad] = useState<Record<string, string>>({});
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showRightsDetails, setShowRightsDetails] = useState<boolean>(false);

  const viewerContainerRef = useRef<HTMLDivElement>(null);
  const documentScrollRef = useRef<HTMLDivElement>(null);

  const mappings: PaperQuestionMapping[] = paper.questionMappings || [];
  const totalPages = paper.id === 'paper-math-g10-2024-nov-p2' ? 5 : 7;

  // Active question mapping
  const currentMapping = mappings.find(
    (m) => m.questionNumber === activeQuestionNumber
  ) || mappings[0];

  const handleZoom = (delta: number) => {
    setZoomLevel((prev) => Math.min(160, Math.max(70, prev + delta)));
  };

  const handleResetZoom = () => setZoomLevel(100);

  const scrollToQuestion = (qNum: string) => {
    setActiveQuestionNumber(qNum);
    setShowQuestionMemo(false); // Reset memo collapse for new question

    const targetMapping = mappings.find((m) => m.questionNumber === qNum);
    if (targetMapping) {
      setCurrentPage(targetMapping.pageNumber);
      // If continuous scroll, find target element
      const el = document.getElementById(`doc-question-${qNum}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      viewerContainerRef.current?.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  const handleScratchpadChange = (qNum: string, text: string) => {
    setLearnerScratchpad((prev) => ({ ...prev, [qNum]: text }));
  };

  const renderCoverHeader = () => {
    switch (paper.paperType) {
      case 'Official Government / DBE':
        return (
          <div className="text-center pb-6 border-b-2 border-stone-900 space-y-1">
            <div className="text-xs font-bold tracking-widest uppercase text-stone-600">
              REPUBLIC OF SOUTH AFRICA / REPUBLIEK VAN SUID-AFRIKA
            </div>
            <div className="text-xs font-bold tracking-wider uppercase text-stone-800">
              DEPARTMENT OF BASIC EDUCATION / DEPARTEMENT VAN BASIESE ONDERWYS
            </div>
            <div className="py-2">
              <div className="text-xl sm:text-2xl font-black tracking-wide uppercase text-stone-900">
                NATIONAL SENIOR CERTIFICATE
              </div>
              <div className="text-sm font-semibold tracking-wider text-stone-700 italic">
                NASIONALE SENIOR SERTIFIKAAT
              </div>
            </div>
            <div className="text-base font-bold uppercase tracking-wider text-stone-900">
              GRADE {paper.grade} / GRAAD {paper.grade}
            </div>
            <div className="pt-1">
              <span className="inline-block px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-100 text-blue-800 border border-blue-300">
                Official Government / DBE Examination
              </span>
            </div>
          </div>
        );

      case 'Provincial Education Department / Common Paper':
        return (
          <div className="text-center pb-6 border-b-2 border-stone-900 space-y-1">
            <div className="text-xs font-bold tracking-widest uppercase text-stone-600">
              PROVINCIAL EDUCATION DEPARTMENT
            </div>
            <div className="text-xs font-bold tracking-wider uppercase text-stone-800">
              {paper.sourceName ? paper.sourceName.toUpperCase() : 'PROVINCIAL ASSESSMENT DIRECTORATE'}
            </div>
            <div className="py-2">
              <div className="text-xl sm:text-2xl font-black tracking-wide uppercase text-stone-900">
                PROVINCIAL COMMON ASSESSMENT
              </div>
              <div className="text-sm font-semibold tracking-wider text-stone-700 italic">
                PROVINSIALE GEMEENSKAPLIKE VRAESTEL
              </div>
            </div>
            <div className="text-base font-bold uppercase tracking-wider text-stone-900">
              GRADE {paper.grade} / GRAAD {paper.grade}
            </div>
            <div className="pt-1">
              <span className="inline-block px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-sky-100 text-sky-800 border border-sky-300">
                Provincial Common Paper
              </span>
            </div>
          </div>
        );

      case 'School Examination Paper':
        return (
          <div className="text-center pb-6 border-b-2 border-stone-900 space-y-1">
            <div className="text-xs font-bold tracking-widest uppercase text-stone-600">
              SCHOOL INTERNAL EXAMINATION
            </div>
            <div className="text-xs font-bold tracking-wider uppercase text-stone-800">
              {paper.copyrightOwner ? paper.copyrightOwner.toUpperCase() : (paper.sourceName?.toUpperCase() || 'HIGH SCHOOL INTERNAL EXAMINATION')}
            </div>
            <div className="py-2">
              <div className="text-xl sm:text-2xl font-black tracking-wide uppercase text-stone-900">
                {paper.session ? paper.session.toUpperCase() : 'INTERNAL'} EXAMINATION
              </div>
              <div className="text-sm font-semibold tracking-wider text-stone-700 italic">
                INTERNE SKOOLEKSAMEN
              </div>
            </div>
            <div className="text-base font-bold uppercase tracking-wider text-stone-900">
              GRADE {paper.grade} / GRAAD {paper.grade}
            </div>
            <div className="pt-1">
              <span className="inline-block px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-purple-100 text-purple-800 border border-purple-300">
                School Examination Paper
              </span>
            </div>
          </div>
        );

      case 'Teacher-Made Paper':
        return (
          <div className="text-center pb-6 border-b-2 border-stone-900 space-y-1">
            <div className="text-xs font-bold tracking-widest uppercase text-stone-600">
              EDUCATOR CLASSROOM ASSESSMENT RESOURCE
            </div>
            <div className="text-xs font-bold tracking-wider uppercase text-stone-800">
              {paper.sourceName ? paper.sourceName.toUpperCase() : 'TEACHER-MADE PRACTICE ASSESSMENT'}
            </div>
            <div className="py-2">
              <div className="text-xl sm:text-2xl font-black tracking-wide uppercase text-stone-900">
                TEACHER-MADE REVISION & PRACTICE PAPER
              </div>
              <div className="text-sm font-semibold tracking-wider text-stone-700 italic">
                ONDERWYSER VRAESTEL EN HERSIENING
              </div>
            </div>
            <div className="text-base font-bold uppercase tracking-wider text-stone-900">
              GRADE {paper.grade} PRACTICE
            </div>
            <div className="pt-1">
              <span className="inline-block px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-100 text-amber-800 border border-amber-300">
                Teacher-Made Paper
              </span>
            </div>
          </div>
        );

      case 'Educational Organisation / Publisher Practice Paper':
        return (
          <div className="text-center pb-6 border-b-2 border-stone-900 space-y-1">
            <div className="text-xs font-bold tracking-widest uppercase text-stone-600">
              EDUCATIONAL ORGANISATION / PUBLISHER ASSESSMENT
            </div>
            <div className="text-xs font-bold tracking-wider uppercase text-stone-800">
              {paper.sourceName ? paper.sourceName.toUpperCase() : 'PUBLISHER PRACTICE BENCHMARK'}
            </div>
            <div className="py-2">
              <div className="text-xl sm:text-2xl font-black tracking-wide uppercase text-stone-900">
                BENCHMARK PRACTICE EXAMINATION
              </div>
              <div className="text-sm font-semibold tracking-wider text-stone-700 italic">
                OPVOEDKUNDIGE PRAKTYKVRAESTEL
              </div>
            </div>
            <div className="text-base font-bold uppercase tracking-wider text-stone-900">
              GRADE {paper.grade} CAPS SPECIFICATION
            </div>
            <div className="pt-1">
              <span className="inline-block px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-teal-100 text-teal-800 border border-teal-300">
                Publisher / Educational Org Paper
              </span>
            </div>
          </div>
        );

      case 'Exemplar / Revision Paper':
        return (
          <div className="text-center pb-6 border-b-2 border-stone-900 space-y-1">
            <div className="text-xs font-bold tracking-widest uppercase text-stone-600">
              CURRICULUM AND ASSESSMENT POLICY STATEMENT (CAPS)
            </div>
            <div className="text-xs font-bold tracking-wider uppercase text-stone-800">
              {paper.sourceName ? paper.sourceName.toUpperCase() : 'CURRICULUM EXEMPLAR'}
            </div>
            <div className="py-2">
              <div className="text-xl sm:text-2xl font-black tracking-wide uppercase text-stone-900">
                EXEMPLAR EXAMINATION PAPER
              </div>
              <div className="text-sm font-semibold tracking-wider text-stone-700 italic">
                MODELVRAESTEL / EKSEMPLAAR
              </div>
            </div>
            <div className="text-base font-bold uppercase tracking-wider text-stone-900">
              GRADE {paper.grade} / GRAAD {paper.grade}
            </div>
            <div className="pt-1">
              <span className="inline-block px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-indigo-100 text-indigo-800 border border-indigo-300">
                Exemplar / Revision Paper
              </span>
            </div>
          </div>
        );

      case 'StudyForge Original':
      default:
        return (
          <div className="text-center pb-6 border-b-2 border-stone-900 space-y-1">
            <div className="text-xs font-bold tracking-widest uppercase text-emerald-700">
              STUDYLOCK ACADEMIC CURRICULUM DIVISION
            </div>
            <div className="text-xs font-bold tracking-wider uppercase text-stone-800">
              CAPS BENCHMARK CURRICULUM SPECIFICATION
            </div>
            <div className="py-2">
              <div className="text-xl sm:text-2xl font-black tracking-wide uppercase text-stone-900">
                STUDYLOCK ORIGINAL BENCHMARK PAPER
              </div>
              <div className="text-sm font-semibold tracking-wider text-stone-700 italic">
                AUTHENTIC HIGH-FIDELITY ASSESSMENT
              </div>
            </div>
            <div className="text-base font-bold uppercase tracking-wider text-stone-900">
              GRADE {paper.grade} / GRAAD {paper.grade}
            </div>
            <div className="pt-1">
              <span className="inline-block px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 border border-emerald-300">
                StudyLock Original
              </span>
            </div>
          </div>
        );
    }
  };

  const renderRunningHeader = () => {
    const isDBE = paper.paperType === 'Official Government / DBE';
    const isExemplar = paper.paperType === 'Exemplar / Revision Paper';
    const isProvincial = paper.paperType === 'Provincial Education Department / Common Paper';
    const isSchool = paper.paperType === 'School Examination Paper';
    const isTeacher = paper.paperType === 'Teacher-Made Paper';
    const isPublisher = paper.paperType === 'Educational Organisation / Publisher Practice Paper';

    let centerLabel = `Grade ${paper.grade} • CAPS`;
    if (isDBE) centerLabel = `NSC / NSS — Grade ${paper.grade}`;
    else if (isExemplar) centerLabel = `CAPS Exemplar — Grade ${paper.grade}`;
    else if (isProvincial) centerLabel = `${paper.province || 'Provincial'} Common Paper — Grade ${paper.grade}`;
    else if (isSchool) centerLabel = `${paper.copyrightOwner || 'School Exam'} — Grade ${paper.grade}`;
    else if (isTeacher) centerLabel = `Educator Revision — Grade ${paper.grade}`;
    else if (isPublisher) centerLabel = `Publisher Practice — Grade ${paper.grade}`;

    let rightLabel = `StudyLock / ${paper.year}`;
    if (isDBE) rightLabel = `DBE / ${paper.session || 'November'} ${paper.year}`;
    else if (paper.sourceName) rightLabel = `${paper.sourceName.split('(')[0].trim().slice(0, 24)} / ${paper.year}`;

    return (
      <div className="flex justify-between items-center pb-3 border-b border-stone-400 text-xs font-sans text-stone-600">
        <span className="font-semibold">{paper.subjectName} P{paper.paperNumber}</span>
        <span className="font-medium text-stone-700">{centerLabel}</span>
        <span>{rightLabel}</span>
      </div>
    );
  };

  return (
    <div
      ref={viewerContainerRef}
      id="past-paper-viewer"
      className="flex flex-col h-[calc(100vh-4rem)] bg-[#050509] text-zinc-100 overflow-hidden select-none"
    >
      {/* Top Application Bar */}
      <header className="bg-[#0B0D14]/90 backdrop-blur-xl border-b border-white/10 px-4 py-2.5 flex items-center justify-between gap-3 shrink-0 z-20">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-zinc-200 hover:text-white px-3 py-1.5 rounded-xl hover:bg-white/10 transition-colors text-xs font-bold uppercase tracking-wider shrink-0 bg-white/[0.06] border border-white/10"
            title="Return to Past Papers Library"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>&lt; Back</span>
          </button>

          <div className="h-4 w-px bg-stone-800 shrink-0" />

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800/60 shrink-0">
                Grade {paper.grade} • {paper.subjectName}
              </span>
              <h1 className="text-sm sm:text-base font-bold text-white truncate">
                {paper.title}
              </h1>
            </div>
            <div className="flex items-center gap-3 text-xs text-stone-400 mt-0.5">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-stone-500" />
                {paper.durationMinutes} min
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-amber-500" />
                {paper.totalMarks} Marks
              </span>
              <span>•</span>
              <span>{paper.year} {paper.session}</span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Rights & Source Info Pill */}
          <button
            onClick={() => setShowRightsDetails((prev) => !prev)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${getSourceBadgeClass(
              paper.paperType
            )}`}
            title="View source origin classification, archive repository metadata, and legal attribution"
          >
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{paper.paperType}</span>
            <span className="sm:hidden">Source</span>
          </button>

          {/* View Mode Switcher */}
          <div className="bg-stone-900 p-0.5 rounded-lg border border-stone-800 flex items-center text-xs">
            <button
              onClick={() => setViewMode('paper')}
              className={`px-3 py-1.5 rounded-md font-bold transition-colors flex items-center gap-1.5 ${
                viewMode === 'paper'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Question Paper</span>
            </button>
            <button
              onClick={() => setViewMode('memo')}
              className={`px-3 py-1.5 rounded-md font-bold transition-colors flex items-center gap-1.5 ${
                viewMode === 'memo'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Memo</span>
            </button>
            <button
              onClick={() => setViewMode('split')}
              className={`px-2.5 py-1.5 rounded-md font-medium transition-colors items-center gap-1.5 hidden md:flex ${
                viewMode === 'split'
                  ? 'bg-stone-700 text-white shadow-sm'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Split</span>
            </button>
          </div>

          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition-colors hidden sm:inline-flex"
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Rights Details Collapsible Notice */}
      {showRightsDetails && (
        <div className="bg-[#0B0D14]/95 backdrop-blur-xl border-b border-white/10 px-4 py-3.5 text-xs text-zinc-300 flex flex-col md:flex-row md:items-center justify-between gap-4 z-20 shadow-lg">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getSourceBadgeClass(paper.paperType)}`}>
                {paper.paperType === 'StudyForge Original' ? 'StudyLock Original' : paper.paperType}
              </span>
              <span className="font-semibold text-white flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Paper Origin Classification & Rights Notice
              </span>
            </div>
            <p className="text-zinc-300 leading-relaxed">
              <strong className="text-zinc-100">Origin / Author:</strong> {paper.sourceName || 'StudyLock Academic Curriculum Division'} •{' '}
              <strong className="text-zinc-100">Copyright Owner:</strong> {paper.copyrightOwner || 'StudyLock'} •{' '}
              <strong className="text-zinc-100">Licence:</strong> {paper.licence || 'Educational Assessment Use'}
            </p>
            {paper.sourceUrl && (
              <p className="text-zinc-400 text-[11px] leading-relaxed">
                <strong className="text-zinc-300">Archive Transparency:</strong> This paper was discovered or referenced from an educational archive portal (<span className="text-indigo-300">{paper.sourceUrl}</span>). The hosting website is an archive repository, not the author or copyright owner of the paper. StudyLock accurately credits the true authoring institution.
              </p>
            )}
            {paper.paperType === 'Official Government / DBE' && (
              <p className="text-blue-300 text-[11px]">
                Official DBE Examination: Governed by National Senior Certificate state regulations.
              </p>
            )}
          </div>
          {paper.sourceUrl && (
            <a
              href={paper.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/[0.06] hover:bg-white/[0.12] text-zinc-100 rounded-xl font-medium border border-white/10 shrink-0 self-start md:self-auto"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open Source Portal
            </a>
          )}
        </div>
      )}

      {/* Navigation & Zoom Toolbar */}
      <div className="bg-[#090B12]/90 backdrop-blur-xl border-b border-white/10 px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs z-10">
        {/* Question Jump Navigation Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 max-w-full">
          <span className="text-stone-400 font-semibold uppercase text-[10px] mr-1 hidden sm:inline">
            Jump to:
          </span>
          <button
            onClick={() => {
              setCurrentPage(1);
              const el = document.getElementById('doc-page-1');
              el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="px-2.5 py-1 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 font-medium whitespace-nowrap transition-colors"
          >
            Cover / Instructions
          </button>
          {mappings.map((m) => {
            const isSelected = activeQuestionNumber === m.questionNumber;
            return (
              <button
                key={m.questionNumber}
                onClick={() => scrollToQuestion(m.questionNumber)}
                className={`px-2.5 py-1 rounded font-medium whitespace-nowrap transition-colors flex items-center gap-1 ${
                  isSelected
                    ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                    : 'bg-stone-800 hover:bg-stone-700 text-stone-300'
                }`}
              >
                <span>Q{m.questionNumber}</span>
                <span className="opacity-70 text-[10px]">({m.marks}m)</span>
              </button>
            );
          })}
          {paper.id.includes('math') && (
            <button
              onClick={() => {
                setCurrentPage(totalPages);
                const el = document.getElementById(`doc-page-${totalPages}`);
                el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="px-2 py-1 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 font-medium whitespace-nowrap transition-colors"
            >
              Formulae
            </button>
          )}
        </div>

        {/* Zoom & Page Flow Controls */}
        <div className="flex items-center gap-3 shrink-0 ml-auto">
          {/* Scroll Mode */}
          <div className="hidden lg:flex items-center bg-stone-800 rounded-md p-0.5 border border-stone-700">
            <button
              onClick={() => setScrollMode('continuous')}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                scrollMode === 'continuous' ? 'bg-stone-700 text-white' : 'text-stone-400'
              }`}
            >
              Continuous
            </button>
            <button
              onClick={() => setScrollMode('single')}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                scrollMode === 'single' ? 'bg-stone-700 text-white' : 'text-stone-400'
              }`}
            >
              Page by Page
            </button>
          </div>

          {/* Page Selector */}
          <div className="flex items-center gap-1.5 text-stone-300">
            <button
              disabled={currentPage <= 1}
              onClick={() => {
                const next = Math.max(1, currentPage - 1);
                setCurrentPage(next);
                document.getElementById(`doc-page-${next}`)?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="p-1 rounded hover:bg-stone-800 disabled:opacity-30 transition-colors"
              title="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-medium">
              Page {currentPage} of {totalPages}
            </span>
            <button
              disabled={currentPage >= totalPages}
              onClick={() => {
                const next = Math.min(totalPages, currentPage + 1);
                setCurrentPage(next);
                document.getElementById(`doc-page-${next}`)?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="p-1 rounded hover:bg-stone-800 disabled:opacity-30 transition-colors"
              title="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Zoom controls */}
          <div className="flex items-center gap-1 bg-stone-800 rounded-md p-0.5 border border-stone-700">
            <button
              onClick={() => handleZoom(-10)}
              className="p-1 hover:bg-stone-700 rounded text-stone-300 transition-colors"
              title="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleResetZoom}
              className="px-1.5 py-0.5 text-[11px] font-mono font-medium text-stone-300 hover:text-white"
              title="Reset zoom to 100%"
            >
              {zoomLevel}%
            </button>
            <button
              onClick={() => handleZoom(10)}
              className="p-1 hover:bg-stone-700 rounded text-stone-300 transition-colors"
              title="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace Body */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden relative">
        {/* LEFT / CENTER: Authentic Document Viewer with Vertical Scrolling */}
        <div
          ref={documentScrollRef}
          className={`flex-1 bg-[#070910] overflow-y-auto p-4 sm:p-6 lg:p-8 flex flex-col items-center gap-8 ${
            viewMode === 'memo' ? 'hidden' : 'block'
          }`}
        >
          {paper.permissionStatus === 'External_Reference' && !paper.redistributionAllowed ? (
            /* External Reference Paper Notice with Strict Source Classification */
            <div className="max-w-3xl w-full bg-[#0C0F19] border border-amber-500/35 rounded-3xl p-6 sm:p-8 text-zinc-200 shadow-2xl space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-amber-950/80 border border-amber-700 rounded-xl text-amber-400 shrink-0">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getSourceBadgeClass(paper.paperType)}`}>
                      {paper.paperType === 'StudyForge Original' ? 'StudyLock Original' : paper.paperType}
                    </span>
                    <span className="text-xs text-zinc-400 font-mono">Reference Examination</span>
                  </div>
                  <h2 className="text-xl font-bold text-white">
                    {paper.title}
                  </h2>
                  <p className="text-sm text-zinc-400 mt-1">
                    Source Material Traceability • Non-Redistribution Model
                  </p>
                </div>
              </div>

              <div className="bg-white/[0.04] rounded-2xl p-4 border border-white/10 space-y-3 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                <p>
                  To respect intellectual property rights and national examination regulations, StudyLock does not re-host, rewrite, or reproduce protected examination PDF documents without authorization.
                </p>
                {paper.sourceUrl && (
                  <div className="p-3 bg-black/40 rounded-xl border border-white/10 text-xs text-zinc-300 space-y-1">
                    <div className="font-semibold text-zinc-200 flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 text-indigo-400" />
                      Archive Repository Notice
                    </div>
                    <p className="text-zinc-400 leading-relaxed">
                      This paper was located on an educational archive portal ({paper.sourceUrl}).{' '}
                      <strong className="text-zinc-300">Note:</strong> The archive or repository website is a distribution host, not the creator or owner of this paper. StudyLock accurately identifies the original source institution below.
                    </p>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-stone-800 text-xs font-mono">
                  <div>
                    <span className="text-stone-400">Classification:</span>{' '}
                    <span className="text-stone-200">{paper.paperType}</span>
                  </div>
                  <div>
                    <span className="text-stone-400">Origin / Author:</span>{' '}
                    <span className="text-stone-200">{paper.sourceName}</span>
                  </div>
                  <div>
                    <span className="text-stone-400">Copyright Owner:</span>{' '}
                    <span className="text-stone-200">{paper.copyrightOwner}</span>
                  </div>
                  <div>
                    <span className="text-stone-400">Licence Type:</span>{' '}
                    <span className="text-stone-200">{paper.licence}</span>
                  </div>
                  <div>
                    <span className="text-stone-400">Exam Period:</span>{' '}
                    <span className="text-stone-200">{paper.session} {paper.year}</span>
                  </div>
                  <div>
                    <span className="text-stone-400">Structure:</span>{' '}
                    <span className="text-stone-200">{paper.totalMarks} Marks • {paper.durationMinutes} Minutes</span>
                  </div>
                </div>
              </div>

              {/* Instructions overview */}
              {paper.instructions && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                    Official Examination Instructions & Layout
                  </h3>
                  <ul className="space-y-1.5 text-xs text-stone-300 list-disc list-inside">
                    {paper.instructions.map((inst, i) => (
                      <li key={i}>{inst}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Sections Breakdown */}
              {paper.sections && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                    Section Structure
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {paper.sections.map((sec) => (
                      <div
                        key={sec.id}
                        className="bg-stone-900 p-3 rounded-lg border border-stone-800 flex justify-between items-center text-xs"
                      >
                        <span className="text-stone-200 font-medium">{sec.name}</span>
                        <span className="text-indigo-400 font-bold shrink-0 ml-2">
                          {sec.marks} Marks
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-4 border-t border-stone-800 flex flex-wrap items-center gap-3">
                {paper.sourceUrl && (
                  <a
                    href={paper.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold text-sm shadow-md transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Open Official Examination Document on {paper.sourceName}
                  </a>
                )}
                <button
                  onClick={onBack}
                  className="px-4 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-lg text-sm font-medium transition-colors"
                >
                  Return to Library
                </button>
              </div>
            </div>
          ) : (
            /* Authentic Rendered Examination Document Pages */
            <div
              className="flex flex-col items-center gap-8 w-full transition-transform duration-200"
              style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
            >
              {/* PAGE 1: OFFICIAL NSC COVER SHEET */}
              {(scrollMode === 'continuous' || currentPage === 1) && (
                <div
                  id="doc-page-1"
                  className="w-full max-w-[820px] bg-white text-stone-900 shadow-2xl rounded-sm p-8 sm:p-12 font-serif border border-stone-300 min-h-[1100px] flex flex-col justify-between"
                >
                  <div>
                    {/* Dynamic Source Authentic Cover Header */}
                    {renderCoverHeader()}

                    {/* Paper Title & Marks Box */}
                    <div className="py-6 border-b border-stone-900 flex justify-between items-end">
                      <div>
                        <h2 className="text-2xl font-black uppercase text-stone-900 tracking-tight">
                          {paper.subjectName?.toUpperCase()} {paper.paperNumber === 1 ? 'P1' : 'P2'}
                        </h2>
                        <div className="text-sm font-bold text-stone-600">
                          NOVEMBER {paper.year}
                        </div>
                      </div>
                      <div className="text-right text-sm font-bold space-y-0.5">
                        <div>MARKS: {paper.totalMarks}</div>
                        <div>TIME: 2 HOURS</div>
                      </div>
                    </div>

                    {/* Document Identification Notice */}
                    <div className="py-4 text-xs italic text-stone-600 text-center border-b border-stone-300">
                      This question paper consists of {totalPages} pages and an information sheet.
                    </div>

                    {/* Instructions & Information */}
                    <div className="py-6 space-y-3 font-sans text-xs sm:text-sm text-stone-800 leading-relaxed">
                      <h3 className="font-bold text-stone-900 uppercase tracking-wide font-serif text-sm">
                        INSTRUCTIONS AND INFORMATION
                      </h3>
                      <ol className="list-decimal list-inside space-y-2 text-stone-700">
                        <li>This question paper consists of 5 questions.</li>
                        <li>Answer ALL the questions.</li>
                        <li>
                          Clearly show ALL calculations, diagrams, graphs, and steps that you have
                          used in determining your answers.
                        </li>
                        <li>Answers only will NOT necessarily be awarded full marks.</li>
                        <li>
                          An approved scientific calculator (non-programmable and non-graphical) may
                          be used, unless stated otherwise.
                        </li>
                        <li>
                          If necessary, round off answers to TWO decimal places, unless stated
                          otherwise.
                        </li>
                        <li>Diagrams are NOT necessarily drawn to scale.</li>
                        <li>Write neatly and legibly in blue or black ink.</li>
                      </ol>
                    </div>
                  </div>

                  {/* Page 1 Footer */}
                  <div className="pt-8 border-t border-stone-400 flex justify-between items-center text-xs text-stone-600 font-sans">
                    <span>{paper.copyrightOwner ? `© ${paper.copyrightOwner} — All rights reserved` : 'Copyright reserved / Kopiereg voorbehou'}</span>
                    <span className="font-bold">Please turn over / Blaai om asseblief</span>
                    <span>Page 1 of {totalPages}</span>
                  </div>
                </div>
              )}

              {/* PAGE 2: QUESTION 1 (ALGEBRA & FACTORISATION) */}
              {(scrollMode === 'continuous' || currentPage === 2) && (
                <div
                  id="doc-page-2"
                  className="w-full max-w-[820px] bg-white text-stone-900 shadow-2xl rounded-sm p-8 sm:p-12 font-serif border border-stone-300 min-h-[1100px] flex flex-col justify-between"
                >
                  <div>
                    {/* Running Header */}
                    {renderRunningHeader()}

                    {/* QUESTION 1 */}
                    <div id="doc-question-1" className="py-6 space-y-6">
                      <div className="flex justify-between items-center border-b-2 border-stone-900 pb-1">
                        <h3 className="text-lg font-black uppercase tracking-wider text-stone-900">
                          QUESTION 1
                        </h3>
                        <span className="text-xs font-mono font-bold text-stone-600">[23 MARKS]</span>
                      </div>

                      <div className="space-y-5 font-sans text-sm text-stone-900">
                        {/* 1.1 */}
                        <div className="space-y-3">
                          <p className="font-medium">
                            1.1 Factorise the following expressions completely:
                          </p>
                          <div className="pl-6 space-y-2.5">
                            <div className="flex justify-between items-baseline">
                              <span>1.1.1 &nbsp; 3x² - 12</span>
                              <span className="text-xs font-bold text-stone-600">(2)</span>
                            </div>
                            <div className="flex justify-between items-baseline">
                              <span>1.1.2 &nbsp; 2x² + 5x - 3</span>
                              <span className="text-xs font-bold text-stone-600">(2)</span>
                            </div>
                            <div className="flex justify-between items-baseline">
                              <span>1.1.3 &nbsp; ax - ay + bx - by</span>
                              <span className="text-xs font-bold text-stone-600">(3)</span>
                            </div>
                            <div className="flex justify-between items-baseline">
                              <span>1.1.4 &nbsp; x³ - 27</span>
                              <span className="text-xs font-bold text-stone-600">(3)</span>
                            </div>
                          </div>
                        </div>

                        {/* 1.2 */}
                        <div className="space-y-3 pt-2">
                          <p className="font-medium">1.2 Solve for x:</p>
                          <div className="pl-6 space-y-2.5">
                            <div className="flex justify-between items-baseline">
                              <span>1.2.1 &nbsp; x(x - 4) = 0</span>
                              <span className="text-xs font-bold text-stone-600">(2)</span>
                            </div>
                            <div className="flex justify-between items-baseline">
                              <span>1.2.2 &nbsp; 2x² + 5x - 3 = 0</span>
                              <span className="text-xs font-bold text-stone-600">(3)</span>
                            </div>
                          </div>
                        </div>

                        {/* 1.3 */}
                        <div className="space-y-2 pt-2">
                          <div className="flex justify-between items-baseline">
                            <p className="font-medium">
                              1.3 Solve the linear inequality: &nbsp; 3 - 2x ≤ 9
                              <span className="block text-xs text-stone-600 mt-1 font-normal">
                                Represent your solution on a real number line.
                              </span>
                            </p>
                            <span className="text-xs font-bold text-stone-600">(3)</span>
                          </div>
                        </div>

                        {/* 1.4 */}
                        <div className="space-y-2 pt-2">
                          <div className="flex justify-between items-baseline">
                            <div>
                              <p className="font-medium">
                                1.4 Solve simultaneously for x and y:
                              </p>
                              <div className="pl-6 pt-1 font-mono text-xs sm:text-sm space-y-0.5 text-stone-800">
                                <div>y = 2x - 1</div>
                                <div>3x + 2y = 12</div>
                              </div>
                            </div>
                            <span className="text-xs font-bold text-stone-600">(4)</span>
                          </div>
                        </div>

                        {/* Total box */}
                        <div className="text-right pt-4 font-bold text-stone-900 border-t border-stone-300">
                          [23]
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Page 2 Footer */}
                  <div className="pt-8 border-t border-stone-400 flex justify-between items-center text-xs text-stone-600 font-sans">
                    <span>Copyright reserved</span>
                    <span className="font-bold">Please turn over</span>
                    <span>Page 2 of {totalPages}</span>
                  </div>
                </div>
              )}

              {/* PAGE 3: QUESTION 2 (EXPONENTS & SURDS) */}
              {(scrollMode === 'continuous' || currentPage === 3) && (
                <div
                  id="doc-page-3"
                  className="w-full max-w-[820px] bg-white text-stone-900 shadow-2xl rounded-sm p-8 sm:p-12 font-serif border border-stone-300 min-h-[1100px] flex flex-col justify-between"
                >
                  <div>
                    {/* Running Header */}
                    {renderRunningHeader()}

                    {/* QUESTION 2 */}
                    <div id="doc-question-2" className="py-6 space-y-6">
                      <div className="flex justify-between items-center border-b-2 border-stone-900 pb-1">
                        <h3 className="text-lg font-black uppercase tracking-wider text-stone-900">
                          QUESTION 2
                        </h3>
                        <span className="text-xs font-mono font-bold text-stone-600">[11 MARKS]</span>
                      </div>

                      <div className="space-y-6 font-sans text-sm text-stone-900">
                        {/* 2.1 */}
                        <div className="space-y-2">
                          <p className="font-medium">
                            2.1 Simplify the following algebraic expression without using a calculator:
                          </p>
                          <div className="flex justify-between items-center pl-6 pt-2">
                            <div className="font-mono text-sm sm:text-base">
                              <span className="border-b border-stone-900 pb-0.5 inline-block">
                                2<sup>n+2</sup> · 4<sup>n-1</sup>
                              </span>
                              <br />
                              <span className="pt-0.5 inline-block text-center w-full">
                                8<sup>n</sup>
                              </span>
                            </div>
                            <span className="text-xs font-bold text-stone-600">(4)</span>
                          </div>
                        </div>

                        {/* 2.2 */}
                        <div className="space-y-2 pt-4">
                          <div className="flex justify-between items-baseline">
                            <p className="font-medium">
                              2.2 Simplify the following surd expression completely:
                              <span className="block font-mono text-sm sm:text-base pt-2 pl-6">
                                √50 - √18 + √8
                              </span>
                            </p>
                            <span className="text-xs font-bold text-stone-600">(3)</span>
                          </div>
                        </div>

                        {/* 2.3 */}
                        <div className="space-y-2 pt-4">
                          <div className="flex justify-between items-baseline">
                            <div>
                              <p className="font-medium">
                                2.3 Solve for x in the following exponential equation:
                              </p>
                              <div className="font-mono text-sm sm:text-base pt-2 pl-6">
                                3<sup>x+1</sup> - 3<sup>x</sup> = 54
                              </div>
                            </div>
                            <span className="text-xs font-bold text-stone-600">(4)</span>
                          </div>
                        </div>

                        {/* Total box */}
                        <div className="text-right pt-6 font-bold text-stone-900 border-t border-stone-300">
                          [11]
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Page 3 Footer */}
                  <div className="pt-8 border-t border-stone-400 flex justify-between items-center text-xs text-stone-600 font-sans">
                    <span>Copyright reserved</span>
                    <span className="font-bold">Please turn over</span>
                    <span>Page 3 of {totalPages}</span>
                  </div>
                </div>
              )}

              {/* PAGE 4: QUESTION 3 (NUMBER PATTERNS) */}
              {(scrollMode === 'continuous' || currentPage === 4) && (
                <div
                  id="doc-page-4"
                  className="w-full max-w-[820px] bg-white text-stone-900 shadow-2xl rounded-sm p-8 sm:p-12 font-serif border border-stone-300 min-h-[1100px] flex flex-col justify-between"
                >
                  <div>
                    {/* Running Header */}
                    {renderRunningHeader()}

                    {/* QUESTION 3 */}
                    <div id="doc-question-3" className="py-6 space-y-6">
                      <div className="flex justify-between items-center border-b-2 border-stone-900 pb-1">
                        <h3 className="text-lg font-black uppercase tracking-wider text-stone-900">
                          QUESTION 3
                        </h3>
                        <span className="text-xs font-mono font-bold text-stone-600">[10 MARKS]</span>
                      </div>

                      <div className="space-y-6 font-sans text-sm text-stone-900">
                        <p className="font-medium">
                          Given the linear number sequence: &nbsp;{' '}
                          <span className="font-mono font-bold">5 ; 9 ; 13 ; 17 ; ...</span>
                        </p>

                        <div className="space-y-4 pl-4">
                          <div className="flex justify-between items-baseline">
                            <span>
                              3.1 Write down the numerical value of the next term (T<sub>5</sub>) of the sequence.
                            </span>
                            <span className="text-xs font-bold text-stone-600">(2)</span>
                          </div>

                          <div className="flex justify-between items-baseline">
                            <span>
                              3.2 Determine the general formula for the n-th term (T<sub>n</sub>) in terms of n.
                            </span>
                            <span className="text-xs font-bold text-stone-600">(3)</span>
                          </div>

                          <div className="flex justify-between items-baseline">
                            <span>
                              3.3 Calculate the value of the 50th term (T<sub>50</sub>).
                            </span>
                            <span className="text-xs font-bold text-stone-600">(2)</span>
                          </div>

                          <div className="flex justify-between items-baseline">
                            <span>
                              3.4 Which term in this sequence is equal to 305?
                            </span>
                            <span className="text-xs font-bold text-stone-600">(3)</span>
                          </div>
                        </div>

                        {/* Total box */}
                        <div className="text-right pt-6 font-bold text-stone-900 border-t border-stone-300">
                          [10]
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Page 4 Footer */}
                  <div className="pt-8 border-t border-stone-400 flex justify-between items-center text-xs text-stone-600 font-sans">
                    <span>Copyright reserved</span>
                    <span className="font-bold">Please turn over</span>
                    <span>Page 4 of {totalPages}</span>
                  </div>
                </div>
              )}

              {/* PAGE 5: QUESTION 4 (FINANCE & GROWTH) */}
              {(scrollMode === 'continuous' || currentPage === 5) && (
                <div
                  id="doc-page-5"
                  className="w-full max-w-[820px] bg-white text-stone-900 shadow-2xl rounded-sm p-8 sm:p-12 font-serif border border-stone-300 min-h-[1100px] flex flex-col justify-between"
                >
                  <div>
                    {/* Running Header */}
                    {renderRunningHeader()}

                    {/* QUESTION 4 */}
                    <div id="doc-question-4" className="py-6 space-y-6">
                      <div className="flex justify-between items-center border-b-2 border-stone-900 pb-1">
                        <h3 className="text-lg font-black uppercase tracking-wider text-stone-900">
                          QUESTION 4
                        </h3>
                        <span className="text-xs font-mono font-bold text-stone-600">[12 MARKS]</span>
                      </div>

                      <div className="space-y-6 font-sans text-sm text-stone-900">
                        {/* 4.1 */}
                        <div className="space-y-2">
                          <div className="flex justify-between items-baseline">
                            <p className="leading-relaxed">
                              4.1 Thabo deposits R8 000 into a fixed savings account for 3 years at a simple interest rate of 8,5% per annum.
                              <span className="block mt-1 font-medium">
                                Calculate the total accumulated value of his investment at the end of the 3 years.
                              </span>
                            </p>
                            <span className="text-xs font-bold text-stone-600 shrink-0 ml-4">(3)</span>
                          </div>
                        </div>

                        {/* 4.2 */}
                        <div className="space-y-3 pt-2">
                          <p className="leading-relaxed">
                            4.2 Nomsa buys a smart LED television on a hire-purchase agreement:
                          </p>
                          <ul className="list-disc list-inside pl-4 text-xs sm:text-sm text-stone-800 space-y-1">
                            <li>The cash price of the TV is R12 500.</li>
                            <li>She pays a 10% cash deposit upfront.</li>
                            <li>The remaining balance is financed at 15% per annum simple interest over 24 months.</li>
                          </ul>

                          <div className="pl-4 space-y-3 pt-1">
                            <div className="flex justify-between items-baseline">
                              <span>4.2.1 Calculate the deposit amount and the principal loan balance.</span>
                              <span className="text-xs font-bold text-stone-600 shrink-0 ml-4">(2)</span>
                            </div>
                            <div className="flex justify-between items-baseline">
                              <span>
                                4.2.2 Calculate the total amount repayable on the hire-purchase agreement, and hence determine Nomsa's fixed monthly instalment.
                              </span>
                              <span className="text-xs font-bold text-stone-600 shrink-0 ml-4">(3)</span>
                            </div>
                          </div>
                        </div>

                        {/* 4.3 */}
                        <div className="space-y-2 pt-2">
                          <div className="flex justify-between items-baseline">
                            <p className="leading-relaxed">
                              4.3 A new laptop currently costs R14 000. Due to inflation, the price of laptops increases at an average rate of 5,8% per annum compounded annually.
                              <span className="block mt-1 font-medium">
                                Calculate the estimated cost of the laptop in 4 years' time.
                              </span>
                            </p>
                            <span className="text-xs font-bold text-stone-600 shrink-0 ml-4">(4)</span>
                          </div>
                        </div>

                        {/* Total box */}
                        <div className="text-right pt-4 font-bold text-stone-900 border-t border-stone-300">
                          [12]
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Page 5 Footer */}
                  <div className="pt-8 border-t border-stone-400 flex justify-between items-center text-xs text-stone-600 font-sans">
                    <span>Copyright reserved</span>
                    <span className="font-bold">Please turn over</span>
                    <span>Page 5 of {totalPages}</span>
                  </div>
                </div>
              )}

              {/* PAGE 6: QUESTION 5 (PROBABILITY & FUNCTIONS) */}
              {(scrollMode === 'continuous' || currentPage === 6) && (
                <div
                  id="doc-page-6"
                  className="w-full max-w-[820px] bg-white text-stone-900 shadow-2xl rounded-sm p-8 sm:p-12 font-serif border border-stone-300 min-h-[1100px] flex flex-col justify-between"
                >
                  <div>
                    {/* Running Header */}
                    {renderRunningHeader()}

                    {/* QUESTION 5 */}
                    <div id="doc-question-5" className="py-6 space-y-6">
                      <div className="flex justify-between items-center border-b-2 border-stone-900 pb-1">
                        <h3 className="text-lg font-black uppercase tracking-wider text-stone-900">
                          QUESTION 5
                        </h3>
                        <span className="text-xs font-mono font-bold text-stone-600">[10 MARKS]</span>
                      </div>

                      <div className="space-y-6 font-sans text-sm text-stone-900">
                        {/* 5.1 */}
                        <div className="space-y-3">
                          <p className="leading-relaxed font-medium">
                            5.1 In a Grade 10 class of 40 learners:
                          </p>
                          <ul className="list-disc list-inside pl-4 text-xs sm:text-sm text-stone-800 space-y-0.5">
                            <li>22 learners take Accounting (A)</li>
                            <li>18 learners take Business Studies (B)</li>
                            <li>8 learners take BOTH Accounting and Business Studies</li>
                          </ul>

                          {/* Authentic Venn Diagram SVG */}
                          <div className="my-4 p-4 bg-stone-50 border border-stone-300 rounded-md flex justify-center">
                            <svg
                              viewBox="0 0 320 180"
                              className="w-full max-w-[300px] h-auto text-stone-900 font-sans"
                            >
                              <rect
                                x="10"
                                y="10"
                                width="300"
                                height="160"
                                fill="none"
                                stroke="#1c1917"
                                strokeWidth="2"
                              />
                              <text x="20" y="30" fontSize="12" fontWeight="bold">S = 40</text>
                              {/* Circle A */}
                              <circle
                                cx="120"
                                cy="95"
                                r="55"
                                fill="#e0e7ff"
                                fillOpacity="0.4"
                                stroke="#3730a3"
                                strokeWidth="2"
                              />
                              <text x="85" y="55" fontSize="12" fontWeight="bold" fill="#3730a3">A</text>
                              <text x="95" y="100" fontSize="14" fontWeight="bold">14</text>
                              {/* Circle B */}
                              <circle
                                cx="200"
                                cy="95"
                                r="55"
                                fill="#dcfce7"
                                fillOpacity="0.4"
                                stroke="#166534"
                                strokeWidth="2"
                              />
                              <text x="225" y="55" fontSize="12" fontWeight="bold" fill="#166534">B</text>
                              <text x="215" y="100" fontSize="14" fontWeight="bold">10</text>
                              {/* Intersection */}
                              <text x="155" y="100" fontSize="14" fontWeight="bold" textAnchor="middle">8</text>
                              {/* Outside */}
                              <text x="270" y="150" fontSize="13" fontWeight="bold">8</text>
                            </svg>
                          </div>

                          <div className="pl-4 space-y-3">
                            <div className="flex justify-between items-baseline">
                              <span>5.1.1 Draw and complete the Venn diagram to represent this information.</span>
                              <span className="text-xs font-bold text-stone-600">(3)</span>
                            </div>
                            <div className="flex justify-between items-baseline">
                              <span>
                                5.1.2 Calculate the probability that a learner chosen at random studies NEITHER Accounting nor Business.
                              </span>
                              <span className="text-xs font-bold text-stone-600">(2)</span>
                            </div>
                            <div className="flex justify-between items-baseline">
                              <span>
                                5.1.3 Determine whether events A and B are mutually exclusive. Provide a mathematical reason.
                              </span>
                              <span className="text-xs font-bold text-stone-600">(2)</span>
                            </div>
                          </div>
                        </div>

                        {/* 5.2 */}
                        <div className="space-y-3 pt-2">
                          <p className="font-medium">
                            5.2 Consider the hyperbola given by the equation: &nbsp;
                            <span className="font-mono">f(x) = 4/x - 2</span>
                          </p>
                          <div className="pl-4 space-y-2">
                            <div className="flex justify-between items-baseline">
                              <span>5.2.1 Write down the equations of the vertical and horizontal asymptotes of f.</span>
                              <span className="text-xs font-bold text-stone-600">(2)</span>
                            </div>
                            <div className="flex justify-between items-baseline">
                              <span>5.2.2 Calculate the coordinates of the x-intercept of f.</span>
                              <span className="text-xs font-bold text-stone-600">(1)</span>
                            </div>
                          </div>
                        </div>

                        {/* Total box */}
                        <div className="text-right pt-4 font-bold text-stone-900 border-t border-stone-300">
                          [10]
                        </div>

                        <div className="text-right font-black text-stone-900 pt-2 text-base">
                          TOTAL: [56]
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Page 6 Footer */}
                  <div className="pt-8 border-t border-stone-400 flex justify-between items-center text-xs text-stone-600 font-sans">
                    <span>Copyright reserved</span>
                    <span className="font-bold">Please turn over</span>
                    <span>Page 6 of {totalPages}</span>
                  </div>
                </div>
              )}

              {/* PAGE 7: OFFICIAL CAPS INFORMATION SHEET / FORMULAE */}
              {(scrollMode === 'continuous' || currentPage === 7) && (
                <div
                  id="doc-page-7"
                  className="w-full max-w-[820px] bg-white text-stone-900 shadow-2xl rounded-sm p-8 sm:p-12 font-serif border border-stone-300 min-h-[1100px] flex flex-col justify-between"
                >
                  <div>
                    {/* Header */}
                    <div className="text-center pb-4 border-b-2 border-stone-900">
                      <div className="text-base font-bold uppercase tracking-wider text-stone-900">
                        INFORMATION SHEET / INLIGTINGSBLAD
                      </div>
                      <div className="text-xs italic text-stone-600">
                        MATHEMATICS / WISKUNDE — GRADE 10
                      </div>
                    </div>

                    <div className="py-6 space-y-6 font-sans text-xs sm:text-sm text-stone-800">
                      {/* Financial Math */}
                      <div className="space-y-2">
                        <h4 className="font-bold text-stone-900 font-serif text-sm border-b border-stone-200 pb-1">
                          FINANCE & GROWTH / FINANSIES
                        </h4>
                        <div className="grid grid-cols-2 gap-3 font-mono text-xs sm:text-sm">
                          <div>A = P(1 + in)</div>
                          <div>A = P(1 - in)</div>
                          <div>A = P(1 + i)ⁿ</div>
                          <div>A = P(1 - i)ⁿ</div>
                        </div>
                      </div>

                      {/* Number Patterns */}
                      <div className="space-y-2">
                        <h4 className="font-bold text-stone-900 font-serif text-sm border-b border-stone-200 pb-1">
                          PATTERNS & SEQUENCES / PATRONE
                        </h4>
                        <div className="font-mono text-xs sm:text-sm">
                          T<sub>n</sub> = a + (n - 1)d
                        </div>
                      </div>

                      {/* Coordinate Geometry */}
                      <div className="space-y-2">
                        <h4 className="font-bold text-stone-900 font-serif text-sm border-b border-stone-200 pb-1">
                          COORDINATE GEOMETRY / ANALITIESE MEETKUNDE
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
                          <div>d = √[(x₂ - x₁)² + (y₂ - y₁)²]</div>
                          <div>M = ((x₁ + x₂)/2 ; (y₁ + y₂)/2)</div>
                          <div>m = (y₂ - y₁) / (x₂ - x₁)</div>
                          <div>y - y₁ = m(x - x₁)</div>
                        </div>
                      </div>

                      {/* Trigonometry */}
                      <div className="space-y-2">
                        <h4 className="font-bold text-stone-900 font-serif text-sm border-b border-stone-200 pb-1">
                          TRIGONOMETRY / TRIGONOMETRIE
                        </h4>
                        <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                          <div>sin θ = opp / hyp</div>
                          <div>cos θ = adj / hyp</div>
                          <div>tan θ = opp / adj</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Page 7 Footer */}
                  <div className="pt-8 border-t border-stone-400 flex justify-between items-center text-xs text-stone-600 font-sans">
                    <span>Copyright reserved</span>
                    <span className="font-bold uppercase tracking-widest text-stone-900">
                      END OF QUESTION PAPER
                    </span>
                    <span>Page 7 of {totalPages}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT: Synchronized Question Workspace & Per-Question Memo Integration (Requirement #4) */}
        {(viewMode === 'split' || viewMode === 'memo') && (
          <aside className="w-full md:w-[420px] lg:w-[480px] bg-[#0B0D14]/95 backdrop-blur-xl border-t md:border-t-0 md:border-l border-white/10 flex flex-col shrink-0 overflow-hidden">
            {/* Header: Question Inspector */}
            <div className="bg-white/[0.03] border-b border-white/10 px-4 py-3 flex items-center justify-between shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/35">
                    {currentMapping?.displayTitle || `QUESTION ${activeQuestionNumber}`}
                  </span>
                  <span className="text-xs text-zinc-400">
                    {currentMapping?.marks || 0} Marks
                  </span>
                </div>
                <div className="text-xs font-medium text-zinc-300 mt-0.5 truncate max-w-[280px]">
                  {currentMapping?.topic} • {currentMapping?.subtopic}
                </div>
              </div>

              {/* Quick AI Help for this question */}
              {onAskAIAboutQuestion && currentMapping?.questionExcerpt && (
                <button
                  onClick={() =>
                    onAskAIAboutQuestion(
                      currentMapping.questionExcerpt || '',
                      paper.subjectName || 'Mathematics'
                    )
                  }
                  className="flex items-center gap-1 text-[11px] px-2.5 py-1.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 font-semibold border border-indigo-500/30 transition-colors"
                  title="Ask AI Tutor to guide through this exact question"
                >
                  <Sparkles className="w-3 h-3 text-indigo-400" />
                  <span>AI Tutor</span>
                </button>
              )}
            </div>

            {/* Content area: Question detail, Student Scratchpad, and Official Marking Memo */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs sm:text-sm">
              {/* Question Outline Excerpt */}
              {currentMapping?.questionExcerpt && (
                <div className="bg-white/[0.04] rounded-2xl p-3.5 border border-white/10 text-zinc-300 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Curriculum Mapping
                  </span>
                  <p className="text-xs leading-relaxed text-zinc-300">
                    {currentMapping.questionExcerpt}
                  </p>
                  {currentMapping.capsTag && (
                    <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded-md bg-white/[0.06] text-zinc-400 border border-white/10">
                      {currentMapping.capsTag}
                    </span>
                  )}
                </div>
              )}

              {/* Learner Working / Scratchpad Area */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-zinc-300 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-indigo-400" />
                    Your Calculations & Scratchpad
                  </span>
                  <span className="text-[10px] text-zinc-500">Auto-saved</span>
                </div>
                <textarea
                  value={learnerScratchpad[activeQuestionNumber] || ''}
                  onChange={(e) =>
                    handleScratchpadChange(activeQuestionNumber, e.target.value)
                  }
                  placeholder={`Work out Question ${activeQuestionNumber} here before viewing the memo... e.g. factorise, apply formula, calculate intermediate steps.`}
                  className="w-full h-28 bg-black/40 border border-white/15 rounded-2xl p-3 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 font-mono resize-none"
                />
              </div>

              {/* MEMO INTEGRATION: PER QUESTION TOGGLE */}
              <div className="pt-2 border-t border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="font-bold text-white text-xs sm:text-sm">
                      Question {activeQuestionNumber} Official Memo
                    </span>
                  </div>

                  <button
                    onClick={() => setShowQuestionMemo((prev) => !prev)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 shadow-sm ${
                      showQuestionMemo
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30'
                    }`}
                  >
                    <span>{showQuestionMemo ? 'Hide Memo' : 'Show Memo'}</span>
                  </button>
                </div>

                {/* Question Memo Display */}
                {showQuestionMemo ? (
                  <div className="bg-white/[0.03] rounded-2xl p-4 border border-emerald-500/30 space-y-4">
                    <div className="text-xs text-zinc-400 border-b border-white/10 pb-2">
                      {currentMapping?.memoSummary}
                    </div>

                    <div className="space-y-3.5">
                      {currentMapping?.memoSteps.map((step, idx) => (
                        <div
                          key={idx}
                          className="bg-black/40 rounded-xl p-3 border border-white/10 space-y-2"
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-mono font-bold text-emerald-400 text-xs">
                              {step.subQuestion}
                            </span>
                            <span className="text-[11px] font-bold text-zinc-400">
                              [{step.marks} Marks]
                            </span>
                          </div>

                          <div className="font-mono text-xs text-zinc-200 whitespace-pre-line leading-relaxed bg-white/[0.03] p-2.5 rounded-lg border border-white/10">
                            {step.stepDetails}
                          </div>

                          {/* Marking Criteria Ticks */}
                          <div className="space-y-1 pt-1">
                            <span className="text-[10px] uppercase font-bold text-zinc-400">
                              Mark Allocation Criteria:
                            </span>
                            <ul className="space-y-1">
                              {step.ticks.map((tick, tIdx) => (
                                <li
                                  key={tIdx}
                                  className="text-[11px] text-emerald-300 flex items-start gap-1.5 leading-snug"
                                >
                                  <span className="text-emerald-400 font-bold shrink-0">✓</span>
                                  <span>{tick}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="text-right text-xs font-bold text-zinc-300 pt-2 border-t border-white/10">
                      Total for Question {activeQuestionNumber}: [{currentMapping?.marks} Marks]
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-white/[0.02] border border-dashed border-white/15 rounded-2xl text-center text-xs text-zinc-400 space-y-2">
                    <BookOpen className="w-5 h-5 mx-auto text-zinc-500" />
                    <p>
                      Attempt Question {activeQuestionNumber} on your scratchpad first, then click{' '}
                      <strong className="text-zinc-200">Show Memo</strong> to verify each mark and step.
                    </p>
                  </div>
                )}
              </div>

              {/* Topic Practice Action */}
              {onLaunchTopicPractice && currentMapping?.topic && (
                <div className="pt-3 border-t border-white/10">
                  <button
                    onClick={() => onLaunchTopicPractice(currentMapping.topic)}
                    className="w-full py-2.5 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 text-xs font-semibold border border-white/10 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>Practise More Questions on "{currentMapping.topic}"</span>
                    <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
                  </button>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
