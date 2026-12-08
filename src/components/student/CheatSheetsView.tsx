import React, { useState } from 'react';
import { useStudy } from '../../context/StudyContext';
import { motion } from 'motion/react';
import { Zap, Calculator, Copy, Check } from 'lucide-react';
import { GlassyIcon } from '../common/GlassyIcon';
import { IOS_SPRING } from '../common/MotionPrimitives';

interface CheatSheetsViewProps {
  onNavigate: (view: string) => void;
}

export const CheatSheetsView: React.FC<CheatSheetsViewProps> = ({ onNavigate }) => {
  const { cheatSheets } = useStudy();

  const [activeSheetId, setActiveSheetId] = useState(cheatSheets[0]?.id || '');
  const [copiedFormula, setCopiedFormula] = useState<string | null>(null);

  const [calcA, setCalcA] = useState<number>(5);
  const [calcB, setCalcB] = useState<number>(9.8);
  const [calcResult, setCalcResult] = useState<number | null>(null);

  const currentSheet = cheatSheets.find((s) => s.id === activeSheetId) || cheatSheets[0];

  const handleCopy = (formula: string) => {
    navigator.clipboard.writeText(formula);
    setCopiedFormula(formula);
    setTimeout(() => setCopiedFormula(null), 1500);
  };

  const handleCalculateF = () => {
    setCalcResult(Number((calcA * calcB).toFixed(2)));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <GlassyIcon tone="amber" size="md">
            <Zap className="w-5 h-5" />
          </GlassyIcon>
          <div>
            <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
              Official NSC Formula & Constants Tables
            </span>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white mt-0.5 tracking-tight">
              CAPS Cheat Sheets & Data Tables
            </h1>
            <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5">
              Prescribed examination data sheets for Mathematics and Physical Sciences papers.
            </p>
          </div>
        </div>

        {/* Sheet selector */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {cheatSheets.map((sheet) => (
            <button
              key={sheet.id}
              onClick={() => setActiveSheetId(sheet.id)}
              className={`px-3.5 py-2 text-xs font-bold rounded-xl whitespace-nowrap transition-all ${
                activeSheetId === sheet.id
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_6px_18px_-4px_rgba(99,102,241,0.5)]'
                  : 'ios-glass text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {sheet.title}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Formula Categories (8 cols) */}
        <motion.div
          key={currentSheet?.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={IOS_SPRING}
          className="lg:col-span-8 ios-glass-elevated p-6 sm:p-8 rounded-3xl space-y-6"
        >
          <div className="flex items-center justify-between border-b border-slate-200/70 dark:border-white/10 pb-4">
            <div>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20">
                Grade {currentSheet.grade} CAPS Official
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mt-1.5">
                {currentSheet.title}
              </h2>
            </div>
            <span className="text-xs font-mono font-bold text-slate-400 dark:text-zinc-500">
              {currentSheet.subjectId.toUpperCase()}
            </span>
          </div>

          {/* Formulas List */}
          <div className="space-y-6">
            {currentSheet?.categories &&
              currentSheet.categories.map((cat, cidx) => (
                <div key={cidx} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <GlassyIcon tone="indigo" size="xs" interactive={false}>
                      <span className="text-[10px] font-black">{cidx + 1}</span>
                    </GlassyIcon>
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                      {cat.name}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {cat.formulas.map((f, fidx) => (
                      <div
                        key={fidx}
                        className="p-3.5 rounded-2xl bg-slate-900/[0.03] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 hover:border-indigo-400/50 dark:hover:border-indigo-500/40 transition-colors flex items-center justify-between group"
                      >
                        <div className="min-w-0 pr-2">
                          <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider block">
                            {f.name}
                          </span>
                          <span className="font-mono text-xs sm:text-sm font-black text-indigo-900 dark:text-indigo-200 mt-0.5 block">
                            {f.formula}
                          </span>
                          {f.description && (
                            <span className="text-[10px] text-slate-500 dark:text-zinc-400 mt-1 block">
                              {f.description}
                            </span>
                          )}
                        </div>

                        <button
                          onClick={() => handleCopy(f.formula)}
                          className="p-1.5 rounded-lg text-slate-400 dark:text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-white/60 dark:hover:bg-white/10 transition-colors shrink-0"
                          title="Copy Formula"
                        >
                          {copiedFormula === f.formula ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

            {currentSheet?.essentialFormulas && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <GlassyIcon tone="amber" size="xs" interactive={false}>
                    <Zap className="w-3.5 h-3.5" />
                  </GlassyIcon>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                    Essential Prescribed Formulas
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentSheet.essentialFormulas.map((f, fidx) => (
                    <div
                      key={fidx}
                      className="p-3.5 rounded-2xl bg-slate-900/[0.03] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 hover:border-indigo-400/50 dark:hover:border-indigo-500/40 transition-colors flex items-center justify-between group"
                    >
                      <div className="min-w-0 pr-2">
                        <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider block">
                          {f.name}
                        </span>
                        <span className="font-mono text-xs sm:text-sm font-black text-indigo-900 dark:text-indigo-200 mt-0.5 block">
                          {f.formula}
                        </span>
                        {f.units && (
                          <span className="text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5 block">
                            Unit: {f.units}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => handleCopy(f.formula)}
                        className="p-1.5 rounded-lg text-slate-400 dark:text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-white/60 dark:hover:bg-white/10 transition-colors shrink-0"
                        title="Copy Formula"
                      >
                        {copiedFormula === f.formula ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentSheet?.goldenRules && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs space-y-2">
                <h4 className="font-extrabold text-amber-800 dark:text-amber-300">
                  CAPS Golden Examination Rules
                </h4>
                <ul className="list-disc pl-4 space-y-1 text-amber-950 dark:text-amber-100/90 text-[11px]">
                  {currentSheet.goldenRules.map((r, ridx) => (
                    <li key={ridx}>{r}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Table of Physical Constants */}
          {currentSheet.constants && currentSheet.constants.length > 0 && (
            <div className="pt-6 border-t border-slate-200/70 dark:border-white/10 space-y-3">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                Table of Physical Constants (TABLE 1)
              </h3>
              <div className="overflow-hidden rounded-2xl border border-slate-200/70 dark:border-white/10 text-xs">
                <table className="w-full text-left">
                  <thead className="bg-slate-900/5 dark:bg-white/[0.05] text-slate-700 dark:text-zinc-300 font-bold">
                    <tr>
                      <th className="p-2.5">Quantity</th>
                      <th className="p-2.5">Symbol</th>
                      <th className="p-2.5">Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/60 dark:divide-white/10 text-slate-800 dark:text-zinc-200">
                    {currentSheet.constants.map((c, cidx) => (
                      <tr
                        key={cidx}
                        className="hover:bg-slate-900/[0.03] dark:hover:bg-white/[0.03] transition-colors"
                      >
                        <td className="p-2.5 font-medium">{c.name}</td>
                        <td className="p-2.5 font-mono font-bold text-indigo-600 dark:text-indigo-300">
                          {c.symbol}
                        </td>
                        <td className="p-2.5 font-mono">{c.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </motion.div>

        {/* Right: Quick In-App Formula Solver Calculator (4 cols) */}
        <div className="lg:col-span-4 ios-glass p-6 rounded-3xl space-y-4">
          <div className="flex items-center gap-3">
            <GlassyIcon tone="amber" size="sm" interactive={false}>
              <Calculator className="w-4 h-4" />
            </GlassyIcon>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                Quick Formula Solver
              </h3>
              <p className="text-[10px] text-slate-500 dark:text-zinc-400">
                Calculate values in real time
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/[0.03] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 space-y-3 text-xs">
            <span className="font-mono font-bold text-slate-900 dark:text-white block text-center">
              Newton's 2nd Law: F_net = m · a
            </span>

            <div>
              <label className="block text-slate-600 dark:text-zinc-300 font-semibold mb-1">
                Mass (m) in kg:
              </label>
              <input
                type="number"
                value={calcA}
                onChange={(e) => setCalcA(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-black/40 text-slate-900 dark:text-white font-mono text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-600 dark:text-zinc-300 font-semibold mb-1">
                Acceleration (a) in m/s²:
              </label>
              <input
                type="number"
                value={calcB}
                onChange={(e) => setCalcB(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-black/40 text-slate-900 dark:text-white font-mono text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              onClick={handleCalculateF}
              className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold rounded-xl shadow-[0_8px_20px_-4px_rgba(99,102,241,0.5)] transition-all"
            >
              Calculate Net Force (F)
            </button>

            {calcResult !== null && (
              <div className="p-3 bg-indigo-500/15 border border-indigo-500/30 rounded-xl text-center">
                <span className="text-[10px] text-indigo-600 dark:text-indigo-300 font-bold uppercase">
                  Result:
                </span>
                <p className="font-mono text-lg font-black text-indigo-800 dark:text-indigo-200">
                  {calcResult} N (Newtons)
                </p>
              </div>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/25 text-xs text-slate-800 dark:text-zinc-200">
            <p className="font-bold text-indigo-800 dark:text-indigo-200 mb-1">Exam Tip:</p>
            <p className="text-[11px] leading-relaxed text-slate-700 dark:text-zinc-300">
              Always copy the exact formula from the data sheet first to secure the 1 method mark [M], then substitute with units.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
