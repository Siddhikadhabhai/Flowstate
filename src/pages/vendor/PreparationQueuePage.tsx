import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BellRing, CheckCircle2, ChefHat, Clock, ShieldCheck } from 'lucide-react';
import { Order } from '../../types';
import { useAppState } from '../../hooks/useAppState';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { TokenVerifyModal } from '../../components/vendor/TokenVerifyModal';
import { cn } from '../../utils/formatters';

export const PreparationQueuePage: React.FC = () => {
  const { state, advanceOrderStatus } = useAppState();
  const navigate = useNavigate();
  const [verifyOrder, setVerifyOrder] = useState<Order | null>(null);

  const groupedBySlot = useMemo(() => {
    return state.pickupSlots
      .map((slot) => {
        const orders = state.orders
          .filter((o) => o.pickupSlotId === slot.id && o.status !== 'Collected')
          .sort((a, b) => {
            const rank: Record<Order['status'], number> = {
              'Ready for Pickup': 0,
              Preparing: 1,
              'Accepted by Kitchen': 2,
              'Order Placed': 3,
              Collected: 4,
            };
            return rank[a.status] - rank[b.status];
          });
        return { slot, orders };
      })
      .filter((group) => group.orders.length > 0);
  }, [state.orders, state.pickupSlots]);

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Workflow legend */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Required Sequential Kitchen Flow
        </p>
        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-700">
          {[
            'Order Placed',
            'Accepted by Kitchen',
            'Preparing',
            'Ready for Pickup',
            'Collected (Token Verified)',
          ].map((stage, idx, arr) => (
            <React.Fragment key={stage}>
              <span className="rounded-lg bg-slate-100 px-2.5 py-1">{stage}</span>
              {idx < arr.length - 1 && <span className="text-slate-400">→</span>}
            </React.Fragment>
          ))}
        </div>
      </div>

      {groupedBySlot.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="Preparation queue is clear"
          description="Every active order has been collected. New orders will appear here grouped by pickup window."
        />
      ) : (
        groupedBySlot.map(({ slot, orders }) => (
          <section key={slot.id} className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F172A] text-white">
                  <Clock size={15} />
                </span>
                <h2 className="font-display text-base font-extrabold text-slate-900">
                  {slot.label}
                </h2>
              </div>
              <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                {orders.length} active
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {orders.map((order) => (
                <article
                  key={order.id}
                  className={cn(
                    'flex flex-col rounded-2xl border bg-white p-4 shadow-sm transition hover:shadow-md',
                    order.status === 'Ready for Pickup'
                      ? 'border-emerald-300 ring-1 ring-emerald-200'
                      : order.status === 'Preparing'
                        ? 'border-orange-300'
                        : 'border-slate-200'
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/vendor/orders/${order.id}`)}
                      className="rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-sm font-extrabold text-white hover:bg-orange-600"
                    >
                      {order.token}
                    </button>
                    <StatusBadge status={order.status} short />
                  </div>

                  <div className="mt-3.5 flex items-center gap-3">
                    <img
                      src={order.mealImage}
                      alt={order.mealName}
                      className="h-12 w-12 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold text-slate-900">
                        {order.quantity}× {order.mealName}
                      </p>
                      <p className="text-xs text-slate-500">For {order.studentName}</p>
                    </div>
                  </div>

                  {order.instructions && (
                    <div className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-800">
                      Note: {order.instructions}
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                    {order.status === 'Order Placed' && (
                      <button
                        type="button"
                        onClick={() => advanceOrderStatus(order.id, 'Accepted by Kitchen')}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-sky-700"
                      >
                        Accept Order
                      </button>
                    )}
                    {order.status === 'Accepted by Kitchen' && (
                      <button
                        type="button"
                        onClick={() => advanceOrderStatus(order.id, 'Preparing')}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-orange-500 px-3 py-2 text-xs font-bold text-white transition hover:bg-orange-600"
                      >
                        <ChefHat size={14} />
                        Start Preparing
                      </button>
                    )}
                    {order.status === 'Preparing' && (
                      <button
                        type="button"
                        onClick={() => advanceOrderStatus(order.id, 'Ready for Pickup')}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                      >
                        <BellRing size={14} />
                        Mark Ready
                      </button>
                    )}
                    {order.status === 'Ready for Pickup' && (
                      <button
                        type="button"
                        onClick={() => setVerifyOrder(order)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
                      >
                        <ShieldCheck size={14} />
                        Mark Collected
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => navigate(`/vendor/orders/${order.id}`)}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      Details
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))
      )}

      <TokenVerifyModal
        order={verifyOrder}
        open={Boolean(verifyOrder)}
        onClose={() => setVerifyOrder(null)}
        onVerify={(orderId, tokenInput) =>
          advanceOrderStatus(orderId, 'Collected', tokenInput)
        }
      />
    </div>
  );
};
