import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { AuthPlatformId } from '../../firebase';
import { WORLD_COUNTRIES } from '../../services/payments';
import {
  X,
  Lock,
  Mail,
  User,
  Globe,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { GradeLevel } from '../../types';
import { StudyForgeBrand } from '../common/StudyForgeBrand';
import { IOS_SPRING } from '../common/MotionPrimitives';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
}

interface PlatformOption {
  id: AuthPlatformId;
  label: string;
  shortLabel: string;
  badgeClass: string;
  icon: React.ReactNode;
}

const PLATFORMS: PlatformOption[] = [
  {
    id: 'google.com',
    label: 'Continue with Google',
    shortLabel: 'Google',
    badgeClass: 'bg-white hover:bg-stone-50 text-stone-800 border-stone-300 shadow-2xs',
    icon: (
      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        />
        <path
          fill="#FBBC05"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        />
      </svg>
    ),
  },
  {
    id: 'apple.com',
    label: 'Apple',
    shortLabel: 'Apple',
    badgeClass: 'bg-stone-900 hover:bg-stone-800 text-white border-stone-900',
    icon: (
      <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24">
        <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
      </svg>
    ),
  },
  {
    id: 'microsoft.com',
    label: 'Microsoft',
    shortLabel: 'Microsoft',
    badgeClass: 'bg-white hover:bg-stone-50 text-stone-800 border-stone-300',
    icon: (
      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
        <path fill="#F25022" d="M1 1h10v10H1z" />
        <path fill="#00A4EF" d="M1 13h10v10H1z" />
        <path fill="#7FBA00" d="M13 1h10v10H13z" />
        <path fill="#FFB900" d="M13 13h10v10H13z" />
      </svg>
    ),
  },
  {
    id: 'github.com',
    label: 'GitHub',
    shortLabel: 'GitHub',
    badgeClass: 'bg-stone-800 hover:bg-stone-900 text-white border-stone-800',
    icon: (
      <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24">
        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12z" />
      </svg>
    ),
  },
  {
    id: 'facebook.com',
    label: 'Facebook',
    shortLabel: 'Facebook',
    badgeClass: 'bg-[#1877F2] hover:bg-[#166FE5] text-white border-[#1877F2]',
    icon: (
      <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    id: 'twitter.com',
    label: 'X (Twitter)',
    shortLabel: 'X',
    badgeClass: 'bg-black hover:bg-stone-800 text-white border-black',
    icon: (
      <svg className="w-3.5 h-3.5 shrink-0 fill-current" viewBox="0 0 24 24">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    id: 'yahoo.com',
    label: 'Yahoo',
    shortLabel: 'Yahoo',
    badgeClass: 'bg-[#6001D2] hover:bg-[#5200B5] text-white border-[#6001D2]',
    icon: (
      <span className="font-black text-xs leading-none w-4 text-center">Y!</span>
    ),
  },
];

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'login',
}) => {
  const {
    login,
    register,
    signInWithPlatform,
    sendPasswordReset,
    resendVerificationEmail,
    refreshVerificationStatus,
  } = useAuth();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'verify'>(initialMode);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [grade, setGrade] = useState<GradeLevel>(10);
  const [country, setCountry] = useState<string>('South Africa');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loadingPlatform, setLoadingPlatform] = useState<AuthPlatformId | 'email' | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError('');
      setMessage('');
    }
  }, [isOpen, initialMode]);

  const handlePlatformAuth = async (platformId: AuthPlatformId) => {
    setError('');
    setMessage('');
    setLoadingPlatform(platformId);
    try {
      await signInWithPlatform(platformId, grade, country);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Unable to sign in with this platform.');
    } finally {
      setLoadingPlatform(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoadingPlatform('email');

    try {
      if (mode === 'login') {
        await login(email, password);
        onClose();
      } else if (mode === 'register') {
        const res = await register(name || 'Learner', email, grade, password, country);
        if (res.needsVerification) {
          setMode('verify');
          setMessage(
            `Verification link sent to ${email}. Click the link in your inbox, then press "I've Verified" to complete registration.`
          );
        } else {
          onClose();
        }
      } else if (mode === 'forgot') {
        await sendPasswordReset(email);
        setMessage('Password reset instructions have been sent to ' + email);
      }
    } catch (err: any) {
      setError(err?.message || 'Authentication request failed.');
    } finally {
      setLoadingPlatform(null);
    }
  };

  const handleCheckVerification = async () => {
    setError('');
    setLoadingPlatform('email');
    try {
      const verified = await refreshVerificationStatus();
      if (verified) {
        onClose();
      } else {
        setError('Your email is not verified yet. Please click the verification link sent to your email.');
      }
    } catch (err: any) {
      setError(err?.message || 'Could not verify status.');
    } finally {
      setLoadingPlatform(null);
    }
  };

  const googlePlatform = PLATFORMS[0];
  const otherPlatforms = PLATFORMS.slice(1);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={IOS_SPRING}
            className="ios-glass-elevated w-full max-w-md rounded-3xl overflow-hidden relative my-8"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-stone-400 dark:text-zinc-400 hover:text-stone-700 dark:hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-6 sm:p-7">
              <div className="mb-4">
                <StudyForgeBrand
                  logoSize="sm"
                  showCapsNsc={false}
                  showSlogan={false}
                />
              </div>

              <h2 className="font-display text-xl font-black text-stone-900 dark:text-white">
                {mode === 'login' && 'Sign in to your account'}
                {mode === 'register' && 'Create your free account'}
                {mode === 'forgot' && 'Reset your password'}
                {mode === 'verify' && 'Verify your email address'}
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1 mb-5">
                {mode === 'login' && 'Choose any platform below or enter your email credentials.'}
                {mode === 'register' && 'Join learners globally — sign up with your preferred platform.'}
                {mode === 'forgot' && 'Enter your email to receive a password recovery link.'}
                {mode === 'verify' && 'Confirm your inbox link to finish registering your account.'}
              </p>

              {error && (
                <div className="p-3 bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-400/30 text-rose-800 dark:text-rose-200 rounded-xl text-xs mb-4 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {mode === 'verify' ? (
                <div className="space-y-4">
                  <div className="p-4 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 text-emerald-800 dark:text-emerald-200 rounded-xl text-xs flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{message}</span>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={handleCheckVerification}
                      disabled={loadingPlatform !== null}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-60"
                    >
                      {loadingPlatform === 'email' ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <RefreshCw className="w-4 h-4" />
                      )}
                      <span>I've Verified — Continue</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        resendVerificationEmail().then(() => setMessage('Verification email resent to ' + email))
                      }
                      className="w-full py-2 rounded-xl border border-stone-200 dark:border-white/15 bg-white/50 dark:bg-white/[0.04] hover:bg-stone-50 dark:hover:bg-white/[0.08] text-stone-700 dark:text-zinc-200 font-semibold text-xs transition-colors"
                    >
                      Resend Verification Email
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {mode !== 'forgot' && (
                    <div className="space-y-2.5 mb-4">
                      {/* Primary Google Sign-In */}
                      <motion.button
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={() => handlePlatformAuth(googlePlatform.id)}
                        disabled={loadingPlatform !== null}
                        className={`w-full py-2.5 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2.5 transition-all disabled:opacity-60 ${googlePlatform.badgeClass}`}
                      >
                        {loadingPlatform === googlePlatform.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          googlePlatform.icon
                        )}
                        <span>{googlePlatform.label}</span>
                      </motion.button>

                      {/* Multi-Platform Grid */}
                      <div className="grid grid-cols-3 gap-2">
                        {otherPlatforms.map((platform) => (
                          <motion.button
                            whileTap={{ scale: 0.97 }}
                            key={platform.id}
                            type="button"
                            onClick={() => handlePlatformAuth(platform.id)}
                            disabled={loadingPlatform !== null}
                            className={`py-2 px-2.5 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all disabled:opacity-60 ${platform.badgeClass}`}
                            title={`Continue with ${platform.shortLabel}`}
                          >
                            {loadingPlatform === platform.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              platform.icon
                            )}
                            <span className="truncate">{platform.shortLabel}</span>
                          </motion.button>
                        ))}
                      </div>

                      <div className="relative flex py-2 items-center">
                        <div className="flex-grow border-t border-stone-200 dark:border-white/10" />
                        <span className="flex-shrink mx-3 text-[10px] font-bold uppercase tracking-wider text-stone-400 dark:text-zinc-500">
                          Or with Email
                        </span>
                        <div className="flex-grow border-t border-stone-200 dark:border-white/10" />
                      </div>
                    </div>
                  )}

                  {message && mode === 'forgot' ? (
                    <div className="p-4 bg-emerald-500/15 border border-emerald-400/30 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs flex items-center gap-2 mb-4">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{message}</span>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-3">
                      {mode === 'register' && (
                        <>
                          <div>
                            <label className="block text-xs font-bold text-stone-700 dark:text-zinc-300 mb-1">
                              Full Name
                            </label>
                            <div className="relative">
                              <User className="w-4 h-4 absolute left-3 top-2.5 text-stone-400 dark:text-zinc-500" />
                              <input
                                type="text"
                                required
                                maxLength={120}
                                placeholder="e.g. Alex Rivera or Thabo Mokoena"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.05] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-stone-700 dark:text-zinc-300 mb-1">
                              Country / Region
                            </label>
                            <div className="relative">
                              <Globe className="w-4 h-4 absolute left-3 top-2.5 text-stone-400 dark:text-zinc-500" />
                              <select
                                value={country}
                                onChange={(e) => setCountry(e.target.value)}
                                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-300 dark:border-white/15 bg-white dark:bg-[#0F121D] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                              >
                                {WORLD_COUNTRIES.map((c) => (
                                  <option key={c} value={c}>
                                    {c}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-stone-700 dark:text-zinc-300 mb-1">
                              Grade Level
                            </label>
                            <div className="grid grid-cols-3 gap-2">
                              {([10, 11, 12] as GradeLevel[]).map((g) => (
                                <button
                                  type="button"
                                  key={g}
                                  onClick={() => setGrade(g)}
                                  className={`py-1.5 text-xs font-bold rounded-xl border transition-all ${
                                    grade === g
                                      ? 'bg-indigo-600/20 border-indigo-500 text-indigo-700 dark:text-indigo-200'
                                      : 'border-stone-200 dark:border-white/10 text-stone-600 dark:text-zinc-400 hover:bg-white/[0.04]'
                                  }`}
                                >
                                  Grade {g}
                                </button>
                              ))}
                            </div>
                          </div>
                        </>
                      )}

                      <div>
                        <label className="block text-xs font-bold text-stone-700 dark:text-zinc-300 mb-1">
                          Email
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 absolute left-3 top-2.5 text-stone-400 dark:text-zinc-500" />
                          <input
                            type="email"
                            required
                            maxLength={200}
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.05] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>
                      </div>

                      {mode !== 'forgot' && (
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-xs font-bold text-stone-700 dark:text-zinc-300">
                              Password
                            </label>
                            {mode === 'login' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setError('');
                                  setMode('forgot');
                                }}
                                className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline"
                              >
                                Forgot password?
                              </button>
                            )}
                          </div>
                          <div className="relative">
                            <Lock className="w-4 h-4 absolute left-3 top-2.5 text-stone-400 dark:text-zinc-500" />
                            <input
                              type="password"
                              required
                              minLength={6}
                              placeholder="••••••••"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.05] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                        </div>
                      )}

                      <motion.button
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        disabled={loadingPlatform !== null}
                        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs shadow-[0_10px_24px_-6px_rgba(99,102,241,0.65)] transition-all mt-1 flex items-center justify-center gap-2 disabled:opacity-60"
                      >
                        {loadingPlatform === 'email' && <Loader2 className="w-4 h-4 animate-spin" />}
                        <span>
                          {mode === 'login' && 'Sign In with Email'}
                          {mode === 'register' && 'Create Free Account'}
                          {mode === 'forgot' && 'Send Reset Link'}
                        </span>
                      </motion.button>
                    </form>
                  )}

                  {/* Switch mode */}
                  <div className="mt-4 text-center text-xs text-stone-500 dark:text-zinc-400">
                    {mode === 'login' ? (
                      <p>
                        Don't have an account?{' '}
                        <button
                          type="button"
                          onClick={() => {
                            setError('');
                            setMode('register');
                          }}
                          className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                          Register
                        </button>
                      </p>
                    ) : (
                      <p>
                        Already have an account?{' '}
                        <button
                          type="button"
                          onClick={() => {
                            setError('');
                            setMode('login');
                          }}
                          className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                          Sign In
                        </button>
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
