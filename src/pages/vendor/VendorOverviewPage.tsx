import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  ClipboardList,
  Clock,
  Flame,
  PackageCheck,
} from 'lucide-react';
import { useAppState } from '../../hooks/useAppState';
import { formatCurrency, formatRelativeTime } from '../../utils/formatters';
import { MetricCard } from '../../components/common/MetricCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';

export const VendorOverviewPage: React.FC = () => {
  const { state, advanceOrderStatus } = useAppState();
  const navigate = useNavigate();

  const counts = useMemo(() => {
    const c = { placed: 0, accepted: 0, preparing: 0, ready: 0, collected: 0 };
    for (const o of state.orders) {
      if (o.status === 'Order Placed') c.placed++;
      else if (o.status === 'Accepted by Kitchen') c.accepted++;
      else if (o.status === 'Preparing') c.preparing++;
      else if (o.status === 'Ready for Pickup') c.ready++;
      else if (o.status === 'Collected') c.collected++;
    }
    return c;
  }, [state.orders]);

  const activeWorkload = counts.placed + counts.accepted + counts.preparing + counts.ready;
  const upcomingPickups = useMemo(() => {
    return state.pickupSlots.map((slot) => {
      const slotOrders = state.orders.filter(
        (o) => o.pickupSlotId === slot.id && o.status !== 'Collected'
      );
      return { slot, activeCount: slotOrders.length, orders: slotOrders };
    });
  }, [state.orders, state.pickupSlots]);

  const recentOrders = useMemo(() => state.orders.slice(0, 6), [state.orders]);

  return (
    <div className="space-y-6 animate-slide-up">
      {/* KPI cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="New Orders"
          value={counts.placed}
          sublabel="Awaiting kitchen acceptance"
          icon={ClipboardList}
          tone="amber"
          onClick={() => navigate('/vendor/incoming')}
        />
        <MetricCard
          label="Preparing Orders"
          value={counts.accepted + counts.preparing}
          sublabel={`${counts.accepted} accepted · ${counts.preparing} cooking`}
          icon={Flame}
          tone="orange"
          onClick={() => navigate('/vendor/queue')}
        />
        <MetricCard
          label="Ready for Pickup"
          value={counts.ready}
          sublabel="Waiting at counter"
          icon={BellRing}
          tone="green"
          onClick={() => navigate('/vendor/queue')}
        />
        <MetricCard
          label="Collected Orders"
          value={counts.collected}
          sublabel="Completed today & recent"
          icon={PackageCheck}
          tone="navy"
          onClick={() => navigate('/vendor/incoming')}
        />
      </section>

      {/* Workload & Upcoming pickups */}
      <section className="grid gap-5 lg:grid-cols-12">
        {/* Current Workload */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-extrabold text-slate-900">
                Current Kitchen Workload
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Live queue balance across all active stages
              </p>
            </div>
            <span className="rounded-full bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
              {activeWorkload} Active
            </span>
          </div>

          <div className="mt-5 space-y-3.5">
            {[
              { label: 'Order Placed', count: counts.placed, color: 'bg-amber-500' },
              { label: 'Accepted by Kitchen', count: counts.accepted, color: 'bg-sky-500' },
              { label: 'Preparing', count: counts.preparing, color: 'bg-orange-500' },
              { label: 'Ready for Pickup', count: counts.ready, color: 'bg-emerald-500' },
            ].map((row) => {
              const pct = activeWorkload > 0 ? Math.round((row.count / activeWorkload) * 100) : 0;
              return (
                <div key={row.label}>
                  <div className="mb-1 flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-700">{row.label}</span>
                    <span className="text-slate-900">
                      {row.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${row.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => navigate('/vendor/queue')}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600"
          >
            Open Preparation Queue
            <ArrowRight size={16} />
          </button>
        </div>

        {/* Upcoming pickups */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-extrabold text-slate-900">
                Upcoming Pickup Windows
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Active uncollected orders grouped by slot
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/vendor/incoming')}
              className="text-xs font-bold text-orange-600 hover:underline"
            >
              View all orders
            </button>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {upcomingPickups.map(({ slot, activeCount, orders }) => (
              <div
                key={slot.id}
                className="flex flex-col gap-2 py-3.5 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                    <Clock size={16} />
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-slate-900">{slot.label}</p>
                    <p className="text-xs text-slate-500">
                      {slot.reservedCount}/{slot.maxCapacity} reserved in window
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {activeCount === 0 ? (
                    <span className="text-xs font-medium text-slate-400">Clear</span>
                  ) : (
                    <>
                      {orders.slice(0, 3).map((o) => (
                        <button
                          key={o.id}
                          type="button"
                          onClick={() => navigate(`/vendor/orders/${o.id}`)}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs font-bold text-slate-800 hover:border-orange-300 hover:bg-orange-50"
                        >
                          {o.token}
                        </button>
                      ))}
                      {activeCount > 3 && (
                        <span className="text-xs font-semibold text-slate-500">
                          +{activeCount - 3} more
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent orders table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-display text-base font-extrabold text-slate-900">Recent Orders</h2>
            <p className="text-xs text-slate-500">Latest activity from FlowState students</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/vendor/incoming')}
            className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:underline"
          >
            Incoming Orders
            <ArrowRight size={13} />
          </button>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={CheckCircle2}
              title="No orders yet"
              description="New student pre-orders will appear here immediately."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Token</th>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Meal</th>
                  <th className="px-5 py-3">Pickup Slot</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="transition hover:bg-slate-50/80">
                    <td className="px-5 py-3.5">
                      <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-xs font-bold text-white">
                        {order.token}
                      </span>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {formatRelativeTime(order.createdAt)}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {order.studentName}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">
                      {order.quantity}× {order.mealName}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium text-slate-600">
                      {order.pickupSlotLabel}
                    </td>
                    <td className="px-5 py-3.5 font-bold text-slate-900">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={order.status} short />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {order.status === 'Order Placed' ? (
                        <button
                          type="button"
                          onClick={() => advanceOrderStatus(order.id, 'Accepted by Kitchen')}
                          className="rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-orange-600"
                        >
                          Accept
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => navigate(`/vendor/orders/${order.id}`)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          Open
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
