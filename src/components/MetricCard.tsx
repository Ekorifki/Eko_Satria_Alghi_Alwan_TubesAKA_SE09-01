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
    <div className="rounded-lg border border-border-subtle bg-surface p-4 flex flex-col justify-between gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
          {label}
        </span>
        {icon && <span className="text-ink-subtle">{icon}</span>}
      </div>
      <div
        className={`font-mono text-xl sm:text-2xl font-semibold tracking-tight tabular-nums ${
          accent ? 'text-[#E50914]' : 'text-ink-primary'
        }`}
      >
        {value}
      </div>
      {sublabel && (
        <span className="text-xs text-ink-subtle leading-snug">{sublabel}</span>
      )}
    </div>
  );
}
