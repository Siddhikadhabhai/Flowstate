import React, { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Clock, RefreshCw, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import { useAppState } from '../../hooks/useAppState';
import { cn, formatCurrency, formatDateTime } from '../../utils/formatters';
import { StatusBadge } from '../../components/common/StatusBadge';
import { OrderTimeline } from '../../components/student/OrderTimeline';
import { EmptyState } from '../../components/common/EmptyState';

export const StudentOrdersPage: React.FC = () => {
  const { state } = useAppState();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const studentId = state.currentUser?.id ?? 'user-student-riya';
  const activeOrders = useMemo(
    () => state.orders.filter((o) => o.studentId === studentId && o.status !== 'Collected'),
    [state.orders, studentId]
  );

  const selectedParamId = searchParams.get('order');
  const selectedOrder =
    state.orders.find((o) => o.id === selectedParamId && o.studentId === studentId) ??
    activeOrders[0];

  if (!selectedOrder && activeOrders.length === 0) {
    return (
      <div className="space-y-5 animate-slide-up">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            My Active Orders
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time kitchen status updates appear here automatically.
          </p>
        </div>
        <EmptyState
          icon={ShoppingBag}
          title="No active orders right now"
          description="Pre-order a meal from the menu to receive a pickup token and track it live."
          actionLabel="Browse Menu"
          onAction={() => navigate('/student')}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Live Order Tracking
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Updates automatically when the canteen kitchen advances your order.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <RefreshCw size={12} />
          Synced Live
        </span>
      </div>

      {/* Selector chips if multiple active orders exist */}
      {activeOrders.length > 1 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {activeOrders.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => setSearchParams({ order: o.id })}
              className={cn(
                'flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition',
                selectedOrder?.id === o.id
                  ? 'border-orange-500 bg-orange-50 text-orange-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              )}
            >
              <span>{o.token}</span>
              <span className="text-slate-400">·</span>
              <span>{o.mealName}</span>
            </button>
          ))}
        </div>
      )}

      {selectedOrder && (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Token + Summary card */}
          <div className="space-y-4 lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <div
                className={cn(
                  'p-6 text-white',
                  selectedOrder.status === 'Ready for Pickup'
                    ? 'bg-emerald-700'
                    : selectedOrder.status === 'Collected'
                      ? 'bg-slate-700'
                      : 'bg-[#0F172A]'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/80">
                    Pickup Token
                  </span>
                  <StatusBadge status={selectedOrder.status} />
                </div>
                <p className="mt-2 font-display text-5xl font-extrabold tracking-wider">
                  {selectedOrder.token}
                </p>
                <p className="mt-2 text-xs font-medium text-white/85">
                  {selectedOrder.status === 'Ready for Pickup'
                    ? 'Your meal is ready! Present this token at the counter.'
                    : selectedOrder.status === 'Collected'
                      ? 'Order collected. Enjoy your meal!'
                      : 'Wait until status turns Ready for Pickup before heading to the counter.'}
                </p>
              </div>

              <div className="space-y-3.5 p-5">
                <div className="flex items-center gap-3.5">
                  <img
                    src={selectedOrder.mealImage}
                    alt={selectedOrder.mealName}
                    className="h-16 w-16 shrink-0 rounded-2xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-display text-base font-bold text-slate-900">
                      {selectedOrder.quantity}× {selectedOrder.mealName}
                    </h2>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                      <Clock size={12} className="text-orange-500" />
                      {selectedOrder.pickupSlotLabel}
                    </p>
                  </div>
                  <span className="font-display text-lg font-extrabold text-slate-900">
                    {formatCurrency(selectedOrder.totalAmount)}
                  </span>
                </div>

                {selectedOrder.instructions && (
                  <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                    <span className="font-bold text-slate-800">Note: </span>
                    {selectedOrder.instructions}
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span>Placed {formatDateTime(selectedOrder.createdAt)}</span>
                  <span className="font-semibold text-slate-700">{selectedOrder.paymentMethod}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/student')}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
            >
              <UtensilsCrossed size={16} />
              Order Another Meal
            </button>
          </div>

          {/* Live timeline */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:col-span-7">
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Preparation Progress
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Switch to the Canteen Vendor dashboard to advance this order stage by stage.
            </p>
            <div className="mt-6">
              <OrderTimeline order={selectedOrder} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
