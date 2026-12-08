import React, { useState } from 'react';
import { useStudy } from '../../context/StudyContext';
import { motion } from 'motion/react';
import {
  FlaskConical,
  RotateCcw,
  CheckCircle,
  BarChart2,
} from 'lucide-react';
import { GlassyIcon } from '../common/GlassyIcon';
import { IOS_SPRING } from '../common/MotionPrimitives';

interface VirtualLabViewProps {
  onNavigate: (view: string) => void;
}

export const VirtualLabView: React.FC<VirtualLabViewProps> = ({ onNavigate }) => {
  const { experiments } = useStudy();

  const [activeExpId, setActiveExpId] = useState(experiments[0]?.id || 'exp_ohms_law');

  // Ohm's Law states
  const [voltage, setVoltage] = useState<number>(6);
  const [resistance, setResistance] = useState<number>(20);
  const [recordedReadings, setRecordedReadings] = useState<{ v: number; i: number }[]>([
    { v: 2, i: 0.1 },
    { v: 4, i: 0.2 },
    { v: 6, i: 0.3 },
  ]);

  // Titration states
  const [baseVolume, setBaseVolume] = useState<number>(15);

  const currentExp = experiments.find((e) => e.id === activeExpId) || experiments[0];

  const currentAmp = resistance > 0 ? Number((voltage / resistance).toFixed(3)) : 0;

  const handleRecordReading = () => {
    setRecordedReadings((prev) => [...prev, { v: voltage, i: currentAmp }]);
  };

  const handleResetExperiment = () => {
    setVoltage(6);
    setResistance(20);
    setRecordedReadings([]);
    setBaseVolume(15);
  };

  const calcTitrationPH = (vAdded: number) => {
    if (vAdded < 25) return Math.min(6.5, 1.2 + (vAdded / 25) * 4);
    if (vAdded === 25) return 7.0;
    return Math.min(12.8, 7.0 + ((vAdded - 25) / 25) * 5.8);
  };

  const currentPH = Number(calcTitrationPH(baseVolume).toFixed(2));
  const isIndicatorPink = currentPH >= 8.2;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <GlassyIcon tone="cyan" size="md">
            <FlaskConical className="w-5 h-5" />
          </GlassyIcon>
          <div>
            <span className="text-[10px] font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">
              CAPS Practical Assessment Task (PAT) Simulations
            </span>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white mt-0.5 tracking-tight">
              Virtual Science Laboratories
            </h1>
            <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5">
              Conduct prescribed Grade 10–12 experiments, adjust variables, plot dynamic graphs, and verify physical laws.
            </p>
          </div>
        </div>

        {/* Experiment selector */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {experiments.map((exp) => (
            <button
              key={exp.id}
              onClick={() => {
                setActiveExpId(exp.id);
                handleResetExperiment();
              }}
              className={`px-3.5 py-2 text-xs font-bold rounded-xl whitespace-nowrap transition-all ${
                activeExpId === exp.id
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-[0_6px_18px_-4px_rgba(6,182,212,0.5)]'
                  : 'ios-glass text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {exp.title}
            </button>
          ))}
        </div>
      </div>

      {/* Main Experiment Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Interactive Simulation Stage (7 cols) */}
        <motion.div
          key={activeExpId}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={IOS_SPRING}
          className="lg:col-span-7 ios-glass-elevated p-6 sm:p-8 rounded-3xl space-y-6"
        >
          <div className="flex items-center justify-between border-b border-slate-200/70 dark:border-white/10 pb-4">
            <div>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-lg bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20">
                Grade {currentExp.grade} • {currentExp.subjectId.toUpperCase()}
              </span>
              <h2 className="text-lg font-black text-slate-900 dark:text-white mt-1.5">
                {currentExp.title}
              </h2>
            </div>
            <button
              onClick={handleResetExperiment}
              className="px-3 py-2 rounded-xl bg-slate-900/5 dark:bg-white/[0.06] hover:bg-slate-900/10 dark:hover:bg-white/[0.12] border border-slate-200/70 dark:border-white/10 text-slate-600 dark:text-zinc-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
              title="Reset Circuit/Equipment"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          {/* SIMULATION 1: OHM'S LAW */}
          {activeExpId === 'exp_ohms_law' && (
            <div className="space-y-6">
              {/* Virtual Circuit Schematic Visualizer */}
              <div className="p-6 rounded-2xl bg-[#070912] border border-white/10 text-white relative overflow-hidden flex flex-col items-center justify-center min-h-[240px] shadow-inner">
                <div className="w-full max-w-sm border-2 border-dashed border-cyan-500/45 rounded-2xl p-6 relative bg-white/[0.02]">
                  {/* Battery */}
                  <div className="bg-indigo-500/20 border border-indigo-400/50 px-3 py-1 rounded-lg text-[11px] font-mono text-center inline-block mb-3 sm:mb-0 sm:absolute sm:top-2 sm:left-4">
                    Source: <strong className="text-amber-300">{voltage} V</strong>
                  </div>

                  {/* Resistor */}
                  <div className="bg-white/10 border border-white/20 px-3 py-1 rounded-lg text-[11px] font-mono text-center inline-block ml-2 sm:ml-0 sm:absolute sm:top-2 sm:right-4">
                    Resistor: <strong className="text-cyan-300">{resistance} Ω</strong>
                  </div>

                  {/* Ammeter Display in Center */}
                  <div className="my-8 text-center">
                    <div className="w-26 h-26 rounded-full border-4 border-amber-400/90 bg-black/70 mx-auto flex flex-col items-center justify-center shadow-[0_0_30px_-4px_rgba(251,191,36,0.4)]">
                      <span className="text-[10px] font-bold text-zinc-400">AMMETER (I)</span>
                      <span className="text-xl font-black font-mono text-amber-400">{currentAmp} A</span>
                    </div>
                  </div>

                  {/* Voltmeter in Bottom */}
                  <div className="text-center pt-1">
                    <span className="text-[11px] font-mono text-zinc-400">
                      Voltmeter across resistor:{' '}
                      <strong className="text-emerald-400">{voltage} V</strong>
                    </span>
                  </div>
                </div>

                <p className="text-[11px] font-mono text-zinc-400 mt-4">
                  Ohm's Law: V = I · R &nbsp;|&nbsp; Current I = {voltage} ÷ {resistance} = {currentAmp} A
                </p>
              </div>

              {/* Variable Controls Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-900/[0.03] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-zinc-200 mb-1.5">
                    <span>Variable DC Voltage (V)</span>
                    <span className="text-indigo-600 dark:text-indigo-300 font-mono">
                      {voltage} Volts
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="12"
                    step="1"
                    value={voltage}
                    onChange={(e) => setVoltage(Number(e.target.value))}
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-zinc-200 mb-1.5">
                    <span>Resistor Resistance (R)</span>
                    <span className="text-cyan-600 dark:text-cyan-300 font-mono">
                      {resistance} Ohms
                    </span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="50"
                    step="5"
                    value={resistance}
                    onChange={(e) => setResistance(Number(e.target.value))}
                    className="w-full accent-cyan-500 cursor-pointer"
                  />
                </div>
              </div>

              <button
                onClick={handleRecordReading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-xs shadow-[0_10px_24px_-6px_rgba(99,102,241,0.5)] flex items-center justify-center gap-2 transition-all"
              >
                <span>
                  Record Data Point ({voltage}V, {currentAmp}A)
                </span>
              </button>
            </div>
          )}

          {/* SIMULATION 2: ACID-BASE TITRATION */}
          {activeExpId !== 'exp_ohms_law' && (
            <div className="space-y-6">
              {/* Flask & Burette Visualization */}
              <div className="p-8 rounded-2xl bg-[#070912] border border-white/10 text-white text-center flex flex-col items-center justify-center min-h-[240px]">
                <div className="text-xs font-mono text-zinc-400 mb-4">
                  Burette: NaOH added ={' '}
                  <strong className="text-amber-400">{baseVolume} mL</strong> / 50 mL
                </div>

                <div
                  className={`w-28 h-28 rounded-b-3xl border-4 transition-all duration-500 flex flex-col items-center justify-center shadow-lg ${
                    isIndicatorPink
                      ? 'border-pink-500 bg-pink-500/25 text-pink-200 shadow-[0_0_28px_-4px_rgba(236,72,153,0.55)]'
                      : 'border-cyan-400 bg-cyan-500/15 text-cyan-200 shadow-[0_0_28px_-4px_rgba(34,211,238,0.4)]'
                  }`}
                >
                  <FlaskConical className="w-8 h-8 mb-1" />
                  <span className="text-xs font-black font-mono">pH {currentPH}</span>
                </div>

                <p className="text-xs mt-4 font-semibold">
                  Indicator Status:{' '}
                  {isIndicatorPink ? (
                    <span className="text-pink-400 font-bold">
                      Pink (Basic / Past Endpoint)
                    </span>
                  ) : (
                    <span className="text-cyan-300 font-bold">Colorless (Acidic)</span>
                  )}
                </p>
                <p className="text-[10px] text-zinc-400 mt-1">
                  Phenolphthalein end-point occurs sharply at pH 8.2 (25 mL NaOH for 0.1 M HCl)
                </p>
              </div>

              {/* Titration Slider */}
              <div className="p-4 rounded-2xl bg-slate-900/[0.03] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-zinc-200 mb-1.5">
                  <span>Volume of 0.1 M NaOH added from Burette</span>
                  <span className="text-cyan-600 dark:text-cyan-300 font-mono">
                    {baseVolume} mL
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="40"
                  step="0.5"
                  value={baseVolume}
                  onChange={(e) => setBaseVolume(Number(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
              </div>
            </div>
          )}
        </motion.div>

        {/* Right Data Table, Graph & Theory (5 cols) */}
        <div className="lg:col-span-5 ios-glass p-6 rounded-3xl space-y-6">
          <div className="flex items-center gap-3">
            <GlassyIcon tone="indigo" size="sm" interactive={false}>
              <BarChart2 className="w-4 h-4" />
            </GlassyIcon>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                Experiment Data Table
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Recorded laboratory values
              </p>
            </div>
          </div>

          {activeExpId === 'exp_ohms_law' ? (
            <div className="overflow-hidden rounded-2xl border border-slate-200/70 dark:border-white/10 text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-900/5 dark:bg-white/[0.05] text-slate-700 dark:text-zinc-300 font-bold">
                  <tr>
                    <th className="p-2.5">Trial</th>
                    <th className="p-2.5">Voltage (V)</th>
                    <th className="p-2.5">Current (A)</th>
                    <th className="p-2.5">V / I (Ω)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/10 text-slate-800 dark:text-zinc-200">
                  {recordedReadings.map((r, idx) => (
                    <tr
                      key={idx}
                      className="hover:bg-slate-900/[0.03] dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="p-2.5 font-bold">#{idx + 1}</td>
                      <td className="p-2.5 font-mono">{r.v} V</td>
                      <td className="p-2.5 font-mono">{r.i} A</td>
                      <td className="p-2.5 font-mono font-bold text-indigo-600 dark:text-indigo-300">
                        {r.i > 0 ? (r.v / r.i).toFixed(1) : '-'} Ω
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-slate-900/[0.03] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 text-xs space-y-2.5">
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-zinc-400">Acid in flask:</span>
                <strong className="text-slate-900 dark:text-white">25.0 mL of 0.1 M HCl</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-zinc-400">Titrant in burette:</span>
                <strong className="text-slate-900 dark:text-white">0.1 M NaOH</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-zinc-400">Equivalence volume:</span>
                <strong className="text-emerald-600 dark:text-emerald-400">25.0 mL</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-zinc-400">Current pH:</span>
                <strong className="font-mono text-cyan-600 dark:text-cyan-300">{currentPH}</strong>
              </div>
            </div>
          )}

          {/* CAPS Practical Notes */}
          <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/25 text-xs text-indigo-950 dark:text-indigo-100 space-y-2">
            <p className="font-bold flex items-center gap-1.5 text-indigo-800 dark:text-indigo-200">
              <CheckCircle className="w-4 h-4 text-indigo-500" />
              <span>CAPS PAT Key Takeaways:</span>
            </p>
            <p className="leading-relaxed text-slate-700 dark:text-zinc-300">
              {activeExpId === 'exp_ohms_law'
                ? 'The gradient of the Potential Difference vs Current graph represents the resistance of the conductor (Gradient = ΔV / ΔI = R). The conductor is ohmic as long as temperature remains constant.'
                : 'At equivalence, the moles of acid equal the moles of base (na = nb). The neutralization reaction is: HCl + NaOH → NaCl + H₂O.'}
            </p>
          </div>

          <button
            onClick={() => onNavigate('notes')}
            className="w-full py-2.5 rounded-xl bg-slate-900/5 dark:bg-white/[0.06] hover:bg-slate-900/10 dark:hover:bg-white/[0.12] border border-slate-200/80 dark:border-white/10 text-slate-800 dark:text-zinc-100 text-xs font-bold transition-colors text-center"
          >
            Review Theory in Revision Notes
          </button>
        </div>
      </div>
    </div>
  );
};
