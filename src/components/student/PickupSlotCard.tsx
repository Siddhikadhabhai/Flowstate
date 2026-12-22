import React from 'react';
import { CheckCircle2, Clock, Users } from 'lucide-react';
import { PickupSlot } from '../../types';
import { getSlotRemaining, isSlotFull } from '../../services/orderService';
import { cn } from '../../utils/formatters';

interface PickupSlotCardProps {
  slot: PickupSlot;
  selected?: boolean;
  onSelect?: (slot: PickupSlot) => void;
  readonly?: boolean;
}

export const PickupSlotCard: React.FC<PickupSlotCardProps> = ({
  slot,
  selected = false,
  onSelect,
  readonly = false,
}) => {
  const remaining = getSlotRemaining(slot);
  const full = isSlotFull(slot);
  const fillPct = slot.maxCapacity > 0 ? Math.min(100, (slot.reservedCount / slot.maxCapacity) * 100) : 100;

  return (
    <button
      type="button"
      disabled={full || readonly}
      onClick={() => {
        if (!full && onSelect) onSelect(slot);
      }}
      aria-pressed={selected}
      className={cn(
        'group flex w-full flex-col rounded-2xl border p-4 text-left transition-all',
        full
          ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-75'
          : selected
            ? 'border-orange-500 bg-orange-50/70 ring-2 ring-orange-500/20 shadow-sm'
            : readonly
              ? 'cursor-default border-slate-200 bg-white'
              : 'cursor-pointer border-slate-200 bg-white hover:border-orange-300 hover:shadow-sm'
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
              full
                ? 'bg-red-50 text-red-500'
                : selected
                  ? 'bg-orange-500 text-white'
                  : 'bg-slate-100 text-slate-700 group-hover:bg-orange-100 group-hover:text-orange-600'
            )}
          >
            <Clock size={17} />
          </div>
          <div>
            <p className={cn('font-display text-sm font-bold', full ? 'text-slate-500' : 'text-slate-900')}>
              {slot.label}
            </p>
            <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
              <Users size={12} />
              {full
                ? 'No spots left'
                : `${remaining} of ${slot.maxCapacity} spots remaining`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {full ? (
            <span className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-red-700">
              Full
            </span>
          ) : selected ? (
            <CheckCircle2 size={20} className="text-orange-500" />
          ) : (
            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              Available
            </span>
          )}
        </div>
      </div>

      {/* Utilization bar */}
      <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
        <div
          className={cn(
            'h-full rounded-full transition-all duration-300',
            full ? 'bg-red-500' : fillPct >= 75 ? 'bg-amber-500' : 'bg-emerald-500'
          )}
          style={{ width: `${fillPct}%` }}
        />
      </div>
      {full && !readonly && (
        <p className="mt-2 text-[11px] font-medium text-red-600">
          This pickup window is full. Please choose another available slot.
        </p>
      )}
    </button>
  );
};
