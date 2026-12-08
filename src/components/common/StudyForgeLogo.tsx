import React from 'react';

interface StudyForgeLogoProps {
  className?: string;
  size?: number | string;
}

export const StudyForgeLogo: React.FC<StudyForgeLogoProps> = ({
  className = 'w-9 h-9',
  size,
}) => {
  const style = size ? { width: size, height: size } : undefined;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      fill="none"
      className={className}
      style={style}
      aria-label="StudyLock Logo"
    >
      <defs>
        <linearGradient id="slLogoGrad" x1="84" y1="94" x2="428" y2="422" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#818CF8" />
          <stop offset="50%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>

      {/* Left Outer Book Wing */}
      <path
        d="M 132 136 C 96 142 84 170 84 212 L 84 314 C 84 336 136 324 186 286 L 140 270 Z"
        fill="url(#slLogoGrad)"
        fillOpacity="0.85"
      />
      <path
        d="M 120 138 C 92 146 84 172 84 212 L 84 314 C 84 336 134 324 184 286"
        stroke="currentColor"
        strokeWidth="14"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Right Outer Book Wing */}
      <path
        d="M 380 136 C 416 142 428 170 428 212 L 428 314 C 428 336 376 324 326 286 L 372 270 Z"
        fill="url(#slLogoGrad)"
        fillOpacity="0.85"
      />
      <path
        d="M 392 138 C 420 146 428 172 428 212 L 428 314 C 428 336 378 324 328 286"
        stroke="currentColor"
        strokeWidth="14"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Left Inner Book Page */}
      <path
        d="M 132 94 L 250 166 L 250 262 C 206 256 156 266 122 276 L 132 94 Z"
        fill="url(#slLogoGrad)"
      />
      <path
        d="M 132 94 L 122 276 C 156 266 206 256 250 262"
        stroke="currentColor"
        strokeWidth="14"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Right Inner Book Page */}
      <path
        d="M 380 94 L 262 166 L 262 262 C 306 256 356 266 390 276 L 380 94 Z"
        fill="url(#slLogoGrad)"
      />
      <path
        d="M 380 94 L 390 276 C 356 266 306 256 262 262"
        stroke="currentColor"
        strokeWidth="14"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Graduation Cap Base */}
      <polygon points="192,344 192,394 256,422 256,374 192,344" fill="url(#slLogoGrad)" />
      <polygon points="256,374 256,422 320,394 320,344 256,374" fill="url(#slLogoGrad)" />
      <path
        d="M 192 344 L 192 394 L 256 422 L 320 394 L 320 344"
        stroke="currentColor"
        strokeWidth="14"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Graduation Cap Diamond */}
      <polygon
        points="256,270 156,314 256,372 356,314"
        fill="url(#slLogoGrad)"
        stroke="currentColor"
        strokeWidth="14"
        strokeLinejoin="round"
      />

      {/* Tassel */}
      <path d="M 354 316 L 354 372" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
      <circle cx="354" cy="379" r="10" fill="currentColor" />
    </svg>
  );
};
