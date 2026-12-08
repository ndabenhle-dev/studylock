import React, { useState } from 'react';

export const EulerRealNumbersDiagram: React.FC = () => {
  const [activeSet, setActiveSet] = useState<string | null>(null);

  return (
    <div className="my-6 rounded-2xl bg-white border border-stone-200 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Interactive Real Number Hierarchy (Euler / Venn Diagram)
        </h4>
        <span className="text-[11px] text-stone-400">Hover over any set to highlight details</span>
      </div>

      <div className="w-full overflow-x-auto flex justify-center py-2">
        <svg
          viewBox="0 0 740 440"
          className="w-full max-w-2xl h-auto select-none"
          style={{ minWidth: '460px' }}
        >
          {/* Background definitions & drop shadows */}
          <defs>
            <filter id="softShadow" x="-5%" y="-5%" width="110%" height="110%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.08" />
            </filter>
          </defs>

          {/* 1. REAL NUMBERS CONTAINER (Outer) */}
          <rect
            x="10"
            y="10"
            width="720"
            height="420"
            rx="24"
            fill="#F0F7FF"
            stroke={activeSet === 'real' ? '#2563EB' : '#93C5FD'}
            strokeWidth={activeSet === 'real' ? 3 : 2}
            className="transition-all cursor-pointer"
            onMouseEnter={() => setActiveSet('real')}
            onMouseLeave={() => setActiveSet(null)}
          />
          <text
            x="36"
            y="42"
            fill="#1E40AF"
            fontSize="18"
            fontWeight="bold"
            fontFamily="system-ui, sans-serif"
          >
            Real numbers (ℝ)
          </text>
          <text
            x="36"
            y="62"
            fill="#60A5FA"
            fontSize="11"
            fontWeight="600"
            fontFamily="system-ui, sans-serif"
          >
            All rational and irrational numbers on the continuous number line
          </text>

          {/* 2. RATIONAL NUMBERS (Left nested hierarchy) */}
          <rect
            x="30"
            y="80"
            width="460"
            height="330"
            rx="18"
            fill="#FEF9C3"
            stroke={activeSet === 'rational' ? '#CA8A04' : '#FDE047'}
            strokeWidth={activeSet === 'rational' ? 3 : 2}
            className="transition-all cursor-pointer"
            onMouseEnter={() => setActiveSet('rational')}
            onMouseLeave={() => setActiveSet(null)}
          />
          <text
            x="48"
            y="110"
            fill="#854D0E"
            fontSize="15"
            fontWeight="bold"
            fontFamily="system-ui, sans-serif"
          >
            Rational numbers (ℚ)
          </text>
          <text
            x="48"
            y="126"
            fill="#A16207"
            fontSize="11"
            fontFamily="system-ui, sans-serif"
          >
            Fractions a/b (b ≠ 0): e.g. 1/2, -3/4, 0.75, 0.̇3
          </text>

          {/* 3. INTEGERS (Nested in Rational) */}
          <rect
            x="50"
            y="140"
            width="420"
            height="250"
            rx="16"
            fill="#DCFCE7"
            stroke={activeSet === 'integers' ? '#16A34A' : '#86EFAC'}
            strokeWidth={activeSet === 'integers' ? 3 : 2}
            className="transition-all cursor-pointer"
            onMouseEnter={() => setActiveSet('integers')}
            onMouseLeave={() => setActiveSet(null)}
          />
          <text
            x="68"
            y="168"
            fill="#166534"
            fontSize="14"
            fontWeight="bold"
            fontFamily="system-ui, sans-serif"
          >
            Integers (ℤ)
          </text>
          <text
            x="68"
            y="184"
            fill="#15803D"
            fontSize="11"
            fontFamily="system-ui, sans-serif"
          >
            Positive and negative whole values: ..., -3, -2, -1
          </text>

          {/* 4. WHOLE NUMBERS (Nested in Integers) */}
          <rect
            x="70"
            y="200"
            width="380"
            height="170"
            rx="14"
            fill="#D1FAE5"
            stroke={activeSet === 'whole' ? '#0D9488' : '#6EE7B7'}
            strokeWidth={activeSet === 'whole' ? 3 : 2}
            className="transition-all cursor-pointer"
            onMouseEnter={() => setActiveSet('whole')}
            onMouseLeave={() => setActiveSet(null)}
          />
          <text
            x="88"
            y="226"
            fill="#115E59"
            fontSize="13"
            fontWeight="bold"
            fontFamily="system-ui, sans-serif"
          >
            Whole numbers (ℕ₀)
          </text>
          <text
            x="88"
            y="242"
            fill="#0F766E"
            fontSize="11"
            fontFamily="system-ui, sans-serif"
          >
            Includes zero: 0, 1, 2, 3, 4, ...
          </text>

          {/* 5. NATURAL NUMBERS (Innermost) */}
          <rect
            x="90"
            y="256"
            width="340"
            height="96"
            rx="12"
            fill="#FEF08A"
            stroke={activeSet === 'natural' ? '#EAB308' : '#FACC15'}
            strokeWidth={activeSet === 'natural' ? 3 : 2}
            className="transition-all cursor-pointer"
            onMouseEnter={() => setActiveSet('natural')}
            onMouseLeave={() => setActiveSet(null)}
          />
          <text
            x="108"
            y="284"
            fill="#854D0E"
            fontSize="13"
            fontWeight="bold"
            fontFamily="system-ui, sans-serif"
          >
            Natural numbers (ℕ)
          </text>
          <text
            x="108"
            y="302"
            fill="#A16207"
            fontSize="11"
            fontFamily="system-ui, sans-serif"
          >
            Counting numbers: 1, 2, 3, 4, 5, ...
          </text>
          <text
            x="108"
            y="322"
            fill="#CA8A04"
            fontSize="10"
            fontStyle="italic"
            fontFamily="system-ui, sans-serif"
          >
            Strictly positive integers greater than zero
          </text>

          {/* 6. IRRATIONAL NUMBERS (Right side, disjoint from Rational) */}
          <rect
            x="510"
            y="80"
            width="200"
            height="330"
            rx="18"
            fill="#E0F2FE"
            stroke={activeSet === 'irrational' ? '#0284C7' : '#7DD3FC'}
            strokeWidth={activeSet === 'irrational' ? 3 : 2}
            className="transition-all cursor-pointer"
            onMouseEnter={() => setActiveSet('irrational')}
            onMouseLeave={() => setActiveSet(null)}
          />
          <text
            x="526"
            y="110"
            fill="#0369A1"
            fontSize="15"
            fontWeight="bold"
            fontFamily="system-ui, sans-serif"
          >
            Irrational numbers (ℚ')
          </text>
          <text
            x="526"
            y="128"
            fill="#0284C7"
            fontSize="11"
            fontFamily="system-ui, sans-serif"
          >
            Cannot be written as a/b
          </text>

          <g transform="translate(526, 160)">
            <circle cx="8" cy="8" r="4" fill="#0284C7" />
            <text x="22" y="12" fill="#0C4A6E" fontSize="13" fontWeight="600" fontFamily="monospace">
              π ≈ 3.14159...
            </text>

            <circle cx="8" cy="42" r="4" fill="#0284C7" />
            <text x="22" y="46" fill="#0C4A6E" fontSize="13" fontWeight="600" fontFamily="monospace">
              √2 ≈ 1.4142...
            </text>

            <circle cx="8" cy="76" r="4" fill="#0284C7" />
            <text x="22" y="80" fill="#0C4A6E" fontSize="13" fontWeight="600" fontFamily="monospace">
              √3 ≈ 1.7320...
            </text>

            <circle cx="8" cy="110" r="4" fill="#0284C7" />
            <text x="22" y="114" fill="#0C4A6E" fontSize="13" fontWeight="600" fontFamily="monospace">
              √5 ≈ 2.2360...
            </text>

            <circle cx="8" cy="144" r="4" fill="#0284C7" />
            <text x="22" y="148" fill="#0C4A6E" fontSize="13" fontWeight="600" fontFamily="monospace">
              e ≈ 2.71828...
            </text>

            <rect x="0" y="175" width="168" height="52" rx="8" fill="#BAE6FD" fillOpacity="0.4" />
            <text x="10" y="195" fill="#0369A1" fontSize="10" fontWeight="600" fontFamily="system-ui">
              Non-terminating &
            </text>
            <text x="10" y="210" fill="#0369A1" fontSize="10" fontWeight="600" fontFamily="system-ui">
              non-recurring decimals
            </text>
          </g>
        </svg>
      </div>

      {/* Dynamic Set Summary Bar */}
      <div className="mt-3 pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between text-xs text-stone-600 gap-2">
        <div className="flex items-center gap-4 flex-wrap">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
            <strong>ℕ</strong> Natural (1, 2, ...)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-400" />
            <strong>ℕ₀</strong> Whole (0, 1, ...)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
            <strong>ℤ</strong> Integers (-1, 0, 1)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-300" />
            <strong>ℚ</strong> Rational (a/b)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
            <strong>ℚ'</strong> Irrational (π, √2)
          </span>
        </div>
        <span className="font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
          ℕ ⊂ ℕ₀ ⊂ ℤ ⊂ ℚ ⊂ ℝ
        </span>
      </div>
    </div>
  );
};
