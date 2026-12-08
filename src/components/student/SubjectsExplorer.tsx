import React, { useState } from 'react';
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
  Clock,
  RotateCw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getSubjectUnitsForGrade } from '../../data/atpCurriculumData';

interface SubjectsExplorerProps {
  onSelectSubject: (subjectId: string) => void;
  onViewDetails?: (subjectId: string) => void;
}

export const SubjectsExplorer: React.FC<SubjectsExplorerProps> = ({
  onSelectSubject,
  onViewDetails,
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

  // Filter subjects strictly according to active Grade and search/category criteria
  const gradeFilteredSubjects = (availableSubjects && availableSubjects.length > 0)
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

  const handleGradeChange = (grade: GradeLevel) => {
    setSelectedGrade(grade);
  };

  const handleOpenSubjectNotes = (subjectId: string) => {
    setSelectedSubjectId(subjectId);
    onSelectSubject(subjectId);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Banner & Global Grade Selector */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-xs relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-50/50 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-[11px] font-bold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>CAPS Curriculum & Annual Teaching Plans (ATP)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
              High School Subjects Explorer
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 mt-1.5 leading-relaxed">
              Explore Department of Basic Education CAPS-aligned subjects. Select a grade to filter the active curriculum, exam papers, and comprehensive study notes.
            </p>
          </div>

          {/* Global Grade Selector Controls */}
          <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
            <div className="flex items-center gap-1.5 text-stone-500 text-xs font-bold">
              <GraduationCap className="w-4 h-4 text-indigo-600" />
              <span>Select Active Grade</span>
              {isGradeRefreshing && (
                <RotateCw className="w-3.5 h-3.5 text-indigo-600 animate-spin ml-1" />
              )}
            </div>

            <div className="flex items-center p-1.5 bg-stone-100 rounded-2xl border border-stone-200/80 shadow-2xs">
              {([10, 11, 12] as GradeLevel[]).map((g) => {
                const isActive = selectedGrade === g;
                return (
                  <button
                    key={g}
                    id={`grade-selector-btn-${g}`}
                    onClick={() => handleGradeChange(g)}
                    className={`px-4 py-2 text-xs sm:text-sm font-black rounded-xl transition-all flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-xs scale-102'
                        : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
                    }`}
                  >
                    <span>Grade {g}</span>
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    )}
                  </button>
                );
              })}
            </div>

            <span className="text-[11px] font-semibold text-stone-500">
              Filtered for <span className="text-indigo-700 font-bold">Grade {selectedGrade}</span> • {gradeFilteredSubjects.length} subjects available
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 sm:p-4 rounded-2xl border border-stone-200/90 shadow-xs">
        <div className="flex items-center gap-2 flex-1 relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5" />
          <input
            type="text"
            placeholder={`Search Grade ${selectedGrade} subjects by title or code...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-3 py-2 text-xs sm:text-sm rounded-xl bg-stone-50 border border-stone-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-medium"
          />
        </div>

        {/* Category Pill Filters */}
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
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grade Refresh Transition Indicator */}
      {isGradeRefreshing && (
        <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold text-indigo-700 animate-pulse">
          <RotateCw className="w-4 h-4 animate-spin text-indigo-600" />
          <span>Refreshing CAPS curriculum and notes for Grade {selectedGrade}...</span>
        </div>
      )}

      {/* Subjects Grid */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 transition-opacity duration-200 ${isGradeRefreshing ? 'opacity-50' : 'opacity-100'}`}>
        {filteredSubjects.map((s) => {
          const isEnrolled = currentUser?.enrolledSubjectIds?.includes(s.id);
          const gradeCurriculum = getSubjectUnitsForGrade(s.id, selectedGrade);
          const p1TopicCount = gradeCurriculum.units.paper1?.topics.length || 0;
          const p2TopicCount = gradeCurriculum.units.paper2?.topics.length || 0;
          const totalUnitsCount = p1TopicCount + p2TopicCount;

          return (
            <div
              key={s.id}
              id={`subject-card-${s.id}`}
              onClick={() => handleOpenSubjectNotes(s.id)}
              className="bg-white p-5 sm:p-6 rounded-3xl border border-stone-200/90 hover:border-indigo-400 hover:shadow-lg cursor-pointer transition-all flex flex-col justify-between group relative overflow-hidden"
            >
              <div className="space-y-3">
                {/* Header: Category, Grade Badges, Code, Enrolled badge */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700 uppercase tracking-wider">
                    {s.category}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {/* Small Grade-specific Badges: G10, G11, G12 */}
                    <div className="flex items-center gap-1" title="Available grades for this subject">
                      {([10, 11, 12] as GradeLevel[]).map((g) => {
                        const isAvailable = (s.availableGrades || [10, 11, 12]).includes(g);
                        const isCurrent = g === selectedGrade;
                        if (!isAvailable) return null;
                        return (
                          <span
                            key={g}
                            className={`text-[9px] font-black px-1.5 py-0.5 rounded leading-none transition-all ${
                              isCurrent
                                ? 'bg-indigo-600 text-white shadow-2xs ring-1 ring-indigo-700/50'
                                : 'bg-stone-100 text-stone-600 border border-stone-200/80 hover:bg-stone-200'
                            }`}
                            title={`Grade ${g}${isCurrent ? ' (Active Curriculum Filter)' : ' (Available)'}`}
                          >
                            G{g}
                          </span>
                        );
                      })}
                    </div>

                    {isEnrolled && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1 border border-emerald-200/60">
                        <CheckCircle2 className="w-3 h-3" />
                        <span className="hidden sm:inline">Enrolled</span>
                      </span>
                    )}
                    <span className="text-xs font-mono font-black text-indigo-600 bg-indigo-50/80 px-2 py-0.5 rounded-md">
                      {s.code}
                    </span>
                  </div>
                </div>

                {/* Title and Grade Tag */}
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 border border-amber-200">
                      Grade {selectedGrade} CAPS
                    </span>
                    {totalUnitsCount > 0 && (
                      <span className="text-[10px] font-semibold text-stone-500 flex items-center gap-1">
                        <Layers className="w-3 h-3 text-stone-400" />
                        {totalUnitsCount} Curriculum Units
                      </span>
                    )}
                  </div>
                  <h3 className="font-black text-stone-900 text-lg group-hover:text-indigo-600 transition-colors">
                    {s.name}
                  </h3>
                  <p className="text-xs text-stone-500 mt-1 line-clamp-2 leading-relaxed font-normal">
                    {s.description}
                  </p>
                </div>

                {/* Examination & Paper Structure Chips */}
                <div className="pt-2 border-t border-stone-100 flex flex-wrap gap-1.5">
                  {s.paperStructure?.paper1 && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-50 border border-stone-200 text-stone-600 flex items-center gap-1">
                      <FileText className="w-2.5 h-2.5 text-indigo-500" />
                      <span>Paper 1</span>
                    </span>
                  )}
                  {s.paperStructure?.paper2 && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-50 border border-stone-200 text-stone-600 flex items-center gap-1">
                      <FileText className="w-2.5 h-2.5 text-indigo-500" />
                      <span>Paper 2</span>
                    </span>
                  )}
                  {s.paperStructure?.paper3 && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-50 border border-stone-200 text-stone-600 flex items-center gap-1">
                      <FileText className="w-2.5 h-2.5 text-indigo-500" />
                      <span>Paper 3</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 pt-3.5 border-t border-stone-100 flex items-center justify-between">
                <span className="text-xs font-extrabold text-indigo-600 group-hover:text-indigo-700 flex items-center gap-1.5">
                  <span>Open Grade {selectedGrade} Study Notes</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
                <span className="text-[10px] font-bold text-stone-400 bg-stone-100 px-2 py-0.5 rounded-md">
                  ATP Aligned
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {filteredSubjects.length === 0 && (
        <div className="p-12 text-center bg-white rounded-3xl border border-stone-200">
          <BookOpen className="w-8 h-8 text-stone-300 mx-auto mb-3" />
          <h3 className="font-bold text-stone-800 text-sm">No subjects found</h3>
          <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
            No subjects match your query for Grade {selectedGrade} in this category. Try adjusting your search term or switching grades.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
            }}
            className="mt-4 px-4 py-2 text-xs font-bold text-indigo-600 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition-colors"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
};
