import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '../../utils/formatters';

interface MetricCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: LucideIcon;
  tone?: 'orange' | 'navy' | 'green' | 'amber' | 'sky' | 'red';
  onClick?: () => void;
  className?: string;
}

const TONE_MAP = {
  orange: 'bg-orange-50 text-orange-600 border-orange-100',
  navy: 'bg-slate-100 text-slate-800 border-slate-200',
  green: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  amber: 'bg-amber-50 text-amber-600 border-amber-100',
  sky: 'bg-sky-50 text-sky-600 border-sky-100',
  red: 'bg-red-50 text-red-600 border-red-100',
};

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  sublabel,
  icon: Icon,
  tone = 'navy',
  onClick,
  className,
}) => {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'group flex w-full items-start justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all',
        onClick && 'cursor-pointer hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md',
        className
      )}
    >
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {label}
        </p>
        <p className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {value}
        </p>
        {sublabel && (
          <p className="mt-1 truncate text-xs font-medium text-slate-500">
            {sublabel}
          </p>
        )}
      </div>
      <div
        className={cn(
          'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border',
          TONE_MAP[tone]
        )}
      >
        <Icon size={20} strokeWidth={2} />
      </div>
    </Tag>
  );
};
