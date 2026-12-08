import React from 'react';
import { Award, BookOpen, CheckCircle2, ShieldCheck } from 'lucide-react';

interface AboutPageProps {
  onNavigate: (view: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="bg-stone-50 min-h-screen py-12 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Our Academic Mission</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-900 mt-2">
            Democratizing Quality Matric Exam Preparation
          </h1>
          <p className="text-stone-600 text-sm mt-3 leading-relaxed">
            StudyForge was built to provide every South African high school learner—regardless of location or resources—with world-class, curriculum-aligned academic revision tools.
          </p>
        </div>

        {/* Content sections */}
        <div className="space-y-8 text-stone-800 text-sm leading-relaxed">
          <div className="bg-white p-8 rounded-2xl border border-stone-200 shadow-xs">
            <h2 className="text-lg font-extrabold text-stone-900 mb-3 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              <span>Aligned with the CAPS / NSC Curriculum</span>
            </h2>
            <p className="text-stone-600 text-xs mb-3 leading-relaxed">
              The Department of Basic Education (DBE) Curriculum Assessment Policy Statements (CAPS) defines the exact syllabus, cognitive levels, and formal examination structures for South African schools.
            </p>
            <p className="text-stone-600 text-xs leading-relaxed">
              StudyForge is structured strictly around these guidelines. Our notes follow the official Four-Term progression, questions are tagged to specific CAPS sections, and our scoring reflects NSC cognitive level weightings (Knowledge, Routine Procedures, Complex Procedures, and Problem Solving).
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-stone-200 shadow-xs">
            <h2 className="text-lg font-extrabold text-stone-900 mb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-600" />
              <span>The 7-Level NSC Achievement Scale</span>
            </h2>
            <p className="text-stone-600 text-xs mb-4">
              We calibrate our test diagnostics against the official National Senior Certificate grading levels:
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 font-medium">
                <p className="font-extrabold text-emerald-800">Level 7 (80–100%)</p>
                <p className="text-[11px] text-emerald-700">Outstanding Achievement</p>
              </div>
              <div className="p-2.5 rounded-lg bg-teal-50 border border-teal-200 text-teal-950 font-medium">
                <p className="font-extrabold text-teal-800">Level 6 (70–79%)</p>
                <p className="text-[11px] text-teal-700">Meritorious Achievement</p>
              </div>
              <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-950 font-medium">
                <p className="font-extrabold text-blue-800">Level 5 (60–69%)</p>
                <p className="text-[11px] text-blue-700">Substantial Achievement</p>
              </div>
              <div className="p-2.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-950 font-medium">
                <p className="font-extrabold text-indigo-800">Level 4 (50–59%)</p>
                <p className="text-[11px] text-indigo-700">Adequate Achievement</p>
              </div>
              <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 font-medium">
                <p className="font-extrabold text-amber-800">Level 3 (40–49%)</p>
                <p className="text-[11px] text-amber-700">Moderate Achievement</p>
              </div>
              <div className="p-2.5 rounded-lg bg-orange-50 border border-orange-200 text-orange-950 font-medium">
                <p className="font-extrabold text-orange-800">Level 2 (30–39%)</p>
                <p className="text-[11px] text-orange-700">Elementary Achievement</p>
              </div>
              <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-950 font-medium col-span-2">
                <p className="font-extrabold text-rose-800">Level 1 (0–29%)</p>
                <p className="text-[11px] text-rose-700">Not Achieved</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-stone-200 shadow-xs">
            <h2 className="text-lg font-extrabold text-stone-900 mb-3 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-600" />
              <span>Independent & Original Educational Content</span>
            </h2>
            <p className="text-stone-600 text-xs leading-relaxed">
              StudyForge is an independent educational platform created to support students preparing for their Grade 12 National Senior Certificate (NSC) examinations. All practice questions, notes, and study guides are original educational syntheses designed by experienced South African tutors.
            </p>
          </div>
        </div>

        <div className="text-center mt-12">
          <button
            onClick={() => onNavigate('dashboard')}
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md"
          >
            Go to Student Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};
