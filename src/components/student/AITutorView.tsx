import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { useStudy } from '../../context/StudyContext';
import { useAuth } from '../../context/AuthContext';
import { askGeminiTutor } from '../../services/api';
import {
  Sparkles,
  Send,
  RotateCcw,
  User,
  Bot,
} from 'lucide-react';
import { GlassyIcon } from '../common/GlassyIcon';
import { IOS_SPRING } from '../common/MotionPrimitives';

interface AITutorViewProps {
  initialTopic?: string;
  initialSubject?: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export const AITutorView: React.FC<AITutorViewProps> = ({
  initialTopic,
  initialSubject,
}) => {
  const { subjects, selectedSubjectId } = useStudy();
  const { currentUser } = useAuth();

  const [subjectName, setSubjectName] = useState<string>(() => {
    if (initialSubject) return initialSubject;
    const s = subjects.find((sub) => sub.id === selectedSubjectId);
    return s ? s.name : 'Mathematics';
  });

  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Sawubona! I am your South African CAPS curriculum AI tutor. I specialize in Grades 10–12 Mathematics, Physical Sciences, Life Sciences, Accounting, and more.\n\nWhether you're stuck on quadratic functions, balancing redox reactions, understanding genetics, or writing an essay for English HL, ask me your question and we'll solve it together step-by-step!`,
      timestamp: 'Just now',
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (initialTopic) {
      handleSendMessage(`Can you explain the key concepts and exam pitfalls for: ${initialTopic}?`);
    }
  }, [initialTopic]);

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || inputQuery;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsLoading(true);

    try {
      const conversationHistory = messages.map((m) => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }],
      }));

      const res = await askGeminiTutor({
        prompt: textToSend,
        subject: subjectName,
        grade: currentUser.grade || 10,
        context: `The student is in Grade ${currentUser.grade || 10} studying South African CAPS.`,
        conversationHistory,
      });

      const tutorReply: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: res.reply || 'I am having trouble connecting right now. Please try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, tutorReply]);
    } catch {
      const errorReply: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: 'Sorry, I encountered an issue connecting to the StudyLock AI server. Please make sure your server is running and try again.',
        timestamp: 'Just now',
      };
      setMessages((prev) => [...prev, errorReply]);
    } finally {
      setIsLoading(false);
    }
  };

  const starterPrompts = [
    'How do I find the turning point of a parabola y = ax² + bx + c?',
    "Explain the difference between series and parallel circuits in Ohm's Law.",
    'State Newton’s Second Law and how to draw a free-body diagram.',
    'Explain the phases of Mitosis in Life Sciences.',
    'How do I factorise 2x² - 5x - 3?',
  ];

  return (
    <div className="space-y-4 max-w-4xl mx-auto h-[calc(100vh-140px)] flex flex-col">
      {/* Header */}
      <div className="ios-glass flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-3xl shrink-0">
        <div className="flex items-center gap-3">
          <GlassyIcon icon={Sparkles} tone="violet" size="md" />
          <div>
            <h1 className="font-display text-base font-extrabold text-stone-900 dark:text-white flex items-center gap-2 flex-wrap">
              <span>StudyLock CAPS AI Tutor</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-400/25">
                Active Socratic Engine
              </span>
            </h1>
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              Personalized for Grade {currentUser.grade || 10} • South African Curriculum
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={subjectName}
            onChange={(e) => setSubjectName(e.target.value)}
            className="text-xs font-bold p-2 rounded-xl border border-stone-300 dark:border-white/15 bg-stone-50 dark:bg-[#0F121D] text-stone-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>

          <button
            onClick={() =>
              setMessages([
                {
                  id: 'reset',
                  sender: 'assistant',
                  text: `Hello! I'm ready for our next question on ${subjectName}. What are we tackling?`,
                  timestamp: 'Just now',
                },
              ])
            }
            className="p-2 text-stone-400 dark:text-zinc-400 hover:text-stone-700 dark:hover:text-white rounded-xl hover:bg-stone-100 dark:hover:bg-white/[0.08] transition-colors"
            title="Clear Chat History"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 ios-glass p-4 sm:p-6 rounded-3xl overflow-y-auto space-y-4">
        {messages.map((m) => (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={IOS_SPRING}
            className={`flex items-start gap-3 ${
              m.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            <GlassyIcon
              icon={m.sender === 'user' ? User : Bot}
              tone={m.sender === 'user' ? 'obsidian' : 'indigo'}
              size="sm"
            />

            <div
              className={`max-w-[82%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                m.sender === 'user'
                  ? 'bg-gradient-to-br from-indigo-600 to-violet-600 text-white rounded-tr-sm shadow-[0_8px_20px_-6px_rgba(99,102,241,0.55)]'
                  : 'bg-stone-50 dark:bg-white/[0.05] text-stone-800 dark:text-zinc-200 border border-stone-200 dark:border-white/10 rounded-tl-sm font-sans'
              }`}
            >
              {m.text}
              <span
                className={`block text-[10px] mt-1.5 ${
                  m.sender === 'user' ? 'text-indigo-200' : 'text-stone-400 dark:text-zinc-500'
                }`}
              >
                {m.timestamp}
              </span>
            </div>
          </motion.div>
        ))}

        {isLoading && (
          <div className="flex items-start gap-3">
            <GlassyIcon icon={Bot} tone="indigo" size="sm" />
            <div className="bg-stone-50 dark:bg-white/[0.05] border border-stone-200 dark:border-white/10 rounded-2xl p-4 rounded-tl-sm">
              <div className="flex items-center gap-1.5 text-xs text-stone-500 dark:text-zinc-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce [animation-delay:0.2s]" />
                <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce [animation-delay:0.4s]" />
                <span className="ml-2 font-mono text-[11px]">Analyzing CAPS curriculum & formulating Socratic step...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Chips */}
      {messages.length <= 2 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0">
          {starterPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(prompt)}
              className="px-3 py-1.5 rounded-xl bg-white/80 dark:bg-white/[0.05] border border-stone-200 dark:border-white/10 hover:border-indigo-400 dark:hover:border-cyan-400/50 text-[11px] font-semibold text-stone-700 dark:text-zinc-300 whitespace-nowrap transition-all"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input Form Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="ios-glass p-2 rounded-2xl border border-stone-300 dark:border-white/15 flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          placeholder={`Ask your ${subjectName} question (e.g. "Why is acceleration negative when thrown upward?")...`}
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          className="flex-1 px-3 py-2 text-xs sm:text-sm font-medium bg-transparent focus:outline-hidden text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-zinc-500"
        />

        <button
          type="submit"
          disabled={!inputQuery.trim() || isLoading}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-40 text-white font-bold text-xs shadow-[0_8px_20px_-6px_rgba(99,102,241,0.6)] flex items-center gap-1.5 transition-all active:scale-95"
        >
          <span>Ask Tutor</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
