import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useStudy } from '../../context/StudyContext';
import {
  X,
  Lock,
  Unlock,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  Flame,
  CheckCircle,
} from 'lucide-react';

interface FocusLockModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FocusLockModal: React.FC<FocusLockModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, updateProfile } = useAuth();
  const { questions } = useStudy();

  const [sessionMinutes, setSessionMinutes] = useState(25);
  const [secondsRemaining, setSecondsRemaining] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [soundscape, setSoundscape] = useState<'brown_noise' | 'rain' | 'library' | 'none'>('brown_noise');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [volume, setVolume] = useState(0.5);

  // Active recall unlock challenge
  const [showUnlockChallenge, setShowUnlockChallenge] = useState(false);
  const [challengeQuestion, setChallengeQuestion] = useState(questions[0]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [challengePassed, setChallengePassed] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const noiseNodeRef = useRef<AudioNode | null>(null);

  // Timer tick
  useEffect(() => {
    let interval: any = null;
    if (isActive && secondsRemaining > 0) {
      interval = setInterval(() => {
        setSecondsRemaining((s) => s - 1);
      }, 1000);
    } else if (secondsRemaining === 0 && isActive) {
      setIsActive(false);
      setIsLocked(false);
      // reward student points and study minutes
      updateProfile({
        totalStudyMinutes: currentUser.totalStudyMinutes + sessionMinutes,
        points: currentUser.points + sessionMinutes * 2,
      });
      stopAudio();
    }
    return () => clearInterval(interval);
  }, [isActive, secondsRemaining, sessionMinutes, currentUser]);

  // Audio synthesis for procedural soundscape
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
        // Soft white / pink noise
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          data[i] = (b0 + b1 + b2) * 0.15;
        }
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const gain = ctx.createGain();
      gain.gain.value = volume;

      noise.connect(gain);
      gain.connect(ctx.destination);

      noise.start();
      noiseNodeRef.current = noise;
      gainNodeRef.current = gain;
      setIsPlayingAudio(true);
    } catch {
      // Audio fallback
    }
  };

  const stopAudio = () => {
    if (noiseNodeRef.current) {
      try {
        (noiseNodeRef.current as any).stop();
      } catch {}
      noiseNodeRef.current = null;
    }
    setIsPlayingAudio(false);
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
    const randomQ = questions[Math.floor(Math.random() * questions.length)];
    setChallengeQuestion(randomQ);
    setSelectedOption(null);
    setChallengePassed(false);
    setShowUnlockChallenge(true);
  };

  const handleVerifyChallenge = () => {
    if (selectedOption === challengeQuestion.correctAnswer) {
      setChallengePassed(true);
      setTimeout(() => {
        setIsActive(false);
        setIsLocked(false);
        setShowUnlockChallenge(false);
        stopAudio();
      }, 1200);
    } else {
      alert('Incorrect answer. Stay focused and keep working!');
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 backdrop-blur-md p-4">
      <div className="bg-stone-900 text-white w-full max-w-lg rounded-3xl shadow-2xl border border-stone-800 overflow-hidden relative animate-in fade-in zoom-in-95">
        {/* Close or unlock header */}
        {!isLocked && (
          <button
            onClick={() => {
              stopAudio();
              onClose();
            }}
            className="absolute top-4 right-4 text-stone-400 hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="p-8 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-950 border border-indigo-700 text-indigo-300 text-xs font-bold mb-4">
            <Lock className="w-3.5 h-3.5 text-amber-400" />
            <span>StudyForge Focus Engine</span>
          </div>

          <h2 className="text-2xl font-black tracking-tight">
            {isLocked ? 'Focus Mode Active' : 'Enter Distraction-Free Study'}
          </h2>
          <p className="text-xs text-stone-400 mt-1 max-w-xs mx-auto">
            {isLocked
              ? 'Stay focused until the timer ends. Early exit requires answering an active recall CAPS question.'
              : 'Set your session duration, enable brown noise soundscapes, and enter deep study.'}
          </p>

          {/* Big Circular / Box Timer */}
          <div className="my-8 py-8 px-6 rounded-3xl bg-stone-950 border border-stone-800 shadow-inner max-w-xs mx-auto">
            <span className="font-mono text-5xl sm:text-6xl font-black tracking-wider text-indigo-400">
              {formatTime(secondsRemaining)}
            </span>
            <p className="text-[11px] font-bold text-stone-500 uppercase tracking-wider mt-2">
              {isActive ? 'Session in Progress' : `${sessionMinutes} Minute Preset`}
            </p>
          </div>

          {/* Controls when NOT active */}
          {!isActive && (
            <div className="space-y-5">
              {/* Presets */}
              <div>
                <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider mb-2">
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
                      className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                        sessionMinutes === mins
                          ? 'bg-indigo-600 border-indigo-500 text-white shadow-sm'
                          : 'border-stone-800 bg-stone-900 text-stone-400 hover:text-white'
                      }`}
                    >
                      {mins} Mins
                    </button>
                  ))}
                </div>
              </div>

              {/* Soundscape Selector */}
              <div>
                <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider mb-2">
                  Procedural Soundscape
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setSoundscape('brown_noise')}
                    className={`py-2 text-xs font-semibold rounded-xl border transition-all ${
                      soundscape === 'brown_noise'
                        ? 'bg-stone-800 border-indigo-500 text-indigo-400'
                        : 'border-stone-800 bg-stone-900 text-stone-400'
                    }`}
                  >
                    Brown Noise
                  </button>
                  <button
                    onClick={() => setSoundscape('rain')}
                    className={`py-2 text-xs font-semibold rounded-xl border transition-all ${
                      soundscape === 'rain'
                        ? 'bg-stone-800 border-indigo-500 text-indigo-400'
                        : 'border-stone-800 bg-stone-900 text-stone-400'
                    }`}
                  >
                    Pink Sound
                  </button>
                  <button
                    onClick={() => setSoundscape('none')}
                    className={`py-2 text-xs font-semibold rounded-xl border transition-all ${
                      soundscape === 'none'
                        ? 'bg-stone-800 border-indigo-500 text-indigo-400'
                        : 'border-stone-800 bg-stone-900 text-stone-400'
                    }`}
                  >
                    Silent
                  </button>
                </div>
              </div>

              {/* Start CTA */}
              <button
                onClick={handleStartSession}
                className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-sm shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all"
              >
                <Lock className="w-4 h-4 text-amber-400" />
                <span>Engage Focus Lock</span>
              </button>
            </div>
          )}

          {/* Controls when active */}
          {isActive && (
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={toggleSound}
                  className="p-3 rounded-full bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors"
                  title="Toggle Audio"
                >
                  {isPlayingAudio ? <Volume2 className="w-5 h-5 text-indigo-400" /> : <VolumeX className="w-5 h-5" />}
                </button>
              </div>

              <div className="pt-4 border-t border-stone-800">
                <button
                  onClick={handleAttemptEarlyUnlock}
                  className="text-xs text-stone-500 hover:text-stone-300 flex items-center justify-center gap-1 mx-auto font-semibold"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Early Unlock Challenge</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Active Recall Unlock Challenge Modal Overlay */}
        {showUnlockChallenge && (
          <div className="absolute inset-0 bg-stone-900/98 backdrop-blur-md p-6 flex flex-col justify-between animate-in fade-in">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                  Active Recall Unlock Challenge
                </span>
                <button
                  onClick={() => setShowUnlockChallenge(false)}
                  className="text-stone-400 hover:text-white text-xs font-bold"
                >
                  Cancel
                </button>
              </div>

              <p className="text-xs text-stone-300 font-semibold mb-3">
                Answer this CAPS curriculum question correctly to end your focus lock early:
              </p>

              <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 text-left text-xs mb-4">
                <p className="font-bold text-white mb-2">{challengeQuestion.questionText}</p>
                <div className="space-y-1.5">
                  {challengeQuestion.options?.map((opt, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedOption(idx)}
                      className={`w-full text-left p-2.5 rounded-lg border text-xs transition-all ${
                        selectedOption === idx
                          ? 'bg-indigo-900/50 border-indigo-500 text-white font-bold'
                          : 'border-stone-800 bg-stone-900 text-stone-300 hover:bg-stone-800'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {challengePassed && (
                <div className="p-3 bg-emerald-950/80 border border-emerald-500 text-emerald-300 text-xs rounded-xl flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Correct! Unlocking focus session...</span>
                </div>
              )}
            </div>

            {!challengePassed && (
              <button
                disabled={selectedOption === null}
                onClick={handleVerifyChallenge}
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-stone-950 font-bold text-xs shadow-md transition-all"
              >
                Submit Answer & Unlock
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
