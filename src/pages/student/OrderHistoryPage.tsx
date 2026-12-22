import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, History, ReceiptText } from 'lucide-react';
import { Order } from '../../types';
import { useAppState } from '../../hooks/useAppState';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';

export const OrderHistoryPage: React.FC = () => {
  const { state } = useAppState();
  const navigate = useNavigate();
  const [inspectOrder, setInspectOrder] = useState<Order | null>(null);

  const studentId = state.currentUser?.id ?? 'user-student-riya';

  const myOrders = useMemo(
    () =>
      state.orders
        .filter((o) => o.studentId === studentId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [state.orders, studentId]
  );

  return (
    <div className="space-y-5 animate-slide-up">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900">Order History</h1>
        <p className="mt-1 text-sm text-slate-500">
          All past and ongoing pre-orders for {state.currentUser?.name ?? 'Riya'}.
        </p>
      </div>

      {myOrders.length === 0 ? (
        <EmptyState
          icon={History}
          title="No orders yet"
          description="Your completed and active pre-orders will appear here."
          actionLabel="Explore Menu"
          onAction={() => navigate('/student')}
        />
      ) : (
        <div className="space-y-3">
          {myOrders.map((order) => (
            <div
              key={order.id}
              className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-orange-200 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3.5">
                <img
                  src={order.mealImage}
                  alt={order.mealName}
                  className="h-14 w-14 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-xs font-bold text-white">
                      {order.token}
                    </span>
                    <span className="font-display text-sm font-bold text-slate-900">
                      {order.quantity}× {order.mealName}
                    </span>
                    <StatusBadge status={order.status} short />
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <ReceiptText size={12} />
                      {formatDateTime(order.createdAt)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} />
                      {order.pickupSlotLabel}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                <span className="font-display text-base font-extrabold text-slate-900">
                  {formatCurrency(order.totalAmount)}
                </span>
                <button
                  type="button"
                  onClick={() => setInspectOrder(order)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(inspectOrder)}
        onClose={() => setInspectOrder(null)}
        title={inspectOrder ? `Order ${inspectOrder.token}` : 'Order Details'}
        subtitle={inspectOrder ? formatDateTime(inspectOrder.createdAt) : undefined}
      >
        {inspectOrder && (
          <div className="space-y-4">
            <div className="flex items-center gap-3.5 rounded-2xl bg-slate-50 p-3.5">
              <img
                src={inspectOrder.mealImage}
                alt={inspectOrder.mealName}
                className="h-14 w-14 rounded-xl object-cover"
              />
              <div className="flex-1">
                <p className="font-display text-sm font-bold text-slate-900">
                  {inspectOrder.quantity}× {inspectOrder.mealName}
                </p>
                <p className="text-xs text-slate-500">
                  {formatCurrency(inspectOrder.unitPrice)} each
                </p>
              </div>
              <span className="font-display text-base font-extrabold text-slate-900">
                {formatCurrency(inspectOrder.totalAmount)}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Status</span>
                <StatusBadge status={inspectOrder.status} />
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Pickup Slot</span>
                <span className="font-semibold text-slate-800">{inspectOrder.pickupSlotLabel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment</span>
                <span className="font-semibold text-slate-800">
                  {inspectOrder.paymentMethod} ({inspectOrder.paymentStatus})
                </span>
              </div>
              {inspectOrder.instructions && (
                <div className="rounded-xl border border-slate-200 bg-white p-3 text-slate-600">
                  <strong className="text-slate-800">Note:</strong> {inspectOrder.instructions}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              {inspectOrder.status !== 'Collected' && (
                <button
                  type="button"
                  onClick={() => {
                    const id = inspectOrder.id;
                    setInspectOrder(null);
                    navigate(`/student/orders?order=${id}`);
                  }}
                  className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-white hover:bg-orange-600"
                >
                  Open Live Tracking
                </button>
              )}
              <button
                type="button"
                onClick={() => setInspectOrder(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
