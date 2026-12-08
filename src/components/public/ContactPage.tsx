import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';
import { GlassyIcon } from '../common/GlassyIcon';
import { LiquidCard } from '../common/MotionPrimitives';

interface ContactPageProps {
  onNavigate: (view: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigate }) => {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'Student',
    province: 'Gauteng',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
            Get in Touch
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-stone-900 dark:text-white mt-2">
            Contact the StudyLock Team
          </h1>
          <p className="text-stone-600 dark:text-zinc-400 text-sm mt-3">
            Questions about CAPS subject coverage, school bulk access, or study support?
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-4">
            <LiquidCard className="p-5">
              <div className="flex items-center gap-3">
                <GlassyIcon tone="indigo" size="sm">
                  <Mail className="w-4 h-4" />
                </GlassyIcon>
                <div>
                  <p className="text-[10px] text-stone-400 dark:text-zinc-500 font-bold uppercase">Email Support</p>
                  <p className="text-xs font-bold text-stone-900 dark:text-white">support@studylock.co.za</p>
                </div>
              </div>
            </LiquidCard>

            <LiquidCard className="p-5">
              <div className="flex items-center gap-3">
                <GlassyIcon tone="emerald" size="sm">
                  <Phone className="w-4 h-4" />
                </GlassyIcon>
                <div>
                  <p className="text-[10px] text-stone-400 dark:text-zinc-500 font-bold uppercase">WhatsApp Hotline</p>
                  <p className="text-xs font-mono font-bold text-stone-900 dark:text-white">+27 (0) 11 834 9200</p>
                </div>
              </div>
            </LiquidCard>

            <LiquidCard className="p-5">
              <div className="flex items-center gap-3">
                <GlassyIcon tone="amber" size="sm">
                  <MapPin className="w-4 h-4" />
                </GlassyIcon>
                <div>
                  <p className="text-[10px] text-stone-400 dark:text-zinc-500 font-bold uppercase">Location</p>
                  <p className="text-xs font-bold text-stone-900 dark:text-white">Johannesburg & Cape Town, SA</p>
                </div>
              </div>
            </LiquidCard>
          </div>

          <LiquidCard hoverLift={false} className="md:col-span-2 p-7 sm:p-8">
            {submitted ? (
              <div className="text-center py-10 space-y-3">
                <div className="flex justify-center">
                  <GlassyIcon tone="emerald" size="lg">
                    <CheckCircle2 className="w-6 h-6" />
                  </GlassyIcon>
                </div>
                <h3 className="font-display text-base font-black text-stone-900 dark:text-white">
                  Message Received
                </h3>
                <p className="text-xs text-stone-600 dark:text-zinc-400 max-w-sm mx-auto">
                  Thank you for reaching out. Our South African academic support team will respond within 24 hours.
                </p>
                <div className="flex justify-center gap-3 pt-2">
                  <button
                    onClick={() => setSubmitted(false)}
                    className="px-4 py-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Send another message
                  </button>
                  <button
                    onClick={() => onNavigate('dashboard')}
                    className="px-4 py-2 text-xs font-bold rounded-xl bg-indigo-600 text-white"
                  >
                    Back to App
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-zinc-300 mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Lerato Ndlovu"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-stone-300 dark:border-white/10 bg-white/80 dark:bg-white/[0.05] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-zinc-300 mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. lerato@school.co.za"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-stone-300 dark:border-white/10 bg-white/80 dark:bg-white/[0.05] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-zinc-300 mb-1">I am a...</label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-stone-300 dark:border-white/10 bg-white dark:bg-[#0F121D] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Student">Student (Gr 10–12)</option>
                      <option value="Teacher">Teacher / Educator</option>
                      <option value="Parent">Parent / Guardian</option>
                      <option value="School Principal">School Principal / HOD</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-zinc-300 mb-1">Province</label>
                    <select
                      value={formData.province}
                      onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-stone-300 dark:border-white/10 bg-white dark:bg-[#0F121D] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Gauteng">Gauteng</option>
                      <option value="Western Cape">Western Cape</option>
                      <option value="KwaZulu-Natal">KwaZulu-Natal</option>
                      <option value="Eastern Cape">Eastern Cape</option>
                      <option value="Free State">Free State</option>
                      <option value="Limpopo">Limpopo</option>
                      <option value="Mpumalanga">Mpumalanga</option>
                      <option value="North West">North West</option>
                      <option value="Northern Cape">Northern Cape</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-zinc-300 mb-1">Message</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="How can we help your studies?"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-stone-300 dark:border-white/10 bg-white/80 dark:bg-white/[0.05] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-extrabold text-xs shadow-[0_10px_24px_-6px_rgba(99,102,241,0.65)] flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </LiquidCard>
        </div>
      </div>
    </div>
  );
};
