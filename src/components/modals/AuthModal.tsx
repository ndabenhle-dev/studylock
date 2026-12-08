import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { X, Lock, Mail, User, GraduationCap, CheckCircle2 } from 'lucide-react';
import { GradeLevel, UserRole } from '../../types';
import { StudyForgeBrand } from '../common/StudyForgeBrand';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'login',
}) => {
  const { login, register, switchRole } = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [grade, setGrade] = useState<GradeLevel>(10);
  const [message, setMessage] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'login') {
      login(email, 'student');
      onClose();
    } else if (mode === 'register') {
      register(name || 'New Learner', email, grade);
      onClose();
    } else if (mode === 'forgot') {
      setMessage('Password reset instructions have been sent to ' + email);
    }
  };

  const handleQuickDemo = (role: UserRole) => {
    switchRole(role);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-stone-200 overflow-hidden relative animate-in fade-in zoom-in-95">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6">
          <div className="mb-5">
            <StudyForgeBrand
              logoSize="sm"
              showCapsNsc={false}
              showSlogan={false}
            />
          </div>

          <h2 className="text-xl font-extrabold text-stone-900">
            {mode === 'login' && 'Sign in to your account'}
            {mode === 'register' && 'Create your free student account'}
            {mode === 'forgot' && 'Reset your password'}
          </h2>
          <p className="text-xs text-stone-500 mt-1 mb-6">
            {mode === 'login' && 'Enter your details below to resume your study streak.'}
            {mode === 'register' && 'Join learners across South Africa preparing for their CAPS exams.'}
            {mode === 'forgot' && 'Enter your email to receive a recovery link.'}
          </p>

          {message ? (
            <div className="p-4 bg-emerald-50 text-emerald-800 rounded-xl text-xs flex items-center gap-2 mb-4">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{message}</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3 top-2.5 text-stone-400" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sibusiso Dlamini"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              )}

              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Grade</label>
                  <div className="grid grid-cols-3 gap-2">
                    {([10, 11, 12] as GradeLevel[]).map((g) => (
                      <button
                        type="button"
                        key={g}
                        onClick={() => setGrade(g)}
                        className={`py-1.5 text-xs font-bold rounded-lg border transition-all ${
                          grade === g
                            ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                            : 'border-stone-200 text-stone-600'
                        }`}
                      >
                        Grade {g}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-2.5 text-stone-400" />
                  <input
                    type="email"
                    required
                    placeholder="learner@school.co.za"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {mode !== 'forgot' && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-stone-700">Password</label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => setMode('forgot')}
                        className="text-[11px] text-indigo-600 hover:underline"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-2.5 text-stone-400" />
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-100 transition-all mt-2"
              >
                {mode === 'login' && 'Sign In'}
                {mode === 'register' && 'Create Free Account'}
                {mode === 'forgot' && 'Send Reset Link'}
              </button>
            </form>
          )}

          {/* Switch mode */}
          <div className="mt-4 text-center text-xs text-stone-500">
            {mode === 'login' ? (
              <p>
                Don't have an account?{' '}
                <button
                  onClick={() => setMode('register')}
                  className="font-bold text-indigo-600 hover:underline"
                >
                  Register
                </button>
              </p>
            ) : (
              <p>
                Already have an account?{' '}
                <button
                  onClick={() => setMode('login')}
                  className="font-bold text-indigo-600 hover:underline"
                >
                  Sign In
                </button>
              </p>
            )}
          </div>

          {/* Quick Demo Sign In */}
          <div className="mt-6 pt-4 border-t border-stone-100">
            <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-2 text-center">
              Quick One-Click Demo Profiles
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={() => handleQuickDemo('student')}
                className="p-2 rounded-lg bg-stone-50 hover:bg-indigo-50 text-stone-700 hover:text-indigo-700 font-semibold text-left border border-stone-200"
              >
                👨‍🎓 Student Demo
              </button>
              <button
                onClick={() => handleQuickDemo('teacher')}
                className="p-2 rounded-lg bg-stone-50 hover:bg-emerald-50 text-stone-700 hover:text-emerald-700 font-semibold text-left border border-stone-200"
              >
                👩‍🏫 Teacher Demo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
