import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Search, SearchX } from 'lucide-react';
import { useAppState } from '../../hooks/useAppState';
import { cn, formatRelativeTime } from '../../utils/formatters';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';

export const IncomingOrdersPage: React.FC = () => {
  const { state, advanceOrderStatus } = useAppState();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'new' | 'active' | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.orders.filter((order) => {
      if (scope === 'new' && order.status !== 'Order Placed') return false;
      if (scope === 'active' && order.status === 'Collected') return false;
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
  }, [state.orders, query, scope]);

  const newCount = state.orders.filter((o) => o.status === 'Order Placed').length;
  const activeCount = state.orders.filter((o) => o.status !== 'Collected').length;

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Filters toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search token, student, meal, slot..."
            aria-label="Search orders"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:bg-white"
          />
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 p-1">
          {[
            { id: 'all' as const, label: `All (${state.orders.length})` },
            { id: 'new' as const, label: `New (${newCount})` },
            { id: 'active' as const, label: `Active (${activeCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setScope(tab.id)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-bold transition',
                scope === tab.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={query ? SearchX : CheckCircle2}
              title={query ? 'No matching orders' : 'All caught up'}
              description={
                query
                  ? 'Try clearing your search term or switching the filter tab.'
                  : 'No orders currently match this filter.'
              }
              actionLabel={query ? 'Clear Search' : undefined}
              onAction={query ? () => setQuery('') : undefined}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Token</th>
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-5 py-3.5">Meal</th>
                  <th className="px-5 py-3.5">Qty</th>
                  <th className="px-5 py-3.5">Pickup Slot</th>
                  <th className="px-5 py-3.5">Order Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((order) => (
                  <tr
                    key={order.id}
                    className={cn(
                      'transition hover:bg-slate-50/80',
                      order.status === 'Order Placed' && 'bg-amber-50/35'
                    )}
                  >
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => navigate(`/vendor/orders/${order.id}`)}
                        className="rounded-md bg-slate-900 px-2.5 py-1 font-mono text-xs font-bold text-white hover:bg-orange-600"
                      >
                        {order.token}
                      </button>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {formatRelativeTime(order.createdAt)}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {order.studentName}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={order.mealImage}
                          alt={order.mealName}
                          className="h-9 w-9 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-900">{order.mealName}</p>
                          {order.instructions && (
                            <p className="truncate max-w-[200px] text-[11px] text-amber-700">
                              Note: {order.instructions}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-bold text-slate-900">{order.quantity}</td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-slate-600">
                      {order.pickupSlotLabel}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        {order.status === 'Order Placed' && (
                          <button
                            type="button"
                            onClick={() => advanceOrderStatus(order.id, 'Accepted by Kitchen')}
                            className="rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-orange-600"
                          >
                            Accept
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => navigate(`/vendor/orders/${order.id}`)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          Details
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
