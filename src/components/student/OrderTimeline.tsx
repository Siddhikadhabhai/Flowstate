import React from 'react';
import { BellRing, Check, ChefHat, ClipboardCheck, PackageCheck, ReceiptText } from 'lucide-react';
import { Order } from '../../types';
import { getStatusIndex, ORDER_STATUS_SEQUENCE } from '../../utils/orderStatus';
import { cn, formatTime } from '../../utils/formatters';

interface OrderTimelineProps {
  order: Order;
}

const STEP_META = [
  {
    status: 'Order Placed' as const,
    icon: ReceiptText,
    subtitle: 'Received by FlowState counter system',
  },
  {
    status: 'Accepted by Kitchen' as const,
    icon: ClipboardCheck,
    subtitle: 'Confirmed by canteen kitchen staff',
  },
  {
    status: 'Preparing' as const,
    icon: ChefHat,
    subtitle: 'Your meal is being freshly prepared',
  },
  {
    status: 'Ready for Pickup' as const,
    icon: BellRing,
    subtitle: 'Head to the counter with your token',
  },
  {
    status: 'Collected' as const,
    icon: PackageCheck,
    subtitle: 'Token verified and meal handed over',
  },
];

export const OrderTimeline: React.FC<OrderTimelineProps> = ({ order }) => {
  const currentIdx = getStatusIndex(order.status);

  return (
    <div className="relative">
      <ol className="space-y-0">
        {STEP_META.map((step, idx) => {
          const Icon = step.icon;
          const isCompleted = idx < currentIdx || (order.status === 'Collected' && idx === currentIdx);
          const isCurrent = idx === currentIdx && order.status !== 'Collected';
          const isPending = idx > currentIdx;
          const isLast = idx === ORDER_STATUS_SEQUENCE.length - 1;
          const historyEntry = order.statusHistory.find((h) => h.status === step.status);

          return (
            <li key={step.status} className="relative flex gap-4 pb-6 last:pb-0">
              {/* Connector line */}
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute left-[19px] top-10 h-[calc(100%-24px)] w-0.5 rounded-full transition-colors duration-300',
                    idx < currentIdx ? 'bg-emerald-500' : 'bg-slate-200'
                  )}
                />
              )}

              {/* Step node */}
              <div
                className={cn(
                  'relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300',
                  isCompleted && 'border-emerald-500 bg-emerald-500 text-white shadow-sm',
                  isCurrent &&
                    (step.status === 'Ready for Pickup'
                      ? 'animate-pulse-ring border-emerald-600 bg-emerald-600 text-white shadow-md'
                      : 'border-orange-500 bg-orange-500 text-white shadow-md ring-4 ring-orange-100'),
                  isPending && 'border-slate-200 bg-white text-slate-400'
                )}
              >
                {isCompleted ? <Check size={18} strokeWidth={2.5} /> : <Icon size={18} />}
              </div>

              {/* Label */}
              <div className="min-w-0 flex-1 pt-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p
                    className={cn(
                      'font-display text-sm font-bold',
                      isPending ? 'text-slate-400' : 'text-slate-900'
                    )}
                  >
                    {idx + 1}. {step.status}
                  </p>
                  {historyEntry && (
                    <span className="text-xs font-medium text-slate-500">
                      {formatTime(historyEntry.timestamp)}
                    </span>
                  )}
                </div>
                <p
                  className={cn(
                    'mt-0.5 text-xs',
                    isCurrent
                      ? step.status === 'Ready for Pickup'
                        ? 'font-semibold text-emerald-700'
                        : 'font-semibold text-orange-700'
                      : isPending
                        ? 'text-slate-400'
                        : 'text-slate-500'
                  )}
                >
                  {step.subtitle}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
