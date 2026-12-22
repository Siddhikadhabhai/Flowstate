import React, { useMemo, useState } from 'react';
import { Search, SearchX } from 'lucide-react';
import { Order, OrderStatus } from '../../types';
import { useAppState } from '../../hooks/useAppState';
import { cn, formatCurrency, formatDateTime } from '../../utils/formatters';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';
import { OrderTimeline } from '../../components/student/OrderTimeline';

const FILTERS: Array<{ id: 'All' | OrderStatus; label: string }> = [
  { id: 'All', label: 'All Orders' },
  { id: 'Order Placed', label: 'Placed' },
  { id: 'Accepted by Kitchen', label: 'Accepted' },
  { id: 'Preparing', label: 'Preparing' },
  { id: 'Ready for Pickup', label: 'Ready' },
  { id: 'Collected', label: 'Collected' },
];

export const OrderMonitoringPage: React.FC = () => {
  const { state } = useAppState();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.orders.filter((order) => {
      if (statusFilter !== 'All' && order.status !== statusFilter) return false;
      if (
        q &&
        !order.token.toLowerCase().includes(q) &&
        !order.studentName.toLowerCase().includes(q) &&
        !order.mealName.toLowerCase().includes(q) &&
        !order.pickupSlotLabel.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.orders, query, statusFilter]);

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search token, student, meal, or slot..."
              aria-label="Search orders"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-4 text-sm text-slate-900 focus:border-orange-500 focus:bg-white"
            />
          </div>
          <span className="text-xs font-semibold text-slate-500">
            Showing {filtered.length} of {state.orders.length} orders
          </span>
        </div>

        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
          {FILTERS.map((f) => {
            const count =
              f.id === 'All'
                ? state.orders.length
                : state.orders.filter((o) => o.status === f.id).length;
            const active = statusFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={cn(
                  'shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-bold transition',
                  active
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-orange-300'
                )}
              >
                {f.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={SearchX}
              title="No orders found"
              description="Adjust your search query or choose another status filter."
              actionLabel="Reset Filters"
              onAction={() => {
                setQuery('');
                setStatusFilter('All');
              }}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Token</th>
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-5 py-3.5">Meal &amp; Qty</th>
                  <th className="px-5 py-3.5">Pickup Window</th>
                  <th className="px-5 py-3.5">Payment</th>
                  <th className="px-5 py-3.5">Total</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((order) => (
                  <tr key={order.id} className="transition hover:bg-slate-50/80">
                    <td className="px-5 py-3.5">
                      <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-xs font-bold text-white">
                        {order.token}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {order.studentName}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">
                      {order.quantity}× {order.mealName}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-slate-600">
                      {order.pickupSlotLabel}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium text-slate-600">
                      {order.paymentMethod}
                    </td>
                    <td className="px-5 py-3.5 font-bold text-slate-900">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={order.status} short />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order ${selectedOrder.token}` : 'Order Details'}
        subtitle={
          selectedOrder
            ? `${selectedOrder.studentName} · Placed ${formatDateTime(selectedOrder.createdAt)}`
            : undefined
        }
        maxWidthClass="max-w-lg"
      >
        {selectedOrder && (
          <div className="space-y-4">
            <div className="flex items-center gap-3.5 rounded-2xl bg-slate-50 p-3.5">
              <img
                src={selectedOrder.mealImage}
                alt={selectedOrder.mealName}
                className="h-14 w-14 rounded-xl object-cover"
              />
              <div className="flex-1">
                <p className="font-display text-sm font-bold text-slate-900">
                  {selectedOrder.quantity}× {selectedOrder.mealName}
                </p>
                <p className="text-xs text-slate-500">{selectedOrder.pickupSlotLabel}</p>
              </div>
              <span className="font-display text-base font-extrabold text-slate-900">
                {formatCurrency(selectedOrder.totalAmount)}
              </span>
            </div>

            {selectedOrder.instructions && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <strong>Instructions:</strong> {selectedOrder.instructions}
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 p-4">
              <OrderTimeline order={selectedOrder} />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
