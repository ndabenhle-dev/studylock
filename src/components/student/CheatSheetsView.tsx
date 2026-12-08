import React, { useState } from 'react';
import { useStudy } from '../../context/StudyContext';
import { Zap, Search, Calculator, BookOpen, Copy, Check } from 'lucide-react';

interface CheatSheetsViewProps {
  onNavigate: (view: string) => void;
}

export const CheatSheetsView: React.FC<CheatSheetsViewProps> = ({ onNavigate }) => {
  const { cheatSheets, subjects, selectedSubjectId, setSelectedSubjectId } = useStudy();

  const [activeSheetId, setActiveSheetId] = useState(cheatSheets[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedFormula, setCopiedFormula] = useState<string | null>(null);

  // Quick Calculator State (e.g. v = u + at or F = ma)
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
    // F = m * a
    setCalcResult(Number((calcA * calcB).toFixed(2)));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
            Official NSC Formula & Constants Tables
          </span>
          <h1 className="text-2xl font-black text-stone-900 mt-1">CAPS Cheat Sheets & Data Tables</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Prescribed examination data sheets for Mathematics and Physical Sciences papers.
          </p>
        </div>

        {/* Sheet selector */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {cheatSheets.map((sheet) => (
            <button
              key={sheet.id}
              onClick={() => setActiveSheetId(sheet.id)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl whitespace-nowrap transition-all ${
                activeSheetId === sheet.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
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
        <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-stone-100 pb-4">
            <div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                Grade {currentSheet.grade} CAPS Official
              </span>
              <h2 className="text-xl font-black text-stone-900 mt-1">{currentSheet.title}</h2>
            </div>
            <span className="text-xs font-mono font-bold text-stone-400">
              {currentSheet.subjectId.toUpperCase()}
            </span>
          </div>

          {/* Formulas List */}
          <div className="space-y-6">
            {currentSheet?.categories && currentSheet.categories.map((cat, cidx) => (
              <div key={cidx} className="space-y-3">
                <h3 className="font-extrabold text-sm text-stone-900 border-l-3 border-indigo-600 pl-2.5">
                  {cat.name}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {cat.formulas.map((f, fidx) => (
                    <div
                      key={fidx}
                      className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 hover:border-indigo-300 transition-colors flex items-center justify-between group"
                    >
                      <div>
                        <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                          {f.name}
                        </span>
                        <span className="font-mono text-xs sm:text-sm font-black text-indigo-950 mt-0.5 block">
                          {f.formula}
                        </span>
                        {f.description && (
                          <span className="text-[10px] text-stone-500 mt-1 block">
                            {f.description}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => handleCopy(f.formula)}
                        className="p-1.5 rounded-lg text-stone-400 hover:text-indigo-600 hover:bg-white transition-colors"
                        title="Copy Formula"
                      >
                        {copiedFormula === f.formula ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* If essentialFormulas is used */}
            {currentSheet?.essentialFormulas && (
              <div className="space-y-3">
                <h3 className="font-extrabold text-sm text-stone-900 border-l-3 border-indigo-600 pl-2.5">
                  Essential Prescribed Formulas
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentSheet.essentialFormulas.map((f, fidx) => (
                    <div
                      key={fidx}
                      className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 hover:border-indigo-300 transition-colors flex items-center justify-between group"
                    >
                      <div>
                        <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                          {f.name}
                        </span>
                        <span className="font-mono text-xs sm:text-sm font-black text-indigo-950 mt-0.5 block">
                          {f.formula}
                        </span>
                        {f.units && (
                          <span className="text-[10px] text-stone-500 mt-0.5 block">
                            Unit: {f.units}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => handleCopy(f.formula)}
                        className="p-1.5 rounded-lg text-stone-400 hover:text-indigo-600 hover:bg-white transition-colors"
                        title="Copy Formula"
                      >
                        {copiedFormula === f.formula ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Golden Rules and Common Mistakes if available */}
            {currentSheet?.goldenRules && (
              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 text-xs space-y-2">
                <h4 className="font-extrabold text-amber-900">CAPS Golden Examination Rules</h4>
                <ul className="list-disc pl-4 space-y-1 text-amber-950 text-[11px]">
                  {currentSheet.goldenRules.map((r, ridx) => (
                    <li key={ridx}>{r}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Table of Physical Constants if available */}
          {currentSheet.constants && currentSheet.constants.length > 0 && (
            <div className="pt-6 border-t border-stone-100 space-y-3">
              <h3 className="font-extrabold text-sm text-stone-900">
                Table of Physical Constants (TABLE 1)
              </h3>
              <div className="overflow-hidden rounded-2xl border border-stone-200 text-xs">
                <table className="w-full text-left">
                  <thead className="bg-stone-100 text-stone-700 font-bold">
                    <tr>
                      <th className="p-2.5">Quantity</th>
                      <th className="p-2.5">Symbol</th>
                      <th className="p-2.5">Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-stone-800">
                    {currentSheet.constants.map((c, cidx) => (
                      <tr key={cidx} className="hover:bg-stone-50">
                        <td className="p-2.5 font-medium">{c.name}</td>
                        <td className="p-2.5 font-mono font-bold text-indigo-600">{c.symbol}</td>
                        <td className="p-2.5 font-mono">{c.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Right: Quick In-App Formula Solver Calculator (4 cols) */}
        <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-stone-900">Quick Formula Solver</h3>
              <p className="text-[10px] text-stone-500">Calculate values in real time</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3 text-xs">
            <span className="font-mono font-bold text-stone-900 block text-center">
              Newton's 2nd Law: F_net = m · a
            </span>

            <div>
              <label className="block text-stone-600 font-semibold mb-1">Mass (m) in kg:</label>
              <input
                type="number"
                value={calcA}
                onChange={(e) => setCalcA(Number(e.target.value))}
                className="w-full p-2 rounded-lg border border-stone-300 font-mono text-xs focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-stone-600 font-semibold mb-1">Acceleration (a) in m/s²:</label>
              <input
                type="number"
                value={calcB}
                onChange={(e) => setCalcB(Number(e.target.value))}
                className="w-full p-2 rounded-lg border border-stone-300 font-mono text-xs focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              onClick={handleCalculateF}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-xs"
            >
              Calculate Net Force (F)
            </button>

            {calcResult !== null && (
              <div className="p-3 bg-white border border-indigo-200 rounded-xl text-center">
                <span className="text-[10px] text-stone-500 font-bold uppercase">Result:</span>
                <p className="font-mono text-lg font-black text-indigo-700">{calcResult} N (Newtons)</p>
              </div>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 text-xs text-indigo-950">
            <p className="font-bold mb-1">Exam Tip:</p>
            <p className="text-[11px] leading-relaxed">
              Always copy the exact formula from the data sheet first to secure the 1 method mark [M], then substitute with units.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
