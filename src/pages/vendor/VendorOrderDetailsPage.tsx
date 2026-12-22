import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BellRing,
  ChefHat,
  Clock,
  FileSearch,
  MessageSquareText,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useAppState } from '../../hooks/useAppState';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { getNextOrderStatus, ORDER_STATUS_SEQUENCE } from '../../utils/orderStatus';
import { StatusBadge } from '../../components/common/StatusBadge';
import { OrderTimeline } from '../../components/student/OrderTimeline';
import { EmptyState } from '../../components/common/EmptyState';
import { TokenVerifyModal } from '../../components/vendor/TokenVerifyModal';

export const VendorOrderDetailsPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { state, advanceOrderStatus } = useAppState();
  const navigate = useNavigate();
  const [verifyOpen, setVerifyOpen] = useState(false);

  const order =
    state.orders.find((o) => o.id === orderId) ??
    state.orders.find((o) => o.status !== 'Collected') ??
    state.orders[0];

  if (!order) {
    return (
      <EmptyState
        icon={FileSearch}
        title="No orders to inspect"
        description="Once a student places an order, its full kitchen controls appear here."
        actionLabel="Go to Vendor Overview"
        onAction={() => navigate('/vendor')}
      />
    );
  }

  const nextStatus = getNextOrderStatus(order.status);

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/vendor/incoming')}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <ArrowLeft size={14} />
          Back to Orders
        </button>

        {/* Quick order switcher */}
        <select
          aria-label="Select order"
          value={order.id}
          onChange={(e) => navigate(`/vendor/orders/${e.target.value}`)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 shadow-sm focus:border-orange-500"
        >
          {state.orders.map((o) => (
            <option key={o.id} value={o.id}>
              {o.token} — {o.studentName} ({o.status})
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left details panel */}
        <div className="space-y-5 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0F172A] p-5 text-white sm:p-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-orange-300">
                  Order Token
                </p>
                <h2 className="mt-1 font-display text-4xl font-extrabold tracking-wider">
                  {order.token}
                </h2>
              </div>
              <StatusBadge status={order.status} />
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <div className="flex items-center gap-4">
                <img
                  src={order.mealImage}
                  alt={order.mealName}
                  className="h-20 w-20 shrink-0 rounded-2xl object-cover shadow-sm"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-xl font-extrabold text-slate-900">
                    {order.quantity}× {order.mealName}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {formatCurrency(order.unitPrice)} each · {order.paymentMethod} ({order.paymentStatus})
                  </p>
                </div>
                <span className="font-display text-2xl font-extrabold text-slate-900">
                  {formatCurrency(order.totalAmount)}
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    <UserIcon size={12} />
                    Student
                  </p>
                  <p className="mt-1 font-display text-sm font-bold text-slate-900">
                    {order.studentName}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    <Clock size={12} />
                    Pickup Slot
                  </p>
                  <p className="mt-1 font-display text-sm font-bold text-slate-900">
                    {order.pickupSlotLabel}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-amber-800">
                  <MessageSquareText size={13} />
                  Preparation Instructions
                </p>
                <p className="mt-1 text-sm text-amber-950">
                  {order.instructions || 'No special instructions provided.'}
                </p>
              </div>

              <p className="text-xs text-slate-400">
                Order placed {formatDateTime(order.createdAt)} · Last updated{' '}
                {formatDateTime(order.updatedAt)}
              </p>
            </div>
          </div>

          {/* Strict sequential controls */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h3 className="font-display text-base font-extrabold text-slate-900">
              Status Update Controls
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Only the next sequential stage can be triggered. Skipping stages is blocked.
            </p>

            <div className="mt-4 flex flex-wrap gap-2.5">
              {ORDER_STATUS_SEQUENCE.filter((s) => s !== 'Order Placed').map((stage) => {
                const isNext = nextStatus === stage;
                const isDone =
                  ORDER_STATUS_SEQUENCE.indexOf(stage) <=
                  ORDER_STATUS_SEQUENCE.indexOf(order.status);

                return (
                  <button
                    key={stage}
                    type="button"
                    disabled={!isNext}
                    onClick={() => {
                      if (stage === 'Collected') {
                        setVerifyOpen(true);
                      } else {
                        advanceOrderStatus(order.id, stage);
                      }
                    }}
                    className={
                      isNext
                        ? 'inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-orange-600'
                        : isDone
                          ? 'cursor-default rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-700'
                          : 'cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-400'
                    }
                  >
                    {stage === 'Preparing' && isNext && <ChefHat size={14} />}
                    {stage === 'Ready for Pickup' && isNext && <BellRing size={14} />}
                    {stage === 'Collected' && isNext && <ShieldCheck size={14} />}
                    {stage === 'Collected' && isNext
                      ? 'Verify Token & Collect'
                      : isDone
                        ? `✓ ${stage}`
                        : stage}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right timeline */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-5">
          <h3 className="font-display text-base font-extrabold text-slate-900">
            Live Status Timeline
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Synchronized directly with Riya&apos;s Student Order Tracking screen.
          </p>
          <div className="mt-6">
            <OrderTimeline order={order} />
          </div>
        </div>
      </div>

      <TokenVerifyModal
        order={order}
        open={verifyOpen}
        onClose={() => setVerifyOpen(false)}
        onVerify={(id, tokenInput) => advanceOrderStatus(id, 'Collected', tokenInput)}
      />
    </div>
  );
};
