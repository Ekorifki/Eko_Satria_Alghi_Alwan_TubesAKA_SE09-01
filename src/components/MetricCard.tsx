import type { ReactNode } from 'react';

interface MetricCardProps {
  label: string;
  value: string;
  sublabel?: string;
  accent?: boolean;
  icon?: ReactNode;
}

export function MetricCard({
  label,
  value,
  sublabel,
  accent = false,
  icon,
}: MetricCardProps) {
  return (
    <div className="rounded-lg border border-[#262626] bg-[#141414] p-4 flex flex-col justify-between gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium uppercase tracking-wider text-[#A3A3A3]">
          {label}
        </span>
        {icon && <span className="text-[#737373]">{icon}</span>}
      </div>
      <div
        className={`font-mono text-xl sm:text-2xl font-semibold tracking-tight tabular-nums ${
          accent ? 'text-[#E50914]' : 'text-[#F5F5F5]'
        }`}
      >
        {value}
      </div>
      {sublabel && (
        <span className="text-xs text-[#737373] leading-snug">{sublabel}</span>
      )}
    </div>
  );
}
