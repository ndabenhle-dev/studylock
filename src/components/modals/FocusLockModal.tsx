import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { useStudy } from '../../context/StudyContext';
import {
  X,
  Lock,
  Unlock,
  Volume2,
  VolumeX,
  CheckCircle,
} from 'lucide-react';
import { IOS_SPRING } from '../common/MotionPrimitives';

interface FocusLockModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FocusLockModal: React.FC<FocusLockModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, isAuthenticated, updateProfile } = useAuth();
  const { questions } = useStudy();

  const [sessionMinutes, setSessionMinutes] = useState(25);
  const [secondsRemaining, setSecondsRemaining] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [soundscape, setSoundscape] = useState<'brown_noise' | 'rain' | 'none'>('brown_noise');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const [showUnlockChallenge, setShowUnlockChallenge] = useState(false);
  const [challengeQuestion, setChallengeQuestion] = useState(questions[0]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [challengePassed, setChallengePassed] = useState(false);
  const [challengeError, setChallengeError] = useState('');

  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const noiseNodeRef = useRef<AudioNode | null>(null);

  const stopAudio = () => {
    if (noiseNodeRef.current) {
      try {
        (noiseNodeRef.current as any).stop();
      } catch {
        // ignore already stopped node
      }
      noiseNodeRef.current = null;
    }
    setIsPlayingAudio(false);
  };

  useEffect(() => {
    let interval: any = null;
    if (isActive && secondsRemaining > 0) {
      interval = setInterval(() => {
        setSecondsRemaining((s) => s - 1);
      }, 1000);
    } else if (secondsRemaining === 0 && isActive) {
      setIsActive(false);
      setIsLocked(false);
      if (isAuthenticated) {
        updateProfile({
          totalStudyMinutes: currentUser.totalStudyMinutes + sessionMinutes,
          points: currentUser.points + sessionMinutes * 2,
        });
      }
      stopAudio();
    }
    return () => clearInterval(interval);
  }, [isActive, secondsRemaining, sessionMinutes, currentUser, isAuthenticated, updateProfile]);

  const startAudio = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      if (soundscape === 'brown_noise') {
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          data[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = data[i];
          data[i] *= 3.5;
        }
      } else {
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.153852;
          data[i] = (b0 + b1 + b2) * 0.15;
        }
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const gain = ctx.createGain();
      gain.gain.value = 0.5;

      noise.connect(gain);
      gain.connect(ctx.destination);

      noise.start();
      noiseNodeRef.current = noise;
      gainNodeRef.current = gain;
      setIsPlayingAudio(true);
    } catch {
      // Ignore browser audio errors
    }
  };

  const toggleSound = () => {
    if (isPlayingAudio) stopAudio();
    else startAudio();
  };

  const handleStartSession = () => {
    setSecondsRemaining(sessionMinutes * 60);
    setIsActive(true);
    setIsLocked(true);
    if (soundscape !== 'none') {
      startAudio();
    }
  };

  const handleAttemptEarlyUnlock = () => {
    const mcQuestions = questions.filter((q) => q.options && q.options.length > 0);
    const pool = mcQuestions.length > 0 ? mcQuestions : questions;
    const randomQ = pool[Math.floor(Math.random() * pool.length)];
    setChallengeQuestion(randomQ);
    setSelectedOption(null);
    setChallengePassed(false);
    setChallengeError('');
    setShowUnlockChallenge(true);
  };

  const handleVerifyChallenge = () => {
    if (
      selectedOption === challengeQuestion.correctAnswer ||
      challengeQuestion.options?.[selectedOption ?? -1] === challengeQuestion.correctAnswer
    ) {
      setChallengeError('');
      setChallengePassed(true);
      setTimeout(() => {
        setIsActive(false);
        setIsLocked(false);
        setShowUnlockChallenge(false);
        stopAudio();
      }, 900);
    } else {
      setChallengeError('Incorrect answer. Stay locked in and try again!');
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xl p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={IOS_SPRING}
            className="ios-glass-elevated bg-[#090A10]/95 text-white w-full max-w-lg rounded-[32px] overflow-hidden relative border border-white/15 shadow-[0_32px_90px_-16px_rgba(0,0,0,0.95)]"
          >
            {!isLocked && (
              <button
                onClick={() => {
                  stopAudio();
                  onClose();
                }}
                className="absolute top-5 right-5 text-zinc-400 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors"
                aria-label="Close focus timer"
              >
                <X className="w-5 h-5" />
              </button>
            )}

            <div className="p-8 text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-300 text-xs font-bold mb-4">
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                <span>StudyLock Focus Engine</span>
              </div>

              <h2 className="font-display text-2xl font-black tracking-tight text-white">
                {isLocked ? 'Focus Mode Active' : 'Enter Distraction-Free Study'}
              </h2>
              <p className="text-xs text-zinc-400 mt-1.5 max-w-xs mx-auto">
                {isLocked
                  ? 'Stay locked in until the timer ends. Early exit requires answering an active recall question.'
                  : 'Set your duration, enable procedural brown noise, and lock in.'}
              </p>

              <div className="my-7 py-8 px-6 rounded-3xl bg-black/60 border border-white/10 shadow-inner max-w-xs mx-auto relative overflow-hidden">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-radial from-indigo-500/15 via-transparent to-transparent"
                />
                <span className="relative z-10 font-mono text-5xl sm:text-6xl font-black tracking-wider bg-gradient-to-b from-white via-indigo-200 to-cyan-300 bg-clip-text text-transparent tabular-nums">
                  {formatTime(secondsRemaining)}
                </span>
                <p className="relative z-10 text-[11px] font-mono font-bold text-zinc-500 uppercase tracking-wider mt-2">
                  {isActive ? 'Session in Progress' : `${sessionMinutes} Minute Preset`}
                </p>
              </div>

              {!isActive && (
                <div className="space-y-5">
                  <div>
                    <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-2">
                      Session Duration
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {[25, 45, 60].map((mins) => (
                        <button
                          key={mins}
                          onClick={() => {
                            setSessionMinutes(mins);
                            setSecondsRemaining(mins * 60);
                          }}
                          className={`py-2.5 text-xs font-bold rounded-xl border transition-all ${
                            sessionMinutes === mins
                              ? 'bg-indigo-600/25 border-indigo-400/60 text-white shadow-[0_8px_20px_-6px_rgba(99,102,241,0.5)]'
                              : 'border-white/10 bg-white/[0.04] text-zinc-400 hover:text-white hover:bg-white/[0.08]'
                          }`}
                        >
                          {mins} Mins
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-2">
                      Procedural Soundscape
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => setSoundscape('brown_noise')}
                        className={`py-2.5 text-xs font-semibold rounded-xl border transition-all ${
                          soundscape === 'brown_noise'
                            ? 'bg-cyan-500/15 border-cyan-400/50 text-cyan-300'
                            : 'border-white/10 bg-white/[0.04] text-zinc-400 hover:text-white'
                        }`}
                      >
                        Brown Noise
                      </button>
                      <button
                        onClick={() => setSoundscape('rain')}
                        className={`py-2.5 text-xs font-semibold rounded-xl border transition-all ${
                          soundscape === 'rain'
                            ? 'bg-cyan-500/15 border-cyan-400/50 text-cyan-300'
                            : 'border-white/10 bg-white/[0.04] text-zinc-400 hover:text-white'
                        }`}
                      >
                        Pink Sound
                      </button>
                      <button
                        onClick={() => setSoundscape('none')}
                        className={`py-2.5 text-xs font-semibold rounded-xl border transition-all ${
                          soundscape === 'none'
                            ? 'bg-cyan-500/15 border-cyan-400/50 text-cyan-300'
                            : 'border-white/10 bg-white/[0.04] text-zinc-400 hover:text-white'
                        }`}
                      >
                        Silent
                      </button>
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleStartSession}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-black text-sm shadow-[0_14px_30px_-8px_rgba(99,102,241,0.75)] flex items-center justify-center gap-2 transition-all"
                  >
                    <Lock className="w-4 h-4 text-amber-300" />
                    <span>Start Focus Lock</span>
                  </motion.button>
                </div>
              )}

              {isActive && (
                <div className="space-y-4">
                  <div className="flex items-center justify-center gap-4">
                    <button
                      onClick={toggleSound}
                      className="p-3.5 rounded-2xl bg-white/[0.06] border border-white/15 hover:bg-white/[0.12] text-zinc-200 transition-colors"
                      title="Toggle Audio"
                    >
                      {isPlayingAudio ? (
                        <Volume2 className="w-5 h-5 text-cyan-400" />
                      ) : (
                        <VolumeX className="w-5 h-5" />
                      )}
                    </button>
                  </div>

                  <div className="pt-4 border-t border-white/10">
                    <button
                      onClick={handleAttemptEarlyUnlock}
                      className="text-xs text-zinc-400 hover:text-white flex items-center justify-center gap-1.5 mx-auto font-semibold transition-colors"
                    >
                      <Unlock className="w-3.5 h-3.5 text-amber-400" />
                      <span>Early Unlock Challenge</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {showUnlockChallenge && challengeQuestion && (
              <div className="absolute inset-0 bg-[#08090F]/95 backdrop-blur-xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                      Active Recall Unlock Challenge
                    </span>
                    <button
                      onClick={() => setShowUnlockChallenge(false)}
                      className="text-zinc-400 hover:text-white text-xs font-bold"
                    >
                      Cancel
                    </button>
                  </div>

                  <p className="text-xs text-zinc-300 font-semibold mb-3">
                    Answer this study question correctly to end your focus lock early:
                  </p>

                  <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 text-left text-xs mb-4">
                    <p className="font-bold text-white mb-2.5">{challengeQuestion.questionText}</p>
                    <div className="space-y-2">
                      {challengeQuestion.options?.map((opt, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setSelectedOption(idx);
                            setChallengeError('');
                          }}
                          className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all ${
                            selectedOption === idx
                              ? 'bg-indigo-500/20 border-indigo-400 text-white font-bold'
                              : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.07]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {challengeError && (
                    <div className="p-3 bg-rose-500/15 border border-rose-400/30 text-rose-200 text-xs rounded-xl mb-3">
                      {challengeError}
                    </div>
                  )}

                  {challengePassed && (
                    <div className="p-3 bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-xs rounded-xl flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Correct! Unlocking focus session...</span>
                    </div>
                  )}
                </div>

                {!challengePassed && (
                  <button
                    disabled={selectedOption === null}
                    onClick={handleVerifyChallenge}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-50 text-zinc-950 font-bold text-xs shadow-md transition-all"
                  >
                    Submit Answer & Unlock
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
