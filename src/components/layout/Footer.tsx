import React from 'react';
import { StudyForgeBrand } from '../common/StudyForgeBrand';

interface FooterProps {
  onNavigate: (view: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-stone-900 text-stone-300 border-t border-stone-800 pt-12 pb-8 text-xs">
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
            <p className="text-stone-400 text-xs leading-relaxed pt-1">
              The complete South African CAPS and NSC curriculum revision platform for Grades 10–12 learners.
            </p>
            <div className="flex items-center gap-2 pt-1 flex-wrap">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-stone-800 text-blue-400 border border-stone-700">
                CAPS Aligned
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-stone-800 text-emerald-400 border border-stone-700">
                NSC Exams
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-stone-800 text-indigo-400 border border-stone-700">
                Grades 10–12
              </span>
            </div>
          </div>

          {/* Subjects */}
          <div>
            <p className="font-bold text-white uppercase tracking-wider mb-3 text-[11px]">Core Subjects</p>
            <ul className="space-y-1.5 text-stone-400">
              <li><button onClick={() => onNavigate('subjects')} className="hover:text-white">Mathematics (P1 & P2)</button></li>
              <li><button onClick={() => onNavigate('subjects')} className="hover:text-white">Physical Sciences (Physics & Chem)</button></li>
              <li><button onClick={() => onNavigate('subjects')} className="hover:text-white">Life Sciences (Biology)</button></li>
              <li><button onClick={() => onNavigate('subjects')} className="hover:text-white">English First Additional & HL</button></li>
              <li><button onClick={() => onNavigate('subjects')} className="hover:text-white">Accounting & Business Studies</button></li>
            </ul>
          </div>

          {/* Study Tools */}
          <div>
            <p className="font-bold text-white uppercase tracking-wider mb-3 text-[11px]">Exam Prep Tools</p>
            <ul className="space-y-1.5 text-stone-400">
              <li><button onClick={() => onNavigate('notes')} className="hover:text-white">Revision Notes</button></li>
              <li><button onClick={() => onNavigate('practice')} className="hover:text-white">Question Bank</button></li>
              <li><button onClick={() => onNavigate('quizzes')} className="hover:text-white">Timed Quizzes</button></li>
              <li><button onClick={() => onNavigate('papers')} className="hover:text-white">Past Papers & Memorandums</button></li>
              <li><button onClick={() => onNavigate('tutor')} className="hover:text-white">AI Study Tutor (Gemini)</button></li>
              <li><button onClick={() => onNavigate('studylock')} className="hover:text-white">StudyForge Focus Engine</button></li>
            </ul>
          </div>

          {/* Portals & Legal */}
          <div>
            <p className="font-bold text-white uppercase tracking-wider mb-3 text-[11px]">Portals & Info</p>
            <ul className="space-y-1.5 text-stone-400">
              <li><button onClick={() => onNavigate('teacher')} className="hover:text-white">Teacher Dashboard</button></li>
              <li><button onClick={() => onNavigate('parent')} className="hover:text-white">Parent Portal</button></li>
              <li><button onClick={() => onNavigate('admin')} className="hover:text-white">Admin CMS</button></li>
              <li><button onClick={() => onNavigate('pricing')} className="hover:text-white">Subscription Plans (ZAR)</button></li>
              <li><button onClick={() => onNavigate('about')} className="hover:text-white">Curriculum Standards</button></li>
              <li><button onClick={() => onNavigate('contact')} className="hover:text-white">Contact & Support</button></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between text-[11px] text-stone-500 gap-4">
          <p>© {new Date().getFullYear()} StudyForge. All rights reserved. Designed for South African High School Students.</p>
          <p className="text-stone-500 text-center sm:text-right">
            Independent educational tool structured according to South African CAPS curriculum specifications.
          </p>
        </div>
      </div>
    </footer>
  );
};
