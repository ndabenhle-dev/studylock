import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useStudy } from '../../context/StudyContext';
import { GradeLevel } from '../../types';
import {
  Search,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Sparkles,
  Layers,
  FileText,
  RotateCw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getSubjectUnitsForGrade } from '../../data/atpCurriculumData';
import { GlassyIcon, GlassTone } from '../common/GlassyIcon';
import { IOS_SPRING, LiquidCard } from '../common/MotionPrimitives';

interface SubjectsExplorerProps {
  onSelectSubject: (subjectId: string) => void;
  onViewDetails?: (subjectId: string) => void;
}

const CATEGORY_TONE: Record<string, GlassTone> = {
  Mathematics: 'cyan',
  Sciences: 'amber',
  Commerce: 'violet',
  Languages: 'crimson',
  Humanities: 'emerald',
  'Services & Tech': 'indigo',
};

export const SubjectsExplorer: React.FC<SubjectsExplorerProps> = ({
  onSelectSubject,
}) => {
  const {
    subjects,
    availableSubjects,
    selectedGrade,
    setSelectedGrade,
    setSelectedSubjectId,
    isGradeRefreshing,
  } = useStudy();
  const { currentUser } = useAuth();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories: { key: string; label: string }[] = [
    { key: 'all', label: 'All Subjects' },
    { key: 'Mathematics', label: 'Mathematics' },
    { key: 'Sciences', label: 'Sciences' },
    { key: 'Commerce', label: 'Commerce' },
    { key: 'Languages', label: 'Languages' },
    { key: 'Humanities', label: 'Humanities' },
    { key: 'Services & Tech', label: 'Services & Tech' },
  ];

  const gradeFilteredSubjects =
    availableSubjects && availableSubjects.length > 0
      ? availableSubjects
      : subjects.filter((s) => !s.availableGrades || s.availableGrades.includes(selectedGrade));

  const filteredSubjects = gradeFilteredSubjects.filter((s) => {
    const matchesCategory = selectedCategory === 'all' || s.category === selectedCategory;
    const matchesQuery =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  const handleOpenSubjectNotes = (subjectId: string) => {
    setSelectedSubjectId(subjectId);
    onSelectSubject(subjectId);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Banner & Global Grade Selector */}
      <div className="ios-glass-elevated rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/15 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-indigo-500/15 border border-indigo-400/25 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>CAPS Curriculum & Annual Teaching Plans (ATP)</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-stone-900 dark:text-white tracking-tight">
              High School Subjects Explorer
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
              Select a grade to filter active CAPS units, NSC past papers, and revision notes.
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
            <div className="flex items-center gap-1.5 text-stone-500 dark:text-zinc-400 text-xs font-bold">
              <GraduationCap className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
              <span>Active Grade</span>
              {isGradeRefreshing && (
                <RotateCw className="w-3.5 h-3.5 text-indigo-500 animate-spin ml-1" />
              )}
            </div>

            <div className="flex items-center p-1.5 bg-stone-200/80 dark:bg-black/40 rounded-2xl border border-stone-300/60 dark:border-white/10">
              {([10, 11, 12] as GradeLevel[]).map((g) => {
                const isActive = selectedGrade === g;
                return (
                  <button
                    key={g}
                    id={`grade-selector-btn-${g}`}
                    onClick={() => setSelectedGrade(g)}
                    className={`relative px-4 py-2 text-xs sm:text-sm font-black rounded-xl transition-colors ${
                      isActive
                        ? 'text-white'
                        : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="explorerGradePill"
                        transition={IOS_SPRING}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 shadow-[0_6px_16px_-4px_rgba(99,102,241,0.65)]"
                      />
                    )}
                    <span className="relative z-10">Grade {g}</span>
                  </button>
                );
              })}
            </div>

            <span className="text-[11px] font-semibold text-stone-500 dark:text-zinc-400">
              Showing <span className="text-indigo-600 dark:text-cyan-300 font-bold">Grade {selectedGrade}</span> ·{' '}
              <span className="font-mono">{gradeFilteredSubjects.length}</span> subjects
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="ios-glass flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 sm:p-4 rounded-2xl">
        <div className="flex items-center gap-2 flex-1 relative">
          <Search className="w-4 h-4 text-stone-400 dark:text-zinc-500 absolute left-3.5" />
          <input
            type="text"
            placeholder={`Search Grade ${selectedGrade} subjects by title or code...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-3 py-2 text-xs sm:text-sm rounded-xl bg-white/80 dark:bg-white/[0.05] border border-stone-200 dark:border-white/10 text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-medium"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {categories.map((c) => {
            const isCatActive = selectedCategory === c.key;
            return (
              <button
                key={c.key}
                onClick={() => setSelectedCategory(c.key)}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl whitespace-nowrap transition-all ${
                  isCatActive
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-white/[0.06]'
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Subjects Grid */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 transition-opacity duration-200 ${
          isGradeRefreshing ? 'opacity-50' : 'opacity-100'
        }`}
      >
        {filteredSubjects.map((s) => {
          const isEnrolled = currentUser?.enrolledSubjectIds?.includes(s.id);
          const gradeCurriculum = getSubjectUnitsForGrade(s.id, selectedGrade);
          const p1TopicCount = gradeCurriculum.units.paper1?.topics.length || 0;
          const p2TopicCount = gradeCurriculum.units.paper2?.topics.length || 0;
          const totalUnitsCount = p1TopicCount + p2TopicCount;
          const tone = CATEGORY_TONE[s.category] || 'indigo';

          return (
            <LiquidCard
              key={s.id}
              id={`subject-card-${s.id}`}
              onClick={() => handleOpenSubjectNotes(s.id)}
              className="p-5 sm:p-6 cursor-pointer hover:border-indigo-400/45 flex flex-col justify-between group"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <GlassyIcon tone={tone} size="sm" interactive={false}>
                      <BookOpen className="w-4 h-4" />
                    </GlassyIcon>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                      {s.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isEnrolled && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-400/25 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Enrolled</span>
                      </span>
                    )}
                    <span className="text-xs font-mono font-black text-indigo-600 dark:text-cyan-300 bg-indigo-500/15 px-2 py-0.5 rounded-md">
                      {s.code}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-1.5 text-[10px] font-mono font-bold text-stone-500 dark:text-zinc-400">
                    <span className="text-amber-600 dark:text-amber-300">Grade {selectedGrade} CAPS</span>
                    {totalUnitsCount > 0 && (
                      <>
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <Layers className="w-3 h-3" />
                          {totalUnitsCount} Units
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display font-black text-stone-900 dark:text-white text-lg group-hover:text-indigo-500 dark:group-hover:text-cyan-300 transition-colors">
                    {s.name}
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                    {s.description}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-stone-200/70 dark:border-white/[0.08] flex flex-wrap gap-1.5">
                  {s.paperStructure?.paper1 && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-100 dark:bg-white/[0.05] border border-stone-200 dark:border-white/[0.08] text-stone-600 dark:text-zinc-300 flex items-center gap-1">
                      <FileText className="w-2.5 h-2.5 text-indigo-400" />
                      <span>Paper 1</span>
                    </span>
                  )}
                  {s.paperStructure?.paper2 && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-100 dark:bg-white/[0.05] border border-stone-200 dark:border-white/[0.08] text-stone-600 dark:text-zinc-300 flex items-center gap-1">
                      <FileText className="w-2.5 h-2.5 text-cyan-400" />
                      <span>Paper 2</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t border-stone-200/70 dark:border-white/[0.08] flex items-center justify-between">
                <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-300 flex items-center gap-1.5">
                  <span>Open Study Notes</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
                <span className="text-[10px] font-mono font-bold text-stone-400 dark:text-zinc-500">
                  ATP Aligned
                </span>
              </div>
            </LiquidCard>
          );
        })}
      </div>

      {filteredSubjects.length === 0 && (
        <div className="p-12 text-center ios-glass rounded-3xl">
          <BookOpen className="w-8 h-8 text-stone-400 dark:text-zinc-500 mx-auto mb-3" />
          <h3 className="font-bold text-stone-800 dark:text-white text-sm">No subjects found</h3>
          <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
            No subjects match your query for Grade {selectedGrade}. Try adjusting your search term.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
            }}
            className="mt-4 px-4 py-2 text-xs font-bold text-indigo-600 dark:text-indigo-300 bg-indigo-500/15 rounded-xl"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
};
