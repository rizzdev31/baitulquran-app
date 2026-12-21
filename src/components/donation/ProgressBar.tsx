import React from 'react';

interface ProgressBarProps {
  percentage: number; // Sudah dibatasi 0 - 100
  size?: 'sm' | 'md';
}

export function ProgressBar({ percentage, size = 'md' }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, percentage));
  const heightClass = size === 'sm' ? 'h-1.5' : 'h-2.5';

  return (
    <div
      role="progressbar"
      aria-label="Progres penggalangan dana"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`w-full overflow-hidden rounded-full bg-slate-200/80 ${heightClass}`}
    >
      <div
        className={`rounded-full bg-[#1554A8] transition-all duration-500 ease-out ${heightClass}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
