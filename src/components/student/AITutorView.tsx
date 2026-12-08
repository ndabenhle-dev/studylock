import React, { useState, useRef, useEffect } from 'react';
import { useStudy } from '../../context/StudyContext';
import { useAuth } from '../../context/AuthContext';
import { askGeminiTutor } from '../../services/api';
import {
  Sparkles,
  Send,
  RotateCcw,
  BookOpen,
  User,
  Bot,
  HelpCircle,
  AlertCircle,
  Zap,
} from 'lucide-react';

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
  const { subjects, selectedSubjectId, setSelectedSubjectId } = useStudy();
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
      text: `Sawubona! I am your South African CAPS curriculum AI tutor. I specialize in Grades 10–12 Mathematics, Physical Sciences, Life Sciences, Accounting, and more. 

Whether you're stuck on quadratic functions, balancing redox reactions, understanding genetics, or writing an essay for English HL, ask me your question and we'll solve it together step-by-step!`,
      timestamp: 'Just now',
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Pre-load prompt if passed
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
      // Build conversation history for API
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
    } catch (err: any) {
      const errorReply: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: 'Sorry, I encountered an issue connecting to the StudyForge AI server. Please make sure your server is running and try again.',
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-stone-200 shadow-xs shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black shadow-xs">
            <Sparkles className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-stone-900 flex items-center gap-2">
              <span>StudyForge CAPS AI Tutor</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                Active Socratic Engine
              </span>
            </h1>
            <p className="text-xs text-stone-500">
              Personalized for Grade {currentUser.grade || 10} • South African Curriculum
            </p>
          </div>
        </div>

        {/* Subject Selector */}
        <div className="flex items-center gap-2">
          <select
            value={subjectName}
            onChange={(e) => setSubjectName(e.target.value)}
            className="text-xs font-bold p-2 rounded-xl border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-indigo-500"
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
            className="p-2 text-stone-400 hover:text-stone-700 rounded-lg"
            title="Clear Chat History"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 bg-white p-4 sm:p-6 rounded-3xl border border-stone-200 shadow-xs overflow-y-auto space-y-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-3 ${
              m.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                m.sender === 'user'
                  ? 'bg-stone-900 text-white'
                  : 'bg-indigo-600 text-white'
              }`}
            >
              {m.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div
              className={`max-w-[82%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                m.sender === 'user'
                  ? 'bg-stone-900 text-white rounded-tr-none'
                  : 'bg-stone-50 text-stone-800 border border-stone-200 rounded-tl-none font-sans'
              }`}
            >
              {m.text}
              <span
                className={`block text-[10px] mt-1.5 ${
                  m.sender === 'user' ? 'text-stone-400' : 'text-stone-400'
                }`}
              >
                {m.timestamp}
              </span>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 rounded-tl-none">
              <div className="flex items-center gap-1.5 text-xs text-stone-500 font-medium">
                <span className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce [animation-delay:0.2s]" />
                <span className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce [animation-delay:0.4s]" />
                <span className="ml-2 font-mono text-[11px]">Analyzing CAPS curriculum & formulating Socratic step...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Chips when chat is short */}
      {messages.length <= 2 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0">
          {starterPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(prompt)}
              className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 hover:border-indigo-400 text-[11px] font-semibold text-stone-700 whitespace-nowrap shadow-2xs transition-all"
            >
              💡 {prompt}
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
        className="bg-white p-2 rounded-2xl border border-stone-300 shadow-xs flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          placeholder={`Ask your ${subjectName} question (e.g. "Why is acceleration negative when thrown upward?")...`}
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          className="flex-1 px-3 py-2 text-xs sm:text-sm font-medium bg-transparent focus:outline-hidden text-stone-900 placeholder:text-stone-400"
        />

        <button
          type="submit"
          disabled={!inputQuery.trim() || isLoading}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold text-xs shadow-xs flex items-center gap-1.5 transition-all"
        >
          <span>Ask Tutor</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
