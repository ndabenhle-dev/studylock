import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useStudy } from '../../context/StudyContext';
import {
  GraduationCap,
  TrendingUp,
  Award,
  AlertCircle,
  Plus,
  Trash2,
  Edit3,
  School,
  CheckCircle2,
  Calendar,
  Layers,
  X,
  BookOpen,
} from 'lucide-react';
import { CAPS_SUBJECTS } from '../../data/capsCurriculum';
import { SchoolAssessmentMark } from '../../types';

interface GradeTrackerViewProps {
  onNavigate: (view: string) => void;
}

export const GradeTrackerView: React.FC<GradeTrackerViewProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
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

  // Calculate South African CAPS NSC Rating Level
  const getNSCLevel = (percent: number) => {
    if (percent >= 80) return { level: 7, label: 'Outstanding (A)', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
    if (percent >= 70) return { level: 6, label: 'Meritorious (B)', color: 'bg-teal-100 text-teal-800 border-teal-200' };
    if (percent >= 60) return { level: 5, label: 'Substantial (C)', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' };
    if (percent >= 50) return { level: 4, label: 'Adequate (D)', color: 'bg-amber-100 text-amber-800 border-amber-200' };
    if (percent >= 40) return { level: 3, label: 'Moderate (E)', color: 'bg-orange-100 text-orange-800 border-orange-200' };
    if (percent >= 30) return { level: 2, label: 'Elementary (F)', color: 'bg-rose-100 text-rose-800 border-rose-200' };
    return { level: 1, label: 'Not Achieved', color: 'bg-stone-100 text-stone-700 border-stone-200' };
  };

  // Open modal for new mark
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

  // Open modal for editing existing mark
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

  // Handle Form Submission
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

  // Calculate subject-level summaries from StudyContext.schoolMarks
  const allSubjectIds = Array.from(new Set([
    ...subjects.map(s => s.id),
    ...schoolMarks.map(m => m.subjectId)
  ]));

  const subjectSummaries = allSubjectIds.map((subId) => {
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

    // Subject year average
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
  }).filter((s) => s.marksCount > 0 || ['math', 'phsc', 'lfsc', 'eng', 'zulu', 'lo'].includes(s.id));

  // APS (Admission Point Score) Calculation:
  // South African standard: sum of the best 6 subjects, excluding Life Orientation
  const nonLOSubjects = subjectSummaries.filter((s) => s.id !== 'lo' && s.marksCount > 0);
  // Sort descending by NSC level / average
  const sortedByLevel = [...nonLOSubjects].sort((a, b) => b.yearAvg - a.yearAvg);
  const best6 = sortedByLevel.slice(0, 6);
  const totalAPS = best6.reduce((acc, curr) => acc + curr.nsc.level, 0);

  // Overall average across subjects that have marks
  const assessedSubjects = subjectSummaries.filter((s) => s.marksCount > 0);
  const overallAverage = assessedSubjects.length > 0
    ? Math.round(assessedSubjects.reduce((acc, s) => acc + s.yearAvg, 0) / assessedSubjects.length)
    : 0;

  // University Benchmarks
  const universityBenchmarks = [
    { school: 'University of Cape Town (UCT)', program: 'MBChB Medicine & Surgery', requiredAps: 42, reqMet: totalAPS >= 42 },
    { school: 'Wits University', program: 'BSc Computer Science / Engineering', requiredAps: 38, reqMet: totalAPS >= 38 },
    { school: 'University of Pretoria (UP)', program: 'BCom Accounting / Financial Sciences', requiredAps: 34, reqMet: totalAPS >= 34 },
    { school: 'Stellenbosch University', program: 'BA Humanities / Law', requiredAps: 32, reqMet: totalAPS >= 32 },
    { school: 'University of Johannesburg (UJ)', program: 'BEng Technology', requiredAps: 30, reqMet: totalAPS >= 30 },
  ];

  // Filtered marks for the Assessment Log tab
  const filteredMarks = schoolMarks.filter((m) => {
    if (selectedSubjectFilter === 'all') return true;
    return m.subjectId === selectedSubjectFilter;
  });

  // Calculate live preview in modal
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
        <div>
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
            Academic Performance & APS Calculator
          </span>
          <h1 className="text-2xl font-black text-stone-900 mt-1">CAPS Grade & Matric Tracker</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Log school SBA tests, assignments, and exams to calculate your final NSC rating and University APS.
          </p>
        </div>

        {/* Action button & Stats */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Assessment Mark</span>
          </button>
          <div className="px-4 py-2 rounded-2xl bg-indigo-900 text-white text-center shadow-xs">
            <span className="text-xl font-black">{totalAPS}</span>
            <span className="text-[9px] block font-bold text-indigo-300 uppercase">APS Score</span>
          </div>
          <div className="px-4 py-2 rounded-2xl bg-stone-900 text-white text-center shadow-xs">
            <span className="text-xl font-black text-amber-400">{overallAverage}%</span>
            <span className="text-[9px] block font-bold text-stone-400 uppercase">Overall Avg</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between border-b border-stone-200 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('table')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              activeTab === 'table'
                ? 'bg-stone-900 text-white shadow-xs'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            Curriculum Marks & APS Table
          </button>
          <button
            onClick={() => setActiveTab('log')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              activeTab === 'log'
                ? 'bg-stone-900 text-white shadow-xs'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            Assessment Marks Log ({schoolMarks.length})
          </button>
        </div>

        {activeTab === 'log' && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-stone-400">Filter:</span>
            <select
              value={selectedSubjectFilter}
              onChange={(e) => setSelectedSubjectFilter(e.target.value)}
              className="text-xs border border-stone-200 rounded-lg px-2.5 py-1 bg-white text-stone-700 font-semibold"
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
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-extrabold text-stone-900 text-sm">Enrolled Subjects Year Breakdown</h2>
                <p className="text-[11px] text-stone-500">
                  Calculated automatically from your recorded SBA assessments and exams in StudyContext.
                </p>
              </div>
              <span className="text-xs text-stone-500 font-medium">
                Best 6 APS Subjects (Excl. LO): <strong>{best6.length} counted</strong>
              </span>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-stone-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 text-stone-700 font-bold border-b border-stone-200">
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
                <tbody className="divide-y divide-stone-100 text-stone-800 font-medium">
                  {subjectSummaries.map((sub) => {
                    const isCountedInAPS = sub.id !== 'lo' && best6.some(b => b.id === sub.id);

                    return (
                      <tr key={sub.id} className="hover:bg-stone-50/80 transition-colors">
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-stone-900">{sub.name}</span>
                            {sub.id === 'lo' && (
                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-stone-100 text-stone-500 font-semibold">
                                LO (Excl. from APS)
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-3 text-center font-mono">
                          {sub.t1 !== null ? `${sub.t1}%` : <span className="text-stone-300">-</span>}
                        </td>
                        <td className="p-3 text-center font-mono">
                          {sub.t2 !== null ? `${sub.t2}%` : <span className="text-stone-300">-</span>}
                        </td>
                        <td className="p-3 text-center font-mono">
                          {sub.t3 !== null ? `${sub.t3}%` : <span className="text-stone-300">-</span>}
                        </td>
                        <td className="p-3 text-center font-mono">
                          {sub.t4 !== null ? `${sub.t4}%` : <span className="text-stone-300">-</span>}
                        </td>
                        <td className="p-3 text-center font-mono font-bold text-indigo-700">
                          {sub.marksCount > 0 ? `${sub.yearAvg}%` : <span className="text-stone-300">-</span>}
                        </td>
                        <td className="p-3 text-center">
                          {sub.marksCount > 0 ? (
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${sub.nsc.color}`}>
                              Level {sub.nsc.level}
                            </span>
                          ) : (
                            <span className="text-stone-400 text-[10px]">No marks</span>
                          )}
                        </td>
                        <td className="p-3 text-center font-mono">
                          {sub.id === 'lo' ? (
                            <span className="text-stone-400 text-[10px]">—</span>
                          ) : isCountedInAPS ? (
                            <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-black text-xs">
                              +{sub.nsc.level}
                            </span>
                          ) : (
                            <span className="text-stone-400 text-[11px]">{sub.nsc.level}</span>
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
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <School className="w-5 h-5 text-indigo-600" />
              <h3 className="font-extrabold text-sm text-stone-900">
                South African University Entry Benchmarks (APS)
              </h3>
            </div>
            <p className="text-xs text-stone-500">
              Based on your current APS score of <strong>{totalAPS} points</strong> calculated from your top 6 subjects:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {universityBenchmarks.map((uni, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border text-xs flex items-center justify-between gap-3 ${
                    uni.reqMet
                      ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                      : 'bg-stone-50 border-stone-200 text-stone-700'
                  }`}
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                      {uni.school}
                    </span>
                    <p className="font-bold text-stone-900 mt-0.5">{uni.program}</p>
                    <span className="text-[10px] text-stone-500">Required: {uni.requiredAps} APS</span>
                  </div>

                  <div className="text-right shrink-0">
                    {uni.reqMet ? (
                      <span className="px-2 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-extrabold text-[10px]">
                        Qualified ✓
                      </span>
                    ) : (
                      <span className="px-2 py-1 rounded-lg bg-amber-100 text-amber-800 font-bold text-[10px]">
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
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-extrabold text-stone-900 text-sm">All Recorded School Marks</h2>
              <p className="text-[11px] text-stone-500">
                Manage, edit, or remove recorded tests, exams, and SBA assessments.
              </p>
            </div>
            <button
              onClick={handleOpenAdd}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Mark</span>
            </button>
          </div>

          {filteredMarks.length === 0 ? (
            <div className="p-12 text-center border-2 border-dashed border-stone-200 rounded-2xl">
              <BookOpen className="w-8 h-8 text-stone-300 mx-auto mb-2" />
              <p className="text-xs font-bold text-stone-700">No marks found</p>
              <p className="text-[11px] text-stone-400 mt-0.5">
                Click "Add Assessment Mark" to record your first assessment.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-stone-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 text-stone-700 font-bold border-b border-stone-200">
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
                <tbody className="divide-y divide-stone-100 text-stone-800 font-medium">
                  {filteredMarks.map((mark) => {
                    const subMeta = CAPS_SUBJECTS.find((s) => s.id === mark.subjectId);
                    const pct = Math.round((mark.markObtained / mark.totalMarks) * 100);
                    const nsc = getNSCLevel(pct);

                    return (
                      <tr key={mark.id} className="hover:bg-stone-50/80 transition-colors">
                        <td className="p-3 font-bold text-stone-900">
                          {subMeta?.name || mark.subjectId}
                        </td>
                        <td className="p-3 font-semibold text-stone-800">
                          {mark.assessmentName}
                        </td>
                        <td className="p-3 text-center font-mono">
                          Term {mark.term}
                        </td>
                        <td className="p-3 text-center font-mono font-bold">
                          {mark.markObtained} / {mark.totalMarks}
                        </td>
                        <td className="p-3 text-center font-mono font-black text-indigo-700">
                          {pct}%
                        </td>
                        <td className="p-3 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${nsc.color}`}>
                            Level {nsc.level}
                          </span>
                        </td>
                        <td className="p-3 text-center text-stone-500 font-mono text-[11px]">
                          {mark.date || '—'}
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenEdit(mark)}
                              className="p-1.5 text-stone-500 hover:text-indigo-600 hover:bg-stone-100 rounded-lg transition-colors"
                              title="Edit Mark"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => deleteSchoolMark(mark.id)}
                              className="p-1.5 text-stone-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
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
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-stone-200">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  {editingMarkId ? <Edit3 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                </div>
                <h3 className="font-extrabold text-stone-900 text-sm">
                  {editingMarkId ? 'Edit Assessment Mark' : 'Add Assessment Mark'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitMark} className="mt-4 space-y-4">
              {/* Select Subject */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Subject</label>
                <select
                  value={formSubjectId}
                  onChange={(e) => setFormSubjectId(e.target.value)}
                  className="w-full text-xs border border-stone-300 rounded-xl px-3 py-2 bg-white text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                >
                  {CAPS_SUBJECTS.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name} ({sub.code})
                    </option>
                  ))}
                </select>
              </div>

              {/* Term & Assessment Name */}
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="block text-xs font-bold text-stone-700 mb-1">Term</label>
                  <select
                    value={formTerm}
                    onChange={(e) => setFormTerm(parseInt(e.target.value) as 1 | 2 | 3 | 4)}
                    className="w-full text-xs border border-stone-300 rounded-xl px-3 py-2 bg-white text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-semibold"
                  >
                    <option value={1}>Term 1</option>
                    <option value={2}>Term 2</option>
                    <option value={3}>Term 3</option>
                    <option value={4}>Term 4 (Prelims)</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-stone-700 mb-1">Assessment Name</label>
                  <input
                    type="text"
                    value={formAssessmentName}
                    onChange={(e) => setFormAssessmentName(e.target.value)}
                    placeholder="e.g. Term 1 Control Test"
                    className="w-full text-xs border border-stone-300 rounded-xl px-3 py-2 text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
              </div>

              {/* Mark Obtained & Total Marks */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Mark Obtained</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={formMarkObtained}
                    onChange={(e) => setFormMarkObtained(e.target.value)}
                    placeholder="e.g. 78"
                    className="w-full text-xs border border-stone-300 rounded-xl px-3 py-2 text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-mono font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Maximum Mark</label>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    value={formTotalMarks}
                    onChange={(e) => setFormTotalMarks(e.target.value)}
                    placeholder="e.g. 100"
                    className="w-full text-xs border border-stone-300 rounded-xl px-3 py-2 text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-mono font-bold"
                    required
                  />
                </div>
              </div>

              {/* Live Preview Box */}
              {livePreviewPct !== null && livePreviewNSC && (
                <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] text-stone-400 uppercase font-bold block">Calculated Result</span>
                    <span className="text-lg font-black text-indigo-700">{livePreviewPct}%</span>
                  </div>
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${livePreviewNSC.color}`}>
                    NSC Level {livePreviewNSC.level} - {livePreviewNSC.label}
                  </span>
                </div>
              )}

              {/* Weight % & Date */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">SBA Weight (%)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={formWeight}
                    onChange={(e) => setFormWeight(e.target.value)}
                    className="w-full text-xs border border-stone-300 rounded-xl px-3 py-2 text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Assessment Date</label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full text-xs border border-stone-300 rounded-xl px-3 py-2 text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 text-xs font-bold hover:bg-stone-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors"
                >
                  {editingMarkId ? 'Save Changes' : 'Record Mark'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
