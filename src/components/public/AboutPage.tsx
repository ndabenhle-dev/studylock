import React from 'react';
import { Award, BookOpen, ShieldCheck } from 'lucide-react';
import { GlassyIcon } from '../common/GlassyIcon';
import { LiquidCard } from '../common/MotionPrimitives';
import { useAuth } from '../../context/AuthContext';

interface AboutPageProps {
  onNavigate: (view: string) => void;
  onOpenAuth?: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate, onOpenAuth }) => {
  const { isAuthenticated } = useAuth();
  const levels = [
    { level: 'Level 7 (80–100%)', desc: 'Outstanding', style: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' },
    { level: 'Level 6 (70–79%)', desc: 'Meritorious', style: 'border-teal-500/35 bg-teal-500/10 text-teal-700 dark:text-teal-300' },
    { level: 'Level 5 (60–69%)', desc: 'Substantial', style: 'border-cyan-500/35 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300' },
    { level: 'Level 4 (50–59%)', desc: 'Adequate', style: 'border-indigo-500/35 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300' },
    { level: 'Level 3 (40–49%)', desc: 'Moderate', style: 'border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300' },
    { level: 'Level 2 (30–39%)', desc: 'Elementary', style: 'border-orange-500/35 bg-orange-500/10 text-orange-700 dark:text-orange-300' },
    { level: 'Level 1 (0–29%)', desc: 'Not Achieved', style: 'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300 col-span-2' },
  ];

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
            Our Academic Mission
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-stone-900 dark:text-white mt-2">
            Democratizing Quality Matric Exam Preparation
          </h1>
          <p className="text-stone-600 dark:text-zinc-400 text-sm mt-3 leading-relaxed">
            StudyLock equips Grades 10–12 learners worldwide with structured revision tools, past papers, and CAPS/NSC alignment.
          </p>
        </div>

        <div className="space-y-6">
          <LiquidCard className="p-7 sm:p-8">
            <div className="flex items-center gap-3 mb-4">
              <GlassyIcon tone="indigo" size="sm">
                <BookOpen className="w-4 h-4" />
              </GlassyIcon>
              <h2 className="font-display text-lg font-black text-stone-900 dark:text-white">
                Aligned with the CAPS / NSC Curriculum
              </h2>
            </div>
            <p className="text-stone-600 dark:text-zinc-400 text-xs mb-3 leading-relaxed">
              The Department of Basic Education (DBE) Curriculum Assessment Policy Statements (CAPS) defines the syllabus, cognitive levels, and examination structures for South African schools.
            </p>
            <p className="text-stone-600 dark:text-zinc-400 text-xs leading-relaxed">
              StudyLock follows the official Four-Term ATP progression, tagging practice problems to exact CAPS sections and NSC cognitive level weightings.
            </p>
          </LiquidCard>

          <LiquidCard className="p-7 sm:p-8">
            <div className="flex items-center gap-3 mb-4">
              <GlassyIcon tone="amber" size="sm">
                <Award className="w-4 h-4" />
              </GlassyIcon>
              <h2 className="font-display text-lg font-black text-stone-900 dark:text-white">
                The 7-Level NSC Achievement Scale
              </h2>
            </div>
            <p className="text-stone-600 dark:text-zinc-400 text-xs mb-4">
              Test diagnostics are calibrated directly against official National Senior Certificate grading levels:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              {levels.map((l) => (
                <div key={l.level} className={`p-3 rounded-xl border ${l.style}`}>
                  <p className="font-extrabold">{l.level}</p>
                  <p className="text-[11px] opacity-85">{l.desc}</p>
                </div>
              ))}
            </div>
          </LiquidCard>

          <LiquidCard className="p-7 sm:p-8">
            <div className="flex items-center gap-3 mb-4">
              <GlassyIcon tone="emerald" size="sm">
                <ShieldCheck className="w-4 h-4" />
              </GlassyIcon>
              <h2 className="font-display text-lg font-black text-stone-900 dark:text-white">
                Independent & Original Educational Content
              </h2>
            </div>
            <p className="text-stone-600 dark:text-zinc-400 text-xs leading-relaxed">
              All practice questions, revision notes, and study guides on StudyLock are crafted to prepare Grades 10–12 learners for National Senior Certificate assessments.
            </p>
          </LiquidCard>
        </div>

        <div className="text-center mt-10">
          <button
            onClick={() => (isAuthenticated ? onNavigate('dashboard') : onOpenAuth ? onOpenAuth() : onNavigate('notes'))}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-extrabold text-xs shadow-[0_10px_28px_-6px_rgba(99,102,241,0.6)]"
          >
            {isAuthenticated ? 'Open Student Dashboard' : 'Create Free Account'}
          </button>
        </div>
      </div>
    </div>
  );
};
