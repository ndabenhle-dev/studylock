import React, { useState, useEffect } from 'react';
import { Globe, ShieldCheck, Clock, Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { GlassyIcon } from '../common/GlassyIcon';
import { LiquidCard } from '../common/MotionPrimitives';
import { useAuth } from '../../context/AuthContext';
import { submitContactInquiry, WORLD_COUNTRIES } from '../../services/payments';

interface ContactPageProps {
  onNavigate: (view: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigate }) => {
  const { currentUser, isAuthenticated } = useAuth();
  const [submittedTicketId, setSubmittedTicketId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'Student',
    country: 'South Africa',
    message: '',
  });

  useEffect(() => {
    if (isAuthenticated) {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || (currentUser.name !== 'Guest Learner' ? currentUser.name : ''),
        email: prev.email || currentUser.email || '',
        country: prev.country || currentUser.country || 'South Africa',
      }));
    }
  }, [isAuthenticated, currentUser.name, currentUser.email, currentUser.country]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await submitContactInquiry({
        name: formData.name,
        email: formData.email,
        country: formData.country,
        role: formData.role,
        message: formData.message,
      });
      setSubmittedTicketId(res.ticketId);
      setFormData((prev) => ({ ...prev, message: '' }));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to submit your inquiry right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
            Global Academic Desk
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-stone-900 dark:text-white mt-2">
            Contact the StudyLock Team
          </h1>
          <p className="text-stone-600 dark:text-zinc-400 text-sm mt-3">
            Questions about subject coverage, school bulk licensing, billing, or study support in your country?
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-4">
            <LiquidCard className="p-5">
              <div className="flex items-center gap-3">
                <GlassyIcon tone="indigo" size="sm">
                  <Globe className="w-4 h-4" />
                </GlassyIcon>
                <div>
                  <p className="text-[10px] text-stone-400 dark:text-zinc-500 font-bold uppercase">
                    Worldwide Access
                  </p>
                  <p className="text-xs font-bold text-stone-900 dark:text-white">
                    Global + CAPS & STEM
                  </p>
                </div>
              </div>
            </LiquidCard>

            <LiquidCard className="p-5">
              <div className="flex items-center gap-3">
                <GlassyIcon tone="emerald" size="sm">
                  <ShieldCheck className="w-4 h-4" />
                </GlassyIcon>
                <div>
                  <p className="text-[10px] text-stone-400 dark:text-zinc-500 font-bold uppercase">
                    Cloud Inquiry Desk
                  </p>
                  <p className="text-xs font-bold text-stone-900 dark:text-white">
                    Tracked with Ticket ID
                  </p>
                </div>
              </div>
            </LiquidCard>

            <LiquidCard className="p-5">
              <div className="flex items-center gap-3">
                <GlassyIcon tone="amber" size="sm">
                  <Clock className="w-4 h-4" />
                </GlassyIcon>
                <div>
                  <p className="text-[10px] text-stone-400 dark:text-zinc-500 font-bold uppercase">
                    Response Window
                  </p>
                  <p className="text-xs font-bold text-stone-900 dark:text-white">
                    Within 24 Business Hours
                  </p>
                </div>
              </div>
            </LiquidCard>
          </div>

          <LiquidCard hoverLift={false} className="md:col-span-2 p-7 sm:p-8">
            {submittedTicketId ? (
              <div className="text-center py-10 space-y-3">
                <div className="flex justify-center">
                  <GlassyIcon tone="emerald" size="lg">
                    <CheckCircle2 className="w-6 h-6" />
                  </GlassyIcon>
                </div>
                <h3 className="font-display text-base font-black text-stone-900 dark:text-white">
                  Inquiry Recorded
                </h3>
                <p className="text-xs text-stone-600 dark:text-zinc-400 max-w-sm mx-auto">
                  Thank you for reaching out. Your ticket reference is{' '}
                  <code className="px-1.5 py-0.5 rounded bg-stone-200 dark:bg-white/10 font-mono font-bold text-stone-900 dark:text-cyan-300">
                    {submittedTicketId}
                  </code>
                  .
                </p>
                <div className="flex justify-center gap-3 pt-2">
                  <button
                    onClick={() => setSubmittedTicketId(null)}
                    className="px-4 py-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Send another message
                  </button>
                  <button
                    onClick={() => onNavigate(isAuthenticated ? 'dashboard' : 'landing')}
                    className="px-4 py-2 text-xs font-bold rounded-xl bg-indigo-600 text-white"
                  >
                    {isAuthenticated ? 'Open Workspace' : 'Return Home'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {errorMsg && (
                  <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-200 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-zinc-300 mb-1">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Your full name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-stone-300 dark:border-white/10 bg-white/80 dark:bg-white/[0.05] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-zinc-300 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-stone-300 dark:border-white/10 bg-white/80 dark:bg-white/[0.05] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-zinc-300 mb-1">
                      I am a...
                    </label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-stone-300 dark:border-white/10 bg-white dark:bg-[#0F121D] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Student">Student (Grades 10–12)</option>
                      <option value="Teacher">Teacher / Educator</option>
                      <option value="Parent">Parent / Guardian</option>
                      <option value="School Administrator">School Administrator / Principal</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-zinc-300 mb-1">
                      Country
                    </label>
                    <select
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-stone-300 dark:border-white/10 bg-white dark:bg-[#0F121D] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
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
                    Message
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="How can we help with your studies or institutional inquiry?"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-stone-300 dark:border-white/10 bg-white/80 dark:bg-white/[0.05] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 disabled:opacity-60 text-white font-extrabold text-xs shadow-[0_10px_24px_-6px_rgba(99,102,241,0.65)] flex items-center justify-center gap-2 transition-all"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Submitting Inquiry...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </LiquidCard>
        </div>
      </div>
    </div>
  );
};
