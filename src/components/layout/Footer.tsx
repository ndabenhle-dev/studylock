import React from 'react';
import { StudyForgeBrand } from '../common/StudyForgeBrand';
import { useAuth } from '../../context/AuthContext';

interface FooterProps {
  onNavigate: (view: string) => void;
  onOpenFocusLock?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenFocusLock }) => {
  const { isOwnerAdmin } = useAuth();

  return (
    <footer className="relative z-10 bg-stone-950/95 dark:bg-[#040407]/90 backdrop-blur-xl text-zinc-400 border-t border-stone-800 dark:border-white/[0.08] pt-12 pb-8 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand Col */}
          <div className="space-y-3">
            <StudyForgeBrand
              onClick={() => onNavigate('landing')}
              variant="dark"
              logoSize="md"
              showCapsNsc={false}
              showSlogan={false}
            />
            <p className="text-zinc-400 text-xs leading-relaxed pt-1">
              Global high school study, exam mastery, and CAPS/NSC preparation platform built for learners in every country.
            </p>
            <div className="flex items-center gap-2 pt-1 flex-wrap text-[10px] font-bold">
              <span className="px-2 py-0.5 rounded-md bg-white/[0.05] text-cyan-400 border border-white/[0.08]">
                Global Access
              </span>
              <span className="px-2 py-0.5 rounded-md bg-white/[0.05] text-emerald-400 border border-white/[0.08]">
                CAPS & NSC Ready
              </span>
              <span className="px-2 py-0.5 rounded-md bg-white/[0.05] text-indigo-400 border border-white/[0.08]">
                Grades 10–12
              </span>
            </div>
          </div>

          {/* Subjects */}
          <div>
            <p className="font-bold text-white uppercase tracking-wider mb-3 text-[11px]">Core Subjects</p>
            <ul className="space-y-1.5 text-zinc-400">
              <li><button onClick={() => onNavigate('subjects')} className="hover:text-white transition-colors">Mathematics (P1 & P2)</button></li>
              <li><button onClick={() => onNavigate('subjects')} className="hover:text-white transition-colors">Physical Sciences (Physics & Chem)</button></li>
              <li><button onClick={() => onNavigate('subjects')} className="hover:text-white transition-colors">Life Sciences (Biology)</button></li>
              <li><button onClick={() => onNavigate('subjects')} className="hover:text-white transition-colors">English First Additional & HL</button></li>
              <li><button onClick={() => onNavigate('subjects')} className="hover:text-white transition-colors">Accounting & Business Studies</button></li>
            </ul>
          </div>

          {/* Study Tools */}
          <div>
            <p className="font-bold text-white uppercase tracking-wider mb-3 text-[11px]">Exam Prep Tools</p>
            <ul className="space-y-1.5 text-zinc-400">
              <li><button onClick={() => onNavigate('notes')} className="hover:text-white transition-colors">Revision Notes</button></li>
              <li><button onClick={() => onNavigate('practice')} className="hover:text-white transition-colors">Question Bank</button></li>
              <li><button onClick={() => onNavigate('quizzes')} className="hover:text-white transition-colors">Timed Quizzes</button></li>
              <li><button onClick={() => onNavigate('papers')} className="hover:text-white transition-colors">Past Papers & Memorandums</button></li>
              <li><button onClick={() => onNavigate('tutor')} className="hover:text-white transition-colors">AI Study Tutor (Gemini)</button></li>
              <li>
                <button
                  onClick={() => (onOpenFocusLock ? onOpenFocusLock() : onNavigate('dashboard'))}
                  className="hover:text-white transition-colors"
                >
                  StudyLock Focus Engine
                </button>
              </li>
            </ul>
          </div>

          {/* Plans & Info */}
          <div>
            <p className="font-bold text-white uppercase tracking-wider mb-3 text-[11px]">Plans & Support</p>
            <ul className="space-y-1.5 text-zinc-400">
              <li><button onClick={() => onNavigate('pricing')} className="hover:text-white transition-colors">Global Plans & Pricing</button></li>
              <li><button onClick={() => onNavigate('features')} className="hover:text-white transition-colors">Platform Features</button></li>
              <li><button onClick={() => onNavigate('about')} className="hover:text-white transition-colors">Curriculum Standards</button></li>
              <li><button onClick={() => onNavigate('contact')} className="hover:text-white transition-colors">Contact & Support</button></li>
              {isOwnerAdmin && (
                <li>
                  <button onClick={() => onNavigate('admin')} className="text-rose-400 hover:text-rose-300 font-bold transition-colors">
                    Owner Cloud Console
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between text-[11px] text-zinc-500 gap-4">
          <p>© {new Date().getFullYear()} StudyLock. Available worldwide for secondary and matric learners.</p>
          <p className="text-zinc-500 text-center sm:text-right">
            Independent global education platform supporting STEM mastery & CAPS/NSC exam specifications.
          </p>
        </div>
      </div>
    </footer>
  );
};
