import React, { useState } from 'react';
import { Eye, Check } from 'lucide-react';

export const MidpointTheoremDiagram: React.FC = () => {
  const [showParallel, setShowParallel] = useState(true);
  const [showHalfLength, setShowHalfLength] = useState(true);
  const [showTicks, setShowTicks] = useState(true);
  const [baseLength, setBaseLength] = useState(16);

  const midpointLength = (baseLength / 2).toFixed(1);

  return (
    <div className="my-8 rounded-2xl bg-[#f8fafc] border border-slate-300 p-6 sm:p-8 shadow-md">
      {/* Top Diagram Label & Interactive toggles */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
            Euclidean Geometry — The Mid-Point Theorem
          </h4>
          <p className="text-[11px] text-slate-500 font-medium">
            In any triangle, the segment joining two midpoints is parallel to the base and half its length.
          </p>
        </div>

        {/* Dynamic length indicator pill */}
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-xs text-xs font-mono">
          <span className="text-slate-500">BC = <strong className="text-sky-600">{baseLength} cm</strong></span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-500">DE = <strong className="text-emerald-600">{midpointLength} cm</strong></span>
        </div>
      </div>

      {/* Main SVG Triangle Diagram matching the SimpleStudy screenshot */}
      <div className="w-full flex justify-center py-6 select-none overflow-x-auto">
        <svg
          viewBox="0 0 600 380"
          className="w-full max-w-xl h-auto"
          style={{ minWidth: '380px' }}
        >
          <defs>
            {/* Arrow marker for parallel lines */}
            <marker
              id="parallelArrow"
              viewBox="0 0 10 10"
              refX="5"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 5 5 L 0 9" fill="none" stroke="#0284c7" strokeWidth="2" strokeLinecap="round" />
            </marker>
            <marker
              id="parallelArrow2"
              viewBox="0 0 10 10"
              refX="5"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 5 5 L 0 9" fill="none" stroke="#0284c7" strokeWidth="2" strokeLinecap="round" />
            </marker>
          </defs>

          {/* Coordinates:
              A = (300, 50)
              B = (110, 310)
              C = (490, 310)
              D = midpoint of AB = (205, 180)
              E = midpoint of AC = (395, 180)
          */}

          {/* Triangle Fill & Outer Outline */}
          <polygon
            points="300,50 110,310 490,310"
            fill="#f1f5f9"
            stroke="#1e293b"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* Midpoint Segment DE */}
          <line
            x1="205"
            y1="180"
            x2="395"
            y2="180"
            stroke="#0f172a"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Parallel Arrow Symbols on DE and BC */}
          {showParallel && (
            <>
              {/* Arrow on DE (centered around x=300, y=180) */}
              <path
                d="M 292,174 L 302,180 L 292,186"
                fill="none"
                stroke="#0284c7"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 300,174 L 310,180 L 300,186"
                fill="none"
                stroke="#0284c7"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Arrow on BC (centered around x=300, y=310) */}
              <path
                d="M 292,304 L 302,310 L 292,316"
                fill="none"
                stroke="#0284c7"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 300,304 L 310,310 L 300,316"
                fill="none"
                stroke="#0284c7"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}

          {/* Double Tick Marks (//) on Side AB:
              AD: mid between (300,50) and (205,180) is (252.5, 115)
              DB: mid between (205,180) and (110,310) is (157.5, 245)
          */}
          {showTicks && (
            <>
              {/* Ticks on AD */}
              <line x1="244" y1="110" x2="256" y2="124" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="249" y1="106" x2="261" y2="120" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />

              {/* Ticks on DB */}
              <line x1="149" y1="240" x2="161" y2="254" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="154" y1="236" x2="166" y2="250" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />

              {/* Ticks on AE:
                  AE: mid between (300,50) and (395,180) is (347.5, 115)
              */}
              <line x1="341" y1="122" x2="353" y2="108" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="346" y1="126" x2="358" y2="112" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />

              {/* Ticks on EC:
                  EC: mid between (395,180) and (490,310) is (442.5, 245)
              */}
              <line x1="436" y1="252" x2="448" y2="238" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="441" y1="256" x2="453" y2="242" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
            </>
          )}

          {/* Vertex & Point Dots */}
          <circle cx="300" cy="50" r="4.5" fill="#0f172a" />
          <circle cx="205" cy="180" r="4.5" fill="#0f172a" />
          <circle cx="395" cy="180" r="4.5" fill="#0f172a" />
          <circle cx="110" cy="310" r="4.5" fill="#0f172a" />
          <circle cx="490" cy="310" r="4.5" fill="#0f172a" />

          {/* Large Serif Typography matching SimpleStudy:
              A above apex
              D left of D
              E right of E
              B bottom left
              C bottom right
          */}
          <text
            x="300"
            y="35"
            textAnchor="middle"
            fontFamily="'Times New Roman', Georgia, serif"
            fontSize="32"
            fontStyle="italic"
            fontWeight="bold"
            fill="#0f172a"
          >
            A
          </text>

          <text
            x="182"
            y="188"
            textAnchor="end"
            fontFamily="'Times New Roman', Georgia, serif"
            fontSize="32"
            fontStyle="italic"
            fontWeight="bold"
            fill="#0f172a"
          >
            D
          </text>

          <text
            x="418"
            y="188"
            textAnchor="start"
            fontFamily="'Times New Roman', Georgia, serif"
            fontSize="32"
            fontStyle="italic"
            fontWeight="bold"
            fill="#0f172a"
          >
            E
          </text>

          <text
            x="90"
            y="330"
            textAnchor="end"
            fontFamily="'Times New Roman', Georgia, serif"
            fontSize="28"
            fontStyle="italic"
            fontWeight="bold"
            fill="#0f172a"
          >
            B
          </text>

          <text
            x="510"
            y="330"
            textAnchor="start"
            fontFamily="'Times New Roman', Georgia, serif"
            fontSize="28"
            fontStyle="italic"
            fontWeight="bold"
            fill="#0f172a"
          >
            C
          </text>

          {/* Dimension tags if enabled */}
          {showHalfLength && (
            <>
              {/* DE measure label */}
              <rect x="260" y="152" width="80" height="22" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
              <text
                x="300"
                y="167"
                textAnchor="middle"
                fontSize="12"
                fontWeight="bold"
                fill="#0284c7"
                fontFamily="system-ui, sans-serif"
              >
                DE = {midpointLength} cm
              </text>

              {/* BC measure label */}
              <rect x="255" y="322" width="90" height="22" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
              <text
                x="300"
                y="337"
                textAnchor="middle"
                fontSize="12"
                fontWeight="bold"
                fill="#334155"
                fontFamily="system-ui, sans-serif"
              >
                BC = {baseLength} cm
              </text>
            </>
          )}
        </svg>
      </div>

      {/* Interactive Feature Checkboxes & Base Length Slider */}
      <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-4 flex-wrap">
          <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700 select-none">
            <input
              type="checkbox"
              checked={showTicks}
              onChange={(e) => setShowTicks(e.target.checked)}
              className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            <span>Show Midpoint Ticks (//)</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700 select-none">
            <input
              type="checkbox"
              checked={showParallel}
              onChange={(e) => setShowParallel(e.target.checked)}
              className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            <span>Show Parallel Marks (DE ∥ BC)</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700 select-none">
            <input
              type="checkbox"
              checked={showHalfLength}
              onChange={(e) => setShowHalfLength(e.target.checked)}
              className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            <span>Show Length Relation (DE = ½ BC)</span>
          </label>
        </div>

        {/* Base Slider */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-slate-500 font-medium">Adjust BC:</span>
          <input
            type="range"
            min="10"
            max="30"
            step="2"
            value={baseLength}
            onChange={(e) => setBaseLength(Number(e.target.value))}
            className="w-28 accent-sky-600 cursor-pointer"
          />
          <span className="font-mono font-bold text-slate-700">{baseLength}cm</span>
        </div>
      </div>
    </div>
  );
};
