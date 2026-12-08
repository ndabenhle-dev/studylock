import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { useStudy } from '../../context/StudyContext';
import { useTheme } from '../../context/ThemeContext';
import { StudyForgeBrand } from '../common/StudyForgeBrand';
import { UserAvatar } from '../common/UserAvatar';
import { GlassyIcon } from '../common/GlassyIcon';
import {
  Flame,
  Search,
  Bell,
  Sparkles,
  User,
  LogOut,
  ChevronDown,
  Shield,
  GraduationCap,
  Users,
  Lock,
  Menu,
  X,
  Mail,
  Sun,
  Moon,
  CreditCard,
} from 'lucide-react';
import { UserRole } from '../../types';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenSearch: () => void;
  onOpenFocusLock: () => void;
  onOpenAuth: (mode?: 'login' | 'register') => void;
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
  const {
    currentUser,
    currentRole,
    isAuthenticated,
    isOwnerAdmin,
    cloudSyncStatus,
    switchRole,
    logout,
  } = useAuth();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useStudy();
  const { isDark, toggleTheme } = useTheme();

  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const ownerRoles: { role: UserRole; label: string; icon: React.ReactNode }[] = [
    { role: 'admin', label: 'Owner Cloud Console', icon: <Shield className="w-4 h-4 text-rose-400" /> },
    { role: 'student', label: 'Student Workspace', icon: <GraduationCap className="w-4 h-4 text-indigo-400" /> },
    { role: 'teacher', label: 'Educator Workspace', icon: <Users className="w-4 h-4 text-emerald-400" /> },
    { role: 'parent', label: 'Guardian Overview', icon: <User className="w-4 h-4 text-amber-400" /> },
  ];

  const handleRoleSelect = (role: UserRole) => {
    if (!isOwnerAdmin) return;
    switchRole(role);
    setShowRoleMenu(false);
    if (role === 'student') onNavigate('dashboard');
    else if (role === 'teacher') onNavigate('teacher');
    else if (role === 'parent') onNavigate('parent');
    else if (role === 'admin') onNavigate('admin');
  };

  const isPublicPage = ['landing', 'features', 'pricing', 'about', 'contact'].includes(currentView);

  const publicLinks = [
    { id: 'landing', label: 'Home' },
    { id: 'features', label: 'Features' },
    { id: 'pricing', label: 'Pricing' },
    { id: 'about', label: 'Curriculum' },
    { id: 'contact', label: 'Contact' },
  ];

  const portalLinks = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'subjects', label: 'Subjects' },
    { id: 'notes', label: 'Notes' },
    { id: 'practice', label: 'Practice' },
    { id: 'papers', label: 'Papers' },
    { id: 'tutor', label: 'AI Tutor', icon: <Sparkles className="w-3.5 h-3.5 text-amber-400" /> },
    { id: 'gmail', label: 'Mail', icon: <Mail className="w-3.5 h-3.5 text-cyan-400" /> },
  ];

  return (
    <header className="sticky top-0 z-40 px-3 sm:px-5 pt-2.5 pb-1">
      <div className="max-w-[1600px] mx-auto ios-glass rounded-2xl px-3 sm:px-5 h-15 flex items-center justify-between gap-3">
        {/* Left: Mobile Sidebar Toggle + Brand */}
        <div className="flex items-center gap-2 shrink-0">
          {!isPublicPage && onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              className="md:hidden p-2 rounded-xl text-stone-600 dark:text-zinc-300 hover:bg-stone-200/60 dark:hover:bg-white/10 transition-colors"
              aria-label="Toggle workspace navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}
          <StudyForgeBrand
            onClick={() => onNavigate('landing')}
            logoSize="md"
            showCapsNsc={false}
            showSlogan={false}
          />
        </div>

        {/* Center Navigation */}
        {isPublicPage ? (
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-stone-200/60 dark:bg-white/[0.04] border border-stone-200/80 dark:border-white/[0.07]">
            {publicLinks.map((link) => {
              const active = currentView === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => onNavigate(link.id)}
                  className={`relative px-3.5 py-1.5 text-xs font-bold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-stone-950 dark:text-white'
                      : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="navPublicActivePill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-white dark:bg-white/12 border border-stone-200 dark:border-white/15 shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </button>
              );
            })}
          </nav>
        ) : (
          <nav className="hidden xl:flex items-center gap-1 p-1 rounded-xl bg-stone-200/60 dark:bg-white/[0.04] border border-stone-200/80 dark:border-white/[0.07]">
            {portalLinks.map((link) => {
              const active = currentView === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => onNavigate(link.id)}
                  className={`relative px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-stone-950 dark:text-white'
                      : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="navPortalActivePill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-white dark:bg-gradient-to-r dark:from-indigo-500/25 dark:to-violet-500/25 border border-stone-200 dark:border-indigo-400/35 shadow-xs"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {link.icon}
                    <span>{link.label}</span>
                  </span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Search Trigger */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={onOpenSearch}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-stone-600 dark:text-zinc-300 bg-stone-200/70 dark:bg-white/[0.06] hover:bg-stone-200 dark:hover:bg-white/[0.12] border border-stone-300/60 dark:border-white/[0.08] rounded-xl transition-colors whitespace-nowrap shrink-0"
            title="Search curriculum (Cmd+K)"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden sm:inline font-medium">Search</span>
            <kbd className="hidden lg:inline text-[10px] bg-white/80 dark:bg-black/40 px-1.5 py-0.5 rounded border border-stone-300/80 dark:border-white/10 font-mono text-stone-500 dark:text-zinc-400">
              ⌘K
            </kbd>
          </motion.button>

          {/* Theme Toggle */}
          <motion.button
            whileTap={{ scale: 0.9, rotate: 12 }}
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-stone-200/70 dark:bg-white/[0.06] hover:bg-stone-200 dark:hover:bg-white/[0.12] border border-stone-300/60 dark:border-white/[0.08] text-stone-700 dark:text-amber-300 transition-colors"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle theme"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={isDark ? 'moon' : 'sun'}
                initial={{ opacity: 0, rotate: -45, scale: 0.7 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 45, scale: 0.7 }}
                transition={{ duration: 0.16 }}
                className="block"
              >
                {isDark ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
              </motion.span>
            </AnimatePresence>
          </motion.button>

          {/* Focus Lock Trigger */}
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={onOpenFocusLock}
            className="sheen-hover flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-gradient-to-r from-zinc-900 to-zinc-800 dark:from-rose-600/90 dark:to-amber-600/90 text-white border border-white/15 shadow-[0_6px_18px_-4px_rgba(244,63,94,0.45)] transition-all whitespace-nowrap shrink-0"
            title="Open StudyLock Focus Timer"
          >
            <Lock className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden sm:inline">Focus Lock</span>
          </motion.button>

          {/* Streak Counter (Only when signed in) */}
          {isAuthenticated && currentRole === 'student' && (
            <div
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 rounded-xl text-xs font-extrabold tabular-nums whitespace-nowrap shrink-0"
              title={`${currentUser.streakDays} Day Study Streak`}
            >
              <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
              <span>{currentUser.streakDays}d</span>
            </div>
          )}

          {/* Notifications Menu (Only when signed in) */}
          {isAuthenticated && (
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifMenu(!showNotifMenu);
                  setShowRoleMenu(false);
                  setShowUserMenu(false);
                }}
                className="relative p-2 text-stone-600 dark:text-zinc-300 hover:text-stone-900 dark:hover:text-white bg-stone-200/60 dark:bg-white/[0.06] hover:bg-stone-200 dark:hover:bg-white/[0.12] border border-stone-300/60 dark:border-white/[0.08] rounded-xl transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white dark:ring-[#0B0D14]" />
                )}
              </button>

              <AnimatePresence>
                {showNotifMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                    className="absolute right-0 mt-2 w-80 ios-glass-elevated rounded-2xl py-2 z-50 overflow-hidden"
                  >
                    <div className="flex items-center justify-between px-4 py-2.5 border-b border-stone-200/70 dark:border-white/10">
                      <span className="text-xs font-extrabold text-stone-900 dark:text-white">Notifications</span>
                      <button
                        onClick={markAllNotificationsRead}
                        className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-stone-200/60 dark:divide-white/[0.06]">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => markNotificationRead(n.id)}
                          className={`p-3.5 text-xs cursor-pointer hover:bg-stone-100/70 dark:hover:bg-white/[0.05] transition-colors ${
                            !n.read ? 'bg-indigo-500/10 font-medium' : 'text-stone-600 dark:text-zinc-400'
                          }`}
                        >
                          <p className="font-bold text-stone-900 dark:text-zinc-100">{n.title}</p>
                          <p className="text-stone-600 dark:text-zinc-400 mt-0.5">{n.message}</p>
                          <span className="text-[10px] text-stone-400 dark:text-zinc-500 mt-1 block">{n.timestamp}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Owner-Only Console Switcher (Strictly hidden from all regular users) */}
          {isOwnerAdmin && (
            <div className="relative">
              <button
                onClick={() => {
                  setShowRoleMenu(!showRoleMenu);
                  setShowNotifMenu(false);
                  setShowUserMenu(false);
                }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-rose-400/35 bg-rose-500/15 hover:bg-rose-500/25 text-xs font-bold text-rose-700 dark:text-rose-200 transition-colors whitespace-nowrap shrink-0"
              >
                <Shield className="w-3.5 h-3.5 text-rose-400" />
                <span className="capitalize hidden sm:inline">{currentRole}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-75" />
              </button>

              <AnimatePresence>
                {showRoleMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                    className="absolute right-0 mt-2 w-64 ios-glass-elevated rounded-2xl py-1.5 z-50 overflow-hidden"
                  >
                    <div className="px-3.5 py-2 border-b border-stone-200/70 dark:border-white/10">
                      <p className="text-[10px] font-black text-rose-500 dark:text-rose-400 uppercase tracking-wider">
                        Owner Console Switch
                      </p>
                    </div>
                    {ownerRoles.map((r) => (
                      <button
                        key={r.role}
                        onClick={() => handleRoleSelect(r.role)}
                        className={`w-full text-left px-3.5 py-2.5 text-xs flex items-center justify-between hover:bg-stone-100/70 dark:hover:bg-white/[0.06] transition-colors ${
                          currentRole === r.role
                            ? 'bg-indigo-500/15 font-bold text-indigo-700 dark:text-indigo-300'
                            : 'text-stone-700 dark:text-zinc-300'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          {r.icon}
                          <span>{r.label}</span>
                        </div>
                        {currentRole === r.role && <span className="text-xs text-indigo-400">✓</span>}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Auth Sign In / Authenticated Account Menu */}
          {!isAuthenticated ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onOpenAuth('login')}
                className="px-3 py-1.5 text-xs font-bold rounded-xl border border-stone-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.06] hover:bg-stone-100 dark:hover:bg-white/[0.12] text-stone-800 dark:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Sign In
              </button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onOpenAuth('register')}
                className="hidden sm:inline-flex sheen-hover px-3.5 py-1.5 text-xs font-extrabold rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 text-white shadow-[0_8px_22px_-6px_rgba(99,102,241,0.7)] transition-all whitespace-nowrap shrink-0"
              >
                Create Account
              </motion.button>
            </div>
          ) : (
            <div className="flex items-center gap-2 relative">
              {isPublicPage && (
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onNavigate('dashboard')}
                  className="hidden sm:inline-flex sheen-hover px-3.5 py-1.5 text-xs font-extrabold rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_8px_22px_-6px_rgba(99,102,241,0.7)] transition-all whitespace-nowrap shrink-0"
                >
                  Dashboard
                </motion.button>
              )}
              <button
                onClick={() => {
                  setShowUserMenu(!showUserMenu);
                  setShowNotifMenu(false);
                  setShowRoleMenu(false);
                }}
                className="flex items-center gap-2 p-1 pr-2.5 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-white/[0.1] rounded-xl border border-stone-200/90 dark:border-white/[0.1] bg-white/70 dark:bg-white/[0.05] transition-colors"
                title="Account Menu"
              >
                <UserAvatar src={currentUser.avatar} name={currentUser.name} sizeClass="w-6 h-6" />
                <span className="hidden md:inline text-xs font-bold max-w-[110px] truncate">
                  {currentUser.name}
                </span>
                <span
                  className={`w-2 h-2 rounded-full ${
                    cloudSyncStatus === 'synced'
                      ? 'bg-emerald-400'
                      : cloudSyncStatus === 'needs_verification'
                      ? 'bg-amber-400'
                      : 'bg-indigo-400'
                  }`}
                />
              </button>

              <AnimatePresence>
                {showUserMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                    className="absolute right-0 top-full mt-2 w-72 ios-glass-elevated rounded-2xl py-2 z-50 overflow-hidden"
                  >
                    <div className="px-4 py-2.5 border-b border-stone-200/70 dark:border-white/10 space-y-1">
                      <p className="text-xs font-extrabold text-stone-900 dark:text-white truncate">
                        {currentUser.name}
                      </p>
                      <p className="text-[11px] text-stone-500 dark:text-zinc-400 truncate">{currentUser.email}</p>
                      <div className="flex items-center gap-1.5 pt-1 flex-wrap text-[10px] font-bold">
                        <span className="px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-400/25 uppercase">
                          {currentUser.subscriptionTier} Plan
                        </span>
                        {currentUser.country && (
                          <span className="px-2 py-0.5 rounded-md bg-stone-200/80 dark:bg-white/10 text-stone-700 dark:text-zinc-300">
                            {currentUser.country}
                          </span>
                        )}
                      </div>
                    </div>

                    {isOwnerAdmin && (
                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          onNavigate('admin');
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs font-bold text-rose-600 dark:text-rose-300 hover:bg-rose-500/10 flex items-center gap-2.5"
                      >
                        <Shield className="w-3.5 h-3.5" />
                        <span>Owner Cloud & Payments Console</span>
                      </button>
                    )}

                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onNavigate('pricing');
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs text-stone-700 dark:text-zinc-200 hover:bg-stone-100/70 dark:hover:bg-white/[0.06] flex items-center gap-2.5"
                    >
                      <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Plans & Billing</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onNavigate('gmail');
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs text-stone-700 dark:text-zinc-200 hover:bg-stone-100/70 dark:hover:bg-white/[0.06] flex items-center gap-2.5"
                    >
                      <Mail className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Study Mail (Gmail)</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onOpenAuth('login');
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs text-stone-700 dark:text-zinc-200 hover:bg-stone-100/70 dark:hover:bg-white/[0.06] flex items-center gap-2.5"
                    >
                      <User className="w-3.5 h-3.5 text-zinc-400" />
                      <span>Switch Account</span>
                    </button>

                    <button
                      onClick={async () => {
                        setShowUserMenu(false);
                        await logout();
                        onNavigate('landing');
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 flex items-center gap-2.5"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-2 rounded-xl text-stone-600 dark:text-zinc-300 hover:bg-stone-200/70 dark:hover:bg-white/10"
            aria-label="Open menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="xl:hidden mt-2 max-w-[1600px] mx-auto ios-glass-elevated rounded-2xl p-3 space-y-2"
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-bold">
              {(isAuthenticated
                ? [
                    { id: 'dashboard', label: 'Dashboard', tone: 'indigo' as const },
                    { id: 'subjects', label: 'Subjects', tone: 'cyan' as const },
                    { id: 'notes', label: 'Revision Notes', tone: 'emerald' as const },
                    { id: 'practice', label: 'Practice Bank', tone: 'amber' as const },
                    { id: 'quizzes', label: 'Quizzes', tone: 'rose' as const },
                    { id: 'papers', label: 'Past Papers', tone: 'blue' as const },
                    { id: 'pricing', label: 'Plans & Billing', tone: 'teal' as const },
                    { id: 'tutor', label: 'AI Tutor', tone: 'violet' as const },
                  ]
                : [
                    { id: 'landing', label: 'Home', tone: 'indigo' as const },
                    { id: 'features', label: 'Features', tone: 'cyan' as const },
                    { id: 'pricing', label: 'Global Pricing', tone: 'emerald' as const },
                    { id: 'about', label: 'Curriculum', tone: 'amber' as const },
                    { id: 'contact', label: 'Contact', tone: 'rose' as const },
                    { id: 'notes', label: 'Explore Notes', tone: 'blue' as const },
                  ]
              ).map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2.5 p-2.5 text-left rounded-xl bg-stone-100/80 dark:bg-white/[0.05] hover:bg-indigo-500/15 border border-stone-200/60 dark:border-white/[0.08] text-stone-800 dark:text-zinc-100 transition-colors"
                >
                  <GlassyIcon tone={item.tone} size="xs" interactive={false}>
                    <Sparkles className="w-3.5 h-3.5" />
                  </GlassyIcon>
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
