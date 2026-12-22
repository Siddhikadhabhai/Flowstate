import React from 'react';
import { CalendarClock, Minus, Plus, Users } from 'lucide-react';
import { useAppState } from '../../hooks/useAppState';
import { getSlotRemaining, isSlotFull } from '../../services/orderService';
import { cn } from '../../utils/formatters';

export const PickupSlotsPage: React.FC = () => {
  const { state, updateSlotCapacity } = useAppState();

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-extrabold text-slate-900">
              Pickup Slot Capacity Control
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Adjust maximum orders per 15-minute window. Reducing capacity to match reserved orders
              immediately marks the slot Full in the Student app.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
            <CalendarClock size={13} />
            {state.pickupSlots.length} Active Windows
          </span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {state.pickupSlots.map((slot) => {
          const remaining = getSlotRemaining(slot);
          const full = isSlotFull(slot);
          const pct =
            slot.maxCapacity > 0
              ? Math.min(100, Math.round((slot.reservedCount / slot.maxCapacity) * 100))
              : 100;

          return (
            <div
              key={slot.id}
              className={cn(
                'rounded-2xl border bg-white p-5 shadow-sm transition',
                full ? 'border-red-200' : 'border-slate-200'
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-extrabold text-slate-900">
                    {slot.label}
                  </h3>
                  <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <Users size={13} />
                    {slot.reservedCount} reserved · {remaining} remaining
                  </p>
                </div>
                <span
                  className={cn(
                    'rounded-full border px-2.5 py-0.5 text-xs font-bold',
                    full
                      ? 'border-red-200 bg-red-50 text-red-700'
                      : pct >= 75
                        ? 'border-amber-200 bg-amber-50 text-amber-800'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  )}
                >
                  {full ? 'Full' : `${pct}% Used`}
                </span>
              </div>

              {/* Progress bar */}
              <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={cn(
                    'h-full rounded-full transition-all duration-300',
                    full ? 'bg-red-500' : pct >= 75 ? 'bg-amber-500' : 'bg-emerald-500'
                  )}
                  style={{ width: `${pct}%` }}
                />
              </div>

              {/* Capacity controls */}
              <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div>
                  <p className="text-xs font-bold text-slate-700">Max Capacity</p>
                  <p className="text-[11px] text-slate-400">
                    Min allowed: {slot.reservedCount} (already booked)
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1">
                  <button
                    type="button"
                    aria-label={`Decrease capacity for ${slot.label}`}
                    disabled={slot.maxCapacity <= slot.reservedCount}
                    onClick={() => updateSlotCapacity(slot.id, slot.maxCapacity - 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-700 shadow-sm hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-10 text-center font-display text-base font-extrabold text-slate-900">
                    {slot.maxCapacity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase capacity for ${slot.label}`}
                    onClick={() => updateSlotCapacity(slot.id, slot.maxCapacity + 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500 text-white shadow-sm hover:bg-orange-600"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
