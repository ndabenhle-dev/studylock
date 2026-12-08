import React, { useState } from 'react';
import { useStudy } from '../../context/StudyContext';
import { motion, AnimatePresence } from 'motion/react';
import {
  GraduationCap,
  AlertCircle,
  Plus,
  Trash2,
  Edit3,
  School,
  X,
  BookOpen,
} from 'lucide-react';
import { CAPS_SUBJECTS } from '../../data/capsCurriculum';
import { SchoolAssessmentMark } from '../../types';
import { GlassyIcon } from '../common/GlassyIcon';
import { IOS_SPRING, IOS_SNAPPY } from '../common/MotionPrimitives';

interface GradeTrackerViewProps {
  onNavigate: (view: string) => void;
}

export const GradeTrackerView: React.FC<GradeTrackerViewProps> = ({ onNavigate }) => {
  const { subjects, schoolMarks, addSchoolMark, updateSchoolMark, deleteSchoolMark } = useStudy();

  const [activeTab, setActiveTab] = useState<'table' | 'log'>('table');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMarkId, setEditingMarkId] = useState<string | null>(null);

  // Form State
  const [formSubjectId, setFormSubjectId] = useState<string>('math');
  const [formTerm, setFormTerm] = useState<1 | 2 | 3 | 4>(1);
  const [formAssessmentName, setFormAssessmentName] = useState<string>('');
  const [formMarkObtained, setFormMarkObtained] = useState<string>('');
  const [formTotalMarks, setFormTotalMarks] = useState<string>('100');
  const [formWeight, setFormWeight] = useState<string>('25');
  const [formDate, setFormDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [formError, setFormError] = useState<string | null>(null);

  const getNSCLevel = (percent: number) => {
    if (percent >= 80)
      return {
        level: 7,
        label: 'Outstanding (A)',
        color: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
      };
    if (percent >= 70)
      return {
        level: 6,
        label: 'Meritorious (B)',
        color: 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/25',
      };
    if (percent >= 60)
      return {
        level: 5,
        label: 'Substantial (C)',
        color: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/25',
      };
    if (percent >= 50)
      return {
        level: 4,
        label: 'Adequate (D)',
        color: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25',
      };
    if (percent >= 40)
      return {
        level: 3,
        label: 'Moderate (E)',
        color: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/25',
      };
    if (percent >= 30)
      return {
        level: 2,
        label: 'Elementary (F)',
        color: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/25',
      };
    return {
      level: 1,
      label: 'Not Achieved',
      color: 'bg-slate-500/15 text-slate-700 dark:text-zinc-300 border-slate-500/25',
    };
  };

  const handleOpenAdd = () => {
    setEditingMarkId(null);
    setFormSubjectId(subjects[0]?.id || 'math');
    setFormTerm(1);
    setFormAssessmentName('');
    setFormMarkObtained('');
    setFormTotalMarks('100');
    setFormWeight('25');
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (mark: SchoolAssessmentMark) => {
    setEditingMarkId(mark.id);
    setFormSubjectId(mark.subjectId);
    setFormTerm(mark.term);
    setFormAssessmentName(mark.assessmentName);
    setFormMarkObtained(mark.markObtained.toString());
    setFormTotalMarks(mark.totalMarks.toString());
    setFormWeight(mark.weightPercentage.toString());
    setFormDate(mark.date || new Date().toISOString().split('T')[0]);
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSubmitMark = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const mark = parseFloat(formMarkObtained);
    const total = parseFloat(formTotalMarks);
    const weight = parseFloat(formWeight) || 25;

    if (isNaN(mark) || mark < 0) {
      setFormError('Please enter a valid obtained mark.');
      return;
    }
    if (isNaN(total) || total <= 0) {
      setFormError('Please enter a valid maximum total mark greater than 0.');
      return;
    }
    if (mark > total) {
      setFormError('Obtained mark cannot exceed total marks.');
      return;
    }
    if (!formAssessmentName.trim()) {
      setFormError('Please enter an assessment name (e.g. Term 1 Test).');
      return;
    }

    if (editingMarkId) {
      updateSchoolMark(editingMarkId, {
        subjectId: formSubjectId,
        term: formTerm,
        assessmentName: formAssessmentName.trim(),
        markObtained: mark,
        totalMarks: total,
        weightPercentage: weight,
        date: formDate,
      });
    } else {
      addSchoolMark({
        subjectId: formSubjectId,
        term: formTerm,
        assessmentName: formAssessmentName.trim(),
        markObtained: mark,
        totalMarks: total,
        weightPercentage: weight,
        date: formDate,
      });
    }

    setIsModalOpen(false);
  };

  const allSubjectIds = Array.from(
    new Set([...subjects.map((s) => s.id), ...schoolMarks.map((m) => m.subjectId)])
  );

  const subjectSummaries = allSubjectIds
    .map((subId) => {
      const subMeta = CAPS_SUBJECTS.find((s) => s.id === subId) || subjects.find((s) => s.id === subId);
      const marksForSubject = schoolMarks.filter((m) => m.subjectId === subId);

      const termAverages: Record<number, number | null> = { 1: null, 2: null, 3: null, 4: null };

      [1, 2, 3, 4].forEach((t) => {
        const termMarks = marksForSubject.filter((m) => m.term === t);
        if (termMarks.length > 0) {
          let totalPct = 0;
          termMarks.forEach((m) => {
            totalPct += (m.markObtained / m.totalMarks) * 100;
          });
          termAverages[t] = Math.round(totalPct / termMarks.length);
        }
      });

      let yearAvg = 0;
      if (marksForSubject.length > 0) {
        let totalWeighted = 0;
        let totalWeight = 0;
        marksForSubject.forEach((m) => {
          const pct = (m.markObtained / m.totalMarks) * 100;
          const w = m.weightPercentage > 0 ? m.weightPercentage : 1;
          totalWeighted += pct * w;
          totalWeight += w;
        });
        yearAvg = Math.round(totalWeighted / totalWeight);
      }

      const nsc = getNSCLevel(yearAvg);

      return {
        id: subId,
        name: subMeta?.name || subId.toUpperCase(),
        code: subMeta?.code || subId.toUpperCase(),
        category: subMeta?.category || 'Elective',
        marksCount: marksForSubject.length,
        t1: termAverages[1],
        t2: termAverages[2],
        t3: termAverages[3],
        t4: termAverages[4],
        yearAvg,
        nsc,
        target: 80,
      };
    })
    .filter((s) => s.marksCount > 0 || ['math', 'phsc', 'lfsc', 'eng', 'zulu', 'lo'].includes(s.id));

  const nonLOSubjects = subjectSummaries.filter((s) => s.id !== 'lo' && s.marksCount > 0);
  const sortedByLevel = [...nonLOSubjects].sort((a, b) => b.yearAvg - a.yearAvg);
  const best6 = sortedByLevel.slice(0, 6);
  const totalAPS = best6.reduce((acc, curr) => acc + curr.nsc.level, 0);

  const assessedSubjects = subjectSummaries.filter((s) => s.marksCount > 0);
  const overallAverage =
    assessedSubjects.length > 0
      ? Math.round(assessedSubjects.reduce((acc, s) => acc + s.yearAvg, 0) / assessedSubjects.length)
      : 0;

  const universityBenchmarks = [
    { school: 'University of Cape Town (UCT)', program: 'MBChB Medicine & Surgery', requiredAps: 42, reqMet: totalAPS >= 42 },
    { school: 'Wits University', program: 'BSc Computer Science / Engineering', requiredAps: 38, reqMet: totalAPS >= 38 },
    { school: 'University of Pretoria (UP)', program: 'BCom Accounting / Financial Sciences', requiredAps: 34, reqMet: totalAPS >= 34 },
    { school: 'Stellenbosch University', program: 'BA Humanities / Law', requiredAps: 32, reqMet: totalAPS >= 32 },
    { school: 'University of Johannesburg (UJ)', program: 'BEng Technology', requiredAps: 30, reqMet: totalAPS >= 30 },
  ];

  const filteredMarks = schoolMarks.filter((m) => {
    if (selectedSubjectFilter === 'all') return true;
    return m.subjectId === selectedSubjectFilter;
  });

  const livePreviewMark = parseFloat(formMarkObtained);
  const livePreviewTotal = parseFloat(formTotalMarks);
  const livePreviewPct =
    !isNaN(livePreviewMark) && !isNaN(livePreviewTotal) && livePreviewTotal > 0
      ? Math.round((livePreviewMark / livePreviewTotal) * 100)
      : null;
  const livePreviewNSC = livePreviewPct !== null ? getNSCLevel(livePreviewPct) : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <GlassyIcon tone="indigo" size="md">
            <GraduationCap className="w-5 h-5" />
          </GlassyIcon>
          <div>
            <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              Academic Performance & APS Calculator
            </span>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white mt-0.5 tracking-tight">
              CAPS Grade & Matric Tracker
            </h1>
            <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5">
              Log school SBA tests, assignments, and exams to calculate your final NSC rating and University APS.
            </p>
          </div>
        </div>

        {/* Action button & Stats */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-[0_8px_20px_-4px_rgba(99,102,241,0.5)] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Assessment Mark</span>
          </button>
          <div className="px-4 py-2 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-center">
            <span className="text-xl font-black text-indigo-700 dark:text-indigo-300 font-mono">
              {totalAPS}
            </span>
            <span className="text-[9px] block font-bold text-indigo-600 dark:text-indigo-400 uppercase">
              APS Score
            </span>
          </div>
          <div className="px-4 py-2 rounded-2xl ios-glass text-center">
            <span className="text-xl font-black text-amber-500 font-mono">{overallAverage}%</span>
            <span className="text-[9px] block font-bold text-slate-500 dark:text-zinc-400 uppercase">
              Overall Avg
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 dark:border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('table')}
            className={`relative px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeTab === 'table'
                ? 'text-white'
                : 'ios-glass text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {activeTab === 'table' && (
              <motion.span
                layoutId="gradeTrackerTab"
                transition={IOS_SNAPPY}
                className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 shadow-[0_6px_16px_-4px_rgba(99,102,241,0.5)]"
              />
            )}
            <span className="relative z-10">Curriculum Marks & APS Table</span>
          </button>
          <button
            onClick={() => setActiveTab('log')}
            className={`relative px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeTab === 'log'
                ? 'text-white'
                : 'ios-glass text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {activeTab === 'log' && (
              <motion.span
                layoutId="gradeTrackerTab"
                transition={IOS_SNAPPY}
                className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 shadow-[0_6px_16px_-4px_rgba(99,102,241,0.5)]"
              />
            )}
            <span className="relative z-10">Assessment Marks Log ({schoolMarks.length})</span>
          </button>
        </div>

        {activeTab === 'log' && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-zinc-400">Filter:</span>
            <select
              value={selectedSubjectFilter}
              onChange={(e) => setSelectedSubjectFilter(e.target.value)}
              className="text-xs border border-slate-200 dark:border-white/15 rounded-xl px-3 py-1.5 bg-white dark:bg-[#0F121D] text-slate-800 dark:text-white font-semibold"
            >
              <option value="all">All Subjects</option>
              {allSubjectIds.map((subId) => {
                const sMeta = CAPS_SUBJECTS.find((s) => s.id === subId);
                return (
                  <option key={subId} value={subId}>
                    {sMeta?.name || subId}
                  </option>
                );
              })}
            </select>
          </div>
        )}
      </div>

      {/* TAB 1: CURRICULUM MARKS & APS BREAKDOWN */}
      {activeTab === 'table' && (
        <div className="space-y-6">
          <div className="ios-glass-elevated p-6 sm:p-8 rounded-3xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-extrabold text-slate-900 dark:text-white text-sm">
                  Enrolled Subjects Year Breakdown
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Calculated automatically from your recorded SBA assessments and exams.
                </p>
              </div>
              <span className="text-xs text-slate-500 dark:text-zinc-400 font-medium">
                Best 6 APS Subjects (Excl. LO):{' '}
                <strong className="text-slate-900 dark:text-white">{best6.length} counted</strong>
              </span>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200/70 dark:border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/[0.04] dark:bg-white/[0.05] text-slate-700 dark:text-zinc-300 font-bold border-b border-slate-200/70 dark:border-white/10">
                  <tr>
                    <th className="p-3">Subject</th>
                    <th className="p-3 text-center">Term 1</th>
                    <th className="p-3 text-center">Term 2</th>
                    <th className="p-3 text-center">Term 3</th>
                    <th className="p-3 text-center">Prelims (T4)</th>
                    <th className="p-3 text-center">Subject Avg</th>
                    <th className="p-3 text-center">NSC Level</th>
                    <th className="p-3 text-center">APS Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/10 text-slate-800 dark:text-zinc-200 font-medium">
                  {subjectSummaries.map((sub) => {
                    const isCountedInAPS = sub.id !== 'lo' && best6.some((b) => b.id === sub.id);

                    return (
                      <tr
                        key={sub.id}
                        className="hover:bg-slate-900/[0.03] dark:hover:bg-white/[0.03] transition-colors"
                      >
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 dark:text-white">{sub.name}</span>
                            {sub.id === 'lo' && (
                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-900/5 dark:bg-white/10 text-slate-500 dark:text-zinc-400 font-semibold">
                                LO (Excl. from APS)
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-3 text-center font-mono">
                          {sub.t1 !== null ? (
                            `${sub.t1}%`
                          ) : (
                            <span className="text-slate-300 dark:text-zinc-600">-</span>
                          )}
                        </td>
                        <td className="p-3 text-center font-mono">
                          {sub.t2 !== null ? (
                            `${sub.t2}%`
                          ) : (
                            <span className="text-slate-300 dark:text-zinc-600">-</span>
                          )}
                        </td>
                        <td className="p-3 text-center font-mono">
                          {sub.t3 !== null ? (
                            `${sub.t3}%`
                          ) : (
                            <span className="text-slate-300 dark:text-zinc-600">-</span>
                          )}
                        </td>
                        <td className="p-3 text-center font-mono">
                          {sub.t4 !== null ? (
                            `${sub.t4}%`
                          ) : (
                            <span className="text-slate-300 dark:text-zinc-600">-</span>
                          )}
                        </td>
                        <td className="p-3 text-center font-mono font-bold text-indigo-600 dark:text-indigo-300">
                          {sub.marksCount > 0 ? (
                            `${sub.yearAvg}%`
                          ) : (
                            <span className="text-slate-300 dark:text-zinc-600">-</span>
                          )}
                        </td>
                        <td className="p-3 text-center">
                          {sub.marksCount > 0 ? (
                            <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border ${sub.nsc.color}`}>
                              Level {sub.nsc.level}
                            </span>
                          ) : (
                            <span className="text-slate-400 dark:text-zinc-500 text-[10px]">No marks</span>
                          )}
                        </td>
                        <td className="p-3 text-center font-mono">
                          {sub.id === 'lo' ? (
                            <span className="text-slate-400 dark:text-zinc-500 text-[10px]">—</span>
                          ) : isCountedInAPS ? (
                            <span className="px-2.5 py-0.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25 font-black text-xs">
                              +{sub.nsc.level}
                            </span>
                          ) : (
                            <span className="text-slate-400 dark:text-zinc-500 text-[11px]">{sub.nsc.level}</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* University APS Entry Eligibility Checker */}
          <div className="ios-glass p-6 sm:p-8 rounded-3xl space-y-4">
            <div className="flex items-center gap-3">
              <GlassyIcon tone="cyan" size="sm" interactive={false}>
                <School className="w-4 h-4" />
              </GlassyIcon>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                  South African University Entry Benchmarks (APS)
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Based on your current APS score of{' '}
                  <strong className="text-slate-900 dark:text-white">{totalAPS} points</strong> calculated from your top 6 subjects:
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {universityBenchmarks.map((uni, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border text-xs flex items-center justify-between gap-3 ${
                    uni.reqMet
                      ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-950 dark:text-emerald-100'
                      : 'bg-slate-900/[0.03] dark:bg-white/[0.04] border-slate-200/70 dark:border-white/10 text-slate-700 dark:text-zinc-200'
                  }`}
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 block">
                      {uni.school}
                    </span>
                    <p className="font-bold text-slate-900 dark:text-white mt-0.5">{uni.program}</p>
                    <span className="text-[10px] text-slate-500 dark:text-zinc-400">
                      Required: {uni.requiredAps} APS
                    </span>
                  </div>

                  <div className="text-right shrink-0">
                    {uni.reqMet ? (
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 font-extrabold text-[10px]">
                        Qualified ✓
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25 font-bold text-[10px]">
                        Need +{uni.requiredAps - totalAPS} pts
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ASSESSMENT LOG WITH CRUD */}
      {activeTab === 'log' && (
        <div className="ios-glass-elevated p-6 sm:p-8 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-extrabold text-slate-900 dark:text-white text-sm">
                All Recorded School Marks
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                Manage, edit, or remove recorded tests, exams, and SBA assessments.
              </p>
            </div>
            <button
              onClick={handleOpenAdd}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Mark</span>
            </button>
          </div>

          {filteredMarks.length === 0 ? (
            <div className="p-12 text-center border-2 border-dashed border-slate-200 dark:border-white/15 rounded-2xl">
              <GlassyIcon tone="indigo" size="lg" className="mx-auto mb-3" interactive={false}>
                <BookOpen className="w-6 h-6" />
              </GlassyIcon>
              <p className="text-xs font-bold text-slate-800 dark:text-white">No marks found</p>
              <p className="text-[11px] text-slate-400 dark:text-zinc-400 mt-0.5">
                Click "Add Assessment Mark" to record your first assessment.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200/70 dark:border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/[0.04] dark:bg-white/[0.05] text-slate-700 dark:text-zinc-300 font-bold border-b border-slate-200/70 dark:border-white/10">
                  <tr>
                    <th className="p-3">Subject</th>
                    <th className="p-3">Assessment Name</th>
                    <th className="p-3 text-center">Term</th>
                    <th className="p-3 text-center">Score / Total</th>
                    <th className="p-3 text-center">Percentage</th>
                    <th className="p-3 text-center">NSC Level</th>
                    <th className="p-3 text-center">Date</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/10 text-slate-800 dark:text-zinc-200 font-medium">
                  {filteredMarks.map((mark) => {
                    const subMeta = CAPS_SUBJECTS.find((s) => s.id === mark.subjectId);
                    const pct = Math.round((mark.markObtained / mark.totalMarks) * 100);
                    const nsc = getNSCLevel(pct);

                    return (
                      <tr
                        key={mark.id}
                        className="hover:bg-slate-900/[0.03] dark:hover:bg-white/[0.03] transition-colors"
                      >
                        <td className="p-3 font-bold text-slate-900 dark:text-white">
                          {subMeta?.name || mark.subjectId}
                        </td>
                        <td className="p-3 font-semibold text-slate-800 dark:text-zinc-200">
                          {mark.assessmentName}
                        </td>
                        <td className="p-3 text-center font-mono">Term {mark.term}</td>
                        <td className="p-3 text-center font-mono font-bold">
                          {mark.markObtained} / {mark.totalMarks}
                        </td>
                        <td className="p-3 text-center font-mono font-black text-indigo-600 dark:text-indigo-300">
                          {pct}%
                        </td>
                        <td className="p-3 text-center">
                          <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border ${nsc.color}`}>
                            Level {nsc.level}
                          </span>
                        </td>
                        <td className="p-3 text-center text-slate-500 dark:text-zinc-400 font-mono text-[11px]">
                          {mark.date || '—'}
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenEdit(mark)}
                              className="p-1.5 text-slate-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-slate-900/5 dark:hover:bg-white/10 rounded-lg transition-colors"
                              title="Edit Mark"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => deleteSchoolMark(mark.id)}
                              className="p-1.5 text-slate-500 dark:text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors"
                              title="Delete Mark"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ADD / EDIT MARK MODAL */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={IOS_SPRING}
              className="w-full max-w-md ios-glass-elevated rounded-3xl p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-200/70 dark:border-white/10">
                <div className="flex items-center gap-2.5">
                  <GlassyIcon tone="indigo" size="xs" interactive={false}>
                    {editingMarkId ? <Edit3 className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  </GlassyIcon>
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">
                    {editingMarkId ? 'Edit Assessment Mark' : 'Add Assessment Mark'}
                  </h3>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 text-slate-400 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-white rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {formError && (
                <div className="mt-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-200 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleSubmitMark} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    Subject
                  </label>
                  <select
                    value={formSubjectId}
                    onChange={(e) => setFormSubjectId(e.target.value)}
                    className="w-full text-xs border border-slate-200 dark:border-white/15 rounded-xl px-3 py-2.5 bg-white dark:bg-[#0F121D] text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  >
                    {CAPS_SUBJECTS.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name} ({sub.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-1">
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      Term
                    </label>
                    <select
                      value={formTerm}
                      onChange={(e) => setFormTerm(parseInt(e.target.value) as 1 | 2 | 3 | 4)}
                      className="w-full text-xs border border-slate-200 dark:border-white/15 rounded-xl px-3 py-2.5 bg-white dark:bg-[#0F121D] text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-semibold"
                    >
                      <option value={1}>Term 1</option>
                      <option value={2}>Term 2</option>
                      <option value={3}>Term 3</option>
                      <option value={4}>Term 4 (Prelims)</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      Assessment Name
                    </label>
                    <input
                      type="text"
                      value={formAssessmentName}
                      onChange={(e) => setFormAssessmentName(e.target.value)}
                      placeholder="e.g. Term 1 Control Test"
                      className="w-full text-xs border border-slate-200 dark:border-white/15 rounded-xl px-3 py-2.5 bg-white/80 dark:bg-black/40 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      Mark Obtained
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={formMarkObtained}
                      onChange={(e) => setFormMarkObtained(e.target.value)}
                      placeholder="e.g. 78"
                      className="w-full text-xs border border-slate-200 dark:border-white/15 rounded-xl px-3 py-2.5 bg-white/80 dark:bg-black/40 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-mono font-bold"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      Maximum Mark
                    </label>
                    <input
                      type="number"
                      step="1"
                      min="1"
                      value={formTotalMarks}
                      onChange={(e) => setFormTotalMarks(e.target.value)}
                      placeholder="e.g. 100"
                      className="w-full text-xs border border-slate-200 dark:border-white/15 rounded-xl px-3 py-2.5 bg-white/80 dark:bg-black/40 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-mono font-bold"
                      required
                    />
                  </div>
                </div>

                {livePreviewPct !== null && livePreviewNSC && (
                  <div className="p-3 bg-slate-900/[0.04] dark:bg-white/[0.05] border border-slate-200/70 dark:border-white/10 rounded-2xl flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 dark:text-zinc-400 uppercase font-bold block">
                        Calculated Result
                      </span>
                      <span className="text-lg font-black text-indigo-600 dark:text-indigo-300 font-mono">
                        {livePreviewPct}%
                      </span>
                    </div>
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${livePreviewNSC.color}`}>
                      NSC Level {livePreviewNSC.level} - {livePreviewNSC.label}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      SBA Weight (%)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={formWeight}
                      onChange={(e) => setFormWeight(e.target.value)}
                      className="w-full text-xs border border-slate-200 dark:border-white/15 rounded-xl px-3 py-2.5 bg-white/80 dark:bg-black/40 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      Assessment Date
                    </label>
                    <input
                      type="date"
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      className="w-full text-xs border border-slate-200 dark:border-white/15 rounded-xl px-3 py-2.5 bg-white/80 dark:bg-black/40 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-mono"
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/15 text-slate-700 dark:text-zinc-300 text-xs font-bold hover:bg-slate-900/5 dark:hover:bg-white/[0.06]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-sm transition-all"
                  >
                    {editingMarkId ? 'Save Changes' : 'Record Mark'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
