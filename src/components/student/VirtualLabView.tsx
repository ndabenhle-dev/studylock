import React, { useState } from 'react';
import { useStudy } from '../../context/StudyContext';
import {
  FlaskConical,
  Play,
  RotateCcw,
  Sliders,
  CheckCircle,
  HelpCircle,
  Sparkles,
  BarChart2,
} from 'lucide-react';

interface VirtualLabViewProps {
  onNavigate: (view: string) => void;
}

export const VirtualLabView: React.FC<VirtualLabViewProps> = ({ onNavigate }) => {
  const { experiments } = useStudy();

  const [activeExpId, setActiveExpId] = useState(experiments[0]?.id || 'exp_ohms_law');

  // Ohm's Law states
  const [voltage, setVoltage] = useState<number>(6); // Volts
  const [resistance, setResistance] = useState<number>(20); // Ohms
  const [recordedReadings, setRecordedReadings] = useState<{ v: number; i: number }[]>([
    { v: 2, i: 0.1 },
    { v: 4, i: 0.2 },
    { v: 6, i: 0.3 },
  ]);

  // Titration states
  const [baseVolume, setBaseVolume] = useState<number>(15); // mL added

  const currentExp = experiments.find((e) => e.id === activeExpId) || experiments[0];

  // Calculated current in amperes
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

  // Titration pH calculation
  const calcTitrationPH = (vAdded: number) => {
    if (vAdded < 25) return Math.min(6.5, 1.2 + (vAdded / 25) * 4);
    if (vAdded === 25) return 7.0; // Equivalence point
    return Math.min(12.8, 7.0 + ((vAdded - 25) / 25) * 5.8);
  };

  const currentPH = Number(calcTitrationPH(baseVolume).toFixed(2));
  const isIndicatorPink = currentPH >= 8.2;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
            CAPS Practical Assessment Task (PAT) Simulations
          </span>
          <h1 className="text-2xl font-black text-stone-900 mt-1">Virtual Science Laboratories</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Conduct prescribed Grade 10–12 experiments, adjust variables, plot dynamic graphs, and verify physical laws.
          </p>
        </div>

        {/* Experiment selector pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {experiments.map((exp) => (
            <button
              key={exp.id}
              onClick={() => {
                setActiveExpId(exp.id);
                handleResetExperiment();
              }}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl whitespace-nowrap transition-all ${
                activeExpId === exp.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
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
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-stone-100 pb-4">
            <div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                Grade {currentExp.grade} • {currentExp.subjectId.toUpperCase()}
              </span>
              <h2 className="text-lg font-black text-stone-900 mt-1">{currentExp.title}</h2>
            </div>
            <button
              onClick={handleResetExperiment}
              className="p-2 rounded-xl text-stone-500 hover:text-stone-800 hover:bg-stone-100 text-xs font-bold flex items-center gap-1"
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
              <div className="p-6 rounded-2xl bg-stone-950 text-white relative overflow-hidden flex flex-col items-center justify-center min-h-[220px]">
                <div className="w-full max-w-sm border-2 border-dashed border-indigo-500/50 rounded-2xl p-6 relative">
                  {/* Battery */}
                  <div className="absolute top-2 left-6 bg-indigo-900/80 border border-indigo-400 px-3 py-1 rounded-lg text-[11px] font-mono text-center">
                    Power Source: <strong className="text-amber-300">{voltage} V</strong>
                  </div>

                  {/* Resistor */}
                  <div className="absolute top-2 right-6 bg-stone-800 border border-stone-600 px-3 py-1 rounded-lg text-[11px] font-mono text-center">
                    Resistor: <strong className="text-indigo-300">{resistance} Ω</strong>
                  </div>

                  {/* Ammeter Display in Center */}
                  <div className="my-6 text-center">
                    <div className="w-24 h-24 rounded-full border-4 border-amber-400 bg-stone-900 mx-auto flex flex-col items-center justify-center shadow-lg">
                      <span className="text-[10px] font-bold text-stone-400">AMMETER (I)</span>
                      <span className="text-xl font-black font-mono text-amber-400">{currentAmp} A</span>
                    </div>
                  </div>

                  {/* Voltmeter in Bottom */}
                  <div className="text-center pt-2">
                    <span className="text-[11px] font-mono text-stone-400">
                      Voltmeter across resistor: <strong className="text-emerald-400">{voltage} V</strong>
                    </span>
                  </div>
                </div>

                <p className="text-[10px] text-stone-400 mt-4">
                  Ohm's Law: V = I · R &nbsp;|&nbsp; Current I = {voltage} ÷ {resistance} = {currentAmp} A
                </p>
              </div>

              {/* Variable Controls Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-stone-50 border border-stone-200">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-stone-700 mb-1">
                    <span>Variable DC Voltage (V)</span>
                    <span className="text-indigo-600 font-mono">{voltage} Volts</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="12"
                    step="1"
                    value={voltage}
                    onChange={(e) => setVoltage(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-stone-700 mb-1">
                    <span>Resistor Resistance (R)</span>
                    <span className="text-indigo-600 font-mono">{resistance} Ohms</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="50"
                    step="5"
                    value={resistance}
                    onChange={(e) => setResistance(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>
              </div>

              <button
                onClick={handleRecordReading}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-2"
              >
                <span>Record Data Point ({voltage}V, {currentAmp}A)</span>
              </button>
            </div>
          )}

          {/* SIMULATION 2: ACID-BASE TITRATION */}
          {activeExpId !== 'exp_ohms_law' && (
            <div className="space-y-6">
              {/* Flask & Burette Visualization */}
              <div className="p-8 rounded-2xl bg-stone-950 text-white text-center flex flex-col items-center justify-center min-h-[220px]">
                {/* Burette reading */}
                <div className="text-xs font-mono text-stone-400 mb-4">
                  Burette: NaOH added = <strong className="text-amber-400">{baseVolume} mL</strong> / 50 mL
                </div>

                {/* Flask Visual */}
                <div
                  className={`w-28 h-28 rounded-b-3xl border-4 transition-all duration-500 flex flex-col items-center justify-center shadow-lg ${
                    isIndicatorPink
                      ? 'border-pink-500 bg-pink-500/30 text-pink-200'
                      : 'border-cyan-400 bg-cyan-500/10 text-cyan-200'
                  }`}
                >
                  <FlaskConical className="w-8 h-8 mb-1" />
                  <span className="text-xs font-black font-mono">pH {currentPH}</span>
                </div>

                <p className="text-xs mt-3 font-semibold">
                  Indicator Status:{' '}
                  {isIndicatorPink ? (
                    <span className="text-pink-400 font-bold">Pink (Basic / Past Endpoint)</span>
                  ) : (
                    <span className="text-cyan-300 font-bold">Colorless (Acidic)</span>
                  )}
                </p>
                <p className="text-[10px] text-stone-400 mt-1">
                  Phenolphthalein end-point occurs sharply at pH 8.2 (25 mL NaOH for 0.1 M HCl)
                </p>
              </div>

              {/* Titration Slider */}
              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
                <div className="flex items-center justify-between text-xs font-bold text-stone-700 mb-1">
                  <span>Volume of 0.1 M NaOH added from Burette</span>
                  <span className="text-indigo-600 font-mono">{baseVolume} mL</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="40"
                  step="0.5"
                  value={baseVolume}
                  onChange={(e) => setBaseVolume(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>
            </div>
          )}
        </div>

        {/* Right Data Table, Graph & Theory (5 cols) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-6">
          <div>
            <h3 className="font-extrabold text-sm text-stone-900 mb-1 flex items-center gap-1.5">
              <BarChart2 className="w-4 h-4 text-indigo-600" />
              <span>Experiment Data Table</span>
            </h3>
            <p className="text-xs text-stone-500">Recorded laboratory values</p>
          </div>

          {/* Table */}
          {activeExpId === 'exp_ohms_law' ? (
            <div className="overflow-hidden rounded-2xl border border-stone-200 text-xs">
              <table className="w-full text-left">
                <thead className="bg-stone-100 text-stone-700 font-bold">
                  <tr>
                    <th className="p-2.5">Trial</th>
                    <th className="p-2.5">Voltage (V)</th>
                    <th className="p-2.5">Current (A)</th>
                    <th className="p-2.5">V / I (Ω)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-800">
                  {recordedReadings.map((r, idx) => (
                    <tr key={idx} className="hover:bg-stone-50">
                      <td className="p-2.5 font-bold">#{idx + 1}</td>
                      <td className="p-2.5 font-mono">{r.v} V</td>
                      <td className="p-2.5 font-mono">{r.i} A</td>
                      <td className="p-2.5 font-mono font-bold text-indigo-600">
                        {r.i > 0 ? (r.v / r.i).toFixed(1) : '-'} Ω
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-stone-600">Acid in flask:</span>
                <strong className="text-stone-900">25.0 mL of 0.1 M HCl</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-600">Titrant in burette:</span>
                <strong className="text-stone-900">0.1 M NaOH</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-600">Equivalence volume:</span>
                <strong className="text-emerald-700">25.0 mL</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-600">Current pH:</span>
                <strong className="font-mono text-indigo-600">{currentPH}</strong>
              </div>
            </div>
          )}

          {/* CAPS Practical Notes */}
          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-950 space-y-2">
            <p className="font-bold flex items-center gap-1 text-indigo-900">
              <CheckCircle className="w-3.5 h-3.5 text-indigo-600" />
              <span>CAPS PAT Key Takeaways:</span>
            </p>
            <p className="leading-relaxed">
              {activeExpId === 'exp_ohms_law'
                ? "The gradient of the Potential Difference vs Current graph represents the resistance of the conductor (Gradient = ΔV / ΔI = R). The conductor is ohmic as long as temperature remains constant."
                : "At equivalence, the moles of acid equal the moles of base (na = nb). The neutralization reaction is: HCl + NaOH → NaCl + H₂O."}
            </p>
          </div>

          <button
            onClick={() => onNavigate('notes')}
            className="w-full py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition-colors text-center"
          >
            Review Theory in Revision Notes
          </button>
        </div>
      </div>
    </div>
  );
};
