import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useStudy } from '../../context/StudyContext';
import { StudyForgeBrand } from '../common/StudyForgeBrand';
import {
  Flame,
  Search,
  Bell,
  Sparkles,
  BookOpen,
  User,
  LogOut,
  ChevronDown,
  Shield,
  GraduationCap,
  Users,
  Lock,
  Menu,
  X,
} from 'lucide-react';
import { UserRole } from '../../types';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenSearch: () => void;
  onOpenFocusLock: () => void;
  onOpenAuth: () => void;
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  onOpenSearch,
  onOpenFocusLock,
  onOpenAuth,
  onToggleSidebar,
}) => {
  const { currentUser, currentRole, switchRole, logout } = useAuth();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useStudy();

  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const roles: { role: UserRole; label: string; icon: React.ReactNode }[] = [
    { role: 'student', label: 'Student (Sibusiso - Gr 10)', icon: <GraduationCap className="w-4 h-4 text-indigo-600" /> },
    { role: 'teacher', label: 'Teacher (Mrs. Van Der Merwe)', icon: <Users className="w-4 h-4 text-emerald-600" /> },
    { role: 'parent', label: 'Parent (Nomvula Dlamini)', icon: <User className="w-4 h-4 text-amber-600" /> },
    { role: 'admin', label: 'Admin (Mr. Khumalo)', icon: <Shield className="w-4 h-4 text-rose-600" /> },
  ];

  const handleRoleSelect = (role: UserRole) => {
    switchRole(role);
    setShowRoleMenu(false);
    if (role === 'student') onNavigate('dashboard');
    else if (role === 'teacher') onNavigate('teacher');
    else if (role === 'parent') onNavigate('parent');
    else if (role === 'admin') onNavigate('admin');
  };

  const isPublicPage = ['landing', 'features', 'pricing', 'about', 'contact'].includes(currentView);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo and Name */}
          <StudyForgeBrand
            onClick={() => onNavigate('landing')}
            logoSize="md"
            showCapsNsc={false}
            showSlogan={false}
          />

          {/* Navigation Links for Public or Student */}
          {isPublicPage ? (
            <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-stone-600">
              <button
                onClick={() => onNavigate('landing')}
                className={`hover:text-indigo-600 transition-colors ${currentView === 'landing' ? 'text-indigo-600 font-bold' : ''}`}
              >
                Home
              </button>
              <button
                onClick={() => onNavigate('features')}
                className={`hover:text-indigo-600 transition-colors ${currentView === 'features' ? 'text-indigo-600 font-bold' : ''}`}
              >
                Features
              </button>
              <button
                onClick={() => onNavigate('pricing')}
                className={`hover:text-indigo-600 transition-colors ${currentView === 'pricing' ? 'text-indigo-600 font-bold' : ''}`}
              >
                Pricing (ZAR)
              </button>
              <button
                onClick={() => onNavigate('about')}
                className={`hover:text-indigo-600 transition-colors ${currentView === 'about' ? 'text-indigo-600 font-bold' : ''}`}
              >
                About CAPS
              </button>
              <button
                onClick={() => onNavigate('contact')}
                className={`hover:text-indigo-600 transition-colors ${currentView === 'contact' ? 'text-indigo-600 font-bold' : ''}`}
              >
                Contact
              </button>
            </nav>
          ) : (
            <div className="hidden lg:flex items-center gap-2">
              <button
                onClick={() => onNavigate('dashboard')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  currentView === 'dashboard' ? 'bg-indigo-50 text-indigo-700' : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => onNavigate('subjects')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  currentView === 'subjects' ? 'bg-indigo-50 text-indigo-700' : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                Subjects
              </button>
              <button
                onClick={() => onNavigate('notes')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  currentView === 'notes' ? 'bg-indigo-50 text-indigo-700' : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                Notes
              </button>
              <button
                onClick={() => onNavigate('practice')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  currentView === 'practice' ? 'bg-indigo-50 text-indigo-700' : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                Practice
              </button>
              <button
                onClick={() => onNavigate('quizzes')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  currentView === 'quizzes' ? 'bg-indigo-50 text-indigo-700' : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                Quizzes
              </button>
              <button
                onClick={() => onNavigate('papers')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  currentView === 'papers' ? 'bg-indigo-50 text-indigo-700' : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                Past Papers
              </button>
              <button
                onClick={() => onNavigate('tutor')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors ${
                  currentView === 'tutor' ? 'bg-indigo-600 text-white' : 'text-indigo-600 bg-indigo-50 hover:bg-indigo-100'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                AI Tutor
              </button>
            </div>
          )}

          {/* Right Action Icons & Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Global Search Button */}
            <button
              onClick={onOpenSearch}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-stone-500 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors"
              title="Search curriculum (Cmd+K)"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Search...</span>
              <kbd className="hidden sm:inline text-[10px] bg-white px-1 py-0.5 rounded border border-stone-300 font-mono">
                ⌘K
              </kbd>
            </button>

            {/* Focus Lock Mode Quick Trigger */}
            <button
              onClick={onOpenFocusLock}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-stone-900 hover:bg-stone-800 text-white transition-colors"
              title="Engage StudyForge Focus Mode"
            >
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Focus Lock</span>
            </button>

            {/* Streak Counter for Students */}
            {currentRole === 'student' && (
              <div
                className="flex items-center gap-1 px-2.5 py-1.5 bg-amber-50 text-amber-900 border border-amber-200 rounded-lg text-xs font-bold"
                title={`${currentUser.streakDays} Day Study Streak`}
              >
                <Flame className="w-4 h-4 text-amber-600 fill-amber-500 animate-pulse" />
                <span>{currentUser.streakDays}d</span>
              </div>
            )}

            {/* Notifications Menu */}
            <div className="relative">
              <button
                onClick={() => setShowNotifMenu(!showNotifMenu)}
                className="relative p-2 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full" />
                )}
              </button>

              {showNotifMenu && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-stone-200 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-center justify-between px-4 py-2 border-b border-stone-100">
                    <span className="text-xs font-bold text-stone-900">Notifications</span>
                    <button
                      onClick={markAllNotificationsRead}
                      className="text-[11px] text-indigo-600 hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-stone-100">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => markNotificationRead(n.id)}
                        className={`p-3 text-xs cursor-pointer hover:bg-stone-50 transition-colors ${
                          !n.read ? 'bg-indigo-50/50 font-medium' : 'text-stone-600'
                        }`}
                      >
                        <p className="font-semibold text-stone-900">{n.title}</p>
                        <p className="text-stone-600 mt-0.5">{n.message}</p>
                        <span className="text-[10px] text-stone-400 mt-1 block">{n.timestamp}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Role Switcher Demo Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowRoleMenu(!showRoleMenu)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-800 transition-colors"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="capitalize hidden sm:inline">{currentRole}</span>
                <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
              </button>

              {showRoleMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-stone-200 py-1 z-50">
                  <div className="px-3 py-2 border-b border-stone-100">
                    <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                      Demo Role Switcher
                    </p>
                  </div>
                  {roles.map((r) => (
                    <button
                      key={r.role}
                      onClick={() => handleRoleSelect(r.role)}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-stone-50 ${
                        currentRole === r.role ? 'bg-indigo-50 font-bold text-indigo-900' : 'text-stone-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {r.icon}
                        <span>{r.label}</span>
                      </div>
                      {currentRole === r.role && <span className="text-xs text-indigo-600">✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Public CTA or Student Dashboard CTA */}
            {isPublicPage ? (
              <button
                onClick={() => onNavigate('dashboard')}
                className="px-3 py-1.5 text-xs font-bold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors"
              >
                Launch App
              </button>
            ) : (
              <button
                onClick={() => onNavigate('profile')}
                className="flex items-center gap-2 p-1 text-stone-700 hover:bg-stone-100 rounded-lg"
                title="Profile & Settings"
              >
                <img
                  src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                  alt={currentUser.name}
                  className="w-7 h-7 rounded-full object-cover border border-stone-200"
                />
              </button>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 rounded-lg text-stone-600 hover:bg-stone-100"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-2">
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
            <button
              onClick={() => { onNavigate('dashboard'); setMobileMenuOpen(false); }}
              className="p-2 text-left rounded-lg bg-stone-50 hover:bg-indigo-50"
            >
              📊 Dashboard
            </button>
            <button
              onClick={() => { onNavigate('subjects'); setMobileMenuOpen(false); }}
              className="p-2 text-left rounded-lg bg-stone-50 hover:bg-indigo-50"
            >
              📚 Subjects
            </button>
            <button
              onClick={() => { onNavigate('notes'); setMobileMenuOpen(false); }}
              className="p-2 text-left rounded-lg bg-stone-50 hover:bg-indigo-50"
            >
              📝 Revision Notes
            </button>
            <button
              onClick={() => { onNavigate('practice'); setMobileMenuOpen(false); }}
              className="p-2 text-left rounded-lg bg-stone-50 hover:bg-indigo-50"
            >
              🎯 Practice Questions
            </button>
            <button
              onClick={() => { onNavigate('quizzes'); setMobileMenuOpen(false); }}
              className="p-2 text-left rounded-lg bg-stone-50 hover:bg-indigo-50"
            >
              ⏱️ Quizzes
            </button>
            <button
              onClick={() => { onNavigate('papers'); setMobileMenuOpen(false); }}
              className="p-2 text-left rounded-lg bg-stone-50 hover:bg-indigo-50"
            >
              📜 Past Papers
            </button>
            <button
              onClick={() => { onNavigate('flashcards'); setMobileMenuOpen(false); }}
              className="p-2 text-left rounded-lg bg-stone-50 hover:bg-indigo-50"
            >
              🃏 Flashcards
            </button>
            <button
              onClick={() => { onNavigate('tutor'); setMobileMenuOpen(false); }}
              className="p-2 text-left rounded-lg bg-indigo-50 text-indigo-700 font-bold"
            >
              ✨ AI Tutor
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
